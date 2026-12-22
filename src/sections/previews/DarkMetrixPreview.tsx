import { useEffect, useRef } from 'react';
import { vars } from '../../utils/css';

const COLUMNS = 6;
const ROWS = 4;

/** A wall of flip tiles. They turn over in a wave from the cursor to show a second page of the site. */
export function DarkMetrixPreview() {
  const wall = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = wall.current;
    const card = node?.closest<HTMLElement>('.card');
    if (!node || !card) return;
    const tiles = Array.from(node.children) as HTMLElement[];
    const onEnter = (event: PointerEvent) => {
      const box = node.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * COLUMNS;
      const y = ((event.clientY - box.top) / box.height) * ROWS;
      tiles.forEach((tile, i) => {
        const distance = Math.hypot((i % COLUMNS) + 0.5 - x, Math.floor(i / COLUMNS) + 0.5 - y);
        tile.style.setProperty('--delay', `${Math.round(distance * 70)}ms`);
      });
    };
    card.addEventListener('pointerenter', onEnter);
    return () => card.removeEventListener('pointerenter', onEnter);
  }, []);

  return (
    <div
      className="scene dm"
      role="img"
      aria-label="Dark Metrix home page split into a wall of tiles that flip over to show its expertise page."
    >
      <div ref={wall} className="dm-wall">
        {Array.from({ length: COLUMNS * ROWS }, (_, i) => {
          const column = i % COLUMNS;
          const row = Math.floor(i / COLUMNS);
          return (
            <div
              key={i}
              className="dm-tile"
              style={vars({
                '--c': column,
                '--r': row,
                '--z': ((i * 0.618) % 1).toFixed(2),
                '--delay': `${(column + row) * 60}ms`,
              })}
            >
              <i className="shot-darkmetrix-home" />
              <i className="shot-darkmetrix-expertise" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
