import { Sparkles } from 'lucide-react';

const phrases = [
  'Offline-first',
  'Local AI',
  'Tamil + Tanglish',
  'Accessibility focused',
  'On-device memory',
  'Observe • Plan • Act',
  'No cloud required',
];

export function Marquee() {
  const row = (
    <div className="flex shrink-0 items-center gap-6 pr-6">
      {phrases.map((p) => (
        <span key={p} className="flex items-center gap-6 whitespace-nowrap font-mono text-xs font-bold uppercase tracking-widest text-cream-100">
          {p}
          <Sparkles size={12} className="text-mustard" />
        </span>
      ))}
    </div>
  );

  return (
    <div
      aria-hidden="true"
      className="overflow-hidden border-y-[3px] border-navy bg-navy py-2.5"
    >
      <div className="flex w-max animate-marquee">
        {row}
        {row}
      </div>
    </div>
  );
}
