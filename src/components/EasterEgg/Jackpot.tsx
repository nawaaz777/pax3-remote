import { useEffect, useMemo } from 'react';

const LEAVES = ['🌿', '🍃', '🌿', '☁️'];
const DURATION_MS = 4500;

interface JackpotProps {
  onDone: () => void;
}

// Hidden screen: seven quick taps on the cloud in the header.
export const Jackpot = ({ onDone }: JackpotProps) => {
  const leaves = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        char: LEAVES[i % LEAVES.length],
        left: (i * 37) % 100,
        delay: ((i * 53) % 20) / 10,
        duration: 2.2 + ((i * 29) % 15) / 10,
        size: 18 + ((i * 17) % 22),
      })),
    [],
  );

  useEffect(() => {
    const id = window.setTimeout(onDone, DURATION_MS);
    return () => window.clearTimeout(id);
  }, [onDone]);

  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onDone}
      className="fixed inset-0 z-[100] flex cursor-default flex-col items-center
      justify-center overflow-hidden bg-black/80 text-white"
    >
      {leaves.map(leaf => (
        <span
          key={leaf.id}
          aria-hidden
          className="egg-leaf pointer-events-none absolute -top-12"
          style={{
            left: `${leaf.left}%`,
            fontSize: leaf.size,
            animationDelay: `${leaf.delay}s`,
            animationDuration: `${leaf.duration}s`,
          }}
        >
          {leaf.char}
        </span>
      ))}
      <span className="egg-pop text-7xl font-extrabold tracking-widest text-green-400">
        777
      </span>
      <span className="egg-pop mt-3 text-xl font-semibold">Jackpot</span>
      <span className="mt-1 text-sm opacity-70">You found the secret.</span>
    </button>
  );
};
