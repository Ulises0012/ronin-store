import { useEffect } from 'react'
import { useAviso } from '../store/compras'

export default function Aviso() {
  const { mensaje, limpiar } = useAviso()
  useEffect(() => {
    if (!mensaje) return
    const timer = setTimeout(limpiar, 2400)
    return () => clearTimeout(timer)
  }, [mensaje, limpiar])
  return (
    <div className="rn-aviso" role="status" aria-live="polite">
      {mensaje && <span key={mensaje.texto}>✓ {mensaje.texto}</span>}
    </div>
  )
}
