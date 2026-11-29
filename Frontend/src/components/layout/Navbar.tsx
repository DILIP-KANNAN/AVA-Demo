import { useEffect, useState } from 'react';
import { Menu, X, Sparkles } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';
import { triggerDownload } from '@/components/layout/DownloadToast';

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b-[3px] border-navy transition-colors duration-200 ${
        scrolled ? 'bg-cream-50/95 shadow-chunk-sm' : 'bg-cream-50'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#home" className="flex items-center gap-2" aria-label="AVA home">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border-[3px] border-navy bg-navy font-display text-sm text-cream-100 shadow-chunk-sm">
            A
          </span>
          <span className="font-display text-lg tracking-wide text-ink">
            {siteConfig.brand.name}
            <span className="ml-2 hidden font-mono text-[10px] font-normal uppercase tracking-widest text-ink-muted sm:inline">
              {siteConfig.brand.longName}
            </span>
          </span>
        </a>

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {siteConfig.nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              className="rounded-lg px-3 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-mustard-100"
            >
              {n.label}
            </a>
          ))}
          <a
            href={siteConfig.links.androidApp}
            download="AVA-v0.1.0-release.apk"
            onClick={(e) => {
              e.preventDefault();
              triggerDownload(siteConfig.links.androidApp, 'AVA-v0.1.0-release.apk');
            }}
            className="chunk-btn ml-3 bg-tangerine px-4 py-2 text-xs text-white"
          >
            <Sparkles size={13} /> Get AVA
          </a>
        </nav>

        <button
          type="button"
          className="rounded-lg border-[3px] border-navy bg-white p-1.5 shadow-chunk-sm md:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t-[3px] border-navy bg-cream-50 px-4 pb-4 pt-2 md:hidden">
          {siteConfig.nav.map((n) => (
            <a
              key={n.href}
              href={n.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-mustard-100"
            >
              {n.label}
            </a>
          ))}
          <a
            href={siteConfig.links.androidApp}
            download="AVA-v0.1.0-release.apk"
            onClick={(e) => {
              e.preventDefault();
              setOpen(false);
              triggerDownload(siteConfig.links.androidApp, 'AVA-v0.1.0-release.apk');
            }}
            className="chunk-btn mt-2 w-full bg-tangerine text-xs text-white"
          >
            <Sparkles size={13} /> Get AVA
          </a>
        </nav>
      )}
    </header>
  );
}
