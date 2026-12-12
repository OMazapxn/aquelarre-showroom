// Controladores de usuarios para el panel de administración
import { Request, Response } from "express";
import { matchedData } from "express-validator";
import { RolUsuario } from "@prisma/client";
import * as usuariosService from "../services/usuarios.service";
import { ok } from "../utils/respuesta";

export async function listar(req: Request, res: Response) {
  const rol = req.query.rol as RolUsuario | undefined;
  ok(res, await usuariosService.listar(rol));
}

export async function crearAdmin(req: Request, res: Response) {
  const datos = matchedData(req, { locations: ["body"] }) as Parameters<typeof usuariosService.crearAdmin>[0];
  ok(res, await usuariosService.crearAdmin(datos), 201);
}
