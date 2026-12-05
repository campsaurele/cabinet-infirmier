import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { AuthUser } from "./AuthContext";
import { AuthContext } from "./AuthContext";

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async (): Promise<AuthUser | null> => {
    try {
      const response = await fetch("/api/name");

      if (response.status === 401) {
        setUser(null);
        return null;
      }

      if (!response.ok) {
        throw new Error("Echec de la vérification de session");
      }

      const currentUser: AuthUser = await response.json();

      setUser(currentUser);
      return currentUser;
    } catch {
      setError("Impossible de vérifier votre connexion");
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  async function logout(): Promise<void> {
    const response = await fetch("/api/logout", {
      method: "POST",
    });

    if (!response.ok) {
      throw new Error("Impossible de vous déconnecter.");
    }

    setUser(null);
    setError(null);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadUser();
  }, [loadUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        refreshUser: loadUser,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
