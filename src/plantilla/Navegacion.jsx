import { NavLink } from "react-router-dom";

export default function Navegacion() {
  return (
    <div className="app-header">
      <div className="container py-3 d-flex align-items-center justify-content-between">
        <NavLink to="/" className="text-decoration-none text-light">
          <div className="d-flex align-items-center gap-3">
            <img
              src="/logo.png"
              alt="GeoportalWeb"
              width="40"
              height="40"
              style={{ borderRadius: 10, objectFit: "cover" }}
            />
            <div>
              <div className="fw-semibold lh-1">GeoportalWeb</div>
              <div className="text-secondary small">Gestión de Trabajadores</div>
            </div>
          </div>
        </NavLink>

        <div className="d-flex gap-2">
          <NavLink to="/" className="btn btn-outline-light btn-sm">
            Lista
          </NavLink>
          <NavLink to="/agregar" className="btn btn-success btn-sm">
            + Agregar
          </NavLink>
        </div>
      </div>
    </div>
  );
}
