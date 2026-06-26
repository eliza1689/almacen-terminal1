import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabaseClient'

export function useAlmacen() {
  const [materiales, setMateriales] = useState([])
  const [movimientos, setMovimientos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState(null)

  const cargarDatos = useCallback(async () => {
    setError(null)
    const [resMat, resMov] = await Promise.all([
      supabase.from('materiales').select('*').order('nombre', { ascending: true }),
      supabase.from('movimientos').select('*').order('creado_en', { ascending: false }).limit(200),
    ])
    if (resMat.error) setError(resMat.error.message)
    else setMateriales(resMat.data || [])
    if (resMov.error) setError(resMov.error.message)
    else setMovimientos(resMov.data || [])
    setCargando(false)
  }, [])

  useEffect(() => {
    cargarDatos()

    const channel = supabase
      .channel('almacen-cambios')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'materiales' }, () => cargarDatos())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'movimientos' }, () => cargarDatos())
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [cargarDatos])

  const registrarMovimiento = useCallback(async ({ tipo, nombre, unidad, cantidad, stockMinimo, nota }) => {
    const nombreNormalizado = nombre.trim()
    const existente = materiales.find(
      (m) => m.nombre.toLowerCase() === nombreNormalizado.toLowerCase()
    )

    let materialId = existente?.id
    let cantidadActual = existente?.cantidad ?? 0

    if (tipo === 'SALIDA' && cantidad > cantidadActual) {
      throw new Error(
        `No hay suficiente stock de "${nombreNormalizado}". Disponible: ${cantidadActual} ${existente?.unidad ?? unidad}.`
      )
    }

    const nuevaCantidad = tipo === 'ENTRADA' ? cantidadActual + cantidad : cantidadActual - cantidad

    if (existente) {
      const { error: errUpdate } = await supabase
        .from('materiales')
        .update({
          cantidad: nuevaCantidad,
          unidad: unidad || existente.unidad,
          stock_minimo: stockMinimo ?? existente.stock_minimo,
        })
        .eq('id', existente.id)
      if (errUpdate) throw new Error(errUpdate.message)
    } else {
      const { data: nuevo, error: errInsert } = await supabase
        .from('materiales')
        .insert({
          nombre: nombreNormalizado,
          unidad,
          cantidad: nuevaCantidad,
          stock_minimo: stockMinimo,
        })
        .select()
        .single()
      if (errInsert) throw new Error(errInsert.message)
      materialId = nuevo.id
    }

    const { error: errMov } = await supabase.from('movimientos').insert({
      material_id: materialId,
      material_nombre: nombreNormalizado,
      tipo,
      cantidad,
      unidad,
      nota: nota || null,
    })
    if (errMov) throw new Error(errMov.message)

    await cargarDatos()

    const minimoFinal = stockMinimo ?? existente?.stock_minimo
    const quedoBajo = minimoFinal != null && nuevaCantidad <= minimoFinal

    return { nuevaCantidad, quedoBajo, minimoFinal }
  }, [materiales, cargarDatos])

  const materialesBajoStock = materiales.filter(
    (m) => m.stock_minimo != null && m.cantidad <= m.stock_minimo
  )

  return {
    materiales,
    movimientos,
    cargando,
    error,
    materialesBajoStock,
    registrarMovimiento,
    recargar: cargarDatos,
  }
}
