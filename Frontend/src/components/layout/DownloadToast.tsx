import { useState, useEffect } from 'react';
import { Smartphone, CheckCircle, X } from 'lucide-react';
import { siteConfig } from '@/config/siteConfig';

export function triggerDownload(url: string = siteConfig.links.androidApp, filename: string = 'AVA-v0.1.0-release.apk') {
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  if (url.startsWith('http')) {
    link.target = '_blank';
    link.rel = 'noreferrer';
  }
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.dispatchEvent(
    new CustomEvent('ava-show-download-toast', {
      detail: { filename },
    })
  );
}

export function DownloadToast() {
  const [visible, setVisible] = useState(false);
  const [filename, setFilename] = useState('AVA-v0.1.0-release.apk');

  useEffect(() => {
    const handler = (e: Event) => {
      const customEvent = e as CustomEvent<{ filename?: string }>;
      if (customEvent.detail?.filename) {
        setFilename(customEvent.detail.filename);
      }
      setVisible(true);
    };

    window.addEventListener('ava-show-download-toast', handler);
    return () => window.removeEventListener('ava-show-download-toast', handler);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), 6000);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 max-w-sm rounded-2xl border-[3px] border-navy bg-navy p-4 text-cream-100 shadow-chunk-lg transition-all"
    >
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-cream-100 bg-teal text-white">
          <Smartphone size={20} />
        </div>
        <div className="flex-1 pr-1">
          <div className="flex items-center gap-1.5 font-display text-xs uppercase tracking-wide text-mustard">
            <CheckCircle size={14} className="text-teal" />
            <span>Download Started</span>
          </div>
          <p className="mt-1 text-xs font-semibold leading-relaxed text-cream-100">
            <span className="font-bold underline text-white">{filename}</span> is downloading.
          </p>
          <div className="mt-2 rounded-lg border border-cream-100/25 bg-navy-deep/80 px-2.5 py-1.5 text-[11px] leading-snug text-cream-200">
            📱 <strong className="text-white">Note:</strong> Developed for usage in Android.
            Please install on an Android device running Android 10+.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setVisible(false)}
          className="rounded-lg p-1 text-cream-200 hover:bg-navy-deep hover:text-white"
          aria-label="Dismiss toast"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
