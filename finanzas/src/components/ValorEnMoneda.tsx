import { useEffect, useState } from 'react'
import { SIMBOLO, tasaDelDia, type MonedaExtranjera, type TasaDelDia } from '../lib/monedas'
import { fechaLarga, pesos } from '../lib/format'

export interface ConsultaTasa {
  cargando: boolean
  tasa: TasaDelDia | null
  error: string | null
}

/** Consulta la tasa del día (TRM o euro) para la fecha del movimiento. Con `moneda` null no consulta. */
export function useTasaDelDia(moneda: MonedaExtranjera | null, fecha: string): ConsultaTasa {
  const [resultado, setResultado] = useState<{ clave: string; tasa?: TasaDelDia; error?: string } | null>(null)
  const clave = moneda ? `${moneda}:${fecha}` : null

  useEffect(() => {
    if (!moneda) return
    let vigente = true
    tasaDelDia(moneda, fecha)
      .then((tasa) => vigente && setResultado({ clave: `${moneda}:${fecha}`, tasa }))
      .catch((e) => vigente && setResultado({ clave: `${moneda}:${fecha}`, error: e instanceof Error ? e.message : String(e) }))
    return () => {
      vigente = false
    }
  }, [moneda, fecha])

  // Solo sirve el resultado de la moneda y la fecha que están elegidas ahora.
  const actual = resultado && resultado.clave === clave ? resultado : null
  return { cargando: !!clave && !actual, tasa: actual?.tasa ?? null, error: actual?.error ?? null }
}

const NOMBRE: Record<MonedaExtranjera, string> = { USD: 'dólares', EUR: 'euros' }

/** Valor escrito en dólares o euros, con la tasa del día y lo que queda guardado en pesos. */
export function ValorEnMoneda(props: {
  moneda: MonedaExtranjera
  fecha: string
  monto: string
  onMonto: (texto: string) => void
  /** Tasa que se ve en el campo: la del día o la que el usuario escribió. */
  tasaTexto: string
  onTasa: (texto: string) => void
  tasaManual: boolean
  onUsarTasaDelDia: () => void
  consulta: ConsultaTasa
  enPesos: number
  autoFocus?: boolean
}) {
  const { moneda, fecha, consulta, tasaManual } = props
  const nombreTasa = moneda === 'USD' ? 'TRM' : 'tasa del euro'
  return (
    <>
      <label className="campo campo-valor-grande">
        <span>Valor en {NOMBRE[moneda]}</span>
        <div className="campo-valor">
          <span aria-hidden="true">{SIMBOLO[moneda]}</span>
          <input inputMode="decimal" autoFocus={props.autoFocus} placeholder="0,00" value={props.monto} onChange={(e) => props.onMonto(e.target.value)} />
        </div>
      </label>
      <div className="conversion">
        <label className="campo">
          <span>
            {moneda === 'USD' ? 'TRM' : 'Tasa del euro'} (pesos por 1 {moneda})
          </span>
          <input inputMode="decimal" value={props.tasaTexto} placeholder={consulta.cargando && !tasaManual ? 'Consultando…' : '0,00'} onChange={(e) => props.onTasa(e.target.value)} />
        </label>
        <p className="ayuda">
          {tasaManual ? (
            <>
              Escribiste la tasa a mano.{' '}
              <button type="button" className="btn-texto" onClick={props.onUsarTasaDelDia}>
                Usar la {nombreTasa} del {fechaLarga(fecha)}
              </button>
            </>
          ) : consulta.cargando ? (
            `Consultando la ${nombreTasa} del ${fechaLarga(fecha)}…`
          ) : consulta.error ? (
            `${consulta.error}. Escribe la tasa a mano.`
          ) : (
            consulta.tasa?.detalle
          )}
        </p>
        <p className="equivale">
          Se guarda como <strong>{pesos(props.enPesos)}</strong>
        </p>
      </div>
    </>
  )
}
