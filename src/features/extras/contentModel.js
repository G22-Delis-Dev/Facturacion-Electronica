// Normaliza las respuestas de noticias, videos y foro.
const pick = (...vals) => vals.find((v) => v !== undefined && v !== null && v !== '');
const unwrap = (raw) => raw?.data ?? raw ?? {};

export const youtubeId = (url) => {
  const m = String(url || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
};

export const normalizeNews = (raw) => {
  const d = unwrap(raw);
  return {
    id: pick(d.id, d._id),
    titulo: pick(d.titulo, d.title, 'Sin título'),
    resumen: pick(d.resumen, d.summary, d.descripcion, d.description, ''),
    contenido: pick(d.contenido, d.content, d.cuerpo, ''),
    imagen: pick(d.imagen, d.image, d.urlImagen, d.imageUrl, null),
    fecha: pick(d.fecha, d.createdAt, d.publishedAt, ''),
  };
};

export const normalizeVideo = (raw) => {
  const d = unwrap(raw);
  const url = pick(d.url, d.enlace, d.link, d.video, d.urlVideo, '');
  const yt = /^[\w-]{11}$/.test(d.codigo_youtube ?? '') ? d.codigo_youtube : youtubeId(pick(url, d.embed));
  return {
    id: pick(d.id, d._id),
    titulo: pick(d.nombre, d.titulo, d.title, 'Video'),
    descripcion: pick(d.descripcion, d.description, ''),
    url,
    youtube: yt,
    thumbnail: pick(d.miniatura, d.thumbnail, d.imagen, d.image, yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : null),
  };
};

const authorOf = (d) => pick(d.autor?.nombre, d.autor, d.usuario?.nombre, d.nombreUsuario, d.author?.name, d.author, 'Anónimo');

export const normalizeThread = (raw) => {
  const d = unwrap(raw);
  return {
    id: pick(d.id, d._id),
    titulo: pick(d.titulo, d.title, 'Sin título'),
    contenido: pick(d.contenido, d.content, d.mensaje, ''),
    autor: String(authorOf(d)),
    fecha: pick(d.fecha, d.creado, d.createdAt, ''),
    respuestas: pick(d.total_respuestas, d.respuestas?.length, d.totalRespuestas, d.repliesCount, d.replies?.length, 0),
  };
};

export const normalizeReply = (raw) => {
  const d = unwrap(raw);
  return {
    id: pick(d.id, d._id),
    contenido: pick(d.contenido, d.content, d.mensaje, ''),
    autor: String(authorOf(d)),
    fecha: pick(d.fecha, d.creado, d.createdAt, ''),
  };
};
