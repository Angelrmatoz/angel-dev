"use client";

import { useEffect, useRef } from "react";

/**
 * Seguidor de cursor tipo bloque terminal: un cuadrado con lag (lerp)
 * que sigue al mouse y se expande sobre elementos interactivos.
 * No oculta el cursor nativo; se desactiva con reduced-motion o puntero grueso.
 */
export const CursorFollower = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    let tx = window.innerWidth / 2;
    let ty = window.innerHeight / 2;
    let x = tx;
    let y = ty;
    let visible = false;
    let hovering = false;

    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!visible) {
        visible = true;
        el.style.opacity = "1";
      }
      const target = e.target as HTMLElement | null;
      hovering = Boolean(target?.closest?.("a, button, [role='button']"));
      el.style.borderColor = hovering
        ? "rgba(255, 255, 255, 0.75)"
        : "rgba(255, 255, 255, 0.35)";
    };

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      const scale = hovering ? 1.7 : 1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%) scale(${scale})`;
      raf = requestAnimationFrame(loop);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      ref={ref}
      data-cursor-follower
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-50 h-[26px] w-[26px] border border-white/35 opacity-0 will-change-transform"
    />
  );
};
