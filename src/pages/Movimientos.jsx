function formatFecha(ts) {
  const d = new Date(ts)
  return d.toLocaleString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
}

export default function Movimientos({ movimientos }) {
  return (
    <div>
      {movimientos.length === 0 ? (
        <div className="empty-state">Todavía no hay movimientos registrados.</div>
      ) : (
        movimientos.map((m) => (
          <div key={m.id} className={`mov-row ${m.tipo === 'SALIDA' ? 'salida' : ''}`}>
            <div className="top-line">
              <span>{m.material_nombre}</span>
              <span>
                {m.tipo === 'ENTRADA' ? '+' : '-'}
                {Number(m.cantidad).toLocaleString('es-MX', { maximumFractionDigits: 2 })} {m.unidad}
              </span>
            </div>
            <div className="meta">
              {formatFecha(m.creado_en)}
              {m.nota ? ` · ${m.nota}` : ''}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
