// eslint-disable-next-line max-len
import { PaxBluetoothCharacteristics } from '@/hooks/usePaxBluetoothServices/enums/PaxBluetoothCharacteristics';
import { Devices } from '@/pax/shared/enums';

import { FakePax } from './fakePax';
import { storageKey } from './isDemo';

export const DEMO_SERIAL = 'DEMO0000';
const TICK_MS = 500;

const seedDemoDevice = (): void => {
  try {
    if (!window.localStorage.getItem(storageKey('currentDevice'))) {
      const device = { serial: DEMO_SERIAL, device: Devices.PAX3 };
      window.localStorage.setItem(
        storageKey('devicesSerials'),
        JSON.stringify([device]),
      );
      window.localStorage.setItem(
        storageKey('currentDevice'),
        JSON.stringify(device),
      );
    }
  } catch {
    // Storage can be unavailable in private browsing; the demo still runs
    // once a serial is typed in.
  }
};

const currentSerial = (): string => {
  try {
    const saved = window.localStorage.getItem(storageKey('currentDevice'));
    const serial = saved && (JSON.parse(saved) as { serial?: string }).serial;
    if (serial) return serial;
  } catch {
    // fall through to the default
  }
  return DEMO_SERIAL;
};

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Builds the small part of Web Bluetooth the remote uses, backed by FakePax.
const requestDevice = async () => {
  await pause(600);

  const pax = new FakePax(currentSerial());
  const device = new EventTarget();
  const notifications = new EventTarget();
  let timer: ReturnType<typeof setInterval> | undefined;

  pax.onNotify = () => {
    setTimeout(
      () =>
        notifications.dispatchEvent(new Event('characteristicvaluechanged')),
      0,
    );
  };

  const characteristics: Record<string, object> = {
    [PaxBluetoothCharacteristics.Read]: {
      readValue: () => Promise.resolve(pax.read()),
    },
    [PaxBluetoothCharacteristics.Write]: {
      writeValueWithResponse: (data: ArrayBuffer) =>
        Promise.resolve(pax.write(data)),
    },
    [PaxBluetoothCharacteristics.Notifications]: Object.assign(notifications, {
      startNotifications: () => Promise.resolve(notifications),
    }),
  };

  const service = {
    getCharacteristic: (uuid: string) => Promise.resolve(characteristics[uuid]),
  };

  const server = {
    connected: true,
    getPrimaryService: () => Promise.resolve(service),
    disconnect: () => {
      if (timer) clearInterval(timer);
      timer = undefined;
      device.dispatchEvent(new Event('gattserverdisconnected'));
    },
  };

  return Object.assign(device, {
    name: 'Demo PAX',
    gatt: {
      connect: async () => {
        await pause(400);
        timer = setInterval(() => pax.tick(), TICK_MS);
        return server;
      },
    },
  });
};

export const installDemo = (): void => {
  seedDemoDevice();
  Object.defineProperty(navigator, 'bluetooth', {
    configurable: true,
    value: { requestDevice },
  });
};
