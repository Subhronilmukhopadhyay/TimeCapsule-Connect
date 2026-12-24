import { useCallback, useEffect, useState } from 'react';

const PERMISSION_DENIED = 1;

/** Asks the browser where the person is. `find` asks again, for someone who has moved. */
export const useHere = () => {
  const [here, setHere] = useState({ point: null, error: '', isFinding: true });

  const find = useCallback(() => {
    if (!navigator.geolocation) {
      setHere({ point: null, error: 'This browser cannot tell where you are.', isFinding: false });
      return;
    }
    setHere((now) => ({ ...now, error: '', isFinding: true }));
    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        setHere({ point: { latitude: coords.latitude, longitude: coords.longitude }, error: '', isFinding: false }),
      ({ code }) =>
        setHere((now) => ({
          ...now,
          error:
            code === PERMISSION_DENIED
              ? 'Your location is needed for this page. Allow it for this site in the browser, then try again.'
              : 'Your location could not be found. Try again in a moment.',
          isFinding: false,
        })),
      { enableHighAccuracy: true, timeout: 15000 }
    );
  }, []);

  useEffect(find, [find]);
  return { ...here, find };
};
