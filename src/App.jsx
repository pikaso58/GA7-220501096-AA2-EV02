import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navegacion from './plantilla/Navegacion'
import ListadoTrabajador from './trabajador/ListadoTrabajador'
import AgregarTrabajador from './trabajador/AgregarTrabajador'
import EditarTrabajador from './trabajador/EditarTrabajador'

function App() {
  return (
    <BrowserRouter>
      <Navegacion />
      <Routes>
        <Route path="/" element={<ListadoTrabajador />} />
        <Route path="/agregar" element={<AgregarTrabajador />} />
        <Route path="/editar/:idTrabajador" element={<EditarTrabajador />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
