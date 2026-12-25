import { describe, expect, it } from 'vitest';

import {
  PAX3_PRESETS,
  PAX3_RAW_MAX,
  PAX3_RAW_MIN,
  isFourTwenty,
  rawToCelsius,
  rawToFahrenheit,
} from '../pax3Temperature';

describe('PAX3_PRESETS', () => {
  it('matches the four temperatures on the device button', () => {
    expect(PAX3_PRESETS.map(preset => rawToFahrenheit(preset.raw))).toEqual([
      360, 380, 400, 420,
    ]);
    expect(PAX3_PRESETS.map(preset => rawToCelsius(preset.raw))).toEqual([
      185, 195, 205, 215,
    ]);
  });

  it('stays inside the range the slider can send', () => {
    for (const preset of PAX3_PRESETS) {
      expect(preset.raw).toBeGreaterThanOrEqual(PAX3_RAW_MIN);
      expect(preset.raw).toBeLessThanOrEqual(PAX3_RAW_MAX);
    }
  });
});

describe('isFourTwenty', () => {
  it('is true only at the top of the range', () => {
    expect(isFourTwenty(PAX3_RAW_MAX)).toBe(true);
    expect(isFourTwenty(PAX3_PRESETS[3].raw)).toBe(true);
    expect(isFourTwenty(PAX3_PRESETS[2].raw)).toBe(false);
    expect(isFourTwenty(PAX3_RAW_MIN)).toBe(false);
    expect(isFourTwenty(0)).toBe(false);
  });
});
