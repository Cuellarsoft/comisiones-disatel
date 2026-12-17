// Tipo de cambio oficial del día (Bs por dólar) publicado por el Banco Central de Bolivia.
// Lo usan las cotizaciones en dólares (SPOT) para mostrar el equivalente en bolivianos.
// Se lee la página pública del BCB y se guarda en memoria unas horas para no consultarla en cada cotización.

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
}
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const FUENTE = 'https://www.bcb.gob.bo/bcb_tco_publico_ultima_cotizacion.php'
let cache: { valor: number; vigencia: string; hasta: number } | null = null

async function leerBcb() {
  const r = await fetch(FUENTE, { headers: { 'User-Agent': 'Mozilla/5.0 (DISATEL cotizaciones)' } })
  if (!r.ok) throw new Error('El BCB respondió ' + r.status)
  const texto = (await r.text()).replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ')
  const m = texto.match(/Bs\s*([\d]+[.,]\d+)\s*\/\s*\$us/i)
  if (!m) throw new Error('No se encontró la cotización en la página del BCB')
  const valor = Number(m[1].replace(',', '.'))
  if (!(valor > 1 && valor < 100)) throw new Error('Cotización fuera de rango: ' + m[1])
  const v = texto.match(/VIGENCIA:\s*(.*?\d{4}(?:\s+AL\s+.*?\d{4})?)/i)
  const vigencia = v ? v[1].trim().toLowerCase() : ''
  return { valor, vigencia }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  try {
    if (!cache || Date.now() > cache.hasta) {
      const d = await leerBcb()
      cache = { ...d, hasta: Date.now() + 3 * 3600 * 1000 }
    }
    return json({ valor: cache.valor, vigencia: cache.vigencia, fuente: 'Banco Central de Bolivia' })
  } catch (e) {
    return json({ error: String((e as Error)?.message || e) }, 502)
  }
})
