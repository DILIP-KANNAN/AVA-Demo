import { ArrowUpRight, Bot, Github, Mail, Play } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { showcaseItems } from '@/config/showcaseContent';
import { siteConfig } from '@/config/siteConfig';
import { triggerDownload } from '@/components/layout/DownloadToast';

const accentStyles = {
  teal: 'hover:shadow-chunk-teal',
  tangerine: 'hover:shadow-chunk-orange',
  mustard: 'hover:shadow-chunk-mustard',
  coral: 'hover:shadow-chunk-coral',
  navy: 'hover:shadow-chunk',
} as const;

export function ShowcaseSection() {
  return (
    <section id="showcase" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
      <SectionHeading
        kicker="Project showcase"
        title={
          <>
            Read the <span className="text-tangerine">research</span>, watch it run
          </>
        }
        sub="Every artefact from the project — paper, architecture, evaluation and code — in one place. Links and descriptions are configurable."
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {showcaseItems.map((item, i) => (
          <article
            key={item.id}
            className={`chunk-card flex flex-col bg-white p-5 transition-all hover:-translate-y-1 ${accentStyles[item.accent]}`}
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-3xl text-navy/15" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <span className="h-3 w-10 rounded-full border-2 border-navy bg-mustard" aria-hidden="true" />
            </div>
            <h3 className="mt-2 font-display text-base uppercase leading-snug text-ink">{item.title}</h3>
            <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{item.description}</p>
            <a
              href={item.link}
              target={item.link.startsWith('#') ? '_self' : '_blank'}
              rel={item.link.startsWith('#') ? undefined : 'noreferrer'}
              className="mt-4 inline-flex items-center gap-1.5 self-start rounded-lg border-[3px] border-navy bg-cream-100 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-ink shadow-chunk-sm transition-all hover:-translate-y-0.5 hover:bg-mustard-100"
            >
              {item.id === 'github' ? <Github size={13} /> : item.id === 'video' ? <Play size={13} /> : <ArrowUpRight size={13} />}
              {item.linkLabel}
            </a>
          </article>
        ))}
      </div>

      {/* Download band */}
      <div
        id="download"
        className="mt-14 scroll-mt-24 rounded-3xl border-[3px] border-navy bg-tangerine p-8 text-center shadow-chunk-lg sm:p-12"
      >
        <Bot size={36} className="mx-auto text-white" aria-hidden="true" />
        <h3 className="mt-4 font-display text-2xl uppercase text-white sm:text-3xl">
          Put AVA on your phone
        </h3>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-white/90">
          The interactive proof-of-concept lives on this page — the full offline-first, multilingual
          experience lives in the Android application.
        </p>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href={siteConfig.links.androidApp}
            download="AVA-v0.1.0-release.apk"
            onClick={(e) => {
              e.preventDefault();
              triggerDownload(siteConfig.links.androidApp, 'AVA-v0.1.0-release.apk');
            }}
            className="chunk-btn bg-navy px-8 py-4 text-sm text-cream-100"
          >
            <Bot size={17} /> Download Android App
          </a>
          <a
            href={siteConfig.links.github}
            target="_blank"
            rel="noreferrer"
            className="chunk-btn bg-cream-100 px-8 py-4 text-sm text-ink"
          >
            <Github size={16} /> View Source
          </a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="border-t-[3px] border-navy bg-navy-deep px-4 py-12 text-cream-200 sm:px-6">
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-display text-xl text-cream-100">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border-[3px] border-cream-100 bg-tangerine text-sm">
              A
            </span>
            {siteConfig.brand.name}
          </p>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-cream-200/70">
            {siteConfig.brand.longName}
          </p>
          <p className="mt-4 max-w-xs text-sm leading-relaxed">{siteConfig.footer.identity}</p>
        </div>

        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-mustard">
            Team
          </p>
          <ul className="mt-3 space-y-2">
            {siteConfig.footer.team.map((m) => (
              <li key={m.name} className="text-sm">
                <span className="font-bold text-cream-100">{m.name}</span>
                <span className="block text-xs text-cream-200/70">{m.role}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-mustard">
            Connect
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-mustard"
              >
                <Github size={14} /> GitHub repository
              </a>
            </li>
            <li>
              <a href={`mailto:${siteConfig.footer.contact}`} className="inline-flex items-center gap-2 hover:text-mustard">
                <Mail size={14} /> {siteConfig.footer.contact}
              </a>
            </li>
            <li>
              <a href={siteConfig.links.demoVideo} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 hover:text-mustard">
                <Play size={14} /> Demonstration video
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t-2 border-cream-100/15 pt-6">
        <p className="text-xs leading-relaxed text-cream-200/60">{siteConfig.footer.disclaimer}</p>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-cream-200/40">
          © {new Date().getFullYear()} {siteConfig.brand.name} research project — simulated demonstration website
        </p>
      </div>
    </footer>
  );
}
