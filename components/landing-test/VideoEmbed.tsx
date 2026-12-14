import { useState } from 'react';
import { VIDEO_ID } from './content';
import { lt } from './theme';
import { usePageT } from '@/config/locales';

interface Props {
  className?: string;
  /** Said on the thumbnail, so it is plain what the video shows before anyone presses play. */
  caption?: string;
  /** What the video is, for the play button's and the player's accessible names. */
  subject?: string;
}

/**
 * The walkthrough video as a small click-to-play window. Shows YouTube's thumbnail, marked
 * "Video" with the caption over it, until clicked, then swaps in the player (no-cookie domain,
 * autoplaying), so nothing from YouTube loads for visitors who never press play.
 */
export default function VideoEmbed({ className = '', caption, subject: given }: Props) {
  const t = usePageT();
  const subject = given ?? t('video.walkthrough');
  const [playing, setPlaying] = useState(false);
  return (
    <div className={`relative aspect-video w-full max-w-sm overflow-hidden border ${lt.border} ${lt.radius} bg-black ${className}`}>
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&rel=0`}
          title={t('video.title', { subject })}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={t('video.play', { subject })}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`https://i.ytimg.com/vi/${VIDEO_ID}/hqdefault.jpg`} alt="" loading="lazy" className="h-full w-full object-cover opacity-90 group-hover:opacity-100 transition-opacity" />
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-xs font-medium text-white">
            <svg viewBox="0 0 24 24" className="h-3 w-3 fill-white" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            {t('video.badge')}
          </span>
          {caption && (
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-2.5 pt-8 text-left text-sm font-medium text-white">
              {caption}
            </span>
          )}
          <span className="absolute inset-0 grid place-items-center">
            <span className="grid h-12 w-16 place-items-center rounded-xl bg-[#ff0000] shadow-lg group-hover:scale-105 transition-transform">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
