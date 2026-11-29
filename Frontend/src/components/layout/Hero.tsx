import { Bot, Play } from 'lucide-react';
import { useState } from 'react';
import { siteConfig } from '@/config/siteConfig';
import { VideoModal } from '@/components/layout/VideoModal';
import { triggerDownload } from '@/components/layout/DownloadToast';

function Blob({ className }: { className: string }) {
  return <span aria-hidden="true" className={`pointer-events-none absolute ${className}`} />;
}

export function Hero() {
  const [videoOpen, setVideoOpen] = useState(false);

  return (
    <section id="home" className="relative overflow-hidden pb-20 pt-28 sm:pt-32">
      {/* decorative geometry */}
      <Blob className="left-6 top-28 h-16 w-16 animate-spin-slow rounded-full border-[3px] border-dashed border-tangerine" />
      <Blob className="right-10 top-40 h-10 w-10 rotate-12 rounded-lg border-[3px] border-teal" />
      <Blob className="bottom-24 left-[12%] hidden h-0 w-0 border-l-[22px] border-b-[38px] border-l-transparent border-b-mustard sm:block" />
      <Blob className="right-[16%] bottom-32 hidden h-14 w-14 animate-float rounded-full bg-coral/90 sm:block" />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6">
        <span className="sticker rotate-1 bg-navy text-cream-100">{siteConfig.hero.statusLabel}</span>

        <h1 className="mt-6 font-display text-4xl uppercase leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl">
          Your Phone.{' '}
          <span className="relative inline-block text-tangerine">
            Your Voice.
            <svg
              aria-hidden="true"
              viewBox="0 0 220 12"
              className="absolute -bottom-2 left-0 w-full"
              preserveAspectRatio="none"
            >
              <path
                d="M3 9 C 60 2, 160 2, 217 8"
                fill="none"
                stroke="#2a9d8f"
                strokeWidth="5"
                strokeLinecap="round"
              />
            </svg>
          </span>{' '}
          Your Freedom.
        </h1>

        <p className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ink-soft">
          {siteConfig.hero.subheading}
        </p>

        <div
          className="mx-auto mt-8 max-w-2xl rounded-2xl border-[3px] border-dashed border-coral bg-coral-50 p-4"
          role="note"
        >
          <p className="text-sm font-semibold leading-relaxed text-ink">
            {siteConfig.hero.notice}
          </p>
        </div>

        <div className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <a
            href={siteConfig.links.androidApp}
            download="AVA-v0.1.0-release.apk"
            onClick={(e) => {
              e.preventDefault();
              triggerDownload(siteConfig.links.androidApp, 'AVA-v0.1.0-release.apk');
            }}
            className="chunk-btn w-full bg-tangerine px-8 py-4 text-base text-white sm:w-auto"
          >
            <Bot size={20} /> Download Android App
          </a>
          <button
            type="button"
            onClick={() => setVideoOpen(true)}
            className="chunk-btn w-full bg-cream-100 px-8 py-4 text-base text-ink sm:w-auto"
          >
            <Play size={18} className="text-coral" /> Watch Project Demo
          </button>
        </div>

        <div className="mt-14 flex items-center justify-center gap-3 opacity-70">
          <span className="h-[3px] w-10 rounded bg-navy/40" />
          <BotGlyph />
          <span className="h-[3px] w-10 rounded bg-navy/40" />
        </div>
      </div>

      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />
    </section>
  );
}

function BotGlyph() {
  return (
    <span
      aria-hidden="true"
      className="flex h-12 w-12 animate-wiggle items-center justify-center rounded-2xl border-[3px] border-navy bg-mustard shadow-chunk-sm"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="#1d3557" strokeWidth="2">
        <rect x="5" y="8" width="14" height="11" rx="3" />
        <circle cx="9.5" cy="13" r="1.4" fill="#1d3557" />
        <circle cx="14.5" cy="13" r="1.4" fill="#1d3557" />
        <path d="M9.5 16.5h5" strokeLinecap="round" />
        <path d="M12 8V4m0 0h.01" strokeLinecap="round" />
      </svg>
    </span>
  );
}
