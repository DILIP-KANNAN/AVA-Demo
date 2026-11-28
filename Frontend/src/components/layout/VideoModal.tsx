import { useEffect } from 'react';
import { Bot, Play, X } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';

export function VideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', onKey);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const embed = siteConfig.links.demoVideoEmbed;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-deep/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Project demonstration video"
      onClick={onClose}
    >
      <div
        className="chunk-card w-full max-w-3xl overflow-hidden bg-cream-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[3px] border-navy bg-tangerine px-4 py-3">
          <p className="flex items-center gap-2 font-display text-sm uppercase text-white">
            <Bot size={16} /> AVA demonstration video
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video"
            className="rounded-lg border-2 border-navy bg-white p-1 shadow-chunk-sm"
          >
            <X size={16} />
          </button>
        </div>
        <div className="aspect-video">
          {embed ? (
            <iframe
              src={embed}
              title="AVA demonstration video"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-4 bg-navy p-6 text-center">
              <Play size={40} className="text-mustard" />
              <p className="max-w-md font-mono text-xs leading-relaxed text-cream-200">
                Video placeholder. Set the video URL in the site configuration file
                (links.demoVideo / demoVideoEmbed) to attach the real demonstration.
              </p>
              <a
                href={siteConfig.links.demoVideo}
                target="_blank"
                rel="noreferrer"
                className="chunk-btn bg-mustard text-xs text-ink"
              >
                <Play size={13} /> Open video link
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
