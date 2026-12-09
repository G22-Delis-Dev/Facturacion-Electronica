// Cálculos, formato y normalización de la respuesta del API de facturas.

const r2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Cada producto trae su propia tasa de ITBIS (18, 16 o 0).
export function calcTotals(lines) {
  let subtotal = 0;
  let itbis = 0;
  lines.forEach((l) => {
    const base = Number(l.precio) * Number(l.cantidad);
    subtotal += base;
    itbis += (base * (Number(l.tasa) || 0)) / 100;
  });
  subtotal = r2(subtotal);
  itbis = r2(itbis);
  return { subtotal, itbis, total: r2(subtotal + itbis) };
}

export function money(n) {
  const [int, dec] = r2(n).toFixed(2).split('.');
  return `RD$ ${int.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}.${dec}`;
}

const toNum = (v) => (v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v)) ? Number(v) : null);

export function normalizeInvoice(raw) {
  const d = raw ?? {};
  return {
    id: d.id,
    numero: d.ncf ?? null,
    tipo: d.tipo_ecf ?? null,
    estado: d.estado_dgii ?? '',
    mensaje: d.mensaje_dgii ?? '',
    fecha: d.fecha_emision ?? d.creado ?? '',
    clienteNombre: d.receptor?.razon_social ?? '',
    subtotal: Number(d.subtotal ?? 0),
    itbis: Number(d.total_itbis ?? 0),
    total: Number(d.total ?? 0),
    items: (d.items ?? []).map((it) => ({
      nombre: it.descripcion ?? 'Producto',
      cantidad: Number(it.cantidad ?? 1),
      precio: Number(it.precio_unitario ?? 0),
    })),
    lat: toNum(d.ubicacion?.latitud),
    lng: toNum(d.ubicacion?.longitud),
  };
}

// Respuesta de GET /facturas/{id}/estado (viene plana, no dentro de "factura").
export function normalizeStatus(d = {}) {
  return {
    numero: d.ncf ?? null,
    estado: d.estado_dgii ?? '',
    mensaje: d.mensaje_dgii ?? d.sugerencia ?? '',
    final: d.es_final === true,
  };
}

// Estados del API: enviado | aceptado | aceptado_obs | rechazado. Solo "enviado" (o vacío) está pendiente.
export const isPendingStatus = (s) => !s || String(s).toLowerCase() === 'enviado';

const LABELS = {
  enviado: 'Enviado (en proceso)',
  aceptado: 'Aceptado',
  aceptado_obs: 'Aceptado con observaciones',
  rechazado: 'Rechazado',
};
export const estadoLabel = (s) => (s ? LABELS[String(s).toLowerCase()] ?? String(s) : 'Pendiente');

export function statusColor(estado) {
  if (isPendingStatus(estado)) return '#C77D0A';
  if (/rechaz/i.test(String(estado))) return '#B42318';
  return '#15803D';
}
