import { Brain, CheckCircle2, CircleDashed, Database, MessageSquareText, Puzzle, Zap } from 'lucide-react';
import { SectionHeading } from '@/components/layout/SectionHeading';
import { coreModules, shortTermMemory, longTermMemory } from '@/config/architecture';
import { memoryExamples, memoryBounds } from '@/config/memoryExamples';

const accentStyles = {
  teal: { card: 'bg-teal-50', chip: 'bg-teal text-white' },
  tangerine: { card: 'bg-tangerine-50', chip: 'bg-tangerine text-white' },
  mustard: { card: 'bg-mustard-50', chip: 'bg-mustard text-ink' },
  coral: { card: 'bg-coral-50', chip: 'bg-coral text-white' },
} as const;

const moduleIcons = [MessageSquareText, Puzzle, Zap, Brain];

export function ModulesSection() {
  return (
    <section id="architecture" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
      <SectionHeading
        kicker="The system"
        title={
          <>
            Four modules, <span className="text-teal-dark">one agent</span>
          </>
        }
        sub="AVA is built from four cooperating parts — natural interaction, planning, monitored execution, and recovery with memory."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {coreModules.map((m, i) => {
          const a = accentStyles[m.accent];
          const Icon = moduleIcons[i] ?? Puzzle;
          return (
            <article
              key={m.id}
              className={`chunk-card ${a.card} p-6 transition-transform hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border-[3px] border-navy ${a.chip} shadow-chunk-sm`}
                >
                  <Icon size={20} />
                </span>
                <span className="font-display text-3xl text-navy/15" aria-hidden="true">
                  {m.letter}
                </span>
              </div>
              <h3 className="mt-4 font-display text-lg uppercase leading-snug text-ink">{m.title}</h3>
              <p className="mt-1 text-sm font-semibold italic text-ink-soft">{m.tagline}</p>
              <ul className="mt-4 space-y-2">
                {m.points.map((p) => (
                  <li key={p} className="flex gap-2 text-sm leading-relaxed text-ink">
                    <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-teal-dark" />
                    {p}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      {/* Memory spotlight */}
      <div className="mt-14 rounded-3xl border-[3px] border-navy bg-navy p-6 shadow-chunk-lg sm:p-10">
        <span className="sticker rotate-1 bg-mustard">Memory spotlight</span>
        <h3 className="mt-4 font-display text-2xl uppercase text-cream-100">
          Two memories, both on your device
        </h3>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div className="chunk-card bg-cream-100 p-5">
            <p className="flex items-center gap-2 font-display text-sm uppercase text-ink">
              <Database size={16} className="text-teal-dark" /> {shortTermMemory.title}
            </p>
            <p className="mt-1 text-xs font-semibold italic text-ink-muted">{shortTermMemory.subtitle}</p>
            <ul className="mt-3 space-y-1.5">
              {shortTermMemory.items.map((it) => (
                <li key={it} className="flex gap-2 text-sm text-ink">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-teal-dark" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
          <div className="chunk-card bg-cream-100 p-5">
            <p className="flex items-center gap-2 font-display text-sm uppercase text-ink">
              <Database size={16} className="text-tangerine-dark" /> {longTermMemory.title}
            </p>
            <p className="mt-1 text-xs font-semibold italic text-ink-muted">{longTermMemory.subtitle}</p>
            <ul className="mt-3 space-y-1.5">
              {longTermMemory.items.map((it) => (
                <li key={it} className="flex gap-2 text-sm text-ink">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-tangerine-dark" />
                  {it}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <h4 className="mt-8 font-mono text-xs uppercase tracking-widest text-mustard">
          How memory shapes future decisions
        </h4>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          {memoryExamples.map((ex) => (
            <div key={ex.situation} className="rounded-xl border-[3px] border-cream-100/30 bg-navy-deep p-4">
              <p className="text-sm font-bold leading-snug text-cream-100">{ex.situation}</p>
              <dl className="mt-2 space-y-1.5 text-xs leading-relaxed">
                <div>
                  <dt className="font-mono text-[9px] font-bold uppercase text-teal">Short-term</dt>
                  <dd className="text-cream-200">{ex.shortTermEffect}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[9px] font-bold uppercase text-mustard">Long-term</dt>
                  <dd className="text-cream-200">{ex.longTermEffect}</dd>
                </div>
                <div>
                  <dt className="font-mono text-[9px] font-bold uppercase text-tangerine">Result</dt>
                  <dd className="text-cream-200">{ex.outcome}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>

        <div className="mt-6 rounded-xl border-[3px] border-dashed border-cream-100/40 p-4">
          <p className="flex items-center gap-2 font-mono text-[10px] font-bold uppercase tracking-widest text-cream-100">
            <CircleDashed size={13} /> What memory does not do
          </p>
          <ul className="mt-2 space-y-1">
            {memoryBounds.map((b) => (
              <li key={b} className="text-xs leading-relaxed text-cream-200">
                — {b}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
