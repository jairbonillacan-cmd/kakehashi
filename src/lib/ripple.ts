/**
 * Global delegated pointer-coordinate ripple tracker for devand-ui `.anim-ripple`.
 * Stamps exact `--rx` and `--ry` percentages at the pointer impact point
 * so radial ripples radiate directly from the cursor or finger tap.
 */
export function installPointerRipple(root: Document | HTMLElement = document): () => void {
  const controller = new AbortController();

  root.addEventListener(
    "pointerdown",
    (event) => {
      const pointerEvent = event as PointerEvent;
      const target = pointerEvent.target as HTMLElement | null;
      const rippleHost = target?.closest<HTMLElement>(".anim-ripple");
      if (!rippleHost) return;

      const rect = rippleHost.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const rx = ((pointerEvent.clientX - rect.left) / rect.width) * 100;
      const ry = ((pointerEvent.clientY - rect.top) / rect.height) * 100;
      rippleHost.style.setProperty("--rx", `${Math.max(0, Math.min(100, rx)).toFixed(1)}%`);
      rippleHost.style.setProperty("--ry", `${Math.max(0, Math.min(100, ry)).toFixed(1)}%`);
    },
    { passive: true, signal: controller.signal }
  );

  return () => {
    controller.abort();
  };
}
