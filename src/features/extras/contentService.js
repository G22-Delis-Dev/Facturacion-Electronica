import { api, unwrapList } from '../../core/api';
import { MATRICULA } from '../../core/config';
import { ENDPOINTS } from '../../core/endpoints';
import { normalizeNews, normalizeReply, normalizeThread, normalizeVideo } from './contentModel';

const getPublicContent = async (url) => {
  const { data } = await api.get(url, { headers: { Authorization: MATRICULA } });
  return data;
};

export const newsService = {
  async list() {
    const data = await getPublicContent(ENDPOINTS.news);
    return unwrapList(data?.noticias ?? data).map(normalizeNews);
  },
  async get(id) {
    const data = await getPublicContent(ENDPOINTS.newsItem(id));
    return normalizeNews(data?.noticia ?? data);
  },
};

export const videosService = {
  async list() {
    const data = await getPublicContent(ENDPOINTS.videos);
    return unwrapList(data?.videos ?? data).map(normalizeVideo);
  },
};

async function getThread(id) {
  const data = await getPublicContent(ENDPOINTS.thread(id));
  const thread = data?.pregunta ?? data;
  return {
    thread: normalizeThread(thread),
    replies: unwrapList(thread?.respuestas ?? data?.respuestas ?? []).map(normalizeReply),
  };
}

export const forumService = {
  async list() {
    const data = await getPublicContent(ENDPOINTS.forum);
    return unwrapList(data?.preguntas ?? data).map(normalizeThread);
  },
  get: getThread,
  ask: async ({ titulo, contenido }) => (await api.post(ENDPOINTS.forum, { titulo, contenido })).data,
  reply: async (id, contenido) => (await api.post(ENDPOINTS.replies(id), { contenido })).data,
};
