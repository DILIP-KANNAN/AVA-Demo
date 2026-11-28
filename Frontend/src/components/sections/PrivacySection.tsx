import { CloudOff, HardDrive, ShieldCheck, Smartphone } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { privacyPoints, cloudVsAva } from '@/config/showcaseContent';

export function PrivacySection() {
  return (
    <section id="privacy" className="border-y-[3px] border-navy bg-navy py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-10 text-center">
          <span className="sticker rotate-1 bg-teal text-white">Privacy by architecture</span>
          <h2 className="mt-4 font-display text-3xl uppercase leading-[1.15] text-cream-100 sm:text-4xl">
            Your Intelligence.{' '}
            <span className="text-mustard">Your Device.</span>{' '}
            <span className="text-tangerine">Your Privacy.</span>
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {privacyPoints.map((p) => (
            <article
              key={p.title}
              className="rounded-2xl border-[3px] border-cream-100/30 bg-navy-deep p-5 transition-colors hover:border-mustard"
            >
              <ShieldCheck size={18} className="text-teal" />
              <h3 className="mt-3 font-display text-sm uppercase text-cream-100">{p.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-cream-200">{p.detail}</p>
            </article>
          ))}
        </div>

        {/* Comparison */}
        <div className="mt-12 grid items-stretch gap-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]">
          <div className="rounded-2xl border-[3px] border-cream-100/30 bg-cream-100 p-6">
            <p className="flex items-center gap-2 font-display text-sm uppercase text-ink">
              <CloudOff size={16} className="text-coral-dark" /> {cloudVsAva.cloud.title}
            </p>
            <ul className="mt-4 space-y-2">
              {cloudVsAva.cloud.points.map((pt) => (
                <li key={pt} className="flex gap-2 text-sm text-ink-soft">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-coral" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center justify-center md:flex-col">
            <span className="flex h-12 w-12 items-center justify-center rounded-full border-[3px] border-navy bg-mustard font-display text-xs text-ink shadow-chunk-sm">
              VS
            </span>
          </div>

          <div className="rounded-2xl border-[3px] border-mustard bg-navy-deep p-6 shadow-chunk-mustard">
            <p className="flex items-center gap-2 font-display text-sm uppercase text-cream-100">
              <Smartphone size={16} className="text-teal" /> {cloudVsAva.ava.title}
            </p>
            <ul className="mt-4 space-y-2">
              {cloudVsAva.ava.points.map((pt) => (
                <li key={pt} className="flex gap-2 text-sm text-cream-200">
                  <HardDrive size={15} className="mt-0.5 shrink-0 text-teal" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mx-auto mt-8 max-w-2xl rounded-xl border-[3px] border-dashed border-cream-100/40 p-4 text-center text-xs leading-relaxed text-cream-200">
          {cloudVsAva.note}
        </p>
      </div>
    </section>
  );
}
