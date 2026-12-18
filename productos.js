// Productos que se pueden cotizar. Para sumar uno nuevo: agregarlo aquí, con su cálculo y su PDF.
export const PRODUCTOS = [
  {
    id: 'locaid',
    nombre: 'Rastreo GPS LOC-AID',
    corto: 'LOC-AID',
    texto: 'Rastreo vehicular por GPS en la plataforma LOC-AID. Planes Personal y Empresa, con roaming y accesorios.',
    precio: 'Bolivianos · pago mensual',
  },
  {
    id: 'spot',
    nombre: 'Monitoreo Satelital SPOT',
    corto: 'SPOT',
    texto: 'Equipo SPOT Trace con rastreo por satélite, sin señal de celular. Para vehículos, maquinaria, embarcaciones y personas (vaqueros).',
    precio: 'Dólares · pago anual adelantado',
  },
]
export const nombreProducto = (id) => PRODUCTOS.find((p) => p.id === (id || 'locaid'))?.nombre || 'Rastreo GPS LOC-AID'
