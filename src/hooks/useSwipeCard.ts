import { useRef, type PointerEvent as ReactPointerEvent } from "react";

export type SwipeDirection = "left" | "right" | "up";

interface UseSwipeCardOptions {
  readonly enabled: boolean;
  readonly reducedMotion: boolean;
  readonly onCommitSwipe: (direction: SwipeDirection) => void;
  readonly onTap?: () => void;
}

const DISTANCE_X = 110;
const DISTANCE_Y = 95;
const VELOCITY_THRESHOLD = 0.45; // px/ms

/**
 * Emil Kowalski two-phase gesture hook (Track vs Release):
 * - Track phase: writes `transform` directly to DOM (1:1 finger tracking, zero React re-renders per move,
 *   pointer capture, active-pointer-ID multi-touch protection).
 * - Release phase: dismisses on distance OR velocity, otherwise snaps back cleanly with `--ease-out`.
 * Uses callback refs so React Compiler can optimize parent components with zero RefObject exposure.
 */
export function useSwipeCard({
  enabled,
  reducedMotion,
  onCommitSwipe,
  onTap,
}: UseSwipeCardOptions) {
  const shellElRef = useRef<HTMLDivElement | null>(null);
  const leftBadgeElRef = useRef<HTMLDivElement | null>(null);
  const rightBadgeElRef = useRef<HTMLDivElement | null>(null);
  const upBadgeElRef = useRef<HTMLDivElement | null>(null);

  const dragState = useRef<{
    activePointerId: number | null;
    startX: number;
    startY: number;
    startTime: number;
    dx: number;
    dy: number;
    moved: boolean;
  }>({
    activePointerId: null,
    startX: 0,
    startY: 0,
    startTime: 0,
    dx: 0,
    dy: 0,
    moved: false,
  });

  function setIndicators(dx: number, dy: number) {
    if (leftBadgeElRef.current) {
      leftBadgeElRef.current.style.opacity =
        dx < -24 ? String(Math.min(1, Math.abs(dx) / DISTANCE_X)) : "0";
    }
    if (rightBadgeElRef.current) {
      rightBadgeElRef.current.style.opacity =
        dx > 24 ? String(Math.min(1, dx / DISTANCE_X)) : "0";
    }
    if (upBadgeElRef.current) {
      upBadgeElRef.current.style.opacity =
        dy < -28 && Math.abs(dy) > Math.abs(dx)
          ? String(Math.min(1, Math.abs(dy) / DISTANCE_Y))
          : "0";
    }
  }

  function resetVisual(animateBack: boolean) {
    const el = shellElRef.current;
    setIndicators(0, 0);
    if (!el) return;
    el.style.transition = animateBack
      ? reducedMotion
        ? "opacity 120ms ease"
        : "transform 220ms cubic-bezier(0.23, 1, 0.32, 1), opacity 180ms ease"
      : "none";
    el.style.transform = "translate3d(0, 0, 0) rotate(0deg)";
    el.style.opacity = "1";
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!enabled) return;
    if (event.button !== 0 && event.pointerType === "mouse") return;
    if ((event.target as HTMLElement).closest("button, a, input, textarea, select")) return;
    if (dragState.current.activePointerId !== null) return;

    const el = shellElRef.current;
    if (!el) return;

    dragState.current = {
      activePointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: performance.now(),
      dx: 0,
      dy: 0,
      moved: false,
    };

    el.style.transition = "none";
    try {
      el.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic pointer events in tests may not support capture
    }
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = dragState.current;
    if (state.activePointerId !== event.pointerId) return;

    const dx = event.clientX - state.startX;
    const dy = event.clientY - state.startY;
    state.dx = dx;
    state.dy = dy;

    if (Math.hypot(dx, dy) > 8) {
      state.moved = true;
    }

    const el = shellElRef.current;
    if (!el) return;

    const dampedY = dy > 0 ? dy * 0.25 : dy;
    const tiltDeg = reducedMotion ? 0 : Math.max(-10, Math.min(10, dx * 0.045));

    el.style.transform = `translate3d(${dx}px, ${dampedY}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;
    setIndicators(dx, dy);
  }

  function finishPointer(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const state = dragState.current;
    if (state.activePointerId !== event.pointerId) return;

    const el = shellElRef.current;
    if (el) {
      try {
        if (el.hasPointerCapture(event.pointerId)) {
          el.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Safe cleanup
      }
    }

    const elapsedMs = Math.max(1, performance.now() - state.startTime);
    const vx = Math.abs(state.dx) / elapsedMs;
    const vy = Math.abs(state.dy) / elapsedMs;
    const { dx, dy, moved } = state;

    dragState.current.activePointerId = null;

    if (cancelled) {
      resetVisual(true);
      return;
    }

    if (!moved) {
      resetVisual(false);
      onTap?.();
      return;
    }

    let committed: SwipeDirection | null = null;
    if (
      dy < -DISTANCE_Y ||
      (dy < -42 && vy >= VELOCITY_THRESHOLD && Math.abs(dy) > Math.abs(dx))
    ) {
      committed = "up";
    } else if (dx > DISTANCE_X || (dx > 45 && vx >= VELOCITY_THRESHOLD)) {
      committed = "right";
    } else if (dx < -DISTANCE_X || (dx < -45 && vx >= VELOCITY_THRESHOLD)) {
      committed = "left";
    }

    if (!committed) {
      resetVisual(true);
      return;
    }

    if (el && !reducedMotion) {
      const targetX = committed === "right" ? 360 : committed === "left" ? -360 : 0;
      const targetY = committed === "up" ? -260 : 0;
      el.style.transition =
        "transform 160ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease";
      el.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) rotate(${committed === "right" ? 12 : committed === "left" ? -12 : 0}deg)`;
      el.style.opacity = "0";
      window.setTimeout(() => {
        resetVisual(false);
        onCommitSwipe(committed);
      }, 150);
    } else {
      resetVisual(false);
      onCommitSwipe(committed);
    }
  }

  return {
    setShellEl: (node: HTMLDivElement | null) => {
      shellElRef.current = node;
    },
    setLeftBadgeEl: (node: HTMLDivElement | null) => {
      leftBadgeElRef.current = node;
    },
    setRightBadgeEl: (node: HTMLDivElement | null) => {
      rightBadgeElRef.current = node;
    },
    setUpBadgeEl: (node: HTMLDivElement | null) => {
      upBadgeElRef.current = node;
    },
    onPointerDown,
    onPointerMove,
    onPointerUp: (e: ReactPointerEvent<HTMLDivElement>) => finishPointer(e, false),
    onPointerCancel: (e: ReactPointerEvent<HTMLDivElement>) => finishPointer(e, true),
  };
}
