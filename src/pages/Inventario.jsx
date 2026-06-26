import { useState } from 'react'

export default function Inventario({ materiales }) {
  const [busqueda, setBusqueda] = useState('')

  const filtrados = materiales.filter((m) =>
    m.nombre.toLowerCase().includes(busqueda.toLowerCase())
  )

  return (
    <div>
      <input
        type="text"
        className="search-input"
        placeholder="Buscar material..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      {filtrados.length === 0 ? (
        <div className="empty-state">
          {materiales.length === 0 ? 'Todavía no hay materiales registrados.' : 'Sin resultados.'}
        </div>
      ) : (
        filtrados.map((m) => {
          const low = m.stock_minimo != null && m.cantidad <= m.stock_minimo
          return (
            <div key={m.id} className={`material-row ${low ? 'low' : ''}`}>
              <span className="name">{m.nombre}</span>
              <span className="qty">
                {Number(m.cantidad).toLocaleString('es-MX', { maximumFractionDigits: 2 })} {m.unidad}
              </span>
            </div>
          )
        })
      )}
    </div>
  )
}
