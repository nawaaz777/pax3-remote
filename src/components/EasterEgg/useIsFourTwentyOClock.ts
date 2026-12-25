import { useEffect, useState } from 'react';

const check = (date: Date) =>
  date.getHours() % 12 === 4 && date.getMinutes() === 20;

// True for the minute the clock reads 4:20, morning or afternoon.
export const useIsFourTwentyOClock = () => {
  const [is, setIs] = useState(() => check(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setIs(check(new Date())), 10_000);
    return () => window.clearInterval(id);
  }, []);

  return is;
};
