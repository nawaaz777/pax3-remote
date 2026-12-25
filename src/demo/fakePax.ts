import { hardcodedThemes } from '@/components/ThemePicker/colors';
import { Pax3Imp } from '@/pax/core/crypt/Pax3Imp';
import { BrightnessMessage } from '@/pax/core/messages/BrightnessMessage';
import { ColorThemeMessage } from '@/pax/core/messages/ColorThemeMessage';
import { DeviceNameMessage } from '@/pax/core/messages/DeviceNameMessage';
import { HapticsMessage } from '@/pax/core/messages/HapticsMessage';
import { Devices } from '@/pax/shared/enums';
import { DynamicModes, GameModes } from '@/pax/shared/enums/DynamicModes';
import { HeatingStates } from '@/pax/shared/enums/HeatingStates';
import { Messages } from '@/pax/shared/enums/Messages';
import {
  PaxDecryptedPacket,
  PaxEncryptedPacket,
} from '@/pax/shared/models/Packet';
import { PaxSerial } from '@/pax/shared/models/PaxSerial';
import {
  PAX3_PRESETS,
  PAX3_RAW_MAX,
  PAX3_RAW_MIN,
} from '@/pax/shared/utils/pax3Temperature';

const PACKET_LENGTH = 16;
// Roughly room temperature in the device's raw units.
const AMBIENT_RAW = 236;
const READY_WINDOW_RAW = 6;

const packetOf = (bytes: ArrayLike<number>): PaxDecryptedPacket => {
  const buffer = new Uint8Array(PACKET_LENGTH);
  buffer.set(Array.from(bytes).slice(0, PACKET_LENGTH));
  return new PaxDecryptedPacket(buffer.buffer);
};

const uint16Packet = (type: Messages, value: number): PaxDecryptedPacket => {
  const packet = packetOf([type]);
  packet.setUint16(1, value, true);
  return packet;
};

/**
 * A stand-in for a PAX 3 that speaks the same encrypted messages as the real
 * device, so the whole remote can be tried without one. It only exists in
 * demo mode and never touches Bluetooth.
 */
export class FakePax {
  private readonly crypt: Pax3Imp;
  private readonly attributes = new Map<number, PaxDecryptedPacket>();
  private readonly outbox: PaxEncryptedPacket[] = [];
  private lastSent?: PaxEncryptedPacket;
  private actualRaw = AMBIENT_RAW;
  private heatingState = HeatingStates.HEATING;

  /** Called once for every message waiting to be read. */
  onNotify: () => void = () => undefined;

  constructor(serial: string) {
    this.crypt = new Pax3Imp(new PaxSerial(serial, Devices.PAX3));

    this.store(
      uint16Packet(Messages.ATTRIBUTE_HEATER_SET_POINT, PAX3_PRESETS[1].raw),
    );
    this.store(packetOf([Messages.ATTRIBUTE_BATTERY, 78]));
    this.store(packetOf([Messages.ATTRIBUTE_LOCKED, 0]));
    this.store(packetOf([Messages.ATTRIBUTE_CHARGE_STATUS, 0]));
    this.store(packetOf([Messages.ATTRIBUTE_GAME_MODE, GameModes.NONE]));
    this.store(
      packetOf([Messages.ATTRIBUTE_DYNAMIC_MODE, DynamicModes.STANDARD]),
    );
    this.store(packetOf([Messages.ATTRIBUTE_UI_MODE, 0]));
    this.store(DeviceNameMessage.createWithName('Demo PAX').packet);
    this.store(BrightnessMessage.createWithBrightness(0.6).packet);
    this.store(HapticsMessage.createWithHaptics(0.5).packet);
    this.store(
      ColorThemeMessage.createWithTheme(hardcodedThemes[0].theme).packet,
    );
  }

  /** What the remote would write to the device. */
  write(data: ArrayBuffer): void {
    const packet = this.crypt.decrypt(new PaxEncryptedPacket(data));
    const type = packet.getUint8(0) as Messages;

    if (type === Messages.ATTRIBUTE_STATUS_UPDATE) {
      const requested = packet.getBigUint64(1, true);
      for (let id = 0; id < 64; id++) {
        if ((requested >> BigInt(id)) & 1n) this.sendAttribute(id as Messages);
      }
      this.send(this.heatingStatePacket());
      return;
    }

    if (type === Messages.ATTRIBUTE_HEATER_SET_POINT) {
      const raw = Math.min(
        PAX3_RAW_MAX,
        Math.max(PAX3_RAW_MIN, packet.getUint16(1, true)),
      );
      this.store(uint16Packet(Messages.ATTRIBUTE_HEATER_SET_POINT, raw));
    } else {
      this.store(packetOf(new Uint8Array(packet.buffer)));
    }
    this.sendAttribute(type);
  }

  /** What the remote would read from the device. */
  read(): DataView {
    const next = this.outbox.shift() ?? this.lastSent;
    if (!next) throw new Error('Nothing to read');
    this.lastSent = next;
    return next;
  }

  /** Moves the oven temperature one step towards the set point. */
  tick(): void {
    const target = this.setPointRaw;
    const gap = target - this.actualRaw;
    let state: HeatingStates;

    if (Math.abs(gap) <= READY_WINDOW_RAW) {
      this.actualRaw = target;
      state = HeatingStates.READY;
    } else if (gap > 0) {
      this.actualRaw += Math.min(gap, Math.max(8, Math.round(gap * 0.12)));
      state = HeatingStates.HEATING;
    } else {
      this.actualRaw -= Math.min(-gap, Math.max(4, Math.round(-gap * 0.06)));
      state = HeatingStates.COOLING;
    }

    this.sendAttribute(Messages.ATTRIBUTE_ACTUAL_TEMP);
    if (state !== this.heatingState) {
      this.heatingState = state;
      this.send(this.heatingStatePacket());
    }
  }

  get setPointRaw(): number {
    return (
      this.attributes
        .get(Messages.ATTRIBUTE_HEATER_SET_POINT)
        ?.getUint16(1, true) ?? PAX3_PRESETS[1].raw
    );
  }

  get pending(): number {
    return this.outbox.length;
  }

  private heatingStatePacket(): PaxDecryptedPacket {
    return packetOf([Messages.ATTRIBUTE_HEATING_STATE, this.heatingState]);
  }

  private store(packet: PaxDecryptedPacket): void {
    this.attributes.set(packet.getUint8(0), packet);
  }

  private sendAttribute(type: Messages): void {
    if (type === Messages.ATTRIBUTE_ACTUAL_TEMP) {
      this.send(uint16Packet(Messages.ATTRIBUTE_ACTUAL_TEMP, this.actualRaw));
      return;
    }
    const packet = this.attributes.get(type);
    if (packet) this.send(packet);
  }

  private send(packet: PaxDecryptedPacket): void {
    this.outbox.push(this.crypt.encrypt(packet));
    this.onNotify();
  }
}
