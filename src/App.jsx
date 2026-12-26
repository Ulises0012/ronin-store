import { lazy, Suspense } from 'react'
import Favoritos from './pages/Favoritos'
import { Routes, Route } from 'react-router-dom'
import ScrollToTop from './components/ScrollToTop'
import TiendaLayout from './components/TiendaLayout'
import Home from './pages/Home'
import Catalogo from './pages/Catalogo'
import Producto from './pages/Producto'
import Carrito from './pages/Carrito'
import Personalizar from './pages/Personalizar'
import Preguntas from './pages/Preguntas'
import Contacto from './pages/Contacto'
import NotFound from './pages/NotFound'
const Login = lazy(() => import('./admin/Login'))
const AdminLayout = lazy(() => import('./admin/AdminLayout'))
const Productos = lazy(() => import('./admin/Productos'))
const ProductoForm = lazy(() => import('./admin/ProductoForm'))
const Categorias = lazy(() => import('./admin/Categorias'))
const Subcategorias = lazy(() => import('./admin/Subcategorias'))
const Pedidos = lazy(() => import('./admin/Pedidos'))
const Zonas = lazy(() => import('./admin/Zonas'))

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Suspense
        fallback={
          <p role="status" className="p-8">
            Cargando…
          </p>
        }
      >
        <Routes>
          <Route element={<TiendaLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/catalogo" element={<Catalogo />} />
            <Route path="/producto/:id" element={<Producto />} />
            <Route path="/favoritos" element={<Favoritos />} />
            <Route path="/carrito" element={<Carrito />} />
            <Route path="/personalizar" element={<Personalizar />} />
            <Route path="/preguntas" element={<Preguntas />} />
            <Route path="/contacto" element={<Contacto />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="/admin/login" element={<Login />} />
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Productos />} />
            <Route path="productos/nuevo" element={<ProductoForm />} />
            <Route path="productos/:id" element={<ProductoForm />} />
            <Route path="categorias" element={<Categorias />} />
            <Route path="subcategorias" element={<Subcategorias />} />
            <Route path="pedidos" element={<Pedidos />} />
            <Route path="zonas" element={<Zonas />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  )
}
