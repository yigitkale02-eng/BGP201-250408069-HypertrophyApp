import { embedUrl } from '../services/formVideo';

export function FormEmbed({ code, height }: { code: string; height: number }) {
  return (
    <iframe
      title="YouTube hareket gösterimi"
      width="100%"
      height={height}
      style={{ border: 0, display: 'block' }}
      src={embedUrl(code).replace('www.youtube-nocookie.com', 'www.youtube.com')}
      referrerPolicy="strict-origin-when-cross-origin"
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
    />
  );
}
