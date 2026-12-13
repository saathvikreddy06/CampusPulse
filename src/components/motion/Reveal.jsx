import { useEffect, useRef, useState } from "react";

export default function Reveal({
  as: Component = "div",
  children,
  className = "",
  delay = 0,
  style,
  ...props
}) {
  const elementRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return undefined;

    const showOnNextFrame = () => {
      const frame = window.requestAnimationFrame(() => setVisible(true));
      return () => window.cancelAnimationFrame(frame);
    };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      return showOnNextFrame();
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setVisible(true);
        observer.unobserve(element);
      },
      { threshold: 0.04, rootMargin: "0px 0px -16px 0px" }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const classes = ["motion-reveal", visible && "is-visible", className]
    .filter(Boolean)
    .join(" ");

  return (
    <Component
      ref={elementRef}
      className={classes}
      style={{ ...style, "--motion-delay": delay + "ms" }}
      {...props}
    >
      {children}
    </Component>
  );
}
