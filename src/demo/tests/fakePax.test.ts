import { get, post } from '@/pax/containers/api';
import {
  ActualTemperatureMessage,
  BatteryPercentageMessage,
  BytesMessage,
  DeviceNameMessage,
  HeaterSetPointMessage,
  HeatingStateMessage,
  MessageAbs,
  RequestStatusMessage,
} from '@/pax/core/messages';
import { Devices } from '@/pax/shared/enums';
import { HeatingStates } from '@/pax/shared/enums/HeatingStates';
import { Messages } from '@/pax/shared/enums/Messages';
import { PaxEncryptedPacket } from '@/pax/shared/models/Packet';
import { PaxSerial } from '@/pax/shared/models/PaxSerial';
import { PAX3_PRESETS, PAX3_RAW_MAX } from '@/pax/shared/utils/pax3Temperature';
import { describe, expect, it } from 'vitest';

import { FakePax } from '../fakePax';

const serial = new PaxSerial('DEMO0000', Devices.PAX3);

// Reads everything waiting, decoded the same way the remote decodes it.
const drain = (pax: FakePax): MessageAbs[] => {
  const messages: MessageAbs[] = [];
  while (pax.pending > 0) {
    const data = pax.read();
    messages.push(get(new PaxEncryptedPacket(data.buffer), serial).message);
  }
  return messages;
};

const find = <T extends MessageAbs>(
  messages: MessageAbs[],
  type: new (...args: never[]) => T,
): T | undefined => messages.find((m): m is T => m instanceof type);

describe('FakePax', () => {
  it('answers a status request with messages the remote can decode', () => {
    const pax = new FakePax(serial.serial);
    pax.write(
      post(
        RequestStatusMessage.createWithMessage([
          Messages.ATTRIBUTE_ACTUAL_TEMP,
          Messages.ATTRIBUTE_HEATER_SET_POINT,
          Messages.ATTRIBUTE_BATTERY,
          Messages.ATTRIBUTE_DEVICE_NAME,
          Messages.ATTRIBUTE_LOCKED,
        ]),
        serial,
      ).packet.buffer,
    );

    const messages = drain(pax);
    expect(find(messages, ActualTemperatureMessage)).toBeDefined();
    expect(find(messages, HeaterSetPointMessage)?.raw).toBe(
      PAX3_PRESETS[1].raw,
    );
    expect(find(messages, BatteryPercentageMessage)?.percentage).toBe(78);
    expect(find(messages, DeviceNameMessage)?.name).toBe('Demo PAX');
    expect(find(messages, BytesMessage)?.value).toBe(0);
    expect(find(messages, HeatingStateMessage)?.heatingState).toBe(
      HeatingStates.HEATING,
    );
  });

  it('takes a new set point and heats up to it', () => {
    const pax = new FakePax(serial.serial);
    pax.write(
      post(HeaterSetPointMessage.createWithRaw(PAX3_RAW_MAX), serial).packet
        .buffer,
    );
    expect(find(drain(pax), HeaterSetPointMessage)?.raw).toBe(PAX3_RAW_MAX);

    let messages: MessageAbs[] = [];
    for (let i = 0; i < 200; i++) {
      pax.tick();
      messages = messages.concat(drain(pax));
    }
    const temperatures = messages.filter(
      (m): m is ActualTemperatureMessage =>
        m instanceof ActualTemperatureMessage,
    );
    expect(temperatures[0].raw).toBeLessThan(PAX3_RAW_MAX);
    expect(temperatures[temperatures.length - 1].raw).toBe(PAX3_RAW_MAX);
    const states = messages.filter(
      (m): m is HeatingStateMessage => m instanceof HeatingStateMessage,
    );
    expect(states[states.length - 1].heatingState).toBe(HeatingStates.READY);
  });

  it('keeps a setting that was written and echoes it back', () => {
    const pax = new FakePax(serial.serial);
    pax.write(
      post(BytesMessage.create(Messages.ATTRIBUTE_LOCKED, [1]), serial).packet
        .buffer,
    );
    expect(find(drain(pax), BytesMessage)?.value).toBe(1);

    pax.write(
      post(DeviceNameMessage.createWithName('Kitchen'), serial).packet.buffer,
    );
    expect(find(drain(pax), DeviceNameMessage)?.name).toBe('Kitchen');
  });
});
