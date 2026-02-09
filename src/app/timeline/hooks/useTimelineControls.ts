import { useState, useCallback, useRef, useEffect } from 'react';
import type { ViewportState, Orientation } from '../types';

interface UseTimelineControlsProps {
  initialCenterTime?: number;
  initialScale?: number;
  minScale?: number;
  maxScale?: number;
  minTime?: number;
  maxTime?: number;
  marginBeforeStart?: number;
  marginAfterEnd?: number;
  zoomedOutStartMarginMultiplier?: number;
  zoomedOutEndMarginMultiplier?: number;
  orientation: Orientation;
  containerSize?: number;
}

interface UseTimelineControlsReturn {
  viewport: ViewportState;
  handleWheel: (e: WheelEvent) => void;
  handleMouseDown: (e: React.MouseEvent) => void;
  handleTouchStart: (e: React.TouchEvent) => void;
  containerRef: React.RefObject<HTMLDivElement>;
}

export function useTimelineControls({
  initialCenterTime = Date.now(),
  initialScale = 1000 * 60 * 60 * 24 * 30,
  minScale = 1,
  maxScale = 1000 * 60 * 60 * 24 * 365.25 * 10000000,
  minTime,
  maxTime,
  marginBeforeStart = 100,
  marginAfterEnd = 100,
  zoomedOutStartMarginMultiplier = 1,
  zoomedOutEndMarginMultiplier = 1,
  orientation,
}: UseTimelineControlsProps): UseTimelineControlsReturn {
  const [viewport, setViewport] = useState<ViewportState>({
    centerTime: initialCenterTime,
    scale: initialScale,
  });

  const containerRef = useRef<HTMLDivElement>(null as unknown as HTMLDivElement);
  const isDraggingRef = useRef(false);
  const lastMousePosRef = useRef({ x: 0, y: 0 });
  const lastTwoFingerPosRef = useRef<{ x: number; y: number } | null>(null);
  const isTwoFingerGestureRef = useRef(false);
  const pendingPanDeltaPxRef = useRef(0);
  const panRafIdRef = useRef<number | null>(null);

  const constrainViewport = useCallback(
    (centerTime: number, scale: number, containerSize?: number): { centerTime: number; scale: number } => {
      let constrainedCenter = centerTime;
      let constrainedScale = scale;

      if (minTime !== undefined && maxTime !== undefined && containerSize) {
        const marginBeforeInTime = marginBeforeStart * constrainedScale;
        const marginAfterInTime = marginAfterEnd * constrainedScale;

        const totalTimeRange = maxTime - minTime;
        const totalWithMargins = totalTimeRange + marginBeforeInTime + marginAfterInTime;
        const maxAllowedScale = totalWithMargins / containerSize;
        constrainedScale = Math.min(constrainedScale, maxAllowedScale);

        const isMaxZoomedOut = constrainedScale >= maxAllowedScale - 1e-9;
        const effectiveMarginBeforeStart = isMaxZoomedOut
          ? marginBeforeStart * zoomedOutStartMarginMultiplier
          : marginBeforeStart;
        const effectiveMarginAfterEnd = isMaxZoomedOut ? marginAfterEnd * zoomedOutEndMarginMultiplier : marginAfterEnd;

        const constrainedMarginBeforeInTime = effectiveMarginBeforeStart * constrainedScale;
        const constrainedMarginAfterInTime = effectiveMarginAfterEnd * constrainedScale;

        const constrainedHalfViewport = (containerSize / 2) * constrainedScale;

        const minCenter = minTime - constrainedMarginBeforeInTime + constrainedHalfViewport;
        const maxCenter = maxTime + constrainedMarginAfterInTime - constrainedHalfViewport;

        constrainedCenter = Math.max(minCenter, Math.min(maxCenter, centerTime));
      }

      return { centerTime: constrainedCenter, scale: constrainedScale };
    },
    [minTime, maxTime, marginBeforeStart, marginAfterEnd, zoomedOutStartMarginMultiplier, zoomedOutEndMarginMultiplier],
  );

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault();

      const container = containerRef.current;
      if (!container) return;

      const containerSize = orientation === 'horizontal' ? container.offsetWidth : container.offsetHeight;

      const rect = container.getBoundingClientRect();
      const mousePos = orientation === 'horizontal' ? e.clientX - rect.left : e.clientY - rect.top;

      const containerCenter = containerSize / 2;
      const offsetFromCenter = mousePos - containerCenter;
      const timeAtMouse = viewport.centerTime + offsetFromCenter * viewport.scale;

      const isTrackpad = Math.abs(e.deltaY) < 50;

      if (isTrackpad) {
        const panDelta = orientation === 'horizontal' ? e.deltaX : e.deltaY;
        const zoomDelta = orientation === 'horizontal' ? e.deltaY : e.deltaX;

        const isPanning = Math.abs(panDelta) > Math.abs(zoomDelta);

        if (e.ctrlKey || e.metaKey || !isPanning) {
          const zoomFactor = 1 + Math.abs(zoomDelta) * 0.01;
          const newScale =
            zoomDelta > 0
              ? Math.min(viewport.scale * zoomFactor, maxScale)
              : Math.max(viewport.scale / zoomFactor, minScale);

          setViewport(() => {
            const newCenterTime = timeAtMouse - offsetFromCenter * newScale;
            const constrained = constrainViewport(newCenterTime, newScale, containerSize);
            return constrained;
          });
        } else {
          const panAmount = panDelta * viewport.scale;

          setViewport((prev) => {
            const newCenter = prev.centerTime + panAmount;
            const constrained = constrainViewport(newCenter, prev.scale, containerSize);
            return constrained;
          });
        }
      } else {
        const zoomFactor = 1 + Math.abs(e.deltaY) * 0.005;
        const newScale =
          e.deltaY > 0
            ? Math.min(viewport.scale * zoomFactor, maxScale)
            : Math.max(viewport.scale / zoomFactor, minScale);

        setViewport(() => {
          const newCenterTime = timeAtMouse - offsetFromCenter * newScale;
          const constrained = constrainViewport(newCenterTime, newScale, containerSize);
          return constrained;
        });
      }
    },
    [viewport.scale, minScale, maxScale, orientation, constrainViewport, viewport.centerTime],
  );

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.button !== 0) return;
    isDraggingRef.current = true;
    lastMousePosRef.current = { x: e.clientX, y: e.clientY };
  }, []);

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDraggingRef.current) return;

      const deltaX = e.clientX - lastMousePosRef.current.x;
      const deltaY = e.clientY - lastMousePosRef.current.y;
      const delta = orientation === 'horizontal' ? -deltaX : -deltaY;

      lastMousePosRef.current = { x: e.clientX, y: e.clientY };

      pendingPanDeltaPxRef.current += delta;
      if (panRafIdRef.current !== null) return;

      panRafIdRef.current = window.requestAnimationFrame(() => {
        panRafIdRef.current = null;
        const pending = pendingPanDeltaPxRef.current;
        if (pending === 0) return;
        pendingPanDeltaPxRef.current = 0;

        const container = containerRef.current;
        const containerSize = orientation === 'horizontal' ? container?.offsetWidth : container?.offsetHeight;

        setViewport((prev) => {
          const newCenter = prev.centerTime + pending * prev.scale;
          const constrained = constrainViewport(newCenter, prev.scale, containerSize);
          return constrained;
        });
      });
    },
    [orientation, constrainViewport],
  );

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
    pendingPanDeltaPxRef.current = 0;
    if (panRafIdRef.current !== null) {
      window.cancelAnimationFrame(panRafIdRef.current);
      panRafIdRef.current = null;
    }
  }, []);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length >= 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];

      const midpoint = {
        x: (touch1.clientX + touch2.clientX) / 2,
        y: (touch1.clientY + touch2.clientY) / 2,
      };

      lastTwoFingerPosRef.current = midpoint;
      isTwoFingerGestureRef.current = true;
      isDraggingRef.current = false;
    } else if (e.touches.length === 1) {
      const touch = e.touches[0];
      lastMousePosRef.current = { x: touch.clientX, y: touch.clientY };
      isDraggingRef.current = true;
      isTwoFingerGestureRef.current = false;
      lastTwoFingerPosRef.current = null;
    }
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      e.preventDefault();

      const container = containerRef.current;
      const containerSize = orientation === 'horizontal' ? container?.offsetWidth : container?.offsetHeight;

      if (e.touches.length >= 2) {
        if (!isTwoFingerGestureRef.current || !lastTwoFingerPosRef.current) {
          const touch1 = e.touches[0];
          const touch2 = e.touches[1];
          lastTwoFingerPosRef.current = {
            x: (touch1.clientX + touch2.clientX) / 2,
            y: (touch1.clientY + touch2.clientY) / 2,
          };
          isTwoFingerGestureRef.current = true;
          isDraggingRef.current = false;
          return;
        }

        const touch1 = e.touches[0];
        const touch2 = e.touches[1];

        const newMidpoint = {
          x: (touch1.clientX + touch2.clientX) / 2,
          y: (touch1.clientY + touch2.clientY) / 2,
        };

        const deltaX = newMidpoint.x - lastTwoFingerPosRef.current.x;
        const deltaY = newMidpoint.y - lastTwoFingerPosRef.current.y;

        const zoomDelta = orientation === 'horizontal' ? deltaY : deltaX;

        if (Math.abs(zoomDelta) > 1) {
          const zoomFactor = 1 + Math.abs(zoomDelta) * 0.02;
          const newScale =
            zoomDelta > 0
              ? Math.min(viewport.scale * zoomFactor, maxScale)
              : Math.max(viewport.scale / zoomFactor, minScale);

          setViewport((prev) => {
            const constrained = constrainViewport(prev.centerTime, newScale, containerSize);
            return constrained;
          });

          lastTwoFingerPosRef.current = newMidpoint;
        }
      } else if (e.touches.length === 1 && isDraggingRef.current && !isTwoFingerGestureRef.current) {
        const touch = e.touches[0];
        const deltaX = touch.clientX - lastMousePosRef.current.x;
        const deltaY = touch.clientY - lastMousePosRef.current.y;
        const delta = orientation === 'horizontal' ? -deltaX : -deltaY;

        lastMousePosRef.current = { x: touch.clientX, y: touch.clientY };

        pendingPanDeltaPxRef.current += delta;
        if (panRafIdRef.current !== null) return;

        panRafIdRef.current = window.requestAnimationFrame(() => {
          panRafIdRef.current = null;
          const pending = pendingPanDeltaPxRef.current;
          if (pending === 0) return;
          pendingPanDeltaPxRef.current = 0;

          setViewport((prev) => {
            const newCenter = prev.centerTime + pending * prev.scale;
            const constrained = constrainViewport(newCenter, prev.scale, containerSize);
            return constrained;
          });
        });
      }
    },
    [viewport.scale, minScale, maxScale, orientation, constrainViewport],
  );

  const handleTouchEnd = useCallback(() => {
    lastTwoFingerPosRef.current = null;
    isTwoFingerGestureRef.current = false;
    isDraggingRef.current = false;
    pendingPanDeltaPxRef.current = 0;
    if (panRafIdRef.current !== null) {
      window.cancelAnimationFrame(panRafIdRef.current);
      panRafIdRef.current = null;
    }
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    container.addEventListener('touchmove', handleTouchMove, { passive: false });
    container.addEventListener('touchend', handleTouchEnd);

    return () => {
      container.removeEventListener('wheel', handleWheel);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      container.removeEventListener('touchmove', handleTouchMove);
      container.removeEventListener('touchend', handleTouchEnd);
    };
  }, [handleWheel, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return {
    viewport,
    handleWheel,
    handleMouseDown,
    handleTouchStart,
    containerRef,
  };
}
