import { useEffect, useRef } from 'react';
import { startFlight } from './wingFlight';
import bat from './noctule.webp';

export function Flight({ moving }: { moving: boolean }) {
  const image = useRef<HTMLImageElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = surface.current;
    const texture = image.current;
    if (!canvas || !texture) return;

    let stop: (() => void) | undefined;
    function reset(event?: Event) {
      event?.preventDefault();
      stop?.();
      stop = undefined;
    }
    function start() {
      if (canvas && texture && texture.naturalWidth) stop = startFlight(canvas, texture);
    }
    if (texture.complete) start();
    else texture.addEventListener('load', start);
    canvas.addEventListener('webglcontextlost', reset);
    canvas.addEventListener('webglcontextrestored', start);
    return () => {
      texture.removeEventListener('load', start);
      canvas.removeEventListener('webglcontextlost', reset);
      canvas.removeEventListener('webglcontextrestored', start);
      reset();
    };
  }, [moving]);

  return (
    <div className="missing-flight" aria-hidden="true">
      {moving && <canvas ref={surface} />}
      <img ref={image} alt="" src={bat} draggable={false} />
    </div>
  );
}
