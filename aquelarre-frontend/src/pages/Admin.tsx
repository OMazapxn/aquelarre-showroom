// Panel de administracion (solo ADMIN). Dos secciones: productos y apartados.
import { FormEvent, useEffect, useState } from "react";
import { api, pesos, Apartado, Categoria, Producto, Usuario } from "../api/cliente";

// La lista de emprendedores no esta en cliente.ts, la definimos aqui
interface Emprendedor { id: number; nombreMarca: string }

export default function Admin() {
  const [pestana, setPestana] = useState<"productos" | "apartados" | "cuentas">("productos");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-[30px] font-bold">Panel de administracion</h1>

      {/* Botones para cambiar de seccion */}
      <div className="mt-6 flex gap-2">
        <button onClick={() => setPestana("productos")} className={pestana === "productos" ? "btn-bruja" : "btn-borde"}>Productos</button>
        <button onClick={() => setPestana("apartados")} className={pestana === "apartados" ? "btn-bruja" : "btn-borde"}>Apartados</button>
        <button onClick={() => setPestana("cuentas")} className={pestana === "cuentas" ? "btn-bruja" : "btn-borde"}>Cuentas</button>
      </div>

      <div className="mt-6">
        {pestana === "productos" && <SeccionProductos />}
        {pestana === "apartados" && <SeccionApartados />}
        {pestana === "cuentas" && <SeccionCuentas />}
      </div>
    </div>
  );
}

// ---------- Seccion de productos ----------
function SeccionProductos() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [emprendedores, setEmprendedores] = useState<Emprendedor[]>([]);
  const [editando, setEditando] = useState<number | null>(null); // id del producto en edicion
  const [form, setForm] = useState({ nombre: "", precio: "", existencias: "", categoriaId: "", emprendedorId: "", imagenUrl: "", descripcion: "" });
  const [error, setError] = useState("");
  const [subiendo, setSubiendo] = useState(false); // true mientras se sube una imagen

  // Sube una imagen a Cloudinary (preset unsigned) y guarda el link que devuelve
  async function subirImagen(archivo: File) {
    setSubiendo(true);
    try {
      const datos = new FormData();
      datos.append("file", archivo);
      datos.append("upload_preset", "aquelarre_unsigned");
      const res = await fetch("https://api.cloudinary.com/v1_1/dgetdc9gb/image/upload", { method: "POST", body: datos });
      const json = await res.json();
      // Usamos la forma con funcion para no perder lo que se escriba mientras sube
      if (json.secure_url) setForm((f) => ({ ...f, imagenUrl: json.secure_url }));
      else setError("No se pudo subir la imagen");
    } catch {
      setError("No se pudo subir la imagen");
    }
    setSubiendo(false);
  }

  // Carga los productos y los catalogos para los menus
  async function cargar() {
    const p = await api<Producto[]>("/productos?limite=50");
    setProductos(p.data);
    const c = await api<Categoria[]>("/categorias");
    setCategorias(c.data);
    const e = await api<Emprendedor[]>("/emprendedores");
    setEmprendedores(e.data);
  }
  useEffect(() => { cargar().catch((err) => setError(err.message ?? "Error al cargar")); }, []);

  function limpiar() {
    setEditando(null);
    setForm({ nombre: "", precio: "", existencias: "", categoriaId: "", emprendedorId: "", imagenUrl: "", descripcion: "" });
  }

  // Al enviar: si no hay nada en edicion crea (POST), si no actualiza (PUT)
  async function guardar(e: FormEvent) {
    e.preventDefault();
    setError("");
    const cuerpo = {
      nombre: form.nombre,
      precio: Number(form.precio),
      existencias: Number(form.existencias || 0),
      categoriaId: Number(form.categoriaId),
      emprendedorId: Number(form.emprendedorId),
      ...(form.imagenUrl && { imagenUrl: form.imagenUrl }),
      ...(form.descripcion && { descripcion: form.descripcion }),
    };
    try {
      if (editando === null) await api("/productos", { metodo: "POST", cuerpo });
      else await api("/productos/" + editando, { metodo: "PUT", cuerpo });
      limpiar();
      await cargar();
    } catch (err: any) {
      setError(err.message ?? "No se pudo guardar");
    }
  }

  // Llena el formulario con el producto para editarlo
  function editar(p: Producto) {
    setEditando(p.id);
    setForm({
      nombre: p.nombre, precio: String(p.precio), existencias: String(p.existencias),
      categoriaId: String(p.categoria.id), emprendedorId: String(p.emprendedor.id),
      imagenUrl: p.imagenUrl ?? "", descripcion: p.descripcion ?? "",
    });
  }

  async function eliminar(id: number) {
    if (!confirm("¿Eliminar este producto?")) return;
    try {
      await api("/productos/" + id, { metodo: "DELETE" });
      await cargar();
    } catch (err: any) {
      setError(err.message ?? "No se pudo eliminar");
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.3fr]">
      {/* Formulario de crear/editar */}
      <form onSubmit={guardar} className="tarjeta flex h-fit flex-col gap-3 p-5">
        <h2 className="font-display text-[20px]">{editando === null ? "Nuevo producto" : "Editar producto"}</h2>
        <div><label className="etiqueta">Nombre</label><input className="campo" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="etiqueta">Precio</label><input className="campo" type="number" value={form.precio} onChange={(e) => setForm({ ...form, precio: e.target.value })} /></div>
          <div><label className="etiqueta">Existencias</label><input className="campo" type="number" value={form.existencias} onChange={(e) => setForm({ ...form, existencias: e.target.value })} /></div>
        </div>
        <div>
          <label className="etiqueta">Categoria</label>
          <select className="campo" value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}>
            <option value="">Selecciona…</option>
            {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select>
        </div>
        <div>
          <label className="etiqueta">Emprendedor</label>
          <select className="campo" value={form.emprendedorId} onChange={(e) => setForm({ ...form, emprendedorId: e.target.value })}>
            <option value="">Selecciona…</option>
            {emprendedores.map((em) => <option key={em.id} value={em.id}>{em.nombreMarca}</option>)}
          </select>
        </div>
        <div>
          <label className="etiqueta">Imagen (opcional)</label>
          <input className="campo" placeholder="Pega una URL…" value={form.imagenUrl} onChange={(e) => setForm({ ...form, imagenUrl: e.target.value })} />
          <input className="campo mt-2" type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && subirImagen(e.target.files[0])} />
          {subiendo && <p className="mt-1 text-[13px] text-plum/50">Subiendo imagen…</p>}
          {form.imagenUrl && <img src={form.imagenUrl} alt="" className="mt-2 h-20 rounded object-cover" />}
        </div>
        <div><label className="etiqueta">Descripcion (opcional)</label><input className="campo" value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} /></div>
        {error && <p className="text-[13px] text-carmin">{error}</p>}
        <div className="flex gap-2">
          <button className="btn-bruja">{editando === null ? "Crear" : "Guardar"}</button>
          {editando !== null && <button type="button" className="btn-borde" onClick={limpiar}>Cancelar</button>}
        </div>
      </form>

      {/* Tabla de productos */}
      <div className="tarjeta overflow-hidden">
        <table className="w-full text-[13px]">
          <thead className="bg-bruja-50 text-left text-plum/60">
            <tr><th className="p-3">Producto</th><th className="p-3">Precio</th><th className="p-3">Existencias</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.id} className="border-t border-bruja-100">
                <td className="p-3">{p.nombre}</td>
                <td className="p-3">{pesos(p.precio)}</td>
                <td className="p-3">{p.existencias}</td>
                <td className="p-3 text-right">
                  <button className="text-bruja hover:underline" onClick={() => editar(p)}>Editar</button>
                  <button className="ml-3 text-carmin hover:underline" onClick={() => eliminar(p.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ---------- Seccion de apartados ----------
function SeccionApartados() {
  const [apartados, setApartados] = useState<Apartado[]>([]);
  const [filtro, setFiltro] = useState("");
  const estados = ["LISTO", "RECOGIDO", "CANCELADO", "EXPIRADO"];

  async function cargar() {
    const ruta = "/apartados" + (filtro ? "?estado=" + filtro : "");
    const r = await api<Apartado[]>(ruta);
    setApartados(r.data);
  }
  useEffect(() => { cargar().catch(() => {}); }, [filtro]);

  // Cambia el estado de un apartado (solo el admin puede)
  async function cambiarEstado(id: number, estado: string) {
    // Recogido es final (solo se puede corregir a Listo), pedimos confirmacion para no marcarlo por error
    if (estado === "RECOGIDO" && !confirm("¿Marcar como RECOGIDO? Después solo se podrá corregir regresándolo a LISTO.")) return;
    try {
      await api("/apartados/" + id + "/estado", { metodo: "PATCH", cuerpo: { estado } });
      await cargar();
    } catch (e) {
      // Si el backend no permite ese cambio, mostramos el motivo
      alert((e as Error).message);
    }
  }

  return (
    <div className="tarjeta p-5">
      <div className="mb-4 flex items-center gap-3">
        <label className="etiqueta mb-0">Filtrar por estado</label>
        <select className="campo w-48" value={filtro} onChange={(e) => setFiltro(e.target.value)}>
          <option value="">Todos</option>
          <option value="PENDIENTE">Pendiente</option>
          <option value="LISTO">Listo</option>
          <option value="RECOGIDO">Recogido</option>
          <option value="CANCELADO">Cancelado</option>
          <option value="EXPIRADO">Expirado</option>
        </select>
      </div>
      <table className="w-full text-[13px]">
        <thead className="bg-bruja-50 text-left text-plum/60">
          <tr><th className="p-3">Folio</th><th className="p-3">Cliente</th><th className="p-3">Telefono</th><th className="p-3">Productos</th><th className="p-3">Total</th><th className="p-3">Estado</th><th className="p-3">Cambiar a</th></tr>
        </thead>
        <tbody>
          {apartados.map((a) => (
            <tr key={a.id} className="border-t border-bruja-100">
              <td className="p-3 font-mono">{a.folio}</td>
              <td className="p-3">{a.nombreCliente}</td>
              <td className="p-3">{a.telefonoCliente}</td>
              <td className="p-3">
                {a.detalles.map((d) => <div key={d.producto.id}>{d.cantidad}× {d.producto.nombre}</div>)}
              </td>
              <td className="p-3">{pesos(a.total)}</td>
              <td className="p-3">{a.estado}</td>
              <td className="p-3">
                <select className="campo w-40" value="" onChange={(e) => e.target.value && cambiarEstado(a.id, e.target.value)}>
                  <option value="">—</option>
                  {estados.map((es) => <option key={es} value={es}>{es}</option>)}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {apartados.length === 0 && <p className="mt-4 text-center text-plum/50">No hay apartados.</p>}
    </div>
  );
}

// ---------- Seccion de cuentas (clientes y crear admin) ----------
function SeccionCuentas() {
  const [clientes, setClientes] = useState<Usuario[]>([]);
  const [form, setForm] = useState({ nombre: "", correo: "", telefono: "", contrasena: "" });
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function cargar() {
    const r = await api<Usuario[]>("/usuarios?rol=CLIENTE");
    setClientes(r.data);
  }
  useEffect(() => { cargar().catch((err) => setError(err.message ?? "Error al cargar")); }, []);

  // Crea un administrador nuevo
  async function crear(e: FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");
    const cuerpo = {
      nombre: form.nombre,
      correo: form.correo,
      contrasena: form.contrasena,
      ...(form.telefono && { telefono: form.telefono }),
    };
    try {
      await api("/usuarios", { metodo: "POST", cuerpo });
      setMensaje("Administrador creado: " + form.correo);
      setForm({ nombre: "", correo: "", telefono: "", contrasena: "" });
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="grid gap-6 md:grid-cols-[320px_1fr]">
      {/* Formulario para crear un administrador */}
      <form onSubmit={crear} className="tarjeta flex h-fit flex-col gap-3 p-5">
        <h2 className="font-display text-xl font-bold">Nuevo administrador</h2>
        {error && <p className="text-[13px] text-carmin">{error}</p>}
        {mensaje && <p className="text-[13px] text-bruja">{mensaje}</p>}
        <div><label className="etiqueta">Nombre</label><input className="campo" value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} /></div>
        <div><label className="etiqueta">Correo</label><input className="campo" type="email" value={form.correo} onChange={(e) => setForm({ ...form, correo: e.target.value })} /></div>
        <div><label className="etiqueta">Telefono (opcional)</label><input className="campo" value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} /></div>
        <div><label className="etiqueta">Contrasena</label><input className="campo" type="password" value={form.contrasena} onChange={(e) => setForm({ ...form, contrasena: e.target.value })} /></div>
        <button className="btn-bruja">Crear administrador</button>
      </form>

      {/* Lista de clientes registrados */}
      <div className="tarjeta p-5">
        <h2 className="mb-4 font-display text-xl font-bold">Clientes registrados</h2>
        <table className="w-full text-[13px]">
          <thead className="bg-bruja-50 text-left text-plum/60">
            <tr><th className="p-3">Nombre</th><th className="p-3">Correo</th><th className="p-3">Telefono</th></tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id} className="border-t border-bruja-100">
                <td className="p-3">{c.nombre}</td>
                <td className="p-3">{c.correo}</td>
                <td className="p-3">{c.telefono ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {clientes.length === 0 && <p className="mt-4 text-center text-plum/50">No hay clientes.</p>}
      </div>
    </div>
  );
}
