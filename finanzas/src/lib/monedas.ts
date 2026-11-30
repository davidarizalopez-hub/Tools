import { fechaLarga, pesos } from './format'

/**
 * Monedas en las que se puede escribir un gasto o un ingreso. El valor que se guarda y se suma
 * en las estadísticas siempre queda en pesos colombianos; de lo demás se guarda el monto original
 * y la tasa usada, como referencia.
 */
export type Moneda = 'COP' | 'USD' | 'EUR'
export type MonedaExtranjera = Exclude<Moneda, 'COP'>

export const MONEDAS: { valor: Moneda; etiqueta: string }[] = [
  { valor: 'COP', etiqueta: 'COP' },
  { valor: 'USD', etiqueta: 'USD' },
  { valor: 'EUR', etiqueta: 'EUR' },
]

export const SIMBOLO: Record<Moneda, string> = { COP: '$', USD: 'US$', EUR: '€' }

const dosDecimales = new Intl.NumberFormat('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** "US$ 1.250,50", "€ 25,00" o, en pesos, "$ 89.217". */
export const formatoMoneda = (n: number, moneda: Moneda) => (moneda === 'COP' ? pesos(n) : `${SIMBOLO[moneda]} ${dosDecimales.format(n)}`)

/** Número con coma decimal para mostrar en un campo: 3498.46 → "3.498,46". */
export const conDecimales = (n: number) => dosDecimales.format(n)

/**
 * Lee un monto escrito a mano, con o sin decimales: "25,50" y "25.50" → 25.5; "1.250,75" y
 * "1,250.75" → 1250.75; "1.250" → 1250 (punto de miles, como se escribe en Colombia).
 */
export function leerMonto(texto: string): number {
  const s = texto.replace(/[^\d.,]/g, '')
  if (!/\d/.test(s)) return 0
  const coma = s.lastIndexOf(',')
  const punto = s.lastIndexOf('.')
  let limpio: string
  if (coma >= 0 && punto >= 0) {
    // Los dos signos: el último es el decimal.
    const decimal = coma > punto ? ',' : '.'
    const miles = decimal === ',' ? '.' : ','
    limpio = s.split(miles).join('').replace(decimal, '.')
  } else if (coma >= 0 || punto >= 0) {
    const signo = coma >= 0 ? ',' : '.'
    const partes = s.split(signo)
    // Un solo signo seguido de 1 o 2 cifras es decimal; si se repite o lo siguen 3 cifras, es de miles.
    limpio = partes.length === 2 && partes[1].length > 0 && partes[1].length <= 2 ? `${partes[0]}.${partes[1]}` : partes.join('')
  } else limpio = s
  const n = Number.parseFloat(limpio)
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0
}

/** Pesos que corresponden a un monto en otra moneda. */
export const aPesos = (monto: number, tasa: number) => Math.round(monto * tasa)

export interface TasaDelDia {
  moneda: MonedaExtranjera
  /** Fecha del movimiento para la que se pidió la tasa (AAAA-MM-DD). */
  fecha: string
  /** Pesos por una unidad de la moneda. */
  tasa: number
  /** De dónde salió, para mostrarlo debajo del campo. */
  detalle: string
}

/** TRM oficial (Superintendencia Financiera), publicada en datos.gov.co. */
const URL_TRM = 'https://www.datos.gov.co/resource/32sa-8pi3.json'
/** Tasas de referencia del Banco Central Europeo, vía Frankfurter. */
const URL_BCE = 'https://api.frankfurter.dev/v1'

type Buscar = (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>

const esFecha = (f: string) => /^\d{4}-\d{2}-\d{2}$/.test(f)

/** Pesos por dólar vigentes en esa fecha (los fines de semana y festivos rige la del día hábil anterior). */
export async function trm(fecha: string, buscar: Buscar = fetch): Promise<number> {
  if (!esFecha(fecha)) throw new Error('Fecha inválida')
  const dia = `${fecha}T00:00:00`
  const params = new URLSearchParams({ $where: `vigenciadesde <= '${dia}' AND vigenciahasta >= '${dia}'`, $limit: '1' })
  const r = await buscar(`${URL_TRM}?${params}`)
  if (!r.ok) throw new Error(`La consulta de la TRM falló (${r.status})`)
  const filas = (await r.json()) as { valor?: string }[]
  const valor = Number(filas?.[0]?.valor)
  if (!(valor > 0)) throw new Error(`Aún no hay TRM publicada para el ${fechaLarga(fecha)}`)
  return valor
}

/** Dólares por euro en esa fecha (Banco Central Europeo; si es fin de semana, la del último día hábil). */
export async function eurUsd(fecha: string, buscar: Buscar = fetch): Promise<number> {
  if (!esFecha(fecha)) throw new Error('Fecha inválida')
  const r = await buscar(`${URL_BCE}/${fecha}?base=EUR&symbols=USD`)
  if (!r.ok) throw new Error(`La consulta del euro falló (${r.status})`)
  const valor = Number(((await r.json()) as { rates?: { USD?: number } })?.rates?.USD)
  if (!(valor > 0)) throw new Error(`No hay tasa del euro para el ${fechaLarga(fecha)}`)
  return valor
}

const CLAVE = 'finanzas:tasas-de-cambio'
const memoria = new Map<string, TasaDelDia>()

function guardada(clave: string): TasaDelDia | undefined {
  if (memoria.has(clave)) return memoria.get(clave)
  try {
    const t = (JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Record<string, TasaDelDia>)[clave]
    if (t) memoria.set(clave, t)
    return t
  } catch {
    return undefined
  }
}

function guardar(clave: string, t: TasaDelDia) {
  memoria.set(clave, t)
  try {
    const todo = JSON.parse(localStorage.getItem(CLAVE) ?? '{}') as Record<string, TasaDelDia>
    todo[clave] = t
    localStorage.setItem(CLAVE, JSON.stringify(todo))
  } catch {
    // sin almacenamiento se vuelve a consultar la próxima vez
  }
}

/**
 * Pesos por una unidad de la moneda en la fecha del movimiento. El dólar usa la TRM; el euro no
 * tiene TRM oficial, así que se calcula como TRM × dólares por euro del Banco Central Europeo.
 */
export async function tasaDelDia(moneda: MonedaExtranjera, fecha: string, buscar: Buscar = fetch): Promise<TasaDelDia> {
  const clave = `${moneda}:${fecha}`
  const ya = guardada(clave)
  if (ya) return ya
  const dolar = await trm(fecha, buscar)
  let t: TasaDelDia
  if (moneda === 'USD') t = { moneda, fecha, tasa: dolar, detalle: `TRM oficial del ${fechaLarga(fecha)}` }
  else {
    const usd = await eurUsd(fecha, buscar)
    t = { moneda, fecha, tasa: Math.round(dolar * usd * 100) / 100, detalle: `TRM ${conDecimales(dolar)} × ${usd} dólares por euro (BCE)` }
  }
  guardar(clave, t)
  return t
}
