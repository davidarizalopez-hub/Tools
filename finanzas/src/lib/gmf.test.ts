import { describe, expect, it } from 'vitest'
import { debitosDelMes, gmfAnotado, gmfDelMes, mesesParaAnalizar, planGMF, planVacio, recomendarExenta, topeBajoMonto, topeExenta, uvtDe } from './gmf'
import { pesos } from './format'
import { datosVacios, type Categoria, type Datos, type MedioPago, type Movimiento } from './types'

const medio = (id: string, tipo: MedioPago['tipo'], exenta = false): MedioPago => ({ id, nombre: id, tipo, saldo_inicial: 0, activo: true, exenta_gmf: exenta })
const cat = (id: string, nombre: string): Categoria => ({ id, nombre, tipo: 'egreso', naturaleza: 'variable', activo: true })

let n = 0
const mov = (m: Partial<Movimiento>): Movimiento => ({
  id: `m${++n}`,
  tipo: 'egreso',
  fecha: '2026-10-10',
  valor: 1_000_000,
  medio_pago_id: 'banco',
  medio_destino_id: null,
  categoria_id: 'comida',
  cliente_id: null,
  compromiso_id: null,
  proveedor: null,
  descripcion: null,
  cuotas: 1,
  comentarios: null,
  origen: 'manual',
  ...m,
})

const datos = (movimientos: Movimiento[], exenta: string | null = null): Datos => ({
  ...datosVacios(),
  medios_pago: [medio('banco', 'ahorros', exenta === 'banco'), medio('nomina', 'ahorros', exenta === 'nomina'), medio('nequi', 'billetera', exenta === 'nequi'), medio('tdc', 'tarjeta_credito'), medio('efectivo', 'efectivo')],
  categorias: [cat('comida', 'Comida'), cat('gmf', 'Gravamen financiero (4x1000)')],
  movimientos,
})

describe('UVT y topes', () => {
  it('usa la UVT de 2026 y la más reciente para años sin valor', () => {
    expect(uvtDe('2026-03')).toBe(52_374)
    expect(uvtDe('2025-12')).toBe(49_799)
    expect(uvtDe('2027-01')).toBe(52_374)
    expect(uvtDe('2020-01')).toBe(47_065)
    expect(topeExenta('2026-01')).toBe(18_330_900)
    expect(topeBajoMonto('2026-01')).toBe(3_404_310)
  })
})

describe('debitosDelMes', () => {
  it('suma gastos y transferencias que salen de cuentas; no ingresos, tarjeta ni el 4x1000 anotado', () => {
    const d = debitosDelMes(
      datos([
        mov({}),
        mov({ tipo: 'transferencia', valor: 500_000, categoria_id: null, medio_destino_id: 'tdc' }),
        mov({ tipo: 'ingreso', valor: 9_000_000, categoria_id: null }),
        mov({ medio_pago_id: 'tdc', valor: 300_000 }),
        mov({ medio_pago_id: 'efectivo', valor: 20_000 }),
        mov({ categoria_id: 'gmf', valor: 6_000 }),
        mov({ fecha: '2026-09-30', valor: 777 }),
      ]),
      '2026-10',
    )
    expect([...d.entries()]).toEqual([['banco', 1_500_000]])
  })
})

describe('gmfDelMes', () => {
  it('cobra 0,4 % en cuentas no exentas', () => {
    const r = gmfDelMes(datos([mov({ valor: 2_000_000 })]), '2026-10')
    expect(r.total).toBe(8_000)
    expect(r.cuentas[0]).toMatchObject({ debitos: 2_000_000, tope: 0, gmf: 8_000 })
  })

  it('la cuenta exenta solo paga lo que pasa de 350 UVT', () => {
    expect(gmfDelMes(datos([mov({ valor: 2_000_000 })], 'banco'), '2026-10').total).toBe(0)
    expect(gmfDelMes(datos([mov({ valor: 20_000_000 })], 'banco'), '2026-10').total).toBe(Math.round((20_000_000 - 18_330_900) * 0.004))
  })

  it('las billeteras de bajo monto no pagan los primeros 65 UVT', () => {
    expect(gmfDelMes(datos([mov({ medio_pago_id: 'nequi', valor: 3_000_000 })]), '2026-10').total).toBe(0)
    expect(gmfDelMes(datos([mov({ medio_pago_id: 'nequi', valor: 4_000_000 })]), '2026-10').total).toBe(Math.round((4_000_000 - 3_404_310) * 0.004))
  })

  it('cuenta el 4x1000 que el usuario anotó como gasto', () => {
    expect(gmfAnotado(datos([mov({ categoria_id: 'gmf', valor: 6_000 }), mov({})]), '2026-10')).toBe(6_000)
  })
})

describe('recomendarExenta', () => {
  const movs = [
    mov({ medio_pago_id: 'nomina', valor: 7_000_000, fecha: '2026-09-15' }),
    mov({ medio_pago_id: 'banco', valor: 3_000_000, fecha: '2026-09-20' }),
    mov({ medio_pago_id: 'nomina', valor: 6_000_000 }),
    mov({ medio_pago_id: 'banco', valor: 4_000_000 }),
  ]

  it('recomienda la cuenta por la que sale más plata y calcula el ahorro anual', () => {
    const r = recomendarExenta(datos(movs, 'banco'), ['2026-10', '2026-09'])!
    expect(r.mejor.medio?.id).toBe('nomina')
    expect(r.actual.medio?.id).toBe('banco')
    // Con banco exenta paga la nómina: 13 M × 0,4 % = 52.000 en 2 meses → 312.000 al año
    expect(r.actual).toMatchObject({ total: 52_000, anual: 312_000 })
    // Con nómina exenta paga banco: 7 M × 0,4 % = 28.000 en 2 meses → 168.000 al año
    expect(r.mejor).toMatchObject({ total: 28_000, anual: 168_000 })
    expect(r.ahorroAnual).toBe(144_000)
    expect(r.escenarios.at(-1)!.medio).toBeNull()
  })

  it('ante un empate se queda con la cuenta marcada', () => {
    const r = recomendarExenta(datos([mov({ medio_pago_id: 'banco', valor: 100_000 })], 'nomina'), ['2026-10'])!
    expect(r.mejor.medio?.id).toBe('banco')
    const empate = recomendarExenta(datos([mov({ medio_pago_id: 'tdc', valor: 100_000 })], 'nomina'), ['2026-10'])
    expect(empate).toBeNull()
  })

  it('avisa los meses en que la cuenta exenta pasó el tope', () => {
    const r = recomendarExenta(datos([mov({ valor: 19_000_000 })], 'banco'), ['2026-10'])!
    expect(r.excesos).toEqual([{ mes: '2026-10', debitos: 19_000_000, tope: 18_330_900 }])
  })
})

describe('mesesParaAnalizar', () => {
  it('toma solo los meses con movimientos del último año, sin pasar del mes elegido', () => {
    const movs = ['2025-01-05', '2025-02-05', '2025-11-30', '2025-12-01', '2026-10-05', '2026-11-01', '2026-12-01'].map((fecha) => mov({ fecha }))
    expect(mesesParaAnalizar(datos(movs), '2026-11')).toEqual(['2026-11', '2026-10', '2025-12'])
  })
})

describe('planGMF (4x1000 automático)', () => {
  let k = 0
  const id = () => `g${++k}`
  /** Aplica un plan a los datos, como lo haría la app. */
  const aplicar = (d: Datos, plan: ReturnType<typeof planGMF>): Datos => ({
    ...d,
    movimientos: [
      ...d.movimientos
        .filter((m) => !plan.eliminar.includes(m.id))
        .map((m) => {
          const u = plan.actualizar.find((x) => x.id === m.id)
          return u ? { ...m, ...u.cambios } : m
        }),
      ...plan.crear,
    ],
  })

  it('cobra 0,4 % de cada salida de una cuenta que no es la exenta', () => {
    const d = datos([mov({ id: 'a', valor: 1_000_000 }), mov({ id: 'b', tipo: 'transferencia', categoria_id: null, valor: 500_000, medio_destino_id: 'tdc' })])
    const plan = planGMF(d, 'banco', '2026-10', 'gmf', id)
    expect(plan.crear.map((m) => [m.movimiento_origen_id, m.valor])).toEqual([
      ['a', 4_000],
      ['b', 2_000],
    ])
    expect(plan.crear[0]).toMatchObject({ tipo: 'egreso', medio_pago_id: 'banco', categoria_id: 'gmf', origen: 'automatico', fecha: '2026-10-10' })
  })

  it('en la cuenta exenta solo cobra lo que pasa del tope del mes, en orden de fecha', () => {
    // Registrados en desorden: el del día 20 primero.
    const d = datos(
      [
        mov({ id: 'tarde', fecha: '2026-12-20', valor: 10_000_000 }),
        mov({ id: 'temprano', fecha: '2026-12-05', valor: 10_000_000 }),
        mov({ id: 'despues', fecha: '2026-12-28', valor: 1_000_000 }),
      ],
      'banco',
    )
    const plan = planGMF(d, 'banco', '2026-12', 'gmf', id)
    expect(plan.crear.map((m) => [m.movimiento_origen_id, m.valor])).toEqual([
      // 20 M − 18.330.900 = 1.669.100 → 6.676
      ['tarde', 6_676],
      ['despues', 4_000],
    ])
    expect(plan.crear[0].comentarios).toContain('8.330.900')
  })

  it('en una billetera de bajo monto solo cobra lo que pasa de 65 UVT', () => {
    const plan = planGMF(datos([mov({ medio_pago_id: 'nequi', valor: 4_000_000 })]), 'nequi', '2026-10', 'gmf', id)
    expect(plan.crear.map((m) => m.valor)).toEqual([Math.round((4_000_000 - 3_404_310) * 0.004)])
  })

  it('no cobra ingresos, tarjeta de crédito, efectivo ni el mismo 4x1000', () => {
    const d = datos([
      mov({ tipo: 'ingreso', categoria_id: null, valor: 9_000_000 }),
      mov({ medio_pago_id: 'tdc' }),
      mov({ medio_pago_id: 'efectivo' }),
      mov({ categoria_id: 'gmf', valor: 6_000 }),
    ])
    for (const cuenta of ['banco', 'tdc', 'efectivo']) expect(planVacio(planGMF(d, cuenta, '2026-10', 'gmf', id))).toBe(true)
  })

  it('no repite: si ya está al día no hace nada', () => {
    const d0 = datos([mov({ id: 'a', valor: 1_000_000 })])
    const d1 = aplicar(d0, planGMF(d0, 'banco', '2026-10', 'gmf', id))
    expect(planVacio(planGMF(d1, 'banco', '2026-10', 'gmf', id))).toBe(true)
  })

  it('actualiza el cobro si cambia el valor y lo borra si el movimiento desaparece', () => {
    const d0 = datos([mov({ id: 'a', valor: 1_000_000 })])
    const d1 = aplicar(d0, planGMF(d0, 'banco', '2026-10', 'gmf', id))
    const cobro = d1.movimientos.find((m) => m.movimiento_origen_id === 'a')!
    const d2 = { ...d1, movimientos: d1.movimientos.map((m) => (m.id === 'a' ? { ...m, valor: 2_000_000 } : m)) }
    expect(planGMF(d2, 'banco', '2026-10', 'gmf', id).actualizar).toEqual([{ id: cobro.id, cambios: { valor: 8_000, descripcion: `4x1000 de ${pesos(2_000_000)}` } }])
    const d3 = { ...d1, movimientos: d1.movimientos.filter((m) => m.id !== 'a') }
    expect(planGMF(d3, 'banco', '2026-10', 'gmf', id)).toEqual({ crear: [], actualizar: [], eliminar: [cobro.id] })
  })

  it('si el movimiento pasa a la cuenta exenta, el cobro desaparece de la cuenta anterior', () => {
    const d0 = datos([mov({ id: 'a', valor: 1_000_000 })], 'nomina')
    const d1 = aplicar(d0, planGMF(d0, 'banco', '2026-10', 'gmf', id))
    const d2 = { ...d1, movimientos: d1.movimientos.map((m) => (m.id === 'a' ? { ...m, medio_pago_id: 'nomina' } : m)) }
    // Primero la cuenta vieja, luego la nueva, como lo hace la app.
    const d3 = aplicar(d2, planGMF(d2, 'banco', '2026-10', 'gmf', id))
    const d4 = aplicar(d3, planGMF(d3, 'nomina', '2026-10', 'gmf', id))
    expect(d4.movimientos.filter((m) => m.origen === 'automatico')).toEqual([])
  })
})
