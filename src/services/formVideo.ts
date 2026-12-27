import FORM_LINKS from '../data/formLinks.json';
import WOMEN_FORMS from '../data/womenForms.json';
import FORM_IDS from '../data/formIds.json';
import REMOTE_CLIPS from '../data/clips.json';

export type FormLink = { video: string; kinetic?: string; variant?: string };
export type RemoteClip = { url: string; title: string; author: string; mb: number };
export function womenForm(id: string): FormLink | undefined {
  const video = (WOMEN_FORMS as Record<string, string>)[id];
  return video ? { video } : undefined;
}
export function clipModel(id: string) {
  const slug = (FORM_IDS as Record<string, string>)[id];
  if (!slug) return undefined;
  return slug === 'barbell-hip-thrust' || slug === 'glute-ham-raise' ? 'female' : 'male';
}
export function formLink(id: string): FormLink | undefined {
  return FORM_LINKS[id as keyof typeof FORM_LINKS];
}
export function remoteForm(id: string, clip?: RemoteClip): RemoteClip | undefined {
  if (clip && /^https:\/\/wger\.de\/media\/exercise-video\/\d+\/[a-f0-9-]+\.mp4$/i.test(clip.url)) return clip;
  return REMOTE_CLIPS[id as keyof typeof REMOTE_CLIPS];
}
export function primaryVideo(id: string, female: boolean, extra?: RemoteClip) {
  const local = clipModel(id);
  if (local === (female ? 'female' : 'male')) return 'hd';
  if (female && womenForm(id)) return 'women';
  if (local) return 'hd';
  if (remoteForm(id, extra)) return 'remote';
  if (formLink(id)) return 'youtube';
  if (womenForm(id)) return 'women';
  return 'search';
}
export const searchUrl = (name: string, female: boolean) =>
  'https://www.youtube.com/results?search_query=' +
  encodeURIComponent(name + (female ? ' female' : '') + ' exercise demonstration');

const VIDEO_CACHE = new Map<string, string>();
const VALID_VIDEO = /^[A-Za-z0-9_-]{11}$/;
// The first chapter is a chest fly. The reverse fly demonstration starts at 02:27.
const startSeconds = (id: string) => (id === 'wsNAD1BpiaE' ? 147 : 0);
export const videoUrl = (id: string) =>
  'https://www.youtube.com/watch?v=' + id + (startSeconds(id) ? '&t=' + startSeconds(id) + 's' : '');
export const embedUrl = (id: string) =>
  'https://www.youtube-nocookie.com/embed/' + id + '?playsinline=1&autoplay=1&mute=1&rel=0&start=' + startSeconds(id);
export async function resolveForm(link: FormLink, signal?: AbortSignal): Promise<string> {
  const { kinetic, video } = link;
  if (!VALID_VIDEO.test(video)) throw new Error('Geçersiz video');
  if (video === 'yFQshytandQ' || video === 'CqSa88orYIc') return video;
  if (!kinetic || !/^[0-9a-f-]{36}$/i.test(kinetic)) return video;
  const cached = VIDEO_CACHE.get(kinetic);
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
    if (item?.id !== kinetic || typeof code !== 'string' || !VALID_VIDEO.test(code)) return video;
    VIDEO_CACHE.set(kinetic, code);
    return code;
  } catch {
    return video;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', abort);
  }
}
