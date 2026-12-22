import { vars } from '../../utils/css';

/** A barbell on a blueprint: one side built, the other still drawn. Hover pulls it apart. */
const PLATES = [
  { x: 17, size: 54 },
  { x: 25, size: 44 },
  { x: 32.5, size: 31 },
  { x: 39, size: 10 },
];

const LAYERS = [0, 1, 2, 3, 4];

export function FitFlowPreview() {
  return (
    <div
      className="scene ff"
      role="img"
      aria-label="A barbell on blueprint paper. One half is solid, the other half is only an outline, because the app is still being built."
    >
      <div className="ff-barbell">
        <i className="ff-shaft" />
        <i className="ff-shaft ff-shaft-turned" />
        {[-1, 1].flatMap((side) =>
          PLATES.map(({ x, size }, i) => (
            <div
              key={`${side}${i}`}
              className="ff-plate"
              data-built={side < 0}
              style={vars({ '--x': x * side, '--spread': (i + 1) * 3.4 * side, '--size': size, '--i': i })}
            >
              {LAYERS.map((layer) => (
                <i key={layer} style={vars({ '--layer': layer - 2 })} />
              ))}
            </div>
          )),
        )}
      </div>
    </div>
  );
}
