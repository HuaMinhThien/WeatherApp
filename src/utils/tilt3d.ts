const DEFAULT_MAX_TILT = 8;

/**
 * Attaches a 3D perspective tilt and specular glare CSS variable updater
 * (`--mouse-x`, `--mouse-y`) to an HTML element. Returns a cleanup callback.
 */
export function attach3DTilt(
  element: HTMLElement,
  maxTilt: number = DEFAULT_MAX_TILT
): () => void {
  let frameId: number | null = null;

  const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, min), max);

  const handleMouseEnter = () => {
    element.style.transition = "transform 0.1s ease-out";
  };

  const handleMouseMove = (event: MouseEvent) => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
    }

    frameId = requestAnimationFrame(() => {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const px = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const py = clamp((event.clientY - rect.top) / rect.height, 0, 1);

      const rotateX = clamp((0.5 - py) * 2 * maxTilt, -maxTilt, maxTilt);
      const rotateY = clamp((px - 0.5) * 2 * maxTilt, -maxTilt, maxTilt);

      element.style.setProperty("--mouse-x", `${(px * 100).toFixed(2)}%`);
      element.style.setProperty("--mouse-y", `${(py * 100).toFixed(2)}%`);
      element.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    });
  };

  const handleMouseLeave = () => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }

    element.style.transition = "transform 0.4s ease-out";
    element.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg)";
  };

  element.addEventListener("mouseenter", handleMouseEnter);
  element.addEventListener("mousemove", handleMouseMove);
  element.addEventListener("mouseleave", handleMouseLeave);

  return () => {
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
    }
    element.removeEventListener("mouseenter", handleMouseEnter);
    element.removeEventListener("mousemove", handleMouseMove);
    element.removeEventListener("mouseleave", handleMouseLeave);
  };
}
