import { useRef, useState, type MutableRefObject, type PointerEvent as ReactPointerEvent } from 'react';
import type { JoystickVector } from '../../features/corridor3d/types';

interface VirtualJoystickProps {
  vectorRef: MutableRefObject<JoystickVector>;
  disabled?: boolean;
}

const MAX_RADIUS = 40;

export function VirtualJoystick({ vectorRef, disabled = false }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerIdRef = useRef<number | null>(null);
  const [knobPos, setKnobPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const resetStick = () => {
    activePointerIdRef.current = null;
    vectorRef.current.x = 0;
    vectorRef.current.y = 0;
    setKnobPos({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const updateFromClientPos = (clientX: number, clientY: number) => {
    const baseEl = baseRef.current;
    if (!baseEl) return;
    const rect = baseEl.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    if (dist > MAX_RADIUS) {
      dx = (dx / dist) * MAX_RADIUS;
      dy = (dy / dist) * MAX_RADIUS;
    }

    setKnobPos({ x: dx, y: dy });
    // Normalize: +x right, +y forward (up on screen = negative dy)
    vectorRef.current.x = dx / MAX_RADIUS;
    vectorRef.current.y = -dy / MAX_RADIUS;
  };

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    e.stopPropagation();
    activePointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId || disabled) return;
    e.preventDefault();
    e.stopPropagation();
    updateFromClientPos(e.clientX, e.clientY);
  };

  const handlePointerUpOrCancel = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    resetStick();
  };

  return (
    <div
      className={`select-none flex flex-col items-center gap-1.5 ${
        disabled ? 'opacity-45 pointer-events-none' : ''
      }`}
    >
      <div
        ref={baseRef}
        role="application"
        aria-label="Joystick navigasi karakter"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        className="relative w-[112px] h-[112px] sm:w-[118px] sm:h-[118px] rounded-full border-2 border-slate-300/90 shadow-lg flex items-center justify-center touch-none cursor-grab active:cursor-grabbing"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.86)' }}
      >
        {/* Crosshair subtle directional markers */}
        <span
          aria-hidden="true"
          className="absolute top-2 text-[10px] font-extrabold text-slate-400 leading-none"
        >
          ▲
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-2 text-[10px] font-extrabold text-slate-400 leading-none"
        >
          ▼
        </span>
        <span
          aria-hidden="true"
          className="absolute left-2.5 text-[10px] font-extrabold text-slate-400 leading-none"
        >
          ◀
        </span>
        <span
          aria-hidden="true"
          className="absolute right-2.5 text-[10px] font-extrabold text-slate-400 leading-none"
        >
          ▶
        </span>

        {/* Inner guide ring */}
        <span
          aria-hidden="true"
          className="w-[62px] h-[62px] rounded-full border border-dashed border-blue-300/80 pointer-events-none"
        />

        {/* Movable tactile thumb knob */}
        <div
          className="absolute w-11 h-11 rounded-full border-2 border-white shadow-md pointer-events-none flex items-center justify-center transition-colors"
          style={{
            backgroundColor: isDragging ? '#1E40AF' : '#1D4ED8',
            transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
          }}
        >
          <span className="w-3.5 h-3.5 rounded-full bg-white/40" />
        </div>
      </div>
      <span
        className="text-[10px] font-bold tracking-wide text-slate-700 px-2 py-0.5 rounded-md border border-slate-200"
        style={{ backgroundColor: 'rgba(255, 255, 255, 0.88)' }}
      >
        Gerak
      </span>
    </div>
  );
}
