/**
 * A charted cycle, drawn rather than screenshotted.
 *
 * This is the one thing knowHer does that a calendar cannot, so the site shows
 * it instead of describing it. It is explicitly an illustration — the caption
 * in copy.ts says so — because presenting invented readings as somebody's real
 * chart would be exactly the kind of false precision the product refuses.
 *
 * The shape is honest even though the numbers are not: a low follicular
 * stretch, a dip, a sustained rise above the coverline, and ovulation marked
 * one day BEFORE the rise and confirmed three days after it — never ahead.
 */

/** °F, day 1 → 28. Low phase, a dip at 13, a shift from day 15 that holds. */
const TEMPS = [
  97.42, 97.38, 97.5, 97.44, 97.36, 97.48, 97.4, 97.52, 97.46, 97.38, 97.5, 97.44, 97.28, 97.46,
  97.88, 97.96, 97.92, 98.06, 98.0, 98.12, 98.04, 97.98, 98.1, 98.02, 98.14, 98.06, 97.96, 97.9,
];

/** Sivi's symbols under the chart: dry → sticky → watery → egg-white → dry. */
const MUCUS = [
  '',
  '',
  '',
  '·',
  '·',
  '·',
  '≈',
  '≈',
  '≋',
  '≋',
  '≋',
  '≋',
  '≋',
  '≈',
  '·',
  '·',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
  '',
];

const COVERLINE = 97.7;
const OVULATION_DAY = 14;
const CONFIRMED_DAY = 17;

const WIDTH = 720;
const HEIGHT = 300;
const PAD = { top: 24, right: 20, bottom: 44, left: 44 };
const MIN_F = 97.1;
const MAX_F = 98.35;

const plotWidth = WIDTH - PAD.left - PAD.right;
const plotHeight = HEIGHT - PAD.top - PAD.bottom;

const x = (day: number) => PAD.left + ((day - 1) / (TEMPS.length - 1)) * plotWidth;
const y = (temp: number) => PAD.top + ((MAX_F - temp) / (MAX_F - MIN_F)) * plotHeight;

export function ChartIllustration({ className = '' }: { className?: string }) {
  const line = TEMPS.map((temp, index) => `${x(index + 1)},${y(temp)}`).join(' ');

  return (
    <figure className={className}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="h-auto w-full"
        role="img"
        aria-label="An illustration of a charted cycle: waking temperatures stay low for about two weeks, dip, then rise above a coverline and stay there. Ovulation is marked on day 14 and confirmed on day 17, three days later."
      >
        {/* The luteal stretch, shaded only from the day the shift was confirmed. */}
        <rect
          x={x(CONFIRMED_DAY)}
          y={PAD.top}
          width={x(TEMPS.length) - x(CONFIRMED_DAY)}
          height={plotHeight}
          className="fill-luteal-tint"
        />

        {/* Horizontal guides, quietly. */}
        {[97.2, 97.6, 98.0, 98.3].map((temp) => (
          <g key={temp}>
            <line
              x1={PAD.left}
              x2={WIDTH - PAD.right}
              y1={y(temp)}
              y2={y(temp)}
              className="stroke-line"
              strokeWidth={1}
            />
            <text
              x={PAD.left - 10}
              y={y(temp) + 4}
              textAnchor="end"
              className="fill-muted text-[11px]"
            >
              {temp.toFixed(1)}
            </text>
          </g>
        ))}

        {/* The coverline: the app draws this, and it is the whole trick. */}
        <line
          x1={PAD.left}
          x2={WIDTH - PAD.right}
          y1={y(COVERLINE)}
          y2={y(COVERLINE)}
          className="stroke-calm"
          strokeWidth={1.75}
          strokeDasharray="6 5"
        />
        <text
          x={WIDTH - PAD.right}
          y={y(COVERLINE) - 8}
          textAnchor="end"
          className="fill-calm text-[11px] font-semibold"
        >
          coverline
        </text>

        {/* Ovulation: the day it happened — marked, never predicted. */}
        <line
          x1={x(OVULATION_DAY)}
          x2={x(OVULATION_DAY)}
          y1={PAD.top}
          y2={PAD.top + plotHeight}
          className="stroke-ovulatory"
          strokeWidth={1.75}
        />
        <text
          x={x(OVULATION_DAY) + 7}
          y={PAD.top + 12}
          className="fill-ovulatory text-[11px] font-semibold"
        >
          ovulation
        </text>

        <polyline
          points={line}
          fill="none"
          className="stroke-primary"
          strokeWidth={2.25}
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {TEMPS.map((temp, index) => (
          <circle
            key={index}
            cx={x(index + 1)}
            cy={y(temp)}
            r={3.5}
            className="fill-surface stroke-primary"
            strokeWidth={2}
          />
        ))}

        {/* Mucus row, aligned by cycle day — the corroborating signal. */}
        {MUCUS.map((symbol, index) =>
          symbol ? (
            <text
              key={index}
              x={x(index + 1)}
              y={HEIGHT - 18}
              textAnchor="middle"
              className="fill-follicular text-[13px]"
            >
              {symbol}
            </text>
          ) : null,
        )}

        {[1, 7, 14, 21, 28].map((day) => (
          <text
            key={day}
            x={x(day)}
            y={HEIGHT - 2}
            textAnchor="middle"
            className="fill-muted text-[11px]"
          >
            {day}
          </text>
        ))}
      </svg>
    </figure>
  );
}
