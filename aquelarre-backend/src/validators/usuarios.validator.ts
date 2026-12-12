import { body, query } from "express-validator";

// Para filtrar la lista de usuarios por rol (opcional)
export const listarUsuariosRules = [
  query("rol").optional().isIn(["CLIENTE", "ADMIN"]).withMessage("Rol no válido"),
];

// Datos para crear un administrador (el rol lo fija el backend en ADMIN)
export const crearAdminRules = [
  body("nombre").trim().isLength({ min: 2, max: 100 }).withMessage("El nombre debe tener entre 2 y 100 caracteres"),
  body("correo").trim().isEmail().withMessage("Correo no válido").normalizeEmail(),
  body("contrasena")
    .isLength({ min: 8 }).withMessage("La contraseña debe tener al menos 8 caracteres")
    .matches(/\d/).withMessage("La contraseña debe incluir al menos un número"),
  body("telefono").optional().matches(/^\d{10}$/).withMessage("El teléfono debe tener 10 dígitos"),
];
