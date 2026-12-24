import { useEffect, useState } from 'react';

/** The current time, updated every `step` milliseconds. */
export const useNow = (step = 1000) => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), step);
    return () => clearInterval(timer);
  }, [step]);

  return now;
};
