import './ficha.css'
import { VolverArriba } from './Accesos'
import './navegacion.css'
import PanelCompras from './PanelCompras'
import '../ronin.css'
import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { useTienda } from '../store/tienda'
import Navbar from './Navbar'
import Footer from './Footer'
import WhatsAppFab from './WhatsAppFab'

export default function TiendaLayout() {
  const { pathname } = useLocation()
  const estado = useTienda((s) => s.estado)
  const cargar = useTienda((s) => s.cargar)

  useEffect(() => {
    if (estado === 'idle') cargar()
  }, [estado, cargar])

  return (
    <div className="ronin flex min-h-screen flex-col">
      <Navbar />
      <main key={pathname} className="ronin-pagina flex-1">
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFab />
      <VolverArriba/>
      <PanelCompras />
    </div>
  )
}