import { useEffect, useRef, type ReactNode } from "react";
import { initTiltCard } from "devand-ui";

interface TiltSurfaceProps {
  readonly children: ReactNode;
  readonly className?: string;
  readonly ariaLabel?: string;
}

/**
 * devand-ui 3D Hover Tilt & Cursor Glare surface (anim.hover-tilt-glare):
 * Mouse-only 60fps spring-damped RAF rotation with specular cursor glare
 * and automatic cleanup() on unmount.
 */
export function TiltSurface({ children, className = "", ariaLabel }: TiltSurfaceProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const cleanup = initTiltCard(el);
    return () => {
      cleanup();
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`sb-tilt-card ${className}`.trim()}
      {...(ariaLabel ? { "aria-label": ariaLabel } : {})}
    >
      {children}
    </div>
  );
}
