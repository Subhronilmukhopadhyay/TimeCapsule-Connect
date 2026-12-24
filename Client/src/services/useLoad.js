import { useCallback, useEffect, useState } from 'react';
import api from './api';
import { describeError } from './errors';

/**
 * Loads something from the server when the component appears or `path` changes.
 *
 * @returns {{data: any, error: string|null, isLoading: boolean, reload: () => void}}
 */
export const useLoad = (path) => {
  const [result, setResult] = useState({ path: null, data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCurrent = true;
    api.get(path).then(
      ({ data }) => isCurrent && setResult({ path, data, error: null }),
      (error) => isCurrent && setResult({ path, data: null, error: describeError(error).message })
    );
    return () => {
      isCurrent = false;
    };
  }, [path, attempt]);

  const reload = useCallback(() => {
    setResult({ path: null, data: null, error: null });
    setAttempt((count) => count + 1);
  }, []);

  const isLoading = result.path !== path;
  return { data: isLoading ? null : result.data, error: isLoading ? null : result.error, isLoading, reload };
};
