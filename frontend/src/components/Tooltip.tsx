import { type JSX, useId, useRef, useState, useEffect } from "react";
import { createPortal } from "react-dom";

type Position = "top" | "right" | "bottom" | "left";

type Props = {
  children: React.ReactNode;
  content: React.ReactNode;
  position?: Position;
  className?: string;
  delay?: number; // ms, optional show delay (applies via inline style transitionDelay)
};

/**
 * Tooltip rendered in a portal so it isn't clipped by ancestor overflow.
 * It computes fixed coordinates relative to the viewport and keeps itself
 * within the visible window (basic clamping + flip behavior).
 */
export default function Tooltip({
  children,
  content,
  position = "top",
  className = "",
  delay = 0,
}: Props): JSX.Element {
  const id = useId();
  const wrapperRef = useRef<HTMLElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(
    null,
  );

  // styles
  const base = `pointer-events-auto z-50 whitespace-nowrap rounded px-2 py-1 text-xs shadow-lg bg-[rgba(0,0,0,0.67)] text-white transition-opacity duration-180`;

  // show/hide handlers
  function show() {
    setVisible(true);
  }
  function hide() {
    setVisible(false);
  }

  // compute position when visible or when window changes
  useEffect(() => {
    if (!visible) return;
    const elem = wrapperRef.current;
    const tip = tooltipRef.current;
    if (!elem || !tip) return;

    function compute() {
      const rect = elem!.getBoundingClientRect();
      const tipRect = tip!.getBoundingClientRect();
      const offset = 8; // gap from element
      let top = 0;
      let left = 0;

      const winW = window.innerWidth;
      const winH = window.innerHeight;

      const preferred = (p: Position) => {
        if (p === "top") {
          top = rect.top - tipRect.height - offset;
          left = rect.left + rect.width / 2 - tipRect.width / 2;
        } else if (p === "bottom") {
          top = rect.bottom + offset;
          left = rect.left + rect.width / 2 - tipRect.width / 2;
        } else if (p === "left") {
          top = rect.top + rect.height / 2 - tipRect.height / 2;
          left = rect.left - tipRect.width - offset;
        } else {
          // right
          top = rect.top + rect.height / 2 - tipRect.height / 2;
          left = rect.right + offset;
        }
      };

      preferred(position);

      // simple flip if overflowing off the viewport
      const fits = () =>
        top >= 4 &&
        left >= 4 &&
        left + tipRect.width <= winW - 4 &&
        top + tipRect.height <= winH - 4;
      if (!fits()) {
        const opposite: Record<Position, Position> = {
          top: "bottom",
          bottom: "top",
          left: "right",
          right: "left",
        };
        const alt = opposite[position];
        preferred(alt);
      }

      // clamp inside viewport with a small margin
      left = Math.max(6, Math.min(left, winW - tipRect.width - 6));
      top = Math.max(6, Math.min(top, winH - tipRect.height - 6));

      setCoords({ top, left });
    }

    compute();
    let raf = 0;
    function onScroll() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(compute);
    }
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", compute);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", compute);
    };
  }, [visible, position, content]);

  // portal node render
  const tooltipNode = (
    <div
      ref={tooltipRef}
      id={`tooltip-${id}`}
      role="tooltip"
      aria-hidden={!visible}
      className={`${base} ${visible ? "opacity-100" : "opacity-0"}`}
      style={{
        position: "fixed",
        top: coords ? `${coords.top}px` : "-9999px",
        left: coords ? `${coords.left}px` : "-9999px",
        transitionDelay: `${delay}ms`,
        pointerEvents: "auto",
      }}
    >
      <div className="text-[13px]">{content}</div>
    </div>
  );

  return (
    <span
      ref={(el) => {
        // ensure wrapperRef points to an HTMLElement (span)
        if (el) wrapperRef.current = el as HTMLElement;
        else wrapperRef.current = null;
      }}
      className={`relative inline-block ${className}`}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
      aria-describedby={`tooltip-${id}`}
    >
      {children}
      {createPortal(tooltipNode, document.body)}
    </span>
  );
}
