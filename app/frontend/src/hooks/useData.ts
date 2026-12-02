import { useEffect, useState } from "react";
import { getData } from "../functions/getData";
import type { PublicResource } from "../functions/getData";

export function useData<T>(resource: PublicResource, id?: number) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadData() {
      setLoading(true);
      setError(null);
      setData(null);

      try {
        const result = await getData<T>(resource, controller.signal, id);

        if (!controller.signal.aborted) {
          setData(result);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError("Impossible de charger les données.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadData();

    return () => controller.abort();
  }, [resource, id]);

  return { data, isLoading, error };
}
