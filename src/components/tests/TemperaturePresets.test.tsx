// @vitest-environment jsdom
import { PAX3_PRESETS } from '@/pax/shared/utils/pax3Temperature';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useSecretTaps } from '../EasterEgg';
import { TemperaturePresets } from '../TemperaturePresets';

afterEach(cleanup);

describe('TemperaturePresets', () => {
  it('sends the raw value of the preset that was tapped', () => {
    const onSelect = vi.fn();
    render(<TemperaturePresets currentRaw={0} unit="C" onSelect={onSelect} />);

    fireEvent.click(screen.getByText('Medium'));

    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith(PAX3_PRESETS[1].raw);
  });

  it('shows each preset in the chosen unit', () => {
    const { rerender } = render(
      <TemperaturePresets currentRaw={0} unit="C" onSelect={vi.fn()} />,
    );
    expect(screen.getByText('185°')).toBeTruthy();
    expect(screen.getByText('215°')).toBeTruthy();

    rerender(<TemperaturePresets currentRaw={0} unit="F" onSelect={vi.fn()} />);
    expect(screen.getByText('360°')).toBeTruthy();
    expect(screen.getByText('420°')).toBeTruthy();
  });
});

describe('useSecretTaps', () => {
  const Tapper = ({ onUnlock }: { onUnlock: () => void }) => (
    <button onClick={useSecretTaps(7, onUnlock)}>tap</button>
  );

  it('unlocks on the seventh quick tap and not before', () => {
    const onUnlock = vi.fn();
    render(<Tapper onUnlock={onUnlock} />);
    const button = screen.getByText('tap');

    for (let i = 0; i < 6; i++) fireEvent.click(button);
    expect(onUnlock).not.toHaveBeenCalled();

    fireEvent.click(button);
    expect(onUnlock).toHaveBeenCalledTimes(1);
  });

  it('starts over after a pause', () => {
    vi.useFakeTimers();
    const onUnlock = vi.fn();
    render(<Tapper onUnlock={onUnlock} />);
    const button = screen.getByText('tap');

    for (let i = 0; i < 6; i++) fireEvent.click(button);
    vi.advanceTimersByTime(2000);
    fireEvent.click(button);

    expect(onUnlock).not.toHaveBeenCalled();
    vi.useRealTimers();
  });
});
