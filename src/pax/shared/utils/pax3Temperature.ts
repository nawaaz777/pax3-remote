// PAX 3 does not use °C * 10 for temperatures. The official Android app
// (com.pax.app 3.0.3) converts between display units and the device's raw
// units with these piecewise-linear formulas (integer math). See docs/PROTOCOL.md.

export type TemperatureUnit = 'C' | 'F';

// Raw range the official app maps its temperature slider to (≈175–215 °C).
export const PAX3_RAW_MIN = 1870;
export const PAX3_RAW_MAX = 2350;

const div = (a: number, b: number) => Math.trunc(a / b);

export const rawToCelsius = (raw: number): number =>
  raw < 1980 ? div((raw + 4) * 10, 109) + 3 : div(raw, 12) + 20;

export const celsiusToRaw = (celsius: number): number =>
  celsius < 185 ? div((celsius - 3) * 109, 10) + 6 : (celsius - 20) * 12 + 10;

export const rawToFahrenheit = (raw: number): number =>
  raw < 1986 ? div(raw * 6, 37) + 38 : div(raw, 6) + 29;

export const rawToUnit = (raw: number, unit: TemperatureUnit): number =>
  unit === 'C' ? rawToCelsius(raw) : rawToFahrenheit(raw);

// The four temperatures the PAX 3 cycles through from its own button
// (360/380/400/420 °F), expressed in the device's raw units so that a preset
// tap sends exactly what the slider would.
export interface TemperaturePreset {
  label: string;
  raw: number;
}

export const PAX3_PRESETS: TemperaturePreset[] = [
  { label: 'Low', raw: celsiusToRaw(185) },
  { label: 'Medium', raw: celsiusToRaw(195) },
  { label: 'High', raw: celsiusToRaw(205) },
  { label: 'Max', raw: celsiusToRaw(215) },
];

// True once the set point reads 420 °F, the hottest the device goes.
export const isFourTwenty = (raw: number): boolean =>
  rawToFahrenheit(raw) >= 420;
