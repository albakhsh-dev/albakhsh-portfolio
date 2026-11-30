import React, { useEffect, useRef, useState, useCallback } from 'react';

export interface DollyGalleryItem {
  id?: string | number;
  title: string;
  subtitle?: string;
  category?: string;
  image: string;
  badge?: string;
  skills?: string[];
  desc?: string;
}

export interface DollyGalleryProps {
  /** Array of items to stack in 3D depth */
  items?: DollyGalleryItem[];
  /** Depth distance (in px) between stacked items along the Z-axis (default: 650) */
  depth?: number;
  /** Scroll sensitivity / velocity multiplier (default: 1.0) */
  speed?: number;
  /** Max depth distance beyond which cards become invisible (default: 2600) */
  fadeDistance?: number;
  /** Perspective distance in px (default: 1000) */
  perspective?: number;
  /** Custom CSS classes */
  className?: string;
  /** Callback fired when the active/closest card changes */
  onCardChange?: (index: number) => void;
  /** Callback fired when a card is clicked */
  onCardClick?: (index: number, item: DollyGalleryItem) => void;
}

/**
 * Dolly Gallery - React Bits Pro Component
 * Images stacked in depth that you fly through on scroll with 3D perspective,
 * smooth inertia, silver starlight foil glares, and interactive focal inspection.
 */
export const DollyGallery: React.FC<DollyGalleryProps> = ({
  items = [],
  depth = 650,
  speed = 1.0,
  fadeDistance = 2600,
  perspective = 1000,
  className = '',
  onCardChange,
  onCardClick,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const targetProgressRef = useRef(0);
  const currentProgressRef = useRef(0);
  const animFrameRef = useRef(0);
  const isDraggingRef = useRef(false);
  const startYRef = useRef(0);
  const startProgressRef = useRef(0);

  const numItems = items.length;
  const maxProgress = Math.max(0, numItems - 1);

  // Smooth lerp loop
  useEffect(() => {
    let lastActiveIndex = -1;

    const tick = () => {
      const diff = targetProgressRef.current - currentProgressRef.current;
      currentProgressRef.current += diff * 0.12;
      setScrollProgress(currentProgressRef.current);

      const closest = Math.max(0, Math.min(numItems - 1, Math.round(currentProgressRef.current)));
      if (closest !== lastActiveIndex) {
        lastActiveIndex = closest;
        onCardChange?.(closest);
      }

      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [numItems, onCardChange]);

  // Wheel handling with boundary chaining
  const handleWheel = useCallback((e: React.WheelEvent) => {
    const rawDelta = e.deltaY || e.deltaX;
    const isAtBottom = targetProgressRef.current >= maxProgress - 0.05 && currentProgressRef.current >= maxProgress - 0.15;
    const isAtTop = targetProgressRef.current <= 0.05 && currentProgressRef.current <= 0.15;

    // Boundary release: let page scroll when reaching ends!
    if ((isAtBottom && rawDelta > 0) || (isAtTop && rawDelta < 0)) {
      return;
    }

    e.preventDefault();
    const delta = rawDelta * 0.0015 * speed;
    targetProgressRef.current = Math.max(0, Math.min(maxProgress, targetProgressRef.current + delta));
  }, [maxProgress, speed]);

  // Touch / Drag handling
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    startYRef.current = e.clientY;
    startProgressRef.current = targetProgressRef.current;
    if (containerRef.current) {
      containerRef.current.setPointerCapture(e.pointerId);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current) return;
    const dy = startYRef.current - e.clientY;
    const progressDelta = (dy / 300) * speed;
    targetProgressRef.current = Math.max(0, Math.min(maxProgress, startProgressRef.current + progressDelta));
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDraggingRef.current = false;
    // Snap to nearest card
    targetProgressRef.current = Math.round(targetProgressRef.current);
  };

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative w-full h-[640px] overflow-hidden select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ perspective: `${perspective}px` }}
    >
      {/* 3D Depth Corridor */}
      <div
        className="absolute inset-0 flex items-center justify-center pointer-events-none"
        style={{ transformStyle: 'preserve-3d' }}
      >
        {items.map((item, index) => {
          const d = index - scrollProgress;
          const absD = Math.abs(d);

          // Culling cards that are too far behind or ahead
          if (d <= -0.45 || d >= 2.5) return null;

          const side = (index % 2 === 0) ? -1 : 1;
          const isFocal = absD < 0.20;

          const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

          let x = 0;
          let z = 0;
          let scale = 1.0;
          let opacity = 1.0;
          let brightness = 1.0;
          let zIndex = 100;

          if (d < 0) {
            // ZONE 1: Exiting card during transition (-0.45 < d < 0)
            const u = -d;
            const xDisplace = side * (isMobile ? 360 : 580);
            x = (u / 0.45) * xDisplace;
            z = u * 80;
            scale = 1.0 + u * 0.18;
            opacity = Math.max(0, 1.0 - (u / 0.38));
            brightness = Math.max(0.3, 1.0 - u * 1.2);
            zIndex = 180;
          } else if (absD < 0.05) {
            // ZONE 2: Focal card
            x = 0;
            z = 0;
            scale = 1.0;
            opacity = 1.0;
            brightness = 1.0;
            zIndex = 300;
          } else {
            // ZONE 3: Incoming queue cards stacked in depth
            const v = d;
            const trackX = side * (isMobile ? 240 : 360);
            if (v <= 1.0) {
              x = side * Math.pow(v, 0.8) * (isMobile ? 240 : 360);
              z = -v * 260;
              scale = Math.max(0.42, 1.0 / (1.0 + v * 0.55));
              opacity = Math.max(0, 1.0 - v * 0.42);
              brightness = Math.max(0.25, 1.0 - v * 0.55);
              zIndex = Math.round(200 - v * 40);
            } else {
              x = trackX + side * (v - 1.0) * 40;
              z = -260 - (v - 1.0) * 260;
              scale = Math.max(0.32, 0.64 - (v - 1.0) * 0.16);
              opacity = Math.max(0, 0.58 - (v - 1.0) * 0.38);
              brightness = Math.max(0.12, 0.45 - (v - 1.0) * 0.25);
              zIndex = Math.max(1, 150 - Math.round(v * 25));
            }
          }

          return (
            <div
              key={item.id ?? index}
              onClick={() => onCardClick?.(index, item)}
              className="absolute top-1/2 left-1/2 w-[340px] sm:w-[460px] md:w-[520px] aspect-[1.414/1] rounded-2xl overflow-hidden pointer-events-auto transition-shadow duration-300 select-none cursor-pointer"
              style={{
                transform: `translate(-50%, -50%) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) scale(${scale.toFixed(3)})`,
                opacity: opacity.toFixed(3),
                filter: `brightness(${brightness.toFixed(3)}) contrast(0.96)`,
                zIndex,
                backgroundColor: '#08090d',
                border: isFocal
                  ? '1px solid rgba(226, 232, 245, 0.55)'
                  : '1px solid rgba(244, 241, 234, 0.08)',
                boxShadow: isFocal
                  ? '0 25px 60px rgba(0,0,0,0.9), 0 0 35px rgba(226, 232, 245, 0.18)'
                  : '0 12px 28px rgba(0,0,0,0.55)',
              }}
            >
              {/* Image Frame */}
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                draggable={false}
                className="w-full h-full object-cover object-top select-none pointer-events-none"
              />

              {/* Luminous Specular Glare Overlay */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: isFocal
                    ? 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 60%, rgba(226,232,245,0.06) 100%)'
                    : 'transparent',
                }}
              />

              {/* Bottom Metadata Ribbon (Shown on focal card) */}
              <div
                className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4 bg-gradient-to-t from-[#08090d]/95 via-[#08090d]/85 to-transparent flex items-center justify-between transition-opacity duration-300"
                style={{ opacity: isFocal ? 1 : 0 }}
              >
                <div className="overflow-hidden mr-2">
                  <div className="font-mono text-[9px] sm:text-[10px] text-[#8d8b86] uppercase tracking-wider mb-0.5">
                    {item.category || 'CREDENTIAL'}
                  </div>
                  <div className="text-xs sm:text-sm font-semibold text-[#f4f1ea] truncate max-w-[280px] sm:max-w-[340px]">
                    {item.title}
                  </div>
                </div>

                <button
                  type="button"
                  className="px-3 py-1.5 rounded-full text-[10px] font-mono tracking-wider bg-[#e2e8f5] text-[#0a0a0b] hover:bg-white transition-all shadow-md flex items-center gap-1.5 whitespace-nowrap flex-shrink-0"
                >
                  <span>INSPECT</span>
                  <span>↗</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Fly-Through Scroll Indicator / Hint */}
      <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-3 pointer-events-none">
        <span className="font-mono text-[10px] tracking-widest text-[#8d8b86] bg-[#0c0e14]/80 px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm">
          FLY-THROUGH: SCROLL OR DRAG TO DOLLY ({Math.round(scrollProgress) + 1} / {numItems})
        </span>
      </div>
    </div>
  );
};

export default DollyGallery;
