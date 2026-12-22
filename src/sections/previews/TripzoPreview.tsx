import { vars } from '../../utils/css';

const PANELS = 5;

/** The live site printed on a fold-out route map. Panels are nested, so they hinge like paper. */
function Panel({ index }: { index: number }) {
  return (
    <div className="tz-panel" style={vars({ '--turn': index === 0 ? 1 : index % 2 ? -2 : 2 })}>
      <div
        className="tz-face shot-tripzo"
        data-shade={index % 2 === 0}
        style={{ backgroundPosition: `${(index / (PANELS - 1)) * 100}% 0` }}
      />
      {index < PANELS - 1 && <Panel index={index + 1} />}
    </div>
  );
}

export function TripzoPreview() {
  return (
    <div
      className="scene tz"
      role="img"
      aria-label="Tripzo home page on a folding map: a route search beside a map with a line from Patna to New Delhi."
    >
      <div className="tz-map">
        <Panel index={0} />
      </div>
    </div>
  );
}
