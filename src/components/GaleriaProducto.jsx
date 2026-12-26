import { useState, useRef } from 'react'
import { desplazamiento } from '../store/explorar'

export default function GaleriaProducto({ producto, alternativa }) {
  const [indice, elegir] = useState(0)
  const [fallidas, marcar] = useState([])
  const [zoom, ampliar] = useState(false)
  const modal = useRef(null)
  const inicio = useRef(null)
  const gesto = useRef(false)
  const fotos = (producto.imagenes ?? []).filter((url) => url && !fallidas.includes(url))
  const n = fotos.length
  const pos = n ? indice % n : 0
  const foto = fotos[pos]
  const avanzar = (delta) => {
    ampliar(false)
    elegir((pos + delta + n) % n)
  }
  if (!foto) return alternativa
  const deslizar = {
    onTouchStart: (e) => {
      inicio.current = e.touches.length === 1 ? e.touches[0] : null
      gesto.current = false
    },
    onTouchEnd: (e) => {
      const delta = desplazamiento(inicio.current, e.changedTouches[0])
      inicio.current = null
      if (delta && n > 1) {
        gesto.current = true
        avanzar(delta)
      }
    },
    onTouchCancel: () => {
      inicio.current = null
    },
  }
  const flechas = n > 1 && (
    <>
      <button className="rn-anterior" aria-label="Foto anterior" onClick={() => avanzar(-1)}>
        ‹
      </button>
      <button className="rn-siguiente" aria-label="Foto siguiente" onClick={() => avanzar(1)}>
        ›
      </button>
    </>
  )
  return (
    <div className="rn-galeria">
      <div className="rn-foto">
        <button
          aria-label="Ampliar fotografía"
          aria-haspopup="dialog"
          {...deslizar}
          onPointerDown={() => {
            gesto.current = false
          }}
          onClick={() => {
            if (!gesto.current) modal.current.showModal()
            gesto.current = false
          }}
        >
          <img
            key={foto}
            src={foto}
            alt={producto.nombre}
            fetchPriority="high"
            onError={() => marcar((prev) => [...prev, foto])}
          />
          <span>＋ Ampliar</span>
        </button>
        {flechas}
        {n > 1 && (
          <small aria-live="polite">
            {pos + 1} / {n}
          </small>
        )}
      </div>
      {n > 1 && (
        <div className="rn-miniaturas">
          {fotos.map((src, i) => (
            <button
              key={src}
              aria-pressed={pos === i}
              aria-label={'Ver foto ' + (i + 1)}
              onClick={() => elegir(i)}
            >
              <img src={src} loading="lazy" alt="" />
            </button>
          ))}
        </div>
      )}
      <dialog
        className="rn-zoom"
        ref={modal}
        onKeyDown={(e) => {
          if (e.key === 'ArrowRight') avanzar(1)
          if (e.key === 'ArrowLeft') avanzar(-1)
        }}
        aria-label={'Fotos de ' + producto.nombre}
        onClose={() => ampliar(false)}
      >
        <div className="flex items-center justify-between gap-3 p-3">
          <span aria-live="polite">
            {pos + 1} / {n}
          </span>
          <button onClick={() => ampliar(!zoom)}>{zoom ? 'Ajustar' : 'Ampliar 2×'}</button>
          <button onClick={() => modal.current.close()} aria-label="Cerrar galería">
            Cerrar ×
          </button>
        </div>
        <div key={foto + zoom} className="rn-lienzo" {...(zoom ? {} : deslizar)}>
          <img src={foto} alt={producto.nombre} className={zoom ? 'rn-doble' : ''} />
        </div>
        {flechas}
      </dialog>
    </div>
  )
}
