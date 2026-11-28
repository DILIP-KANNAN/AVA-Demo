import { Mic, Smartphone, Volume2 } from 'lucide-react';
import type { DemoEngine } from '@/hooks/useDemoEngine';
import { SimulatedPhone } from './PhoneScreen';
import { InteractionPanel } from './InteractionPanel';
import { ExecutionTimeline } from './ExecutionTimeline';
import { siteConfig } from '@/config/siteConfig';

function DeviceOverlay({ engine }: { engine: DemoEngine }) {
  const { overlay, phase } = engine;

  if (overlay === 'mic' && (phase === 'recognized' || phase === 'idle')) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center bg-navy-deep/85 backdrop-blur-[1px]">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-full border-[3px] border-cream-100 bg-coral">
          <span className="absolute inset-0 animate-pulse-ring rounded-full border-[3px] border-coral" />
          <Mic size={26} className="text-white" />
        </div>
        <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-cream-100">
          Listening… (simulated)
        </p>
      </div>
    );
  }

  if (overlay === 'signin') {
    return (
      <div className="pointer-events-none absolute inset-0 ring-4 ring-inset ring-coral/80" />
    );
  }

  if (overlay === 'final' && phase === 'done') {
    return (
      <div className="absolute inset-x-2 bottom-2 flex flex-col gap-1 rounded-xl border-[3px] border-teal-dark bg-white p-2 shadow-chunk-teal z-20">
        <div className="flex items-center gap-1.5 text-teal-dark">
          <Volume2 size={14} className="shrink-0 animate-bounce" />
          <p className="font-mono text-[9px] uppercase tracking-wider font-bold">
            AVA Spoken Audio (Live TTS)
          </p>
        </div>
        <p className="text-[10px] font-semibold leading-snug text-ink line-clamp-3">
          "{engine.task.finalResponse[engine.lang]}"
        </p>
      </div>
    );
  }

  return null;
}

export function DemoSection({ engine }: { engine: DemoEngine }) {
  return (
    <section id="demo" className="relative z-10 mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6 clear-both">
      <div className="mb-10 text-center">
        <span className="sticker -rotate-2 bg-mustard">Live demo · simulated on this page</span>
        <h2 className="mt-4 font-display text-3xl uppercase leading-tight text-ink sm:text-4xl">
          Watch AVA <span className="text-tangerine">think</span>, act &amp; recover
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-ink-soft">
          Give AVA a goal and follow it through the full agentic loop — intent, planning, tool
          calls, observation, verification and replanning — mirrored live on a simulated phone.
        </p>
      </div>

      <div className="grid gap-8 items-start lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
        {/* Left: simulated device */}
        <div className="lg:sticky lg:top-24 lg:self-start">
          <SimulatedPhone
            screen={engine.currentScreen}
            focus={engine.currentFocus}
            overlay={<DeviceOverlay engine={engine} />}
            wifiEnabled={engine.wifiEnabled}
            bluetoothEnabled={engine.bluetoothEnabled}
            volumeLevel={engine.volumeLevel}
            toastMessage={engine.toastMessage}
            showVolumeSlider={engine.showVolumeSlider}
          >
            <div className="mx-auto mt-4 flex max-w-[280px] items-center justify-center gap-2 rounded-xl border-[3px] border-navy bg-white p-2.5">
              <Smartphone size={15} className="shrink-0 text-ink" />
              <p className="text-[10px] font-semibold leading-snug text-ink-muted">
                Simulation only — this page never touches a real Android system.
              </p>
            </div>
          </SimulatedPhone>
        </div>

        {/* Right: interaction panel + timeline */}
        <div className="space-y-8">
          <InteractionPanel engine={engine} />
          <ExecutionTimeline engine={engine} />
        </div>
      </div>
    </section>
  );
}
