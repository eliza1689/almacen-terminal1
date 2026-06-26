import { useState } from 'react'

export default function Registrar({ tipoInicial, materiales, registrarMovimiento }) {
  const [tipo, setTipo] = useState(tipoInicial || 'ENTRADA')
  const [nombre, setNombre] = useState('')
  const [unidad, setUnidad] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [stockMinimo, setStockMinimo] = useState('')
  const [nota, setNota] = useState('')
  const [mensaje, setMensaje] = useState(null)
  const [enviando, setEnviando] = useState(false)

  const limpiarFormulario = () => {
    setNombre('')
    setUnidad('')
    setCantidad('')
    setStockMinimo('')
    setNota('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMensaje(null)

    const nombreLimpio = nombre.trim()
    const unidadLimpia = unidad.trim()
    const cantidadNum = parseFloat(cantidad)
    const minimoNum = stockMinimo.trim() === '' ? null : parseFloat(stockMinimo)

    if (!nombreLimpio) {
      setMensaje({ tipo: 'error', texto: 'Falta escribir el nombre del material.' })
      return
    }
    if (!unidadLimpia) {
      setMensaje({ tipo: 'error', texto: 'Falta escribir la unidad (ej. pza, mt, caja).' })
      return
    }
    if (isNaN(cantidadNum) || cantidadNum <= 0) {
      setMensaje({ tipo: 'error', texto: 'La cantidad debe ser un número mayor a 0.' })
      return
    }
    if (stockMinimo.trim() !== '' && isNaN(minimoNum)) {
      setMensaje({ tipo: 'error', texto: 'El stock mínimo debe ser un número.' })
      return
    }

    setEnviando(true)
    try {
      const resultado = await registrarMovimiento({
        tipo,
        nombre: nombreLimpio,
        unidad: unidadLimpia,
        cantidad: cantidadNum,
        stockMinimo: minimoNum,
        nota: nota.trim(),
      })

      setMensaje({
        tipo: 'ok',
        texto: `Movimiento guardado: ${tipo === 'ENTRADA' ? 'entrada' : 'salida'} de ${cantidadNum} ${unidadLimpia} de "${nombreLimpio}".`,
      })
      limpiarFormulario()

      if (resultado.quedoBajo) {
        setTimeout(() => {
          setMensaje({
            tipo: 'error',
            texto: `Atención: "${nombreLimpio}" quedó con stock bajo (${resultado.nuevaCantidad} ${unidadLimpia}).`,
          })
        }, 1200)
      }
    } catch (err) {
      setMensaje({ tipo: 'error', texto: err.message })
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <div className="toggle-tipo">
        <button
          type="button"
          className={tipo === 'ENTRADA' ? 'active entrada' : ''}
          onClick={() => setTipo('ENTRADA')}
        >
          Entrada
        </button>
        <button
          type="button"
          className={tipo === 'SALIDA' ? 'active salida' : ''}
          onClick={() => setTipo('SALIDA')}
        >
          Salida
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label>Material</label>
          <div className="hint">Escribe o elige el nombre del material</div>
          <input
            type="text"
            list="lista-materiales"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Conduit 1/2 pulgada"
          />
          <datalist id="lista-materiales">
            {materiales.map((m) => (
              <option key={m.id} value={m.nombre} />
            ))}
          </datalist>
        </div>

        <div className="field">
          <label>Unidad</label>
          <div className="hint">Ej. pza, mt, caja, rollo</div>
          <input type="text" value={unidad} onChange={(e) => setUnidad(e.target.value)} />
        </div>

        <div className="field">
          <label>Cantidad</label>
          <div className="hint">Ej. 25</div>
          <input
            type="number"
            inputMode="decimal"
            value={cantidad}
            onChange={(e) => setCantidad(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Stock mínimo (opcional)</label>
          <div className="hint">Solo para materiales nuevos</div>
          <input
            type="number"
            inputMode="decimal"
            value={stockMinimo}
            onChange={(e) => setStockMinimo(e.target.value)}
          />
        </div>

        <div className="field">
          <label>Nota (quién retira / para qué área)</label>
          <div className="hint">Opcional</div>
          <input type="text" value={nota} onChange={(e) => setNota(e.target.value)} />
        </div>

        <button type="submit" className="submit-button" disabled={enviando}>
          {enviando ? 'Guardando...' : '✔ Guardar movimiento'}
        </button>
      </form>

      {mensaje && (
        <div className={`message-box ${mensaje.tipo === 'ok' ? 'ok' : 'error'}`}>
          {mensaje.texto}
        </div>
      )}
    </div>
  )
}
