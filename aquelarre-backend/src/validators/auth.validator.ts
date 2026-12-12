import { body } from "express-validator";

export const registroRules = [
  body("nombre").trim().isLength({ min: 2, max: 100 }).withMessage("El nombre debe tener entre 2 y 100 caracteres"),
  body("correo").trim().isEmail().withMessage("Correo no válido").normalizeEmail(),
  body("contrasena")
    .isLength({ min: 8 }).withMessage("La contraseña debe tener al menos 8 caracteres")
    .matches(/\d/).withMessage("La contraseña debe incluir al menos un número"),
  body("telefono").optional().matches(/^\d{10}$/).withMessage("El teléfono debe tener 10 dígitos"),
];

// Teléfono de 10 dígitos, o vacío para borrarlo
export const telefonoRules = [
  body("telefono").isString().trim().matches(/^(\d{10})?$/).withMessage("El teléfono debe tener 10 dígitos"),
];

export const contrasenaRules = [
  body("contrasenaActual").notEmpty().withMessage("Escribe tu contraseña actual"),
  body("contrasenaNueva")
    .isLength({ min: 8 }).withMessage("La contraseña debe tener al menos 8 caracteres")
    .matches(/\d/).withMessage("La contraseña debe incluir al menos un número"),
];

export const loginRules = [
  body("correo").trim().isEmail().withMessage("Correo no válido").normalizeEmail(),
  body("contrasena").notEmpty().withMessage("La contraseña es obligatoria"),
];
