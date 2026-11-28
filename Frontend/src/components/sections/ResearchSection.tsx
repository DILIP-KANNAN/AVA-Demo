import {
  ArrowDown,
  Bot,
  CheckCircle2,
  Cpu,
  FlaskConical,
  Languages,
  ListChecks,
  Mic,
  Plug,
  Shield,
  Smartphone,
  Volume2,
  Brain,
  Hourglass,
} from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { researchItems, architectureFlow } from '@/config/researchContent';
import type { StatusTone } from '@/config/researchContent';

const flowIcons: Record<string, typeof Mic> = {
  mic: Mic,
  languages: Languages,
  brain: Brain,
  cpu: Cpu,
  list: ListChecks,
  plug: Plug,
  smartphone: Smartphone,
  shield: Shield,
  volume: Volume2,
};

const statusChip: Record<StatusTone, { label: string; cls: string }> = {
  implemented: { label: 'Implemented', cls: 'bg-teal text-white' },
  proposed: { label: 'Proposed / Future', cls: 'bg-mustard text-ink' },
};

export function ResearchSection() {
  const implemented = researchItems.filter((r) => r.status === 'implemented');
  const proposed = researchItems.filter((r) => r.status === 'proposed');

  return (
    <section id="research" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
      <SectionHeading
        kicker="Research & innovation"
        title={
          <>
            The engineering <span className="text-coral">behind AVA</span>
          </>
        }
        sub="A research-backed system design. Each item is labelled as implemented in the prototype or proposed for future work — no smoke and mirrors."
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="grid gap-4 sm:grid-cols-2">
          {researchItems.map((r) => {
            const chip = statusChip[r.status];
            return (
              <article key={r.title} className="chunk-card bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display text-sm uppercase leading-snug text-ink">{r.title}</h3>
                  <span className={`shrink-0 rounded border-2 border-navy px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase ${chip.cls}`}>
                    {chip.label}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{r.detail}</p>
              </article>
            );
          })}
        </div>

        {/* Architecture flow */}
        <aside className="chunk-card h-fit bg-navy p-6 lg:sticky lg:top-24">
          <span className="sticker -rotate-1 bg-mustard">Architecture</span>
          <h3 className="mt-4 font-display text-lg uppercase text-cream-100">
            How a goal travels through AVA
          </h3>
          <ol className="mt-5 space-y-0">
            {architectureFlow.map((f, i) => {
              const Icon = flowIcons[f.icon] ?? Bot;
              return (
                <li key={f.label} className="relative flex gap-3 pb-5 last:pb-0">
                  {i < architectureFlow.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[17px] top-9 h-full w-[3px] bg-cream-100/25"
                    />
                  )}
                  <span className="relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-[3px] border-cream-100 bg-navy-deep text-mustard">
                    <Icon size={15} />
                  </span>
                  <div className="pt-1.5">
                    <p className="text-sm font-bold text-cream-100">{f.label}</p>
                  </div>
                </li>
              );
            })}
          </ol>
          <div className="mt-2 flex items-center gap-2 rounded-xl border-[3px] border-dashed border-cream-100/30 p-3">
            <Hourglass size={14} className="shrink-0 text-mustard" />
            <p className="text-[11px] leading-snug text-cream-200">
              Every arrow is verified: observation and recovery wrap the whole loop, not just the end.
            </p>
          </div>
        </aside>
      </div>

      {/* Status legend */}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <span className="flex items-center gap-2 text-xs font-bold text-ink">
          <CheckCircle2 size={14} className="text-teal-dark" /> {implemented.length} implemented in prototype
        </span>
        <span className="flex items-center gap-2 text-xs font-bold text-ink">
          <FlaskConical size={14} className="text-mustard-dark" /> {proposed.length} proposed future enhancements
        </span>
        <span className="flex items-center gap-1 text-xs text-ink-muted">
          <ArrowDown size={12} /> Labels on every card above
        </span>
      </div>
    </section>
  );
}
