// Gestión de usuarios para el panel de administración
import bcrypt from "bcryptjs";
import { RolUsuario } from "@prisma/client";
import { prisma } from "../config/prisma";
import { ApiError } from "../utils/ApiError";

const camposPublicos = { id: true, nombre: true, correo: true, telefono: true, rol: true, creadoEn: true };

// Lista los usuarios; si se pasa un rol, filtra por ese rol
export async function listar(rol?: RolUsuario) {
  return prisma.usuario.findMany({
    where: rol ? { rol } : {},
    orderBy: { creadoEn: "desc" },
    select: camposPublicos,
  });
}

// Crea un usuario administrador (solo lo usa un admin desde el panel)
export async function crearAdmin(datos: { nombre: string; correo: string; contrasena: string; telefono?: string }) {
  const existe = await prisma.usuario.findUnique({ where: { correo: datos.correo } });
  if (existe) throw ApiError.conflicto("El correo ya está registrado");

  return prisma.usuario.create({
    data: {
      nombre: datos.nombre,
      correo: datos.correo,
      telefono: datos.telefono,
      contrasenaHash: await bcrypt.hash(datos.contrasena, 10),
      rol: "ADMIN",
    },
    select: camposPublicos,
  });
}
