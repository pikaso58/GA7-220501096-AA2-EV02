import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";
import { urlBase } from "./urlBase";

export default function EditarTrabajador() {
  const { idTrabajador } = useParams();
  const navigate = useNavigate();

  const [trabajador, setTrabajador] = useState({
    cedula: "",
    nombre: "",
    apellido: "",
    fechaNacimiento: "",
    edad: "",
    telefono: "",
    direccion: "",
  });

  const [cargando, setCargando] = useState(true);

  const onChange = (e) => {
    const { name, value } = e.target;
    setTrabajador((prev) => ({ ...prev, [name]: value }));
  };

  const cargarTrabajador = async () => {
    try {
      setCargando(true);
      const res = await axios.get(`${urlBase}${idTrabajador}/`);
      const t = res.data;

      setTrabajador({
        cedula: t.cedula ?? "",
        nombre: t.nombre ?? "",
        apellido: t.apellido ?? "",
        fechaNacimiento: (t.fechaNacimiento ?? "").slice(0, 10),
        edad: t.edad ?? "",
        telefono: t.telefono ?? "",
        direccion: t.direccion ?? "",
      });
    } catch (error) {
      console.error("Error al cargar trabajador:", error);
      alert("No se pudo cargar. Revisa consola y backend.");
      navigate("/", { replace: true });
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTrabajador();
  }, [idTrabajador]);

  const validar = () => {
    if (!trabajador.cedula.trim()) return "La cédula es obligatoria.";
    if (!trabajador.nombre.trim()) return "El nombre es obligatorio.";
    if (!trabajador.apellido.trim()) return "El apellido es obligatorio.";
    return null;
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    const errorMsg = validar();
    if (errorMsg) {
      alert(errorMsg);
      return;
    }

    const edadValue = trabajador.edad === "" ? null : Number(trabajador.edad);
    const fechaValue = trabajador.fechaNacimiento === "" ? null : trabajador.fechaNacimiento;

    const payload = {
      cedula: trabajador.cedula,
      nombre: trabajador.nombre,
      apellido: trabajador.apellido,
      fechaNacimiento: fechaValue,
      edad: edadValue,
      telefono: trabajador.telefono,
      direccion: trabajador.direccion,
    };

    console.log("PAYLOAD QUE SE ENVÍA:", payload);

    try {
      await axios.put(`${urlBase}${idTrabajador}/`, payload, {
        headers: { "Content-Type": "application/json" },
      });
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Error al editar trabajador:", error);
      console.log("STATUS:", error?.response?.status);
      console.log("DATA:", error?.response?.data);
      alert("No se pudo guardar. Revisa la consola del backend.");
    }
  };

  if (cargando) {
    return (
      <div className="container py-4">
        <div className="text-secondary">Cargando...</div>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h2 className="m-0">Editar Trabajador</h2>
        <button className="btn btn-outline-light" onClick={() => navigate("/")}>
          Volver
        </button>
      </div>

      <div className="card">
        <div className="card-body">
          <form onSubmit={onSubmit} className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Cédula *</label>
              <input
                className="form-control"
                name="cedula"
                value={trabajador.cedula}
                onChange={onChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Fecha Nacimiento</label>
              <input
                type="date"
                className="form-control"
                name="fechaNacimiento"
                value={trabajador.fechaNacimiento}
                onChange={onChange}
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Nombre *</label>
              <input
                className="form-control"
                name="nombre"
                value={trabajador.nombre}
                onChange={onChange}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label">Apellido *</label>
              <input
                className="form-control"
                name="apellido"
                value={trabajador.apellido}
                onChange={onChange}
                required
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Edad</label>
              <input
                type="number"
                className="form-control"
                name="edad"
                value={trabajador.edad}
                onChange={onChange}
                min="0"
              />
              <div className="form-text">Si lo dejas vacío, se enviará null.</div>
            </div>

            <div className="col-md-4">
              <label className="form-label">Teléfono</label>
              <input
                className="form-control"
                name="telefono"
                value={trabajador.telefono}
                onChange={onChange}
              />
            </div>

            <div className="col-md-4">
              <label className="form-label">Dirección</label>
              <input
                className="form-control"
                name="direccion"
                value={trabajador.direccion}
                onChange={onChange}
              />
            </div>

            <div className="col-12 d-flex gap-2">
              <button className="btn btn-primary" type="submit">
                Guardar
              </button>

              <button className="btn btn-secondary" type="button" onClick={() => navigate("/")}>
                Regresar
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
