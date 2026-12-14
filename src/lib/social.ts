/**
 * Dados das redes sociais, buscados a cada build (o site é reconstruído de hora em hora).
 * Cada rede tenta a fonte oficial e, se não conseguir, usa o retrato em content/social-snapshot.ts.
 *
 * Variáveis de ambiente (todas opcionais):
 *   YOUTUBE_API_KEY          inscritos e vídeos pela YouTube Data API v3 (sem ela: RSS público)
 *   INSTAGRAM_ACCESS_TOKEN   Instagram API com login do Instagram (conta profissional)
 *   TIKTOK_ACCESS_TOKEN      TikTok Display API (escopos user.info.stats e video.list)
 */
import type { ImageMetadata } from 'astro';
import { youtubeSnapshot, tiktokSnapshot, instagramSnapshot } from '../content/social-snapshot';

export type Thumb = string | ImageMetadata;
export type YtItem = { id: string; kind: 'video' | 'short'; title: string; url: string; thumb: Thumb; publishedAt: string; duration?: string };
export type TtItem = { id: string; title: string; url: string; thumb: Thumb; publishedAt: string; views?: number };
export type Post = { id: string; caption: string; url: string; thumb: Thumb; isVideo: boolean };

const env = (k: string) => (import.meta.env[k] as string | undefined) || undefined;

async function get(url: string, init?: RequestInit): Promise<Response | null> {
  try {
    const r = await fetch(url, { ...init, signal: AbortSignal.timeout(8000) });
    return r.ok ? r : null;
  } catch {
    return null;
  }
}

const decode = (s: string) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export async function getYouTube(channelId: string, limit = 3) {
  let subscribers = youtubeSnapshot.subscribers;
  let live: YtItem[] = [];

  // RSS público: traz os 15 envios mais recentes; só os vídeos horizontais (sem Shorts) entram.
  const rss = await get(`https://www.youtube.com/feeds/videos.xml?channel_id=${channelId}`);
  if (rss) {
    const xml = await rss.text();
    live = xml
      .split('<entry>')
      .slice(1)
      .map((e) => {
        const id = e.match(/<yt:videoId>([^<]+)/)?.[1] ?? '';
        const link = e.match(/<link rel="alternate" href="([^"]+)"/)?.[1] ?? `https://www.youtube.com/watch?v=${id}`;
        return {
          id,
          kind: (link.includes('/shorts/') ? 'short' : 'video') as YtItem['kind'],
          title: decode(e.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''),
          url: link,
          thumb: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
          publishedAt: e.match(/<published>([^<]+)/)?.[1] ?? '',
        };
      })
      .filter((v) => v.id && v.kind === 'video');
  }

  const key = env('YOUTUBE_API_KEY');
  if (key) {
    const r = await get(`https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${channelId}&key=${key}`);
    const n = Number((await r?.json())?.items?.[0]?.statistics?.subscriberCount);
    if (n) subscribers = n;
  }

  // Completa com o retrato quando o RSS tiver menos vídeos horizontais que o necessário.
  const seen = new Set(live.map((v) => v.id));
  const items = [...live, ...youtubeSnapshot.items.filter((v) => !seen.has(v.id))]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, limit);
  return { subscribers, items, live: live.length > 0 };
}

export async function getInstagram(limit = 9) {
  const token = env('INSTAGRAM_ACCESS_TOKEN');
  if (token) {
    const [me, media] = await Promise.all([
      get(`https://graph.instagram.com/me?fields=followers_count,media_count&access_token=${token}`),
      get(`https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&limit=${limit}&access_token=${token}`),
    ]);
    const m = await media?.json();
    const u = await me?.json();
    if (m?.data?.length) {
      return {
        followers: Number(u?.followers_count) || instagramSnapshot.followers,
        live: true,
        items: (m.data as any[]).map((p) => ({
          id: String(p.id),
          caption: String(p.caption ?? '').split('\n')[0].slice(0, 90),
          url: String(p.permalink),
          thumb: String(p.media_type === 'VIDEO' ? p.thumbnail_url : p.media_url),
          isVideo: p.media_type === 'VIDEO',
        })) as Post[],
      };
    }
  }
  return { followers: instagramSnapshot.followers, live: false, items: instagramSnapshot.items as Post[] };
}

export async function getTikTok(limit = 6) {
  const token = env('TIKTOK_ACCESS_TOKEN');
  const base = { ...tiktokSnapshot, items: tiktokSnapshot.items as TtItem[], live: false };
  if (!token) return base;
  const auth = { Authorization: `Bearer ${token}` };
  const [info, list] = await Promise.all([
    get('https://open.tiktokapis.com/v2/user/info/?fields=follower_count,likes_count,video_count,bio_description', { headers: auth }),
    get('https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url,create_time,view_count', {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ max_count: limit }),
    }),
  ]);
  const u = (await info?.json())?.data?.user;
  const v = (await list?.json())?.data?.videos as any[] | undefined;
  return {
    followers: Number(u?.follower_count) || base.followers,
    likes: Number(u?.likes_count) || base.likes,
    videos: Number(u?.video_count) || base.videos,
    bio: u?.bio_description || base.bio,
    live: Boolean(v?.length),
    items: !v?.length ? base.items :  (v ?? []).map((x) => ({
      id: String(x.id),
      title: String(x.title || x.video_description || ''),
      url: String(x.share_url),
      thumb: String(x.cover_image_url),
      publishedAt: x.create_time ? new Date(x.create_time * 1000).toISOString() : '',
      views: Number(x.view_count) || undefined,
    })) as TtItem[],
  };
}

export const compact = (n: number) =>
  new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(n);
