import { useEffect, useRef, useState } from "react";

export default function NumberTicker({ value, duration = 900, delay = 0, decimals = 0 }) {
  const elementRef = useRef(null);
  const target = Number(value) || 0;
  const currentValue = useRef(0);
  const [entered, setEntered] = useState(false);
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      const frame = window.requestAnimationFrame(() => setEntered(true));
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      setEntered(true);
      observer.unobserve(element);
    }, { threshold: 0.04, rootMargin: "0px 0px -16px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!entered) return undefined;
    const from = currentValue.current;
    let frame = 0;
    let startTime;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      frame = window.requestAnimationFrame(() => {
        currentValue.current = target;
        setDisplay(target);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const animate = (timestamp) => {
      if (startTime === undefined) startTime = timestamp + delay;
      const progress = Math.min(1, Math.max(0, (timestamp - startTime) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = from + (target - from) * eased;
      currentValue.current = next;
      setDisplay(next);
      if (progress < 1) frame = window.requestAnimationFrame(animate);
    };

    frame = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(frame);
  }, [entered, target, duration, delay]);

  const output = decimals
    ? display.toFixed(decimals)
    : Math.round(display).toLocaleString("en-IN");

  return <span ref={elementRef} aria-live="off">{output}</span>;
}
