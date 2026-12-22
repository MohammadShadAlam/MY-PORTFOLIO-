import { vars } from '../../utils/css';

/** Records as slabs. Matching marks mean matching data; on hover the copies are lifted out. */
const MARKS = {
  a: { shape: 'circle', bars: [26, 11, 17] },
  b: { shape: 'square', bars: [15, 24, 10] },
  c: { shape: 'diamond', bars: [20, 9, 23] },
  d: { shape: 'half', bars: [11, 18, 22] },
} as const;

const RECORDS: { mark: keyof typeof MARKS; to: number; copy?: boolean }[] = [
  { mark: 'a', to: 0 },
  { mark: 'b', to: 1 },
  { mark: 'a', to: 0, copy: true },
  { mark: 'c', to: 2 },
  { mark: 'b', to: 1, copy: true },
  { mark: 'd', to: 3 },
  { mark: 'a', to: 0, copy: true },
];

export function DataGuardPreview() {
  return (
    <div
      className="scene dg"
      role="img"
      aria-label="A stack of record slabs in which some carry identical marks. The duplicates lift out and the unique records close up."
    >
      <div className="dg-table">
        {RECORDS.map(({ mark, to, copy }, i) => {
          const { shape, bars } = MARKS[mark];
          return (
            <div key={i} className="dg-row" data-copy={copy} style={vars({ '--from': i, '--to': to + 1.5, '--i': i })}>
              <div className="dg-face">
                <i className={`dg-mark dg-${shape}`} />
                {bars.map((width, k) => (
                  <i key={k} className="dg-bar" style={vars({ '--w': width })} />
                ))}
              </div>
              <i className="dg-front" />
              <i className="dg-side" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
