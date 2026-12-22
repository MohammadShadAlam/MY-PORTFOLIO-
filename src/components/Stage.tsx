import { useEffect, useRef } from 'react';
import { pins, type StageName } from '../pins/director';
import { cn } from '../utils/cn';

/** An empty box that reserves room for the sculpture. The director reads its position every frame. */
export function Stage({ name, className }: { name: StageName; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? pins.addStage(name, ref.current) : undefined), [name]);
  return <div ref={ref} className={cn('stage', className)} aria-hidden="true" />;
}
