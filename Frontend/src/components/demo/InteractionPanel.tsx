import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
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
import { triggerDownload } from '@/components/layout/DownloadToast';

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
    unsupportedWarning,
    speakCurrentResponse,
  } = engine;

  const [showWorkflow, setShowWorkflow] = useState(false);
  const [tasksExpanded, setTasksExpanded] = useState(false);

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
    <div className="flex flex-col gap-4">
      {/* Caution Callout: On-Device LLM Disclaimer */}
      <div className="flex items-start gap-2.5 rounded-xl border-2 border-amber-500/80 bg-amber-50 p-3 text-xs text-amber-950 shadow-sm">
        <AlertTriangle size={18} className="mt-0.5 shrink-0 text-amber-600" />
        <div className="leading-snug">
          <span className="font-bold uppercase tracking-wide text-amber-900">
            Demo Simulator Notice:
          </span>{' '}
          The on-device Qwen3-4B local LLM runs natively on Android hardware (Snapdragon 680) and is not connected to this static web preview.
          <span className="block mt-1 font-semibold text-amber-800">
            ⚡ Active live commands in this demo: Fast-Path rules (Wi-Fi on/off, Volume 0–100%, Bluetooth) and 3 ReAct agent scenarios (Shopping, PDF date, Messages).
          </span>
        </div>
      </div>

      {/* Unsupported Warning Banner if user typed something beyond demo scope */}
      {unsupportedWarning && (
        <div className="flex items-start gap-2 rounded-xl border-2 border-coral bg-coral-50 p-3 text-xs text-coral-dark shadow-sm">
          <AlertCircle size={16} className="mt-0.5 shrink-0 text-coral" />
          <div className="flex-1 text-[11px] leading-relaxed">
            {unsupportedWarning}
          </div>
        </div>
      )}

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
          <div className="mt-3 flex flex-col gap-2 rounded-xl border-[3px] border-teal-dark bg-teal-50 p-3">
            <div className="flex items-start gap-2">
              <Volume2 size={16} className="mt-0.5 shrink-0 text-teal-dark" />
              <p className="text-sm font-semibold leading-snug text-ink">{task.finalResponse[lang]}</p>
            </div>
            <div className="flex items-center justify-end pt-1">
              <button
                type="button"
                onClick={speakCurrentResponse}
                className="inline-flex items-center gap-1.5 rounded-lg border-2 border-navy bg-white px-2.5 py-1 text-xs font-bold text-ink shadow-chunk-sm hover:bg-cream-100 active:translate-y-0.5"
              >
                <Volume2 size={13} className="text-teal-dark" />
                Replay Voice Response
              </button>
            </div>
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
                ? '…try "Set volume to 30%", "Turn off Wi-Fi", or pick below'
                : 'Type "Set volume to 30%", "Turn off Wi-Fi", or pick below'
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
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5 pt-1">
          <span className="font-mono text-[9px] uppercase tracking-wider text-ink-muted">Quick test:</span>
          <button
            type="button"
            onClick={() => {
              setGoalInput('Set volume to 35%');
              start('Set volume to 35%');
            }}
            disabled={busy}
            className="rounded-md border-2 border-navy bg-mustard-100 px-2 py-0.5 text-[10px] font-bold text-ink hover:bg-mustard transition-colors disabled:opacity-50"
          >
            ⚡ "Volume 35%"
          </button>
          <button
            type="button"
            onClick={() => {
              setGoalInput('Turn off Wi-Fi');
              start('Turn off Wi-Fi');
            }}
            disabled={busy}
            className="rounded-md border-2 border-navy bg-mustard-100 px-2 py-0.5 text-[10px] font-bold text-ink hover:bg-mustard transition-colors disabled:opacity-50"
          >
            ⚡ "Turn off Wi-Fi"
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
      <fieldset className="chunk-card bg-white p-3.5">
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
              className={`rounded-lg border-[3px] border-navy px-3 py-1 text-xs font-bold transition-colors ${
                lang === l.code ? 'bg-navy text-cream-100 shadow-chunk-sm' : 'bg-cream-100 text-ink hover:bg-cream-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[11px] text-ink-muted">
          {languages.find((l) => l.code === lang)?.hint}
        </p>
      </fieldset>

      {/* Compact Example Tasks with Accordion */}
      <fieldset className="chunk-card bg-white p-3.5">
        <div className="flex items-center justify-between gap-2 px-1">
          <legend className="font-mono text-[10px] uppercase tracking-widest text-ink-muted">
            Example tasks
          </legend>
          <button
            type="button"
            onClick={() => setTasksExpanded((v) => !v)}
            className="flex items-center gap-1 text-[11px] font-bold text-teal-dark hover:underline"
          >
            {tasksExpanded ? (
              <>
                <span>Compact view</span>
                <ChevronUp size={14} />
              </>
            ) : (
              <>
                <span>Show all tasks (5)</span>
                <ChevronDown size={14} />
              </>
            )}
          </button>
        </div>

        {/* Quick Task Pills for 1-click selection */}
        <div className="mt-2 flex flex-wrap gap-1.5" role="tablist">
          {engine.demoTasks.map((t) => {
            const active = engine.taskId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  selectTask(t.id);
                  setTasksExpanded(false);
                }}
                className={`rounded-lg border-2 border-navy px-2 py-1 text-[10px] font-bold transition-all ${
                  active
                    ? 'bg-mustard text-ink shadow-chunk-sm'
                    : 'bg-cream-100 text-ink-muted hover:bg-cream-200'
                }`}
              >
                {t.category === 'fastpath' ? '⚡ ' : '🧠 '}
                {t.id === 'wifi'
                  ? 'Wi-Fi'
                  : t.id === 'volume'
                  ? 'Volume'
                  : t.id === 'shopping'
                  ? 'Shopping'
                  : t.id === 'assignment'
                  ? 'Assignment PDF'
                  : 'Messages'}
              </button>
            );
          })}
        </div>

        {/* Compact Selected Task Highlight Bar */}
        {!tasksExpanded && (
          <div className="mt-2.5 flex items-center justify-between gap-2 rounded-xl border-2 border-navy bg-cream-50 p-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[8px] font-bold uppercase tracking-wider ${
                  task.category === 'fastpath'
                    ? 'border border-amber-600 bg-amber-100 text-amber-800'
                    : 'border border-teal-700 bg-teal-100 text-teal-800'
                }`}
              >
                {task.category === 'fastpath' ? '⚡ Fast Path' : '🧠 Deep Path'}
              </span>
              <p className="truncate font-semibold text-ink text-[11px]">
                {task.goal}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setTasksExpanded(true)}
              className="shrink-0 rounded-md border border-navy/40 bg-white px-2 py-0.5 text-[10px] font-bold text-ink-muted hover:text-ink hover:border-navy"
            >
              Details
            </button>
          </div>
        )}

        {/* Expanded Full Task Cards */}
        {tasksExpanded && (
          <div className="mt-3 space-y-2 border-t-2 border-dashed border-navy/20 pt-2.5">
            {engine.demoTasks.map((t, i) => {
              const active = engine.taskId === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    selectTask(t.id);
                    setTasksExpanded(false);
                  }}
                  aria-pressed={active}
                  className={`w-full rounded-xl border-[3px] border-navy p-2 text-left text-xs font-semibold leading-snug transition-all ${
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
        )}
      </fieldset>

      {/* Failure simulation toggle */}
      <div
        className={`chunk-card p-3.5 ${failureEnabled ? 'bg-coral-50' : 'bg-white'}`}
        id="failure-simulator"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-display text-xs uppercase tracking-wide text-ink">
              Simulate execution failure
            </p>
            <p className="mt-0.5 text-[11px] leading-snug text-ink-muted">
              Fails one tool call, then demonstrates how AVA observes the screen, replans and recovers.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={failureEnabled}
            aria-label="Simulate execution failure"
            onClick={() => toggleFailure(!failureEnabled)}
            className={`relative h-7 w-12 shrink-0 rounded-full border-[3px] border-navy transition-colors ${
              failureEnabled ? 'bg-coral' : 'bg-cream-200'
            }`}
          >
            <span
              className={`absolute top-0.5 h-4 w-4 rounded-full border-2 border-navy bg-white transition-all ${
                failureEnabled ? 'left-6' : 'left-0.5'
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
        <a
          href={siteConfig.links.androidApp}
          download="AVA-v0.1.0-release.apk"
          onClick={(e) => {
            e.preventDefault();
            triggerDownload(siteConfig.links.androidApp, 'AVA-v0.1.0-release.apk');
          }}
          className="underline font-bold text-ink hover:text-teal"
        >
          Android app
        </a>
        .
      </p>
    </div>
  );
}

export { accentRing };
