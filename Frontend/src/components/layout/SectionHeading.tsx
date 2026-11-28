import { type ReactNode } from 'react';

export function SectionHeading({
  kicker,
  title,
  sub,
  rotate = '-rotate-1',
}: {
  kicker: string;
  title: ReactNode;
  sub?: string;
  rotate?: string;
}) {
  return (
    <div className="mb-10 text-center">
      <span className={`sticker ${rotate} bg-teal text-white`}>{kicker}</span>
      <h2 className="mt-4 font-display text-3xl uppercase leading-[1.15] text-ink sm:text-4xl">
        {title}
      </h2>
      {sub && <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-ink-soft">{sub}</p>}
    </div>
  );
}
