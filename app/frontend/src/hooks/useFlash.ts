import { useEffect, useState } from "react";

interface Flash {
  type: string;
  message: string;
}

interface FlashResponse {
  flash: Flash | null;
}

export default function useFlash() {
  const [flash, setFlash] = useState<Flash | null>(null);

  useEffect(() => {
    async function fetchFlash() {
      try {
        const response = await fetch("/api/flash");

        if (!response.ok) {
          throw new Error("Impossible de récupérer les messages flash.");
        }

        const data: FlashResponse = await response.json();

        if (data.flash !== null) {
          setFlash(data.flash);
        }
      } catch (error) {
        console.error(error);
      }
    }

    fetchFlash();
  }, []);

  return flash;
}
