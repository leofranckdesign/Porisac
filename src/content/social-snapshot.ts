/**
 * Retrato real das redes em 03/12/2026, usado quando o build não consegue
 * buscar os dados ao vivo (sem chave de API, sem token, rede fora do ar).
 * Em produção, o build busca os dados atuais e este arquivo vira só reserva.
 */
import type { ImageMetadata } from 'astro';

const img = import.meta.glob<{ default: ImageMetadata }>('../assets/social/*.jpg', { eager: true });
const pic = (name: string) => img[`../assets/social/${name}.jpg`].default;

export const snapshotDate = '2026-12-04';

export const youtubeSnapshot = {
  subscribers: 3760,
  videos: 177,
  // Últimos vídeos horizontais (Shorts ficam de fora de propósito).
  items: [
    { id: 'mtMLsk_MoQ0', title: 'meu diario criativo (YT06)', publishedAt: '2026-11-18T15:00:20Z', duration: '12:24' },
    { id: 'VNYHDNMeUJk', title: 'Pare de fingir que você gosta de tudo', publishedAt: '2026-07-15T12:00:00Z', duration: '11:47' },
    { id: 'fSn079z2UUY', title: 'pequenos prazeres de uma vida nova', publishedAt: '2026-06-10T12:00:00Z', duration: '8:47' },
  ].map((v) => ({
    ...v,
    kind: 'video' as const,
    url: `https://www.youtube.com/watch?v=${v.id}`,
    thumb: pic(`yt-${v.id}`) as string | ImageMetadata,
  })),
};

export const tiktokSnapshot = {
  followers: 130500,
  likes: 10100000,
  videos: 1051,
  bio: 'Uma espécie de diário criativo',
  // Últimos vídeos publicados (fixados ficam de fora). Visualizações em 04/12/2026.
  items: [
    { id: '7715090227114626325', views: 5702, publishedAt: '2026-12-03T14:50:23Z' },
    { id: '7714450274781383956', views: 4947, publishedAt: '2026-12-01T21:27:02Z' },
    { id: '7714075312904097045', views: 33000, publishedAt: '2026-11-30T21:12:00Z' },
    { id: '7714010022212013332', views: 2842, publishedAt: '2026-11-30T16:58:38Z' },
    { id: '7712612175990279476', views: 8141, publishedAt: '2026-11-26T22:34:17Z' },
    { id: '7712096072755203380', views: 24100, publishedAt: '2026-11-25T13:11:32Z' },
  ].map((v) => ({
    ...v,
    title: '',
    url: `https://www.tiktok.com/@porisactorres/video/${v.id}`,
    thumb: pic(`tt-${v.id}`) as string | ImageMetadata,
  })),
};

export const instagramSnapshot = {
  followers: 63000,
  posts: 695,
  items: [
    { code: 'DgXoYoGkcVF', kind: 'p', caption: '' },
    { code: 'Dcln_6mEWLW', kind: 'p', caption: '' },
    { code: 'DcQJKY8RfiC', kind: 'reel', caption: 'Blonde faz 10 anos hoje' },
    { code: 'DgfX6yRRHuN', kind: 'reel', caption: 'Só música que me faz sentir vivo' },
    { code: 'DgYWnptOtZk', kind: 'reel', caption: 'Tô precisando desse algum pro verão' },
    { code: 'DgKoLqyO5sw', kind: 'reel', caption: 'Eu jurei' },
    { code: 'Df7VCatJO_Q', kind: 'reel', caption: 'Não consigo pensar em outra coisa' },
    { code: 'Df4ydQlD9Np', kind: 'reel', caption: 'A volta dos vlogs' },
    { code: 'Df2Kx4OheFa', kind: 'reel', caption: 'De Volta ao Podium com o L7' },
  ].map((p) => ({
    id: p.code,
    caption: p.caption,
    isVideo: p.kind === 'reel',
    url: `https://www.instagram.com/${p.kind}/${p.code}/`,
    thumb: pic(`ig-${p.code}`) as string | ImageMetadata,
  })),
};
