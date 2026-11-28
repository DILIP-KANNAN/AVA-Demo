import { useState } from 'react';
import {
  ChevronDown,
  CircleStop,
  Mic,
  Play,
  RotateCcw,
  Square,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import type { DemoEngine } from '@/hooks/useDemoEngine';
import { useSpeechInput } from '@/hooks/useSpeechInput';
import { languages } from '@/config/demoTasks';
import { siteConfig } from '@/config/siteConfig';

const accentRing = 'shadow-chunk-teal';

export function InteractionPanel({ engine }: { engine: DemoEngine }) {
  const {
    lang,
    setLang,
    goalInput,
    setGoalInput,
    phase,
    steps,
    recognized,
    task,
    selectTask,
    start,
    stop,
    resume,
    cancel,
    reset,
    failureSeen,
    failureEnabled,
    toggleFailure,
    elapsed,
  } = engine;

  const [showWorkflow, setShowWorkflow] = useState(false);
  const speech = useSpeechInput(lang, (text) => {
    setGoalInput(text);
    start(text);
  });

  const busy = phase === 'running' || phase === 'recognized';
  const idle = phase === 'idle' || phase === 'cancelled' || phase === 'done';

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    start();
  };

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Recognized / interpreted goal */}
      <div className="chunk-card bg-cream-100 p-4" aria-live="polite">
        <p className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Recognized input
        </p>
        <p className="mt-1 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink">
          {phase === 'idle' && !recognized ? '—' : recognized || '—'}
        </p>
        {phase !== 'idle' && (
          <>
            <p className="mt-2 flex items-center gap-1 font-mono text-[10px] uppercase tracking-widest text-teal-dark">
              <Sparkles size={11} /> Interpreted goal
            </p>
            <p className="mt-1 text-sm leading-snug text-ink">{task.interpreted[lang]}</p>
          </>
        )}
        {phase === 'done' && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border-[3px] border-teal-dark bg-teal-50 p-3">
            <Volume2 size={16} className="mt-0.5 shrink-0 text-teal-dark" />
            <p className="text-sm font-semibold leading-snug text-ink">{task.finalResponse[lang]}</p>
          </div>
        )}
        {phase === 'cancelled' && (
          <p className="mt-2 rounded-lg border-2 border-coral bg-coral-50 p-2 text-xs font-bold text-coral-dark">
            Demonstration cancelled. Nothing was executed.
          </p>
        )}
      </div>

      {/* Microphone + text input */}
      <form onSubmit={onSubmit} className="chunk-card bg-white p-4">
        <label htmlFor="goal-input" className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Your goal — speak it or type it
        </label>
        <div className="mt-2 flex items-stretch gap-2">
          <button
            type="button"
            onClick={speech.toggle}
            disabled={busy || !speech.supported}
            aria-label={
              speech.supported
                ? speech.listening
                  ? 'Stop voice input'
                  : 'Start voice input'
                : 'Voice input not supported in this browser'
            }
            className={`relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-[3px] border-navy bg-coral text-white shadow-chunk transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:bg-ink-muted/40 ${
              speech.listening ? 'animate-pulse' : ''
            }`}
          >
            {speech.listening && (
              <span className="absolute inset-0 animate-pulse-ring rounded-full border-[3px] border-coral" />
            )}
            <Mic size={22} />
          </button>
          <input
            id="goal-input"
            type="text"
            value={goalInput}
            onChange={(e) => setGoalInput(e.target.value)}
            placeholder={
              speech.supported
                ? '…or type your goal here and press Run'
                : 'Type your goal here and press Run (voice not supported in this browser)'
            }
            className="w-full rounded-xl border-[3px] border-navy bg-cream-50 px-3 text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none"
          />
        </div>
        {speech.error && <p className="mt-2 text-xs font-semibold text-coral-dark">{speech.error}</p>}
        {!speech.supported && (
          <p className="mt-2 text-xs text-ink-muted">
            Voice input needs a browser with speech recognition. Typing works everywhere.
          </p>
        )}

        {/* Quick Suggestion Chips */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 pt-1">
          <span className="font-mono text-[9px] uppercase tracking-wider text-ink-muted">Quick test:</span>
          <button
            type="button"
            onClick={() => {
              selectTask('wifi');
              start('Turn on Wi-Fi');
            }}
            disabled={busy}
            className="rounded-md border-2 border-navy bg-mustard-100 px-2 py-0.5 text-[10px] font-bold text-ink hover:bg-mustard transition-colors disabled:opacity-50"
          >
            ⚡ "Turn on Wi-Fi"
          </button>
          <button
            type="button"
            onClick={() => {
              selectTask('volume');
              start('Set media volume to 80%');
            }}
            disabled={busy}
            className="rounded-md border-2 border-navy bg-mustard-100 px-2 py-0.5 text-[10px] font-bold text-ink hover:bg-mustard transition-colors disabled:opacity-50"
          >
            ⚡ "Set volume 80%"
          </button>
          <button
            type="button"
            onClick={() => {
              selectTask('shopping');
              start('Open shopping app, search for rice and read the first three results.');
            }}
            disabled={busy}
            className="rounded-md border-2 border-navy bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-dark hover:bg-teal-100 transition-colors disabled:opacity-50"
          >
            🧠 "Search rice"
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="submit"
            disabled={busy || (!goalInput.trim() && phase === 'idle')}
            className="chunk-btn flex-1 bg-teal text-white"
          >
            <Play size={15} /> Run goal
          </button>
          {phase === 'running' && (
            <button type="button" onClick={stop} className="chunk-btn bg-mustard text-ink">
              <Square size={14} /> Stop
            </button>
          )}
          {phase === 'paused' && (
            <button type="button" onClick={resume} className="chunk-btn bg-mustard text-ink">
              <Play size={14} /> Resume
            </button>
          )}
          {(phase === 'running' || phase === 'paused' || phase === 'recognized') && (
            <button type="button" onClick={cancel} className="chunk-btn bg-coral text-white">
              <X size={14} /> Cancel
            </button>
          )}
          {(phase === 'done' || phase === 'cancelled') && (
            <button type="button" onClick={reset} className="chunk-btn bg-white text-ink">
              <RotateCcw size={14} /> Reset
            </button>
          )}
        </div>
        {phase === 'paused' && (
          <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-tangerine-dark">
            <CircleStop size={13} /> Paused after {elapsed}s. Resume or cancel — the plan holds its state.
          </p>
        )}
      </form>

      {/* Language selector */}
      <fieldset className="chunk-card bg-white p-4">
        <legend className="px-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Response language
        </legend>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Response language">
          {languages.map((l) => (
            <button
              key={l.code}
              type="button"
              role="radio"
              aria-checked={lang === l.code}
              onClick={() => setLang(l.code)}
              className={`rounded-lg border-[3px] border-navy px-3 py-1.5 text-xs font-bold transition-colors ${
                lang === l.code ? 'bg-navy text-cream-100 shadow-chunk-sm' : 'bg-cream-100 text-ink hover:bg-cream-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink-muted">
          {languages.find((l) => l.code === lang)?.hint}
        </p>
      </fieldset>

      {/* Example tasks */}
      <fieldset className="chunk-card bg-white p-4">
        <legend className="px-1 font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Example tasks
        </legend>
        <div className="space-y-2">
          {engine.demoTasks.map((t, i) => {
            const active = engine.taskId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => selectTask(t.id)}
                aria-pressed={active}
                className={`w-full rounded-xl border-[3px] border-navy p-2.5 text-left text-xs font-semibold leading-snug transition-all ${
                  active
                    ? 'bg-mustard text-ink shadow-chunk-sm'
                    : 'bg-cream-50 text-ink hover:-translate-y-0.5 hover:bg-cream-100 hover:shadow-chunk-sm'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 min-w-0">
                    <span className="shrink-0 inline-flex h-4 w-4 items-center justify-center rounded-full border-2 border-navy bg-white text-[9px]">
                      {i + 1}
                    </span>
                    <span className="truncate">{t.goal}</span>
                  </span>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${
                      t.category === 'fastpath'
                        ? 'border border-amber-600 bg-amber-100 text-amber-800'
                        : 'border border-teal-700 bg-teal-100 text-teal-800'
                    }`}
                  >
                    {t.category === 'fastpath' ? '⚡ Fast Path' : '🧠 Deep Path'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Failure simulation toggle */}
      <div
        className={`chunk-card p-4 ${failureEnabled ? 'bg-coral-50' : 'bg-white'}`}
        id="failure-simulator"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs uppercase tracking-wide text-ink">
              Simulate execution failure
            </p>
            <p className="mt-1 text-xs leading-snug text-ink-muted">
              Deterministically fails one tool call, then shows how AVA observes the change, replans
              and recovers.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={failureEnabled}
            aria-label="Simulate execution failure"
            onClick={() => toggleFailure(!failureEnabled)}
            className={`relative h-8 w-14 shrink-0 rounded-full border-[3px] border-navy transition-colors ${
              failureEnabled ? 'bg-coral' : 'bg-cream-200'
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full border-2 border-navy bg-white transition-all ${
                failureEnabled ? 'left-7' : 'left-0.5'
              }`}
            />
          </button>
        </div>
        {failureSeen && (
          <p className="mt-2 rounded-lg border-2 border-coral bg-white p-2 text-xs font-semibold text-coral-dark">
            A failure was injected and AVA replanned around it — see the timeline below.
          </p>
        )}
      </div>

      {/* Expandable workflow / params */}
      {steps.length > 0 && (
        <div className="chunk-card bg-navy text-cream-100">
          <button
            type="button"
            onClick={() => setShowWorkflow((v) => !v)}
            aria-expanded={showWorkflow}
            className="flex w-full items-center justify-between px-4 py-3"
          >
            <span className="font-mono text-[11px] uppercase tracking-widest">
              Generated workflow &amp; tool parameters
            </span>
            <ChevronDown
              size={16}
              className={`transition-transform ${showWorkflow ? 'rotate-180' : ''}`}
            />
          </button>
          {showWorkflow && (
            <pre className="max-h-72 overflow-auto border-t-2 border-cream-100/20 p-4 font-mono text-[10px] leading-relaxed text-cream-200">
{JSON.stringify(
  steps.map(({ step }) => ({
    step: step.id,
    name: step.name,
    tool: step.tool,
    params: step.params,
    expected: step.expected,
  })),
  null,
  2,
)}
            </pre>
          )}
        </div>
      )}

      <p className="text-center font-mono text-[10px] leading-snug text-ink-muted">
        Everything on this screen is a local simulation. This website has no access to any Android
        device, files or applications. Get the real thing at the{' '}
        <a href={siteConfig.links.androidApp} target="_blank" rel="noreferrer" className="underline">
          Android app
        </a>
        .
      </p>
    </div>
  );
}

export { accentRing };
