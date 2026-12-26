import { useState } from 'react'
import { Link } from 'react-router-dom'
import { formatPrecio } from '../utils/format'

export default function Portada({ productos }) {
  const [posicion, mover] = useState(0)
  const [fallidas, excluir] = useState([])
  const fotos = productos.filter(p => p.imagenes?.[0] && !fallidas.includes(p.imagenes[0])).slice(0, 6)
  const indice = posicion % (fotos.length || 1)
  const actual = fotos[indice]
  return (
    <section className="ronin-portada">
      <div className="ronin-interior">
        <div>
          <p className="ronin-origen">Soyapango &nbsp; / &nbsp; El Salvador</p>
          <h1>Regala<br/><em>a tu estilo.</em></h1>
          <p className="ronin-intro">De tu anime favorito a una taza con tu diseño. Encuentra un regalo o crea el tuyo con nosotros.</p>
          <div className="ronin-enlaces">
            <Link to="/catalogo" className="rounded-full">Ver catálogo <span aria-hidden="true">↗</span></Link>
            <Link to="/personalizar" className="rounded-full">Personalizar</Link>
          </div>
        </div>
        <div className="ronin-escena">
          {actual ? <div className="ronin-lamina">
            <Link to={'/producto/'+actual.id}>
              <img key={actual.imagenes[0]} src={actual.imagenes[0]} alt={actual.nombre}
                fetchPriority="high" onError={()=>excluir(prev=>[...prev,actual.imagenes[0]])}/>
              <div className="ronin-pie" aria-live="polite">
                <strong>{actual.nombre}</strong><b>{formatPrecio(actual.precio)}</b>
              </div>
            </Link>
            {fotos.length>1 && <div className="ronin-controles">
              <button aria-label="Producto anterior" onClick={()=>mover((indice+fotos.length-1)%fotos.length)}>←</button>
              <span>0{indice+1} / 0{fotos.length}</span>
              <button aria-label="Producto siguiente" onClick={()=>mover((indice+1)%fotos.length)}>→</button>
            </div>}
          </div> : <div className="ronin-sello" aria-hidden="true">RONIN<br/>STORE</div>}
          <svg aria-hidden="true" className="ronin-chispa" viewBox="0 0 100 100">
            {[0,45,90,135].map(a=><rect key={a} x="42" width="16" height="100" transform={'rotate('+a+' 50 50)'}/>)}
          </svg>
        </div>
      </div>
    </section>
  )
}
