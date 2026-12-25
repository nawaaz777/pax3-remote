import {
  PAX3_PRESETS,
  TemperatureUnit,
  rawToUnit,
} from '@/pax/shared/utils/pax3Temperature';

import { Button } from './ui/button';

interface TemperaturePresetsProps {
  currentRaw: number;
  unit: TemperatureUnit;
  onSelect: (raw: number) => void;
}

export const TemperaturePresets = ({
  currentRaw,
  unit,
  onSelect,
}: TemperaturePresetsProps) => (
  <div className="flex flex-col gap-2">
    <div className="grid grid-cols-4 gap-2">
      {PAX3_PRESETS.map(preset => (
        <Button
          key={preset.label}
          className="h-auto flex-col py-2"
          variant={currentRaw === preset.raw ? 'default' : 'secondary'}
          onClick={() => onSelect(preset.raw)}
        >
          <span>{preset.label}</span>
          <span className="text-xs opacity-70">
            {rawToUnit(preset.raw, unit)}°
          </span>
        </Button>
      ))}
    </div>
    <p className="text-xs text-neutral-500 dark:text-neutral-400">
      Lower is smoother and keeps more flavour. Higher gives thicker vapour and
      is harsher.
    </p>
  </div>
);
