export default function Inicio({ irA, materialesBajoStock }) {
  return (
    <div>
      {materialesBajoStock.length > 0 && (
        <div className="alert-banner">
          ⚠️ {materialesBajoStock.length} material{materialesBajoStock.length > 1 ? 'es' : ''} con poco stock
        </div>
      )}

      <button className="big-button green" onClick={() => irA('entrada')}>
        <span className="icon">➕</span>
        <span>Registrar entrada de material</span>
      </button>

      <button className="big-button amber" onClick={() => irA('salida')}>
        <span className="icon">➖</span>
        <span>Registrar salida de material</span>
      </button>

      <button className="big-button blue" onClick={() => irA('inventario')}>
        <span className="icon">📋</span>
        <span>Ver inventario completo</span>
      </button>

      <button className="big-button blue" onClick={() => irA('movimientos')}>
        <span className="icon">🕒</span>
        <span>Ver historial de movimientos</span>
      </button>

      <button className="big-button red" onClick={() => irA('alertas')}>
        <span className="icon">⚠️</span>
        <span>Ver alertas de stock</span>
      </button>
    </div>
  )
}
