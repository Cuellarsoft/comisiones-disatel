// Producto SPOT: monitoreo satelital con el equipo SPOT Trace (red Globalstar).
// Precios en dólares; el equivalente en bolivianos usa el tipo de cambio oficial del BCB del día.
// Textos tomados de la ficha del fabricante (findmespot.com) y adaptados para clientes en Bolivia.

export const SPOT_BASE = {
  equipoUsd: 160,      // SPOT Trace, se vende al inicio del contrato
  servicioAnualUsd: 360, // monitoreo satelital por equipo, pago anual adelantado
  tipoCambio: 11.81,   // respaldo si no se puede leer el BCB
  condiciones: [
    'El equipo SPOT Trace se vende al cliente, queda de su propiedad y se paga al inicio del contrato.',
    'El servicio de monitoreo satelital es anual y se paga por adelantado.',
    'El equipo usa pilas especiales AAA de litio que se deben cambiar periódicamente; su duración y el mantenimiento dependen del uso.',
    'Los precios están en dólares estadounidenses; se pueden pagar en bolivianos al tipo de cambio oficial del BCB del día de pago.',
    'Los montos en bolivianos de esta cotización usan el tipo de cambio oficial del BCB a la fecha de la cotización.',
  ],
}

export const SPOT = {
  nombre: 'SPOT Trace',
  servicio: 'Monitoreo Satelital SPOT',
  lema: 'Rastreo satelital donde no llega la señal de celular',
  intro:
    'SPOT Trace es un rastreador satelital compacto para proteger vehículos, maquinaria, embarcaciones y bienes de valor, y para saber dónde está su gente en el campo. Envía su ubicación por la red de satélites Globalstar, sin necesidad de señal de celular, y avisa por SMS o correo cuando el activo se mueve. La ubicación se ve casi en tiempo real en la plataforma SPOT desde el celular o la computadora.',
  beneficios: [
    'Funciona por satélite: no depende de la cobertura celular ni de un chip.',
    'Se instala en minutos, sin cables, con pilas o con alimentación del vehículo.',
    'Alertas al instante si el activo se mueve sin autorización.',
    'Resistente al agua y al polvo (IP67), para el campo, la obra y el río.',
    'También rastrea personas: vaqueros y trabajadores lo llevan en el sombrero, el cinturón o la montura.',
  ],
  funciones: [
    { titulo: 'Rastreo satelital', texto: 'Envía su posición GPS cada 5, 10, 30 o 60 minutos mientras se mueve; se ve en Google Maps.' },
    { titulo: 'Alerta de movimiento', texto: 'Su sensor detecta cuando el activo empieza a moverse y le avisa por SMS o correo.' },
    { titulo: 'Mensaje de estado', texto: 'Un aviso diario confirma que el activo sigue en su lugar y que el equipo funciona.' },
    { titulo: 'Aviso de apagado', texto: 'Le avisa si alguien apaga el equipo.' },
    { titulo: 'Batería baja', texto: 'Le avisa a tiempo para cambiar las pilas y no perder el rastreo.' },
    { titulo: 'Modo Dock', texto: 'Pensado para embarcaciones amarradas: evita falsas alarmas por el movimiento del agua.' },
  ],
  usos: [
    { foto: 'vehiculo', titulo: 'Vehículos y 4x4', texto: 'Camionetas y vehículos que trabajan en el campo o en rutas sin señal.' },
    { foto: 'bote', titulo: 'Embarcaciones', texto: 'Botes y lanchas en ríos y lagunas, con Modo Dock.' },
    { foto: 'moto', titulo: 'Maquinaria y carga', texto: 'Se fija en tractores, maquinaria de obra, remolques y contenedores.' },
    { foto: 'vaquero', titulo: 'Personas y vaqueros', texto: 'En el sombrero o la montura: sepa por dónde anda su gente.' },
  ],
  especificaciones: [
    ['Dimensiones', '6,83 × 5,13 × 2,14 cm'],
    ['Peso', '87,9 g'],
    ['Red', 'Satélites Globalstar + GPS'],
    ['Intervalos de rastreo', '5, 10, 30 o 60 minutos'],
    ['Resistencia', 'IP67 (sumergible 1 m por 30 min), MIL-STD-810F'],
    ['Temperatura de trabajo', '-30 °C a 60 °C'],
    ['Altitud de trabajo', '-100 m a 6.500 m'],
    ['Alimentación', 'Pilas especiales AAA de litio (incluidas), USB 5 V o cable CC 8–22 V opcional'],
  ],
  casoReal: {
    eyebrow: 'CASO REAL · RASTREO DE PERSONAS Y VAQUEROS',
    titulo: 'Sepa por dónde anda su gente en el campo',
    texto: 'El SPOT Trace también sirve para rastrear personas. En la estancia, el vaquero lo lleva en el sombrero y desde el celular se ve todo su recorrido del día, potrero por potrero, aunque en el campo no haya señal de celular.',
    fotos: [
      { foto: 'sombrero', texto: 'El SPOT Trace en el sombrero del vaquero' },
      { foto: 'recorrido', texto: 'Recorrido del vaquero en la app: cada punto es una posición' },
      { foto: 'app', texto: 'Posiciones y avisos, desde el celular' },
    ],
    puntos: [
      'Vea el recorrido de cada vaquero o trabajador durante el día.',
      'Sepa dónde está su gente si se demora o no vuelve a la hora.',
      'Funciona en todo el campo, sin señal de celular.',
      'Liviano (88 g) y resistente al agua: va en el sombrero, el cinturón o la montura.',
    ],
  },
  pilas: {
    titulo: 'Pilas y mantenimiento',
    texto: 'El SPOT Trace funciona con pilas especiales AAA de litio, que hay que cambiar periódicamente. El mantenimiento y el cambio de pilas dependen del uso: cuanto más tiempo se mueve el equipo, más posiciones envía y antes se gastan.',
    duracion: [
      ['Se mueve 8 horas al día', 'aprox. 1 mes'],
      ['Se mueve 1 hora al día', 'aprox. 5 meses'],
    ],
    nota: 'Duraciones aproximadas; varían con el intervalo de rastreo y la temperatura.',
  },
  incluye: [
    'Equipo SPOT Trace con pilas de litio, cable USB y guía rápida',
    'Activación y configuración del equipo por DISATEL',
    'Acceso a la plataforma SPOT (web y aplicación móvil)',
    'Alertas por SMS y correo',
    'Soporte técnico local en Santa Cruz',
  ],
}

const num = (v, d) => (v === '' || v == null || isNaN(Number(v)) ? d : Number(v))
const r2 = (n) => Math.round(n * 100) / 100

export function normalizarSpot(c) {
  const b = SPOT_BASE
  const s = c && typeof c === 'object' ? c : {}
  return {
    equipoUsd: Math.max(0, num(s.equipoUsd, b.equipoUsd)),
    servicioAnualUsd: Math.max(0, num(s.servicioAnualUsd, b.servicioAnualUsd)),
    tipoCambio: Math.max(0, num(s.tipoCambio, b.tipoCambio)),
    condiciones: Array.isArray(s.condiciones) ? s.condiciones.filter((x) => String(x).trim()) : b.condiciones,
  }
}

// Calcula la cotización SPOT: equipos (pago único) + servicio anual adelantado, en US$ y en Bs
export function cotizarSpot({ unidades, tc }, spotCfg, contratoMeses = 12) {
  const cfg = normalizarSpot(spotCfg)
  const n = Math.max(0, Math.floor(Number(unidades) || 0))
  const cambio = num(tc, cfg.tipoCambio) || cfg.tipoCambio
  const bs = (usd) => r2(usd * cambio)
  const linea = (concepto, cant, unit) => ({ concepto, cant, unit, total: r2(cant * unit), unitBs: bs(unit), totalBs: bs(cant * unit) })
  const equipos = linea('Equipo SPOT Trace (venta)', n, cfg.equipoUsd)
  const servicio = linea('Monitoreo satelital SPOT · 12 meses', n, cfg.servicioAnualUsd)
  const primerPago = r2(equipos.total + servicio.total)
  return {
    producto: 'spot', unidades: n, tc: cambio,
    equipos, servicio,
    totalEquiposUsd: equipos.total, anualUsd: servicio.total, primerPagoUsd: primerPago,
    totalEquiposBs: equipos.totalBs, anualBs: servicio.totalBs, primerPagoBs: bs(primerPago),
    mensualEquivUsd: r2(servicio.total / 12),
    condiciones: [...cfg.condiciones, `Contrato mínimo de ${contratoMeses} meses.`],
  }
}

export const usd = (n) => 'US$ ' + Number(n || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.')
