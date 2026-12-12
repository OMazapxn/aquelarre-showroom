// Datos de la cuenta: el usuario ve su información y cambia su teléfono y contraseña
import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { api, ApiError, Usuario } from "../api/cliente";
import { Cargando, MensajeError } from "../components/Estados";
import { useSesion } from "../context/Sesion";

export default function MisDatos() {
  const { usuario, cargando } = useSesion();

  if (cargando) return <div className="mx-auto max-w-5xl px-4"><Cargando /></div>;
  if (!usuario) return <Navigate to="/entrar" replace />;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="font-display text-[32px] font-bold">Mis datos</h1>

      {/* Datos de solo lectura */}
      <div className="tarjeta mt-6 grid gap-4 p-5 sm:grid-cols-3">
        <div><div className="etiqueta">Nombre</div><div className="text-[15px]">{usuario.nombre}</div></div>
        <div><div className="etiqueta">Correo</div><div className="text-[15px]">{usuario.correo}</div></div>
        <div><div className="etiqueta">Teléfono</div><div className="text-[15px]">{usuario.telefono ?? "—"}</div></div>
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <FormTelefono actual={usuario.telefono ?? ""} />
        <FormContrasena />
      </div>
    </div>
  );
}

// Cambiar teléfono: PATCH /api/auth/perfil
function FormTelefono({ actual }: { actual: string }) {
  const { actualizarUsuario } = useSesion();
  const [telefono, setTelefono] = useState(actual);
  const [error, setError] = useState<unknown>(null);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const errores = error instanceof ApiError ? error.porCampo() : {};

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError(null);
    setMensaje("");
    try {
      const r = await api<Usuario>("/auth/perfil", { metodo: "PATCH", cuerpo: { telefono: telefono.trim() } });
      actualizarUsuario(r.data);
      setMensaje("Teléfono actualizado");
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={guardar} className="tarjeta flex h-fit flex-col gap-4 p-5" noValidate>
      <h2 className="font-display text-[20px] font-bold">Cambiar teléfono</h2>
      <div>
        <label className="etiqueta" htmlFor="telefono">Teléfono</label>
        <input id="telefono" className="campo" inputMode="numeric" placeholder="10 dígitos" value={telefono} onChange={(e) => setTelefono(e.target.value)} />
        {errores.telefono && <p className="mt-1 text-[12px] text-carmin">{errores.telefono}</p>}
        {!errores.telefono && <p className="mt-1 text-[12px] text-plum/45">Déjalo vacío si no quieres registrar teléfono.</p>}
      </div>
      {error !== null && !Object.keys(errores).length && <MensajeError error={error} />}
      {mensaje && <p className="text-[13px] text-emerald-700">{mensaje}</p>}
      <button className="btn-bruja h-11" disabled={enviando}>{enviando ? "Guardando…" : "Guardar teléfono"}</button>
    </form>
  );
}

// Cambiar contraseña: PATCH /api/auth/contrasena (pide la actual)
function FormContrasena() {
  const [form, setForm] = useState({ contrasenaActual: "", contrasenaNueva: "", confirmar: "" });
  const [error, setError] = useState<unknown>(null);
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const errores = error instanceof ApiError ? error.porCampo() : {};
  const noCoinciden = form.confirmar !== "" && form.confirmar !== form.contrasenaNueva;

  async function guardar(e: FormEvent) {
    e.preventDefault();
    if (form.contrasenaNueva !== form.confirmar) return;
    setEnviando(true);
    setError(null);
    setMensaje("");
    try {
      await api("/auth/contrasena", { metodo: "PATCH", cuerpo: { contrasenaActual: form.contrasenaActual, contrasenaNueva: form.contrasenaNueva } });
      setForm({ contrasenaActual: "", contrasenaNueva: "", confirmar: "" });
      setMensaje("Contraseña actualizada");
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  }

  const campo = (k: keyof typeof form, autoComplete: string) => ({
    id: k, type: "password", autoComplete, className: "campo", value: form[k],
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value }),
  });

  return (
    <form onSubmit={guardar} className="tarjeta flex h-fit flex-col gap-4 p-5" noValidate>
      <h2 className="font-display text-[20px] font-bold">Cambiar contraseña</h2>
      <div>
        <label className="etiqueta" htmlFor="contrasenaActual">Contraseña actual</label>
        <input {...campo("contrasenaActual", "current-password")} />
        {errores.contrasenaActual && <p className="mt-1 text-[12px] text-carmin">{errores.contrasenaActual}</p>}
      </div>
      <div>
        <label className="etiqueta" htmlFor="contrasenaNueva">Contraseña nueva</label>
        <input {...campo("contrasenaNueva", "new-password")} />
        {errores.contrasenaNueva
          ? <p className="mt-1 text-[12px] text-carmin">{errores.contrasenaNueva}</p>
          : <p className="mt-1 text-[12px] text-plum/45">Mínimo 8 caracteres y al menos un número.</p>}
      </div>
      <div>
        <label className="etiqueta" htmlFor="confirmar">Confirmar contraseña nueva</label>
        <input {...campo("confirmar", "new-password")} />
        {noCoinciden && <p className="mt-1 text-[12px] text-carmin">Las contraseñas no coinciden</p>}
      </div>
      {error !== null && !Object.keys(errores).length && <MensajeError error={error} />}
      {mensaje && <p className="text-[13px] text-emerald-700">{mensaje}</p>}
      <button className="btn-bruja h-11" disabled={enviando || noCoinciden}>{enviando ? "Guardando…" : "Cambiar contraseña"}</button>
    </form>
  );
}
