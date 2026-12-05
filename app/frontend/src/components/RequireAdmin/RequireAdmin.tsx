import { useContext, useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { AuthContext } from "../../contexts/AuthContext";
import { toast } from "react-toastify";

type RequireAdminProps = {
  children: ReactNode;
};

export default function RequireAdmin({ children }: RequireAdminProps) {
  const auth = useContext(AuthContext);
  const wasAuthenticated = useRef(false);

  useEffect(() => {
    if (auth === undefined || auth.isLoading || auth.error !== null) {
      return;
    }

    if (auth.user !== null) {
      wasAuthenticated.current = true;
      return;
    }

    if (!wasAuthenticated.current) {
      toast.error("Vous devez vous connecter pour accéder à cette page.", {
        toastId: "authentication-required",
      });
    }
  }, [auth]);

  if (auth === undefined) {
    throw new Error("RequireAdmin doit être placé dans AuthProvider.");
  }

  if (auth.isLoading) {
    return <p role="status">Vérification de la connexion…</p>;
  }

  if (auth.error !== null) {
    return <p role="alert">{auth.error}</p>;
  }

  if (auth.user === null) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!auth.user.roles.includes("ROLE_ADMIN")) {
    return <p>Vous n'avez pas les droits pour accéder à cet espace.</p>;
  }

  return <>{children}</>;
}
