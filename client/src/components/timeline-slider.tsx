import { useCallback, useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import type { Stage } from '@shared/schema';

interface TimelineSliderProps {
  stages: Stage[];
  currentStageIndex: number;
  onStageChange: (index: number) => void;
}

export function TimelineSlider({ stages, currentStageIndex, onStageChange }: TimelineSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const getStageFromPosition = useCallback((clientX: number): number => {
    if (!trackRef.current || stages.length <= 1) return 0;
    
    const rect = trackRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const index = Math.round(percentage * (stages.length - 1));
    return index;
  }, [stages.length]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (stages.length <= 1) return;
    
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    const index = getStageFromPosition(e.clientX);
    if (index !== currentStageIndex) {
      onStageChange(index);
    }
  }, [stages.length, currentStageIndex, getStageFromPosition, onStageChange]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging) return;
    
    const index = getStageFromPosition(e.clientX);
    if (index !== currentStageIndex) {
      onStageChange(index);
    }
  }, [isDragging, currentStageIndex, getStageFromPosition, onStageChange]);

  const handlePointerUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  if (stages.length === 0) {
    return null;
  }

  const currentStage = stages[currentStageIndex];
  const progressPercentage = stages.length > 1 
    ? (currentStageIndex / (stages.length - 1)) * 100 
    : 50;

  return (
    <div 
      className="fixed bottom-20 left-1/2 -translate-x-1/2 w-[90%] max-w-md bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-3 py-2 z-40 shadow-xl"
      data-testid="timeline-slider"
    >
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-white/70 font-medium">Timeline</span>
        <span 
          className="text-xs font-semibold text-white/90"
          data-testid="text-current-stage"
        >
          {currentStage?.name || 'No stages'}
        </span>
      </div>

      <div 
        ref={trackRef}
        className="relative h-5 touch-none select-none cursor-pointer"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        data-testid="timeline-track"
      >
        <div className="absolute top-1/2 left-0 right-0 h-0.5 -translate-y-1/2 bg-white/20 rounded-full overflow-hidden">
          <div 
            className="h-full bg-white/80 transition-all duration-150"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>

        {stages.map((stage, index) => {
          const position = stages.length > 1 ? (index / (stages.length - 1)) * 100 : 50;
          const isActive = index === currentStageIndex;
          const isPast = index < currentStageIndex;
          
          return (
            <button
              key={stage.id}
              className={cn(
                "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-all duration-150",
                isActive && "w-3 h-3 bg-white border-white shadow-md",
                isPast && !isActive && "bg-white/60 border-white/60",
                !isPast && !isActive && "bg-white/30 border-white/40"
              )}
              style={{ left: `${position}%` }}
              onClick={() => onStageChange(index)}
              data-testid={`timeline-marker-${stage.id}`}
            />
          );
        })}

        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-white/50 transition-all duration-150",
            isDragging && "scale-125"
          )}
          style={{ left: `${progressPercentage}%` }}
        />
      </div>
    </div>
  );
}
