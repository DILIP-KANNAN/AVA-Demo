import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Code2,
  Cpu,
  Loader2,
  RefreshCw,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { DemoEngine, RuntimeStep } from '@/hooks/useDemoEngine';
import { flowPhases, stepPhaseMap } from '@/config/toolRegistry';

const statusStyle: Record<RuntimeStep['status'], { dot: string; label: string; chip: string }> = {
  pending: { dot: 'bg-cream-300', label: 'Pending', chip: 'bg-cream-200 text-ink-muted' },
  running: { dot: 'bg-mustard-dark', label: 'Running', chip: 'bg-mustard text-ink' },
  completed: { dot: 'bg-teal-dark', label: 'Completed', chip: 'bg-teal-100 text-teal-dark' },
  failed: { dot: 'bg-coral', label: 'Failed', chip: 'bg-coral text-white' },
};

function StepCard({
  entry,
  index,
  active,
}: {
  entry: RuntimeStep;
  index: number;
  active: boolean;
}) {
  const [open, setOpen] = useState(false);
  const { step, status, isRecovery, willFail } = entry;
  const s = statusStyle[status];

  const StatusIcon =
    status === 'running' ? (
      <Loader2 size={13} className="animate-spin" />
    ) : status === 'completed' ? (
      <Check size={13} strokeWidth={3} />
    ) : status === 'failed' ? (
      <X size={13} strokeWidth={3} />
    ) : (
      <Clock size={13} />
    );

  return (
    <li className="relative pl-9">
      {/* connector */}
      {index !== 0 && (
        <span
          aria-hidden="true"
          className={`absolute left-[13px] top-0 h-full w-[3px] ${
            status === 'pending' ? 'bg-navy/15' : 'bg-navy/40'
          } -translate-y-full`}
        />
      )}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-1 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-navy shadow-chunk-sm ${
          status === 'failed' ? 'bg-coral text-white' : isRecovery ? 'bg-mustard text-ink' : 'bg-white text-ink'
        } ${status === 'running' ? 'animate-pulse' : ''}`}
      >
        {status === 'failed' ? <AlertTriangle size={13} /> : StatusIcon}
      </span>

      <div
        className={`rounded-xl border-[3px] border-navy bg-white shadow-chunk-sm transition-all ${
          active ? 'ring-4 ring-mustard/60' : ''
        } ${status === 'failed' ? 'border-coral' : ''} ${status === 'pending' ? 'opacity-60' : ''}`}
      >
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left"
        >
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-display text-xs uppercase text-ink">
                {step.id}. {step.name}
              </span>
              {isRecovery && (
                <span className="rounded border-2 border-navy bg-mustard px-1 font-mono text-[8px] font-bold uppercase text-ink">
                  Replan
                </span>
              )}
              {willFail && status === 'pending' && (
                <span className="rounded border-2 border-coral px-1 font-mono text-[8px] font-bold uppercase text-coral-dark">
                  Will fail (simulated)
                </span>
              )}
            </span>
            <span className="mt-0.5 flex flex-wrap items-center gap-2">
              <span className="truncate font-mono text-[10px] text-ink-muted">{step.tool}</span>
              <span className={`rounded px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase ${s.chip}`}>
                {s.label}
              </span>
            </span>
          </span>
          {open ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
        </button>

        {open && (
          <dl className="space-y-1.5 border-t-2 border-dashed border-navy/25 px-3 py-2.5 text-[11px] leading-snug">
            <div className="flex gap-2">
              <dt className="flex shrink-0 items-center gap-1 font-mono text-[9px] font-bold uppercase text-ink-muted">
                <Wrench size={10} /> Params
              </dt>
              <dd className="font-mono text-[10px] text-ink">
                {Object.entries(step.params)
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ')}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] font-bold uppercase text-ink-muted">Why this tool</dt>
              <dd className="text-ink">{step.reason}</dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] font-bold uppercase text-ink-muted">Expected</dt>
              <dd className="text-ink">{step.expected}</dd>
            </div>
            {step.result && status !== 'pending' && (
              <div>
                <dt className="font-mono text-[9px] font-bold uppercase text-teal-dark">Observed</dt>
                <dd className={status === 'failed' ? 'font-semibold text-coral-dark' : 'text-ink'}>
                  {step.result}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>
    </li>
  );
}

export function ExecutionTimeline({ engine }: { engine: DemoEngine }) {
  const { steps, activeStep, phase, progress, elapsed, task } = engine;
  const [showPayload, setShowPayload] = useState(false);

  const reachedPhases = new Set<string>();
  steps.forEach((s, i) => {
    if (i <= activeStep || s.status === 'completed' || s.status === 'failed') {
      const p = stepPhaseMap[s.step.name];
      if (p) reachedPhases.add(p);
    }
  });
  if (phase === 'done') {
    flowPhases.forEach((p) => reachedPhases.add(p));
  }

  return (
    <section aria-label="Execution timeline" className="chunk-card bg-cream-100 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-lg uppercase text-ink">Execution timeline</h3>
        <div className="flex items-center gap-2 font-mono text-[10px] text-ink-muted">
          <span>
            {phase === 'running' || phase === 'paused' ? `${elapsed}s elapsed` : phase === 'done' ? 'complete' : 'idle'}
          </span>
          <span>·</span>
          <span>{progress}%</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mt-3 h-4 overflow-hidden rounded-full border-[3px] border-navy bg-white">
        <div
          className="h-full bg-teal transition-all duration-500"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      {/* Dispatch Route Badge & Raw Payload Inspector */}
      <div
        className={`mt-3 rounded-xl border-[3px] border-navy p-3 transition-colors ${
          task.category === 'fastpath' ? 'bg-mustard-100 shadow-chunk-sm' : 'bg-teal-50 shadow-chunk-sm'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-lg border-2 border-navy text-white shadow-chunk-sm ${
                task.category === 'fastpath' ? 'bg-tangerine' : 'bg-teal-dark'
              }`}
            >
              {task.category === 'fastpath' ? <Zap size={14} /> : <Cpu size={14} />}
            </span>
            <div>
              <p className="font-display text-xs uppercase tracking-wide text-ink">
                {task.badge}
              </p>
              <p className="font-mono text-[9px] text-ink-muted">
                {task.category === 'fastpath'
                  ? 'Sub-15ms deterministic Regex Classifier (patterns.ts) · Instant native dispatch'
                  : 'On-device Qwen3-4B via llama.rn · GBNF Grammar Constrained JSON · Multi-step ReAct loop'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowPayload((v) => !v)}
            className="rounded-lg border-2 border-navy bg-white px-2 py-1 font-mono text-[9px] font-bold text-ink hover:bg-cream-100 flex items-center gap-1 shadow-chunk-sm"
          >
            <Code2 size={11} />
            {showPayload ? 'Hide Engine Payload' : 'Inspect Engine Payload'}
          </button>
        </div>

        {/* Expandable Raw Engine Payload Viewer */}
        {showPayload && (
          <div className="mt-3 rounded-lg border-2 border-navy bg-navy-deep p-3 font-mono text-[10px] text-cream-100 overflow-x-auto">
            <div className="flex items-center justify-between pb-1.5 border-b border-white/20 text-[9px] text-teal-300">
              <span className="font-bold">{task.rawPayload?.title ?? 'Engine Payload'}</span>
              <span className="uppercase text-[8px] bg-white/10 px-1.5 py-0.5 rounded">
                {task.rawPayload?.type === 'regex' ? 'Regex Parser Output' : 'GBNF Grammar Sampler Output'}
              </span>
            </div>
            <pre className="mt-2 text-[10px] leading-relaxed text-cream-100">
              {task.rawPayload?.content}
            </pre>
          </div>
        )}
      </div>

      {/* Cognitive pipeline */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5" aria-hidden="true">
        {flowPhases.map((p, i) => {
          const reached = reachedPhases.has(p);
          return (
            <span key={p} className="flex items-center gap-1.5">
              <span
                className={`rounded-full border-2 border-navy px-2 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wide transition-colors ${
                  reached ? 'bg-navy text-cream-100' : 'bg-white text-ink-muted'
                }`}
              >
                {p}
              </span>
              {i < flowPhases.length - 1 && <ChevronRight size={9} className="text-ink-muted" />}
            </span>
          );
        })}
      </div>

      {/* Steps */}
      {steps.length > 0 ? (
        <ol className="mt-5 space-y-3">
          {steps.map((entry, i) => (
            <StepCard key={entry.key} entry={entry} index={i} active={i === activeStep} />
          ))}
        </ol>
      ) : (
        <div className="mt-5 flex items-center gap-2 rounded-xl border-[3px] border-dashed border-navy/40 bg-white/60 p-4">
          <RefreshCw size={16} className="shrink-0 text-ink-muted" />
          <p className="text-sm text-ink-muted">
            Pick an example task (or type your own goal) and run it — the full agentic trace will
            appear here step by step.
          </p>
        </div>
      )}

      {phase === 'running' && (
        <p className="mt-4 rounded-lg border-2 border-mustard-dark bg-mustard-100 p-2 text-center font-mono text-[10px] font-bold uppercase tracking-wide text-ink">
          AVA is executing — the simulated phone on the left mirrors each tool call
        </p>
      )}
    </section>
  );
}
