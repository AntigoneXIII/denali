import { useEffect, useRef } from "react";

// The flame gradient centrepiece: morphing, floating, grainy. Scroll parallax
// (drifts slower than the page) for an Apple-style depth effect.
export default function GradientBlob({ className = "", parallax = 0.16 }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !parallax) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.transform = `translateY(calc(-50% + ${window.scrollY * parallax}px))`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [parallax]);

  return (
    <div className={`blobWrap ${className}`} ref={ref} aria-hidden="true">
      <div className="blob" />
      <div className="blobGrain" />
    </div>
  );
}
