// Protege las rutas de administrador: solo entra un usuario con rol ADMIN
import { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useSesion } from "../context/Sesion";

export default function RutaAdmin({ children }: { children: ReactNode }) {
  const { usuario, cargando } = useSesion();

  // Mientras se recupera el perfil del token, no decidimos todavia
  if (cargando) return <p className="p-8 text-center text-plum/60">Cargando…</p>;

  // Si no hay sesion o no es admin, lo sacamos
  if (!usuario) return <Navigate to="/entrar" replace />;
  if (usuario.rol !== "ADMIN") return <Navigate to="/" replace />;

  return <>{children}</>;
}
