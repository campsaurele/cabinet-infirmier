import { useEffect, useState } from "react";
import { patientRequest } from "./patientApi";

export default function usePatientData<T>(path: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    patientRequest(path, { signal: controller.signal })
      .then((response) => response.json())
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError("Impossible de charger les données.");
      });

    return () => controller.abort();
  }, [path]);

  return { data, error, setData };
}
