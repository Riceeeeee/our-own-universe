'use client';

import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Eraser, PenLine, RotateCcw, Trash2 } from 'lucide-react';

const CANVAS_WIDTH = 1200;
const CANVAS_HEIGHT = 600;
const CANVAS_BACKGROUND = '#fff8f3';

type Point = { x: number; y: number };
type Stroke = {
  points: Point[];
  color: string;
  width: number;
  isEraser: boolean;
};

export type HandwritingCanvasHandle = {
  exportPng: () => Promise<Blob | null>;
  clear: () => void;
};

type HandwritingCanvasProps = {
  onDrawingChange?: (hasDrawing: boolean) => void;
};

const penColors = ['#7a243c', '#df6175', '#4f8f68', '#526fa8'];

export const HandwritingCanvas = forwardRef<HandwritingCanvasHandle, HandwritingCanvasProps>(
  function HandwritingCanvas({ onDrawingChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const activeStrokeRef = useRef<Stroke | null>(null);
    const [strokes, setStrokes] = useState<Stroke[]>([]);
    const [color, setColor] = useState(penColors[0]);
    const [width, setWidth] = useState(9);
    const [isEraser, setIsEraser] = useState(false);

    const paintBackground = useCallback((context: CanvasRenderingContext2D) => {
      context.save();
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = CANVAS_BACKGROUND;
      context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      context.restore();
    }, []);

    const drawStroke = useCallback((context: CanvasRenderingContext2D, stroke: Stroke) => {
      if (stroke.points.length === 0) return;

      context.save();
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = stroke.isEraser ? CANVAS_BACKGROUND : stroke.color;
      context.fillStyle = stroke.isEraser ? CANVAS_BACKGROUND : stroke.color;
      context.lineWidth = stroke.width;

      if (stroke.points.length === 1) {
        const point = stroke.points[0];
        context.beginPath();
        context.arc(point.x, point.y, stroke.width / 2, 0, Math.PI * 2);
        context.fill();
        context.restore();
        return;
      }

      context.beginPath();
      context.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let index = 1; index < stroke.points.length - 1; index += 1) {
        const point = stroke.points[index];
        const nextPoint = stroke.points[index + 1];
        context.quadraticCurveTo(
          point.x,
          point.y,
          (point.x + nextPoint.x) / 2,
          (point.y + nextPoint.y) / 2
        );
      }
      const lastPoint = stroke.points[stroke.points.length - 1];
      context.lineTo(lastPoint.x, lastPoint.y);
      context.stroke();
      context.restore();
    }, []);

    const drawLatestSegment = useCallback((context: CanvasRenderingContext2D, stroke: Stroke) => {
      const pointCount = stroke.points.length;
      if (pointCount < 2) return;

      const previousPoint = stroke.points[pointCount - 2];
      const currentPoint = stroke.points[pointCount - 1];

      context.save();
      context.lineCap = 'round';
      context.lineJoin = 'round';
      context.strokeStyle = stroke.isEraser ? CANVAS_BACKGROUND : stroke.color;
      context.lineWidth = stroke.width;
      context.beginPath();

      if (pointCount === 2) {
        context.moveTo(previousPoint.x, previousPoint.y);
        context.lineTo(currentPoint.x, currentPoint.y);
      } else {
        const beforePreviousPoint = stroke.points[pointCount - 3];
        context.moveTo(
          (beforePreviousPoint.x + previousPoint.x) / 2,
          (beforePreviousPoint.y + previousPoint.y) / 2
        );
        context.quadraticCurveTo(
          previousPoint.x,
          previousPoint.y,
          (previousPoint.x + currentPoint.x) / 2,
          (previousPoint.y + currentPoint.y) / 2
        );
      }

      context.stroke();
      context.restore();
    }, []);

    const redraw = useCallback((nextStrokes: Stroke[]) => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      if (!context) return;
      paintBackground(context);
      nextStrokes.forEach((stroke) => drawStroke(context, stroke));
    }, [drawStroke, paintBackground]);

    useEffect(() => {
      redraw(strokes);
      onDrawingChange?.(strokes.length > 0);
    }, [onDrawingChange, redraw, strokes]);

    const pointFromEvent = (event: React.PointerEvent<HTMLCanvasElement>): Point => {
      const rectangle = event.currentTarget.getBoundingClientRect();
      return {
        x: ((event.clientX - rectangle.left) / rectangle.width) * CANVAS_WIDTH,
        y: ((event.clientY - rectangle.top) / rectangle.height) * CANVAS_HEIGHT,
      };
    };

    const startStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      const stroke: Stroke = {
        points: [pointFromEvent(event)],
        color,
        width: isEraser ? Math.max(width * 3, 30) : width,
        isEraser,
      };
      activeStrokeRef.current = stroke;
      const context = event.currentTarget.getContext('2d');
      if (context) drawStroke(context, stroke);
    };

    const continueStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
      const activeStroke = activeStrokeRef.current;
      if (!activeStroke) return;
      event.preventDefault();
      activeStroke.points.push(pointFromEvent(event));
      const context = event.currentTarget.getContext('2d');
      if (context) drawLatestSegment(context, activeStroke);
    };

    const finishStroke = (event: React.PointerEvent<HTMLCanvasElement>) => {
      const activeStroke = activeStrokeRef.current;
      if (!activeStroke) return;
      event.preventDefault();
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
      activeStrokeRef.current = null;
      setStrokes((current) => [...current, activeStroke]);
    };

    const clear = useCallback(() => {
      activeStrokeRef.current = null;
      setStrokes([]);
    }, []);

    useImperativeHandle(ref, () => ({
      clear,
      exportPng: () => new Promise((resolve) => {
        const canvas = canvasRef.current;
        if (!canvas) {
          resolve(null);
          return;
        }
        redraw(strokes);
        canvas.toBlob(resolve, 'image/png');
      }),
    }), [clear, redraw, strokes]);

    return (
      <div>
        <div className="overflow-hidden rounded-[1.6rem] border border-[var(--rose-border)] bg-[var(--cream)] shadow-[inset_0_0_24px_rgba(174,63,91,0.06)]">
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            aria-label="Vùng viết lời nhắn bằng tay"
            onPointerDown={startStroke}
            onPointerMove={continueStroke}
            onPointerUp={finishStroke}
            onPointerCancel={finishStroke}
            className="block aspect-[2/1] w-full touch-none cursor-crosshair bg-[var(--cream)]"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/80 bg-white/55 p-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsEraser(false)}
              aria-label="Dùng bút"
              aria-pressed={!isEraser}
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${!isEraser ? 'bg-[var(--rose)] text-white' : 'text-[var(--wine-soft)] hover:bg-[var(--soft-pink)]'}`}
            >
              <PenLine aria-hidden="true" className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setIsEraser(true)}
              aria-label="Dùng tẩy"
              aria-pressed={isEraser}
              className={`flex h-11 w-11 items-center justify-center rounded-xl transition ${isEraser ? 'bg-[var(--rose)] text-white' : 'text-[var(--wine-soft)] hover:bg-[var(--soft-pink)]'}`}
            >
              <Eraser aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>

          <div className="flex items-center gap-2" aria-label="Màu bút">
            {penColors.map((penColor) => (
              <button
                key={penColor}
                type="button"
                onClick={() => {
                  setColor(penColor);
                  setIsEraser(false);
                }}
                aria-label={`Chọn màu ${penColor}`}
                aria-pressed={color === penColor && !isEraser}
                className={`h-8 w-8 rounded-full border-[3px] border-white shadow-sm transition ${color === penColor && !isEraser ? 'scale-110 ring-2 ring-[var(--rose)] ring-offset-1' : ''}`}
                style={{ backgroundColor: penColor }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label className="flex min-h-11 items-center gap-2 rounded-xl bg-[var(--soft-pink)]/60 px-3 text-sm text-[var(--wine-soft)]">
              <span className="sr-only">Độ dày nét bút</span>
              <input
                type="range"
                min="5"
                max="18"
                value={width}
                onChange={(event) => setWidth(Number(event.target.value))}
                className="w-20 accent-[var(--rose)]"
              />
            </label>
            <button
              type="button"
              onClick={() => setStrokes((current) => current.slice(0, -1))}
              disabled={strokes.length === 0}
              aria-label="Hoàn tác nét cuối"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--wine-soft)] transition hover:bg-[var(--soft-pink)] disabled:opacity-35"
            >
              <RotateCcw aria-hidden="true" className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={clear}
              disabled={strokes.length === 0}
              aria-label="Xóa toàn bộ nét vẽ"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-[var(--muted-rose)] transition hover:bg-[var(--soft-pink)] hover:text-[var(--wine)] disabled:opacity-35"
            >
              <Trash2 aria-hidden="true" className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    );
  }
);
