import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Almacen } from './lib/db'
import type { Categoria, Datos, Fila, Movimiento, Tabla } from './lib/types'
import { esCategoriaGMF, esGmfAutomatico, NOMBRE_GMF, pagaGMF, planGMF, planVacio } from './lib/gmf'
import { hoy, mesDe, nuevoId } from './lib/format'

interface Contexto {
  datos: Datos
  modo: Almacen['modo']
  agregar<T extends Tabla>(tabla: T, filas: Fila<T>[]): Promise<void>
  actualizar<T extends Tabla>(tabla: T, id: string, cambios: Partial<Fila<T>>): Promise<void>
  eliminar(tabla: Tabla, id: string): Promise<void>
  /** Registra (o corrige) el 4x1000 de todas las cuentas en un mes, también en meses pasados. */
  registrarGMF(mes: string): Promise<void>
  aviso(mensaje: string): void
}

const Ctx = createContext<Contexto | null>(null)

/** Cuenta y mes cuyo 4x1000 hay que revisar. */
interface Par {
  cuenta: string
  mes: string
}

const parDe = (m: Movimiento | undefined): Par[] => (m && m.medio_pago_id && !esGmfAutomatico(m) ? [{ cuenta: m.medio_pago_id, mes: mesDe(m.fecha) }] : [])

export function ProveedorDatos(props: { almacen: Almacen; inicial: Datos; aviso: (m: string) => void; children: ReactNode }) {
  const { almacen, aviso } = props
  const [datos, setDatos] = useState(props.inicial)
  // Copia siempre al día para encadenar cambios sin esperar a que React vuelva a pintar.
  const actual = useRef(props.inicial)

  const cambiar = useCallback((f: (d: Datos) => Datos) => {
    actual.current = f(actual.current)
    setDatos(actual.current)
  }, [])

  const conAviso = useCallback(
    async (accion: () => Promise<void>) => {
      try {
        await accion()
      } catch (e) {
        aviso(`No se pudo guardar: ${e instanceof Error ? e.message : String(e)}`)
        throw e
      }
    },
    [aviso],
  )

  const valor = useMemo<Contexto>(() => {
    // Operaciones básicas: guardan y actualizan el estado, sin tocar el 4x1000.
    async function insertar<T extends Tabla>(tabla: T, filas: Fila<T>[]) {
      if (!filas.length) return
      await almacen.insertar(tabla, filas)
      cambiar((d) => ({ ...d, [tabla]: [...d[tabla], ...filas] }))
    }
    async function modificar<T extends Tabla>(tabla: T, id: string, cambios: Partial<Fila<T>>) {
      await almacen.actualizar(tabla, id, cambios)
      cambiar((d) => ({ ...d, [tabla]: (d[tabla] as { id: string }[]).map((f) => (f.id === id ? { ...f, ...cambios } : f)) }))
    }
    async function borrar(tabla: Tabla, id: string) {
      await almacen.eliminar(tabla, id)
      cambiar((d) => ({ ...d, [tabla]: (d[tabla] as { id: string }[]).filter((f) => f.id !== id) }))
    }

    async function categoriaGMF(): Promise<string> {
      const existente = actual.current.categorias.find((c) => c.tipo === 'egreso' && esCategoriaGMF(c.nombre))
      if (existente) return existente.id
      const nueva: Categoria = { id: nuevoId(), nombre: NOMBRE_GMF, tipo: 'egreso', naturaleza: 'variable', activo: true }
      await insertar('categorias', [nueva])
      return nueva.id
    }

    /**
     * Deja al día el 4x1000 de cada cuenta y mes tocados. Solo desde el mes en curso, salvo que se
     * pida para meses pasados: esos se calcularían con la cuenta exenta de hoy, que pudo ser otra.
     */
    async function sincronizarGMF(pares: Par[], incluirPasados = false) {
      const mesActual = mesDe(hoy())
      const vistos = new Set<string>()
      for (const p of pares) {
        const clave = `${p.cuenta}:${p.mes}`
        if (vistos.has(clave) || (!incluirPasados && p.mes < mesActual)) continue
        vistos.add(clave)
        const existente = actual.current.categorias.find((c) => c.tipo === 'egreso' && esCategoriaGMF(c.nombre))?.id
        let plan = planGMF(actual.current, p.cuenta, p.mes, existente ?? '', nuevoId)
        if (planVacio(plan)) continue
        if (!existente && plan.crear.length) {
          const id = await categoriaGMF()
          plan = { ...plan, crear: plan.crear.map((m) => ({ ...m, categoria_id: id })) }
        }
        for (const id of plan.eliminar) await borrar('movimientos', id)
        for (const u of plan.actualizar) await modificar('movimientos', u.id, u.cambios)
        await insertar('movimientos', plan.crear)
      }
    }

    /** El movimiento ya quedó guardado: si el 4x1000 falla, se avisa sin deshacerlo. */
    async function conGMF(pares: Par[], incluirPasados = false) {
      try {
        await sincronizarGMF(pares, incluirPasados)
      } catch (e) {
        aviso(`Se guardó, pero no se pudo registrar el 4x1000: ${e instanceof Error ? e.message : String(e)}`)
      }
    }

    /** Al cambiar la cuenta exenta o el tipo de una cuenta, cambia el 4x1000 de todas en el mes. */
    const todasLasCuentas = (mes: string): Par[] => actual.current.medios_pago.filter(pagaGMF).map((m) => ({ cuenta: m.id, mes }))

    return {
      datos,
      modo: almacen.modo,
      aviso,
      agregar: (tabla, filas) =>
        conAviso(async () => {
          await insertar(tabla, filas)
          if (tabla === 'movimientos') await conGMF((filas as Movimiento[]).flatMap(parDe))
        }),
      actualizar: (tabla, id, cambios) =>
        conAviso(async () => {
          const antes = tabla === 'movimientos' ? actual.current.movimientos.find((m) => m.id === id) : undefined
          await modificar(tabla, id, cambios)
          if (tabla === 'movimientos') {
            const despues = actual.current.movimientos.find((m) => m.id === id)
            // Primero la cuenta y el mes de antes, luego los nuevos.
            await conGMF([...parDe(antes), ...parDe(despues)])
          } else if (tabla === 'medios_pago' && ('exenta_gmf' in cambios || 'tipo' in cambios)) {
            await conGMF(todasLasCuentas(mesDe(hoy())))
          }
        }),
      eliminar: (tabla, id) =>
        conAviso(async () => {
          if (tabla !== 'movimientos') return borrar(tabla, id)
          const antes = actual.current.movimientos.find((m) => m.id === id)
          // Sus cobros de 4x1000 se van con él (en la nube los borra la base de datos; aquí, el estado).
          for (const hijo of actual.current.movimientos.filter((m) => m.movimiento_origen_id === id)) await borrar('movimientos', hijo.id)
          await borrar('movimientos', id)
          await conGMF(parDe(antes))
        }),
      registrarGMF: (mes) => conAviso(() => sincronizarGMF(todasLasCuentas(mes), true)),
    }
  }, [datos, almacen, aviso, conAviso, cambiar])
  return <Ctx.Provider value={valor}>{props.children}</Ctx.Provider>
}

export function useDatos() {
  const c = useContext(Ctx)
  if (!c) throw new Error('useDatos fuera de ProveedorDatos')
  return c
}
