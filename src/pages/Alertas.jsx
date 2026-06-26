export default function Alertas({ materialesBajoStock }) {
  return (
    <div>
      {materialesBajoStock.length === 0 ? (
        <div className="empty-state">
          ✅ No hay materiales con stock bajo en este momento. Todo está en orden.
        </div>
      ) : (
        <>
          <div className="section-title">
            {materialesBajoStock.length} material{materialesBajoStock.length > 1 ? 'es' : ''} con poco stock
          </div>
          {materialesBajoStock.map((m) => (
            <div key={m.id} className="material-row low">
              <span className="name">{m.nombre}</span>
              <span className="qty">
                {Number(m.cantidad).toLocaleString('es-MX', { maximumFractionDigits: 2 })} {m.unidad}
                {' '}(mín. {m.stock_minimo})
              </span>
            </div>
          ))}
        </>
      )}
    </div>
  )
}
