import { useEffect, useRef, useState } from 'react';

const CHARSET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789·-/:.';

type FlapProps = {
  char: string;
  /** Stagger, in milliseconds, before the tile starts flipping. */
  delay: number;
  reducedMotion: boolean;
};

function Flap({ char, delay, reducedMotion }: FlapProps) {
  const [shown, setShown] = useState(reducedMotion ? char : ' ');
  const [tick, setTick] = useState(0);
  const settled = useRef(reducedMotion);

  useEffect(() => {
    if (reducedMotion) {
      setShown(char);
      settled.current = true;
      return;
    }

    let interval: number | undefined;
    const timeout = window.setTimeout(
      () => {
        let step = 0;
        const steps = 6 + Math.floor(Math.random() * 6);
        interval = window.setInterval(() => {
          step += 1;
          setTick((value) => value + 1);
          if (step >= steps) {
            setShown(char);
            settled.current = true;
            window.clearInterval(interval);
          } else {
            setShown(CHARSET[Math.floor(Math.random() * CHARSET.length)]);
          }
        }, 55);
      },
      settled.current ? 0 : delay,
    );

    return () => {
      window.clearTimeout(timeout);
      if (interval !== undefined) window.clearInterval(interval);
    };
  }, [char, delay, reducedMotion]);

  // Remounting on every tick restarts the CSS flip animation.
  return (
    <span className="flap" key={tick} aria-hidden="true">
      <span className="flap__top" data-char={shown} />
      <span className="flap__bottom" data-char={shown} />
    </span>
  );
}

export type BoardRow = {
  label: string;
  value: string;
};

type SplitFlapBoardProps = {
  title: string;
  meta: string;
  rows: BoardRow[];
  reducedMotion: boolean;
};

/**
 * A split-flap departure board. The tiles are decorative: the same information is
 * exposed to assistive technology through the group's label.
 */
export function SplitFlapBoard({ title, meta, rows, reducedMotion }: SplitFlapBoardProps) {
  let tile = 0;

  return (
    <div className="board" role="group" aria-label={`${title}. ${rows.map((row) => `${row.label}: ${row.value}`).join('. ')}`}>
      <div className="board__head" aria-hidden="true">
        <span>{title}</span>
        <span>{meta}</span>
      </div>
      <dl className="board__rows" aria-hidden="true">
        {rows.map((row) => (
          <div className="board__row" key={row.label}>
            <dt>{row.label}</dt>
            <dd>
              {Array.from(row.value).map((char, index) => {
                const delay = tile++ * 18;
                return <Flap key={`${row.label}-${index}`} char={char} delay={delay} reducedMotion={reducedMotion} />;
              })}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
