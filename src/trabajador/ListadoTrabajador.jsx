import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { urlBase } from "./urlBase";

export default function ListadoTrabajador() {
  const [trabajadores, setTrabajadores] = useState([]);

  const [pagina, setPagina] = useState(1);
  const [porPagina, setPorPagina] = useState(10);

  const [q, setQ] = useState("");
  const [orden, setOrden] = useState({ campo: "idTrabajador", dir: "asc" });

  // preferencia por página
  useEffect(() => {
    const v = Number(localStorage.getItem("porPagina_trabajadores"));
    if ([5, 10, 20, 50].includes(v)) setPorPagina(v);
  }, []);

  useEffect(() => {
    localStorage.setItem("porPagina_trabajadores", String(porPagina));
  }, [porPagina]);

  const cargarTrabajadores = async () => {
    try {
      const res = await axios.get(urlBase);
      const data = Array.isArray(res.data) ? res.data : [];
      setTrabajadores(data);
      setPagina(1);
    } catch (error) {
      console.error("Error al cargar trabajadores:", error);
      setTrabajadores([]);
    }
  };

  const eliminarTrabajador = async (idTrabajador) => {
    const ok = confirm(`¿Eliminar el trabajador con ID ${idTrabajador}?`);
    if (!ok) return;

    try {
      await axios.delete(`${urlBase}${idTrabajador}/`);
      await cargarTrabajadores();
    } catch (error) {
      console.error("Error al eliminar trabajador:", error);
      console.log("STATUS:", error?.response?.status);
      console.log("DATA:", error?.response?.data);
      alert("No se pudo eliminar. Revisa la consola del backend.");
    }
  };

  useEffect(() => {
    cargarTrabajadores();
  }, []);

  useEffect(() => {
    setPagina(1);
  }, [q, porPagina]);

  const trabajadoresFiltrados = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return trabajadores;

    return trabajadores.filter((t) => {
      const cedula = String(t.cedula ?? "").toLowerCase();
      const nombre = String(t.nombre ?? "").toLowerCase();
      const apellido = String(t.apellido ?? "").toLowerCase();
      const tel = String(t.telefono ?? "").toLowerCase();
      const dir = String(t.direccion ?? "").toLowerCase();
      return (
        cedula.includes(term) ||
        nombre.includes(term) ||
        apellido.includes(term) ||
        tel.includes(term) ||
        dir.includes(term)
      );
    });
  }, [trabajadores, q]);

  const trabajadoresOrdenados = useMemo(() => {
    const copia = [...trabajadoresFiltrados];
    const { campo, dir } = orden;
    const factor = dir === "asc" ? 1 : -1;

    copia.sort((a, b) => {
      const va = a?.[campo];
      const vb = b?.[campo];

      if (typeof va === "number" || typeof vb === "number") {
        const na = Number(va ?? 0);
        const nb = Number(vb ?? 0);
        return (na - nb) * factor;
      }

      const sa = String(va ?? "").toLowerCase();
      const sb = String(vb ?? "").toLowerCase();
      if (sa < sb) return -1 * factor;
      if (sa > sb) return 1 * factor;
      return 0;
    });

    return copia;
  }, [trabajadoresFiltrados, orden]);

  const totalPaginas = Math.max(1, Math.ceil(trabajadoresOrdenados.length / porPagina));

  const trabajadoresPagina = useMemo(() => {
    const inicio = (pagina - 1) * porPagina;
    return trabajadoresOrdenados.slice(inicio, inicio + porPagina);
  }, [trabajadoresOrdenados, pagina, porPagina]);

  const paginasVisibles = useMemo(() => {
    const max = 5;
    let start = Math.max(1, pagina - 2);
    let end = Math.min(totalPaginas, start + max - 1);
    start = Math.max(1, end - max + 1);

    const arr = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [pagina, totalPaginas]);

  const ir = (p) => setPagina(Math.min(totalPaginas, Math.max(1, p)));

  const ordenarPor = (campo) => {
    setOrden((prev) => {
      if (prev.campo !== campo) return { campo, dir: "asc" };
      return { campo, dir: prev.dir === "asc" ? "desc" : "asc" };
    });
  };

  const marcaOrden = (campo) => {
    if (orden.campo !== campo) return "";
    return orden.dir === "asc" ? " ▲" : " ▼";
  };

  return (
    <div className="container py-4">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h2 className="mb-0">Trabajadores</h2>
        <Link className="btn btn-success" to="/agregar">
          Agregar
        </Link>
      </div>

      {/* Controles */}
      <div className="d-flex flex-column flex-md-row gap-2 justify-content-between align-items-md-center mb-2">
        <input
          className="form-control form-control-sm"
          placeholder="Buscar (cédula, nombre, apellido, teléfono, dirección)"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />

        <div className="d-flex align-items-center gap-2">
          <span className="text-secondary small">Mostrar</span>
          <select
            className="form-select form-select-sm w-auto"
            value={porPagina}
            onChange={(e) => {
              setPorPagina(Number(e.target.value));
              setPagina(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
          <span className="text-secondary small">por página</span>
        </div>
      </div>

      <div className="text-secondary small mb-2">
        Total: {trabajadoresOrdenados.length} registros
      </div>

      {/* MÓVIL: Cards */}
      <div className="d-md-none">
        {trabajadoresPagina.length > 0 ? (
          <div className="d-flex flex-column gap-2">
            {trabajadoresPagina.map((t) => (
              <div className="card" key={t.idTrabajador}>
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-start gap-2">
                    <div>
                      <div className="fw-semibold">
                        {t.nombre} {t.apellido}
                      </div>
                      <div className="text-secondary small">Cédula: {t.cedula}</div>
                    </div>
                    <span className="badge text-bg-secondary">{t.idTrabajador}</span>
                  </div>

                  <hr className="my-3" />

                  <div className="small text-secondary">
                    <div>Tel: {t.telefono || "-"}</div>
                    <div>Dirección: {t.direccion || "-"}</div>
                    <div>Edad: {t.edad ?? "-"}</div>
                    <div>Fecha nac.: {t.fechaNacimiento || "-"}</div>
                  </div>

                  <div className="d-flex gap-2 mt-3">
                    <Link className="btn btn-warning btn-sm flex-fill" to={`/editar/${t.idTrabajador}`}>
                      Editar
                    </Link>
                    <button
                      className="btn btn-danger btn-sm flex-fill"
                      type="button"
                      onClick={() => eliminarTrabajador(t.idTrabajador)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center text-secondary">Sin datos para mostrar</div>
        )}
      </div>

      {/* DESKTOP: Tabla */}
      <div className="d-none d-md-block">
        <div className="table-responsive">
          <table className="table table-dark table-striped table-hover align-middle">
            <thead>
              <tr>
                <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("idTrabajador")}>
                  ID{marcaOrden("idTrabajador")}
                </th>
                <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("cedula")}>
                  Cédula{marcaOrden("cedula")}
                </th>
                <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("nombre")}>
                  Nombre{marcaOrden("nombre")}
                </th>
                <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("apellido")}>
                  Apellido{marcaOrden("apellido")}
                </th>
                <th style={{ cursor: "pointer" }} onClick={() => ordenarPor("edad")}>
                  Edad{marcaOrden("edad")}
                </th>
                <th>Teléfono</th>
                <th>Dirección</th>
                <th>Acciones</th>
              </tr>
            </thead>

            <tbody>
              {trabajadoresPagina.length > 0 ? (
                trabajadoresPagina.map((t) => (
                  <tr key={t.idTrabajador}>
                    <td>{t.idTrabajador}</td>
                    <td>{t.cedula}</td>
                    <td>{t.nombre}</td>
                    <td>{t.apellido}</td>
                    <td>{t.edad ?? ""}</td>
                    <td>{t.telefono ?? ""}</td>
                    <td>{t.direccion ?? ""}</td>
                    <td>
                      <div className="d-flex gap-2">
                        <Link className="btn btn-warning btn-sm" to={`/editar/${t.idTrabajador}`}>
                          Editar
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          type="button"
                          onClick={() => eliminarTrabajador(t.idTrabajador)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="text-center text-secondary">
                    Sin datos para mostrar
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Paginación */}
      {trabajadoresOrdenados.length > porPagina && (
        <div className="d-flex justify-content-between align-items-center mt-3">
          <div className="text-secondary small">
            Página {pagina} de {totalPaginas}
          </div>

          <nav>
            <ul className="pagination pagination-sm mb-0">
              <li className={`page-item ${pagina === 1 ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => ir(pagina - 1)}>
                  «
                </button>
              </li>

              {paginasVisibles.map((p) => (
                <li key={p} className={`page-item ${p === pagina ? "active" : ""}`}>
                  <button className="page-link" onClick={() => ir(p)}>
                    {p}
                  </button>
                </li>
              ))}

              <li className={`page-item ${pagina === totalPaginas ? "disabled" : ""}`}>
                <button className="page-link" onClick={() => ir(pagina + 1)}>
                  »
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}
    </div>
  );
}
