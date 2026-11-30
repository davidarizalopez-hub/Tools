import { describe, expect, it, vi } from 'vitest'
import { aPesos, eurUsd, formatoMoneda, leerMonto, tasaDelDia, trm } from './monedas'

/** Respuesta falsa de fetch para cada URL que contenga la clave. */
function buscarFalso(respuestas: Record<string, unknown>, status = 200) {
  return vi.fn(async (url: string) => {
    const clave = Object.keys(respuestas).find((k) => url.includes(k))
    return { ok: status === 200, status, json: async () => (clave ? respuestas[clave] : []) }
  })
}

describe('leerMonto', () => {
  it('lee decimales con coma o con punto', () => {
    expect(leerMonto('25,50')).toBe(25.5)
    expect(leerMonto('25.50')).toBe(25.5)
    expect(leerMonto('US$ 5,5')).toBe(5.5)
    expect(leerMonto('0,99')).toBe(0.99)
  })

  it('entiende los separadores de miles', () => {
    expect(leerMonto('1.250')).toBe(1250)
    expect(leerMonto('1.250.000')).toBe(1250000)
    expect(leerMonto('1.250,75')).toBe(1250.75)
    expect(leerMonto('1,250.75')).toBe(1250.75)
    expect(leerMonto('3.498,46')).toBe(3498.46)
  })

  it('devuelve 0 si no hay número', () => {
    expect(leerMonto('')).toBe(0)
    expect(leerMonto('abc')).toBe(0)
    expect(leerMonto(',')).toBe(0)
  })
})

describe('conversión', () => {
  it('pasa a pesos redondeando', () => {
    expect(aPesos(25.5, 3498.46)).toBe(89211)
  })

  it('formatea cada moneda', () => {
    expect(formatoMoneda(1250.5, 'USD')).toBe('US$ 1.250,50')
    expect(formatoMoneda(25, 'EUR')).toBe('€ 25,00')
    expect(formatoMoneda(89211, 'COP').replace(/\s/g, ' ')).toBe('$ 89.211')
  })
})

describe('tasas', () => {
  it('lee la TRM vigente en la fecha', async () => {
    const buscar = buscarFalso({ 'datos.gov.co': [{ valor: '3498.46', unidad: 'COP' }] })
    expect(await trm('2026-11-29', buscar)).toBe(3498.46)
    const url = decodeURIComponent(buscar.mock.calls[0][0]).replace(/\+/g, ' ')
    expect(url).toContain("vigenciadesde <= '2026-11-29T00:00:00' AND vigenciahasta >= '2026-11-29T00:00:00'")
  })

  it('falla con un mensaje claro si no hay TRM o la fecha es inválida', async () => {
    await expect(trm('2026-11-29', buscarFalso({ 'datos.gov.co': [] }))).rejects.toThrow('Aún no hay TRM')
    await expect(trm('2026-11-29', buscarFalso({}, 503))).rejects.toThrow('(503)')
    await expect(trm("2026-11-29' OR 1=1", buscarFalso({}))).rejects.toThrow('Fecha inválida')
  })

  it('lee los dólares por euro', async () => {
    expect(await eurUsd('2026-11-27', buscarFalso({ frankfurter: { rates: { USD: 1.0957 } } }))).toBe(1.0957)
  })

  it('el dólar usa la TRM y el euro TRM × EUR/USD; luego usa la guardada', async () => {
    const buscar = buscarFalso({ 'datos.gov.co': [{ valor: '3498.46' }], frankfurter: { rates: { USD: 1.0957 } } })
    const usd = await tasaDelDia('USD', '2026-11-28', buscar)
    expect(usd.tasa).toBe(3498.46)
    const eur = await tasaDelDia('EUR', '2026-11-28', buscar)
    expect(eur.tasa).toBe(Math.round(3498.46 * 1.0957 * 100) / 100)
    expect(eur.detalle).toContain('BCE')
    const llamadas = buscar.mock.calls.length
    await tasaDelDia('EUR', '2026-11-28', buscar)
    expect(buscar.mock.calls.length).toBe(llamadas)
  })
})
