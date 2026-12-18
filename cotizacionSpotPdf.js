import { PDFDocument, StandardFonts, rgb } from 'pdf-lib'
import logoUrl from './logo-cotizacion.png'
import logoBlancoUrl from './logo-blanco.png'
import clientesUrl from './clientes-disatel.jpg'
import traceUrl from './spot-trace.png'
import fotoVehiculo from './spot-vehiculo.jpg'
import fotoBote from './spot-bote.jpg'
import fotoMoto from './spot-moto.jpg'
import fotoVaquero from './spot-vaquero.jpg'
import fotoSombrero from './spot-real-sombrero.jpg'
import fotoRecorrido from './spot-real-recorrido.jpg'
import fotoApp from './spot-real-app.jpg'
import { GARANTIA, QUIENES_SOMOS } from './propuestaTextos'
import { SPOT, usd } from './spot'
import { bsPdf } from './cotizacionPdf'
import { fdate } from './lib'

const FOTOS = { vehiculo: fotoVehiculo, bote: fotoBote, moto: fotoMoto, vaquero: fotoVaquero, sombrero: fotoSombrero, recorrido: fotoRecorrido, app: fotoApp }
const hex = (h) => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255)
const C = {
  rojo: hex('#E31E24'), tinta: hex('#1F2326'), grafito: hex('#444A4F'), gris: hex('#6B7176'),
  linea: hex('#E4E6E8'), suave: hex('#F4F5F6'), blanco: hex('#FFFFFF'), rojoSuave: hex('#FDECEC'),
}
const limpio = (s) => String(s ?? '').replace(/[−]/g, '-').replace(/[  ]/g, ' ').replace(/[^\x20-\x7E -ÿ–—‘’“”•…€]/g, '')
const tc2 = (n) => Number(n || 0).toFixed(2).replace('.', ',')

// d: { cot (de cotizarSpot), numero, fecha, validoHasta, cliente, atencion, notas, presentacion, vendedor, vigenciaTc }
export async function generarPdfSpot(d) {
  const pdf = await PDFDocument.create()
  pdf.setTitle(`${d.presentacion ? 'Propuesta' : 'Cotización'} SPOT ${d.numero} - ${d.cliente}`)
  pdf.setAuthor('DISATEL Bolivia')
  const reg = await pdf.embedFont(StandardFonts.Helvetica)
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold)
  const bytesDe = async (u) => (await fetch(u)).arrayBuffer()
  const logo = await pdf.embedPng(await bytesDe(logoUrl))
  const trace = await pdf.embedPng(await bytesDe(traceUrl))

  const W = 595.28, H = 841.89, M = 44, ANCHO = W - 2 * M, PIE = 64
  let page = null
  let y = M

  const txt = (s, x, top, { size = 10, font = reg, color = C.tinta, align = 'left' } = {}) => {
    const t = limpio(s)
    const w = font.widthOfTextAtSize(t, size)
    const px = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x
    page.drawText(t, { x: px, y: H - top - size * 0.8, size, font, color })
    return w
  }
  const lineas = (s, font, size, max) => {
    const out = []
    let cur = ''
    for (const p of limpio(s).split(' ')) {
      const prueba = cur ? cur + ' ' + p : p
      if (font.widthOfTextAtSize(prueba, size) > max && cur) { out.push(cur); cur = p } else cur = prueba
    }
    if (cur) out.push(cur)
    return out
  }
  const parrafo = (s, x, top, w, { size = 10, font = reg, color = C.grafito, alto = 1.45 } = {}) => {
    const ls = lineas(s, font, size, w)
    ls.forEach((l, i) => txt(l, x, top + i * size * alto, { size, font, color }))
    return top + ls.length * size * alto
  }
  const rect = (x, top, w, h, color, borde) => page.drawRectangle({
    x, y: H - top - h, width: w, height: h, color, ...(borde ? { borderColor: borde, borderWidth: 1 } : {}),
  })
  const raya = (top, color = C.linea, grosor = 0.8, x1 = M, x2 = W - M) =>
    page.drawLine({ start: { x: x1, y: H - top }, end: { x: x2, y: H - top }, thickness: grosor, color })
  const imagen = (img, x, top, w, h) => page.drawImage(img, { x, y: H - top - h, width: w, height: h })
  const pie = () => {
    raya(H - PIE + 14)
    txt('DISATEL Bolivia · Siempre una solución inteligente · grupodisatel.com', M, H - PIE + 22, { size: 8, color: C.gris })
    txt(d.numero, W - M, H - PIE + 22, { size: 8, color: C.gris, align: 'right' })
  }
  const nuevaPagina = () => { page = pdf.addPage([W, H]); y = M }
  const espacio = (h) => { if (y + h > H - PIE) { pie(); nuevaPagina() } }
  const titulo = (s) => { espacio(40); txt(s.toUpperCase(), M, y, { size: 9, font: bold, color: C.rojo }); y += 15 }
  const cabecera = (eyebrow, tit) => {
    nuevaPagina()
    const lw2 = 92, lh2 = lw2 * logo.height / logo.width
    imagen(logo, M, y, lw2, lh2)
    txt(`Propuesta para ${d.cliente}`, W - M, y + 14, { size: 8.5, color: C.gris, align: 'right' })
    y += lh2 + 12
    raya(y, C.rojo, 2)
    y += 30
    txt(eyebrow, M, y, { size: 9, font: bold, color: C.rojo }); y += 18
    for (const l of lineas(tit, bold, 22, ANCHO)) { txt(l, M, y, { size: 22, font: bold }); y += 28 }
    y += 8
  }

  // ===== Portada y presentación de DISATEL (opcional)
  if (d.presentacion) {
    const logoBlanco = await pdf.embedPng(await bytesDe(logoBlancoUrl))
    nuevaPagina()
    rect(0, 0, W, H, C.tinta)
    rect(0, 0, 10, H, C.rojo)
    const lwb = 190, lhb = lwb * logoBlanco.height / logoBlanco.width
    imagen(logoBlanco, M + 6, 70, lwb, lhb)
    // Foto del equipo sobre un recuadro claro
    const fw = 170, fh = fw * trace.height / trace.width
    rect(W - M - fw - 30, 250, fw + 30, fh + 30, hex('#2A2F33'))
    imagen(trace, W - M - fw - 15, 265, fw, fh)
    let yc = 280
    txt('PROPUESTA COMERCIAL', M + 6, yc, { size: 11, font: bold, color: C.rojo }); yc += 26
    for (const l of ['Monitoreo', 'satelital', 'SPOT Trace']) { txt(l, M + 6, yc, { size: 34, font: bold, color: C.blanco }); yc += 40 }
    yc += 6
    parrafo(SPOT.lema, M + 6, yc, W - M - fw - 60 - M, { size: 11, color: hex('#C9CCD1') })
    yc = 600
    txt('Preparada para', M + 6, yc, { size: 11, color: hex('#AEB4B9') }); yc += 18
    for (const l of lineas(d.cliente, bold, 22, ANCHO - 10)) { txt(l, M + 6, yc, { size: 22, font: bold, color: C.blanco }); yc += 27 }
    if (d.atencion) txt(`Atención: ${d.atencion}`, M + 6, yc + 2, { size: 11, color: hex('#C9CCD1') })
    const yb = H - 130
    page.drawLine({ start: { x: M + 6, y: H - yb + 14 }, end: { x: W - M, y: H - yb + 14 }, thickness: 0.8, color: hex('#3A3F44') })
    const colsP = [
      ['FECHA', [fdate(d.fecha)]],
      ['N.º DE PROPUESTA', [d.numero]],
      ['PRESENTADA POR', [d.vendedor.nombre, d.vendedor.telefono, d.vendedor.email].filter(Boolean)],
    ]
    const xs = [M + 6, M + 6 + ANCHO * 0.26, M + 6 + ANCHO * 0.56]
    colsP.forEach(([et, vals], i) => {
      txt(et, xs[i], yb, { size: 8, font: bold, color: hex('#8A9095') })
      vals.forEach((v, j) => txt(v, xs[i], yb + 15 + j * 14, { size: j ? 9.5 : 11, font: j ? reg : bold, color: j ? hex('#C9CCD1') : C.blanco }))
    })

    // Quiénes somos (versión breve) + clientes + garantía
    const clientes = await pdf.embedJpg(await bytesDe(clientesUrl))
    cabecera('QUIÉNES SOMOS', QUIENES_SOMOS.titulo)
    y = parrafo(QUIENES_SOMOS.texto, M, y, ANCHO, { size: 10.5 }) + 20
    const cw = (ANCHO - 20) / 3
    QUIENES_SOMOS.cifras.forEach((c, i) => {
      const x = M + i * (cw + 10)
      rect(x, y, cw, 74, C.suave)
      rect(x, y, 3, 74, C.rojo)
      txt(c.valor, x + 16, y + 12, { size: 24, font: bold, color: C.rojo })
      parrafo(c.etiqueta, x + 16, y + 44, cw - 28, { size: 9, color: C.grafito, alto: 1.3 })
    })
    y += 74 + 26
    txt('EMPRESAS QUE CONFÍAN EN NOSOTROS', M, y, { size: 9, font: bold, color: C.rojo }); y += 16
    const ih = ANCHO * clientes.height / clientes.width
    imagen(clientes, M, y, ANCHO, ih)
    y += ih + 24
    const tl = lineas(GARANTIA.titulo, bold, 17, ANCHO - 48)
    const pl = lineas(GARANTIA.texto, reg, 10, ANCHO - 48)
    const gh = 24 + 16 + tl.length * 22 + 8 + pl.length * 14 + 20
    espacio(gh)
    rect(M, y, ANCHO, gh, C.rojo)
    let yg = y + 22
    txt('NUESTRA GARANTÍA DE RESPUESTA', M + 24, yg, { size: 9, font: bold, color: hex('#FFD7D8') }); yg += 16
    tl.forEach((l) => { txt(l, M + 24, yg, { size: 17, font: bold, color: C.blanco }); yg += 22 })
    yg += 8
    pl.forEach((l) => { txt(l, M + 24, yg, { size: 10, color: C.blanco }); yg += 14 })
    y += gh
    pie()
  }

  // ===== El producto: SPOT Trace
  cabecera('EL EQUIPO · SPOT TRACE', SPOT.lema)
  const pw = 138, ph = pw * trace.height / trace.width
  rect(M, y, pw + 20, ph + 20, C.suave)
  imagen(trace, M + 10, y + 10, pw, ph)
  const xT = M + pw + 40, wT = W - M - xT
  let yT = parrafo(SPOT.intro, xT, y, wT, { size: 10 }) + 10
  for (const b of SPOT.beneficios) {
    rect(xT, yT + 3, 6, 6, C.rojo)
    yT = parrafo(b, xT + 14, yT, wT - 14, { size: 9.5, color: C.tinta, alto: 1.35 }) + 5
  }
  y = Math.max(y + ph + 20, yT) + 16

  const n4 = SPOT.usos.length, gap4 = 10, uw = (ANCHO - gap4 * (n4 - 1)) / n4, uh = uw * 0.8
  espacio(uh + 76)
  txt('DÓNDE SE USA', M, y, { size: 9, font: bold, color: C.rojo }); y += 16
  for (let i = 0; i < n4; i++) {
    const u = SPOT.usos[i], x = M + i * (uw + gap4)
    const img = await pdf.embedJpg(await bytesDe(FOTOS[u.foto]))
    imagen(img, x, y, uw, uh)
    txt(u.titulo, x, y + uh + 8, { size: 9.5, font: bold })
    parrafo(u.texto, x, y + uh + 22, uw, { size: 8, alto: 1.3 })
  }
  y += uh + 66
  espacio(60)
  txt('FUNCIONES', M, y, { size: 9, font: bold, color: C.rojo }); y += 18
  const fw2 = (ANCHO - 20) / 2
  for (let i = 0; i < SPOT.funciones.length; i += 2) {
    let fin = y
    SPOT.funciones.slice(i, i + 2).forEach((f, j) => {
      const x = M + j * (fw2 + 20)
      rect(x, y + 2, 3, 30, C.rojo)
      txt(f.titulo, x + 12, y, { size: 11, font: bold })
      fin = Math.max(fin, parrafo(f.texto, x + 12, y + 16, fw2 - 16, { size: 9, alto: 1.35 }))
    })
    y = fin + 9
  }
  pie()

  // ===== Caso real: rastreo de personas y vaqueros
  const CR = SPOT.casoReal
  cabecera(CR.eyebrow, CR.titulo)
  y = parrafo(CR.texto, M, y, ANCHO, { size: 10.5 }) + 18
  const imgs = []
  for (const f of CR.fotos) imgs.push(await pdf.embedJpg(await bytesDe(FOTOS[f.foto])))
  const gapF = 12, altoF = (ANCHO - gapF * (imgs.length - 1)) / imgs.reduce((s, im) => s + im.width / im.height, 0)
  let xF = M, finF = y
  imgs.forEach((im, i) => {
    const wF = altoF * im.width / im.height
    imagen(im, xF, y, wF, altoF)
    finF = Math.max(finF, parrafo(CR.fotos[i].texto, xF, y + altoF + 8, wF, { size: 8.5, color: C.gris, alto: 1.3 }))
    xF += wF + gapF
  })
  y = finF + 20
  const altoP = CR.puntos.reduce((s, p) => s + lineas(p, reg, 10, ANCHO - 54).length * 14 + 6, 0) + 40
  espacio(altoP)
  rect(M, y, ANCHO, altoP, C.suave)
  rect(M, y, 3, altoP, C.rojo)
  txt('PARA SU GENTE EN EL CAMPO', M + 20, y + 16, { size: 9, font: bold, color: C.rojo })
  let yP = y + 34
  for (const p of CR.puntos) {
    rect(M + 20, yP + 4, 6, 6, C.rojo)
    yP = parrafo(p, M + 34, yP, ANCHO - 54, { size: 10, color: C.tinta, alto: 1.4 }) + 6
  }
  y += altoP
  pie()

  // ===== Cotización
  nuevaPagina()
  const lw = 150, lh = lw * logo.height / logo.width
  imagen(logo, M, y, lw, lh)
  txt('COTIZACIÓN', W - M, y + 4, { size: 20, font: bold, color: C.rojo, align: 'right' })
  txt(`N.º ${d.numero}`, W - M, y + 30, { size: 10, font: bold, align: 'right' })
  txt(`Fecha: ${fdate(d.fecha)}`, W - M, y + 44, { size: 9, color: C.gris, align: 'right' })
  txt(`Válida hasta: ${fdate(d.validoHasta)}`, W - M, y + 56, { size: 9, color: C.gris, align: 'right' })
  y += Math.max(lh, 68) + 10
  raya(y, C.rojo, 2)
  y += 14

  const col2 = M + ANCHO * 0.58
  txt('PARA', M, y, { size: 8, font: bold, color: C.gris })
  txt('PREPARADO POR', col2, y, { size: 8, font: bold, color: C.gris })
  let yi = y + 13, yd = y + 13
  for (const l of lineas(d.cliente, bold, 13, ANCHO * 0.55)) { txt(l, M, yi, { size: 13, font: bold }); yi += 16 }
  if (d.atencion) { txt(`Atención: ${d.atencion}`, M, yi, { size: 9.5, color: C.grafito }); yi += 13 }
  txt(`Monitoreo satelital SPOT · ${d.cot.unidades} ${d.cot.unidades === 1 ? 'equipo' : 'equipos'}`, M, yi, { size: 9.5, color: C.grafito }); yi += 13
  txt(d.vendedor.nombre, col2, yd, { size: 11, font: bold }); yd += 15
  if (d.vendedor.telefono) { txt(d.vendedor.telefono, col2, yd, { size: 9.5, color: C.grafito }); yd += 13 }
  if (d.vendedor.email) { txt(d.vendedor.email, col2, yd, { size: 9.5, color: C.grafito }); yd += 13 }
  y = Math.max(yi, yd) + 8
  y = parrafo('Le presentamos nuestra propuesta de monitoreo satelital con el equipo SPOT Trace, para ubicar y proteger sus activos aun donde no hay señal de celular.', M, y, ANCHO, { size: 10, alto: 1.4 }) + 10

  // Tipo de cambio oficial del BCB a la fecha de la cotización, bien visible
  rect(M, y, ANCHO, 46, C.suave, C.linea)
  rect(M, y, 3, 46, C.rojo)
  txt('TIPO DE CAMBIO OFICIAL · BANCO CENTRAL DE BOLIVIA', M + 14, y + 9, { size: 8, font: bold, color: C.rojo })
  txt(`US$ 1 = Bs ${tc2(d.cot.tc)}`, M + 14, y + 22, { size: 14, font: bold })
  txt(d.tcManual ? `Al ${fdate(d.fecha)}, fecha de esta cotización` : `Vigente el ${d.vigenciaTc} · fecha de esta cotización: ${fdate(d.fecha)}`,
    W - M - 14, y + 26, { size: 8.5, color: C.grafito, align: 'right' })
  y += 46 + 14

  const cols = [
    { t: 'Concepto', x: M + 10, a: 'left' },
    { t: 'Cant.', x: M + ANCHO * 0.46, a: 'right' },
    { t: 'Precio unit.', x: M + ANCHO * 0.62, a: 'right' },
    { t: 'Total US$', x: M + ANCHO * 0.8, a: 'right' },
    { t: `Total Bs (TC ${tc2(d.cot.tc)})`, x: W - M - 10, a: 'right' },
  ]
  const tabla = (fila, etiqueta) => {
    const F = 18
    espacio(F * 2 + 30)
    rect(M, y, ANCHO, F, C.suave)
    for (const c of cols) txt(c.t, c.x, y + 5, { size: 8.5, font: bold, color: C.gris, align: c.a })
    y += F
    txt(fila.concepto, cols[0].x, y + 5, { size: 9.5 })
    txt(String(fila.cant), cols[1].x, y + 5, { size: 9.5, align: 'right' })
    txt(usd(fila.unit), cols[2].x, y + 5, { size: 9.5, align: 'right', color: C.grafito })
    txt(usd(fila.total), cols[3].x, y + 5, { size: 9.5, align: 'right' })
    txt(bsPdf(fila.totalBs), cols[4].x, y + 5, { size: 9.5, align: 'right', color: C.grafito })
    y += F
    raya(y, C.tinta, 1.2)
    txt(etiqueta, cols[0].x, y + 7, { size: 10, font: bold })
    txt(usd(fila.total), cols[3].x, y + 7, { size: 11, font: bold, align: 'right' })
    txt(bsPdf(fila.totalBs), cols[4].x, y + 7, { size: 10, font: bold, align: 'right', color: C.grafito })
    y += 24 + 12
  }
  titulo('Equipos · pago único al inicio del contrato')
  tabla(d.cot.equipos, 'Total equipos')
  titulo('Servicio de monitoreo satelital · pago anual adelantado')
  tabla(d.cot.servicio, 'Total servicio anual')

  // Resumen de pagos
  titulo('Resumen de pagos')
  espacio(80)
  const cajas = [
    { t: 'PRIMER PAGO', s: 'Equipos + primer año, al firmar', u: d.cot.primerPagoUsd, b: d.cot.primerPagoBs, dest: true },
    { t: 'RENOVACIÓN ANUAL', s: 'Desde el segundo año, por adelantado', u: d.cot.anualUsd, b: d.cot.anualBs },
    { t: 'EQUIVALE A', s: `por mes en total · ${usd(d.cot.unidades ? d.cot.mensualEquivUsd / d.cot.unidades : 0)} por equipo`, u: d.cot.mensualEquivUsd, b: null },
  ]
  const gap = 10, bw = (ANCHO - gap * 2) / 3
  cajas.forEach((k, i) => {
    const x = M + i * (bw + gap)
    rect(x, y, bw, 70, k.dest ? C.rojoSuave : C.suave, k.dest ? C.rojo : null)
    txt(k.t, x + 12, y + 10, { size: 8.5, font: bold, color: k.dest ? C.rojo : C.gris })
    txt(usd(k.u), x + 12, y + 24, { size: 15, font: bold })
    txt(k.b != null ? bsPdf(k.b) : ' ', x + 12, y + 43, { size: 9, font: bold, color: C.grafito })
    parrafo(k.s, x + 12, y + 56, bw - 20, { size: 7.5, color: C.gris, alto: 1.2 })
  })
  y += 70 + 10
  y = parrafo(`Montos en bolivianos calculados con el tipo de cambio oficial del BCB al ${fdate(d.fecha)} (Bs ${tc2(d.cot.tc)} por US$). Si el pago se hace en bolivianos, se usa el tipo de cambio oficial del BCB del día de pago.`, M, y, ANCHO, { size: 8.5, color: C.gris, alto: 1.35 }) + 14

  // Especificaciones
  titulo('Especificaciones del SPOT Trace')
  const filasEsp = SPOT.especificaciones
  espacio(filasEsp.length * 17 + 10)
  for (const [k, v] of filasEsp) {
    txt(k, M + 10, y + 4, { size: 9, font: bold, color: C.grafito })
    txt(v, M + ANCHO * 0.34, y + 4, { size: 9 })
    y += 17
    raya(y)
  }
  y += 16

  // Pilas y mantenimiento
  const PI = SPOT.pilas
  const tPi = lineas(PI.texto, reg, 9.5, ANCHO - 40)
  const altoPi = 30 + tPi.length * 13.5 + 10 + PI.duracion.length * 22 + 22
  espacio(altoPi + 10)
  rect(M, y, ANCHO, altoPi, C.suave)
  rect(M, y, 3, altoPi, C.rojo)
  txt(PI.titulo.toUpperCase(), M + 20, y + 12, { size: 9, font: bold, color: C.rojo })
  let yPi = y + 30
  tPi.forEach((l) => { txt(l, M + 20, yPi, { size: 9.5, color: C.grafito }); yPi += 13.5 })
  yPi += 6
  for (const [uso, dura] of PI.duracion) {
    rect(M + 20, yPi, ANCHO - 40, 19, C.blanco)
    txt(uso, M + 30, yPi + 5, { size: 9.5 })
    txt(dura, W - M - 30, yPi + 5, { size: 9.5, font: bold, align: 'right' })
    yPi += 22
  }
  txt(PI.nota, M + 20, yPi + 2, { size: 8, color: C.gris })
  y += altoPi + 16

  // Incluye y condiciones
  const listaAlto = (items, w) => items.reduce((s, it) => s + lineas(it, reg, 9, w - 10).length * 12 + 3, 0)
  const wL = ANCHO * 0.46, xR = M + ANCHO * 0.52, wR = ANCHO * 0.48
  espacio(18 + Math.max(listaAlto(SPOT.incluye, wL), listaAlto(d.cot.condiciones, wR)))
  txt('INCLUYE', M, y, { size: 9, font: bold, color: C.rojo })
  txt('CONDICIONES', xR, y, { size: 9, font: bold, color: C.rojo })
  const lista = (items, x, w, top) => {
    for (const it of items) {
      const ls = lineas(it, reg, 9, w - 10)
      txt('•', x, top, { size: 9, color: C.rojo })
      ls.forEach((l, j) => txt(l, x + 10, top + j * 12, { size: 9, color: C.grafito }))
      top += ls.length * 12 + 3
    }
    return top
  }
  y = Math.max(lista(SPOT.incluye, M, wL, y + 16), lista(d.cot.condiciones, xR, wR, y + 16)) + 10

  if (d.notas?.trim()) {
    const ls = d.notas.trim().split('\n').flatMap((p) => lineas(p, reg, 9, ANCHO))
    espacio(18 + ls.length * 12)
    txt('NOTAS', M, y, { size: 9, font: bold, color: C.rojo }); y += 16
    for (const l of ls) { txt(l, M, y, { size: 9, color: C.grafito }); y += 12 }
  }
  pie()
  return pdf.save()
}
