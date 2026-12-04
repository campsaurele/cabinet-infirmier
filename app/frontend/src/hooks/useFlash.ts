import { useState } from "react";
import { useNavigate } from "react-router";
import type { TypeFlash } from "../data/type";

type ActionResponse = {
  flash: TypeFlash; // Message Flash
  redirectTo?: string; // If needed to change page, redirect.
};

export default function useFlash() {
  const [flash, setFlash] = useState<TypeFlash | null>(null);
  const navigate = useNavigate();

  async function runAction(url: string, options: RequestInit) {
    try {
      const response = await fetch(url, options);
      const data: ActionResponse = await response.json();

      if (response.ok && data.redirectTo) {
        navigate(data.redirectTo, { state: { flash: data.flash } });
      } else {
        setFlash(data.flash);
      }

      return response.ok;
    } catch {
      setFlash({
        type: "error",
        message: "Impossible de récupérer le résultat de l’action.",
      });
      return false;
    }
  }

  return { flash, runAction };
}