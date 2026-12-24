import links from '../data/formLinks.json';
import women from '../data/womenForms.json';
import ids from '../data/formIds.json';
import clips from '../data/clips.json';

export type FormLink = { video: string; kinetic?: string; variant?: string };
export type RemoteClip = { url: string; title: string; author: string; mb: number };
export function womenForm(id: string): FormLink | undefined {
  const video = (women as Record<string, string>)[id];
  return video ? { video } : undefined;
}
export function clipModel(id: string) {
  const slug = (ids as Record<string, string>)[id];
  if (!slug) return undefined;
  return slug === 'barbell-hip-thrust' || slug === 'glute-ham-raise' ? 'female' : 'male';
}
export function formLink(id: string): FormLink | undefined {
  return links[id as keyof typeof links];
}
export function remoteForm(id: string, clip?: RemoteClip): RemoteClip | undefined {
  if (clip && /^https:\/\/wger\.de\/media\/exercise-video\/\d+\/[a-f0-9-]+\.mp4$/i.test(clip.url)) return clip;
  return clips[id as keyof typeof clips];
}
const memory = new Map<string, string>();
const validVideo = /^[A-Za-z0-9_-]{11}$/;
export const videoUrl = (id: string) => 'https://www.youtube.com/watch?v=' + id;
export const embedUrl = (id: string) => 'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&autoplay=1&rel=0';
export async function resolveForm(link: FormLink, signal?: AbortSignal): Promise<string> {
  const { kinetic, video } = link;
  if (!validVideo.test(video)) throw new Error('Geçersiz video');
  if (video==='yFQshytandQ' || video==='CqSa88orYIc') return video;
  if (!kinetic || !/^[0-9a-f-]{36}$/i.test(kinetic)) return video;
  const cached = memory.get(kinetic);
  if (cached) return cached;
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal?.aborted) return video;
  signal?.addEventListener('abort', abort);
  const timer = setTimeout(abort, 3200);
  try {
    const response = await fetch('https://api.kinetic.place/v1/exercises/' + kinetic, { signal: controller.signal });
    if (!response.ok) return video;
    const item = await response.json();
    const code = item?.youtube?.videoId;
    if (item?.id !== kinetic || typeof code !== 'string' || !validVideo.test(code)) return video;
    memory.set(kinetic, code);
    return code;
  } catch {
    return video;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
