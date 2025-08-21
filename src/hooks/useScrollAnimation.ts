
import { useEffect, useState, RefObject } from "react"



/**
 * useScrollAnimation
 * Triggers animation when the element(s) are at least 15% visible in the viewport.
 * Accepts an object of refs, returns an object of visibility states keyed by section name.
 * Usage:
 *   const refs = {
 *     about: useRef(null),
 *     line: useRef(null),
 *     popProduct: useRef(null),
 *     brand: useRef(null),
 *   };
 *   const visible = useScrollAnimation(refs);
 *   <section ref={refs.about} className={visible.about ? 'animate-fade-from-bottom' : 'hidden-section'}>...</section>
 *   <section ref={refs.line} className={visible.line ? 'animate-fade-from-bottom' : 'hidden-section'}>...</section>
 */
export function useScrollAnimation<T extends HTMLElement = HTMLElement>(
  refs: { [key: string]: RefObject<T> }
): { [key: string]: boolean } {
  const keys = Object.keys(refs);
  const [visible, setVisible] = useState(() => {
    const obj: { [key: string]: boolean } = {};
    keys.forEach((key) => { obj[key] = false; });
    return obj;
  });

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    keys.forEach((key) => {
      const ref = refs[key];
      if (!ref.current) return;
      const observer = new window.IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible((prev) => ({ ...prev, [key]: true }));
            observer.disconnect();
          }
        },
        {
          root: null,
          rootMargin: "0px 0px -100px 0px",
          threshold: 0.15,
        }
      );
      observer.observe(ref.current);
      observers.push(observer);
    });
    return () => observers.forEach((obs) => obs.disconnect());
  }, [refs, keys]);

  return visible;
}
