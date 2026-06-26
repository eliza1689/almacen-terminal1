import { useState, useEffect } from 'react'
import { useAlmacen } from './hooks/useAlmacen'
import Inicio from './pages/Inicio'
import Registrar from './pages/Registrar'
import Inventario from './pages/Inventario'
import Movimientos from './pages/Movimientos'
import Alertas from './pages/Alertas'

const TITULOS = {
  inicio: 'Almacén Terminal 1',
  entrada: 'Registrar entrada',
  salida: 'Registrar salida',
  inventario: 'Inventario completo',
  movimientos: 'Historial de movimientos',
  alertas: 'Alertas de stock',
}

export default function App() {
  const [pantalla, setPantalla] = useState('inicio')
  const [installPrompt, setInstallPrompt] = useState(null)
  const [showInstallBanner, setShowInstallBanner] = useState(false)

  const { materiales, movimientos, cargando, error, materialesBajoStock, registrarMovimiento } =
    useAlmacen()

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setInstallPrompt(e)
      setShowInstallBanner(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const instalarApp = async () => {
    if (!installPrompt) return
    installPrompt.prompt()
    await installPrompt.userChoice
    setShowInstallBanner(false)
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        {pantalla !== 'inicio' && (
          <button className="back-link" onClick={() => setPantalla('inicio')}>
            ← Regresar al inicio
          </button>
        )}
        <h1>{TITULOS[pantalla]}</h1>
        {pantalla === 'inicio' && <p>JAY Construcciones S.A. de C.V. · Contrato MXLC25-016</p>}
      </header>

      <div className="app-body">
        {showInstallBanner && (
          <div className="install-banner">
            <span>Instala esta app en tu celular para acceso rápido</span>
            <button onClick={instalarApp}>Instalar</button>
          </div>
        )}

        {error && <div className="message-box error">Error de conexión: {error}</div>}

        {cargando ? (
          <div className="spinner-text">Cargando datos del almacén...</div>
        ) : (
          <>
            {pantalla === 'inicio' && (
              <Inicio irA={setPantalla} materialesBajoStock={materialesBajoStock} />
            )}
            {pantalla === 'entrada' && (
              <Registrar
                tipoInicial="ENTRADA"
                materiales={materiales}
                registrarMovimiento={registrarMovimiento}
              />
            )}
            {pantalla === 'salida' && (
              <Registrar
                tipoInicial="SALIDA"
                materiales={materiales}
                registrarMovimiento={registrarMovimiento}
              />
            )}
            {pantalla === 'inventario' && <Inventario materiales={materiales} />}
            {pantalla === 'movimientos' && <Movimientos movimientos={movimientos} />}
            {pantalla === 'alertas' && <Alertas materialesBajoStock={materialesBajoStock} />}
          </>
        )}
      </div>
    </div>
  )
}
