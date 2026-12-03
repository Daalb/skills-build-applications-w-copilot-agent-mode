import { useEffect, useState } from 'react';

type ApiDataState<T> = {
  data: T | undefined;
  error: string | undefined;
  loading: boolean;
};

export function useApiData<T>(path: string, request: (path: string) => Promise<T>): ApiDataState<T> {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setData(undefined);
    setError(undefined);
    setLoading(true);

    request(path)
      .then((result) => {
        if (active) setData(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : 'An unexpected error occurred.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path, request]);

  return { data, error, loading };
}
