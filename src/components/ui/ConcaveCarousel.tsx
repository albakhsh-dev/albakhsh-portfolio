import React, { useState, useEffect, useRef, useCallback } from 'react';

export interface ConcaveCarouselItem {
  id: string | number;
  title: string;
  subtitle?: string;
  issuer?: string;
  date?: string;
  image: string;
  category?: string;
  skills?: string[];
  desc?: string;
  [key: string]: any;
}

export interface ConcaveCarouselProps {
  /** Array of items/cards to display in the concave curved gallery wall */
  items: ConcaveCarouselItem[];
  /** Card width in pixels (default: 460) */
  cardWidth?: number;
  /** Card height in pixels (default: 288) */
  cardHeight?: number;
  /** Concave cylinder arc radius in pixels (default: 960) */
  arcRadius?: number;
  /** Angular step between cards in degrees (default: 22.5) */
  angleStepDeg?: number;
  /** Custom class name */
  className?: string;
  /** Enable mouse parallax tilt on the entire concave wall */
  enableParallax?: boolean;
  /** Auto-rotation enabled */
  autoPlay?: boolean;
  /** Auto-rotation speed */
  autoPlaySpeed?: number;
  /** Callback when active card changes */
  onActiveChange?: (index: number, item: ConcaveCarouselItem) => void;
  /** Callback when a card is clicked */
  onCardClick?: (index: number, item: ConcaveCarouselItem) => void;
}

export const ConcaveCarousel: React.FC<ConcaveCarouselProps> = ({
  items,
  cardWidth = 460,
  cardHeight = 288,
  arcRadius = 960,
  angleStepDeg = 22.5,
  className = '',
  enableParallax = true,
  autoPlay = false,
  autoPlaySpeed = 0.0012,
  onActiveChange,
  onCardClick,
}) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const targetProgress = useRef(0);
  const currentProgress = useRef(0);
  const animFrameId = useRef<number>(0);

  // Mouse parallax coordinates
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0 });

  // Dragging state
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartProgress = useRef(0);
  const lastDragTime = useRef(0);
  const lastDragX = useRef(0);
  const dragVelocity = useRef(0);

  const itemCount = items.length;

  const navigate = useCallback((direction: number) => {
    targetProgress.current = Math.round(targetProgress.current) + direction;
  }, []);

  const jumpTo = useCallback((index: number) => {
    const cur = targetProgress.current;
    let diff = (index - (cur % itemCount) + itemCount) % itemCount;
    if (diff > itemCount / 2) diff -= itemCount;
    targetProgress.current = cur + diff;
  }, [itemCount]);

  // Main 60fps animation loop
  useEffect(() => {
    let lastActiveIdx = -1;

    const loop = () => {
      if (autoPlay && !isDragging.current) {
        targetProgress.current += autoPlaySpeed;
      }

      currentProgress.current += (targetProgress.current - currentProgress.current) * 0.085;
      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.08;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.08;

      setProgress(currentProgress.current);

      const activeIdx = ((Math.round(currentProgress.current) % itemCount) + itemCount) % itemCount;
      if (activeIdx !== lastActiveIdx) {
        lastActiveIdx = activeIdx;
        if (onActiveChange && items[activeIdx]) {
          onActiveChange(activeIdx, items[activeIdx]);
        }
      }

      animFrameId.current = requestAnimationFrame(loop);
    };

    animFrameId.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrameId.current);
  }, [autoPlay, autoPlaySpeed, itemCount, items, onActiveChange]);

  // Mouse move parallax
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!enableParallax || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const rx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const ry = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    mouse.current.targetX = Math.max(-1, Math.min(1, rx));
    mouse.current.targetY = Math.max(-1, Math.min(1, ry));
  };

  const handleMouseLeave = () => {
    mouse.current.targetX = 0;
    mouse.current.targetY = 0;
  };

  // Drag handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    isDragging.current = true;
    dragStartX.current = e.clientX;
    dragStartProgress.current = targetProgress.current;
    lastDragX.current = e.clientX;
    lastDragTime.current = performance.now();
    dragVelocity.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging.current) return;
    const dx = e.clientX - dragStartX.current;
    targetProgress.current = dragStartProgress.current - dx / 260;

    const now = performance.now();
    const dt = Math.max(1, now - lastDragTime.current);
    dragVelocity.current = (e.clientX - lastDragX.current) / dt;
    lastDragX.current = e.clientX;
    lastDragTime.current = now;
  };

  const handlePointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    targetProgress.current -= dragVelocity.current * 0.22;
    targetProgress.current = Math.round(targetProgress.current);
  };

  // Wheel handling
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (Math.abs(e.deltaX) > 6 || Math.abs(e.deltaY) > 6) {
      const dir = (e.deltaX > 0 || e.deltaY > 0) ? 1 : -1;
      navigate(dir);
    }
  };

  const activeIndex = ((Math.round(progress) % itemCount) + itemCount) % itemCount;

  return (
    <div className={`relative w-full select-none ${className}`}>
      {/* 3D Stage Container */}
      <div
        ref={stageRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
        className="relative w-full h-[560px] flex items-center justify-center overflow-visible cursor-grab active:cursor-grabbing"
        style={{ perspective: '1250px', perspectiveOrigin: '50% 42%' }}
      >
        {/* Parallax Curved Track */}
        <div
          className="relative"
          style={{
            width: `${cardWidth}px`,
            height: `${cardHeight}px`,
            transformStyle: 'preserve-3d',
            transform: `rotateY(${(mouse.current.x * 10).toFixed(2)}deg) rotateX(${(-mouse.current.y * 6).toFixed(2)}deg)`,
            transition: 'transform 0.1s ease-out',
          }}
        >
          {items.map((item, i) => {
            let offset = i - progress;
            const half = itemCount / 2;
            while (offset > half) offset -= itemCount;
            while (offset < -half) offset += itemCount;

            const absOffset = Math.abs(offset);

            // Hide cards far out of view
            if (absOffset > 3.2) {
              return (
                <div
                  key={item.id || i}
                  style={{ visibility: 'hidden', position: 'absolute', inset: 0 }}
                />
              );
            }

            // True Concave Cylindrical Geometry Math (Image 2 style):
            const angleDeg = offset * angleStepDeg;
            const rad = (angleDeg * Math.PI) / 180;
            const x = arcRadius * Math.sin(rad);
            // Concave depth: Center card is recessed deep in the amphitheater; side cards curve forward towards the viewer!
            const z = -arcRadius * (1 - Math.cos(rad)) + (absOffset * 45) - 30;
            // Valley dip: gentle U-shape curve across the cards
            const y = (1 - Math.cos(rad)) * 60;
            // Inward facing rotation: left cards turn right (+Y), right cards turn left (-Y)
            const rotY = -angleDeg;

            const scale = Math.max(0.85, 0.95 + absOffset * 0.04);
            const opacity = Math.max(0.18, 1 - absOffset * 0.22);
            const brightness = Math.max(0.55, 1 - absOffset * 0.12);

            return (
              <div
                key={item.id || i}
                onClick={() => {
                  if (Math.abs(dragVelocity.current) < 0.08) {
                    if (absOffset < 0.5 && onCardClick) {
                      onCardClick(i, item);
                    } else {
                      jumpTo(i);
                    }
                  }
                }}
                className="absolute inset-0 cursor-pointer transition-filter duration-250"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `translateX(${x.toFixed(2)}px) translateY(${y.toFixed(2)}px) translateZ(${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
                  opacity,
                  filter: `brightness(${brightness.toFixed(2)})`,
                  zIndex: Math.round(z + 1000),
                }}
              >
                {/* Main Card Surface */}
                <div
                  className={`relative w-full h-full rounded-[20px] overflow-hidden bg-[#0c0d10] border transition-all duration-300 ${
                    absOffset < 0.5
                      ? 'border-white/35 shadow-[0_35px_80px_-15px_rgba(0,0,0,0.95),0_0_25px_rgba(255,255,255,0.06)]'
                      : 'border-white/12 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.9),0_0_1px_rgba(255,255,255,0.2)]'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover rounded-[20px] pointer-events-none"
                  />
                  {/* Subtle top edge glass sheen */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/12 via-white/2 to-transparent pointer-events-none rounded-[20px]" />
                </div>

                {/* Glossy Showroom Floor Reflection (Image 2 style) */}
                <div
                  aria-hidden="true"
                  className="absolute top-full left-0 w-full h-[160px] mt-2 overflow-hidden pointer-events-none rounded-[20px] opacity-40 blur-[1px]"
                  style={{
                    transform: 'scaleY(-1)',
                    transformOrigin: 'top center',
                    maskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0) 80%)',
                    WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0) 80%)',
                  }}
                >
                  <img
                    src={item.image}
                    alt=""
                    className="w-full h-full object-cover rounded-[20px]"
                  />
                </div>

                {/* Typographic Label Directly Beneath Card (Image 2 exact style) */}
                <div className="absolute top-[calc(100%+18px)] left-1/2 -translate-x-1/2 w-[110%] max-w-[480px] text-center pointer-events-none z-20">
                  <div className="font-['Inter_Tight',sans-serif] text-[16.5px] font-semibold tracking-[-0.015em] text-white leading-tight truncate px-2 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
                    {item.title}
                  </div>
                  <div className="font-['Inter_Tight',sans-serif] text-[13px] font-normal tracking-[0.01em] text-[#8e8e93] leading-snug truncate px-2 mt-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
                    {item.subtitle || item.issuer || item.desc}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Navigation Buttons and Progress Indicator */}
      <div className="flex flex-col items-center gap-3 mt-4">
        {/* Status Pill */}
        {items[activeIndex] && (
          <div className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/10 backdrop-blur-md">
            <span className="font-mono text-xs text-[#00f0ff]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(itemCount).padStart(2, '0')}
            </span>
            <div className="w-[1px] h-2.5 bg-white/20" />
            <span className="font-mono text-xs text-[#8d8b86] uppercase truncate max-w-[280px]">
              {items[activeIndex].title}
            </span>
          </div>
        )}

        {/* Minimal Dash Dots */}
        <div className="flex gap-1.5 items-center justify-center">
          {items.map((_, idx) => (
            <button
              key={idx}
              onClick={() => jumpTo(idx)}
              className={`h-1 rounded-full transition-all duration-300 ${
                idx === activeIndex
                  ? 'bg-white w-9 shadow-[0_0_10px_rgba(255,255,255,0.4)]'
                  : 'bg-white/15 w-5 hover:bg-white/40'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default ConcaveCarousel;
