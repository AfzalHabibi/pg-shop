
import { useEffect, useState, RefObject } from "react"


/**
 * useScrollAnimation
 * Triggers animation when the element(s) are at least 15% visible in the viewport.
 * Accepts a single ref or an array of refs, returns a boolean or array of booleans.
 * Usage:
 *   const aboutRef = useRef(null);
 *   const lineRef = useRef(null);
 *   const [aboutVisible, lineVisible] = useScrollAnimation([aboutRef, lineRef]);
 *   <section ref={aboutRef} className={aboutVisible ? 'animate-fade-from-bottom' : 'hidden-section'}>...</section>
 *   <section ref={lineRef} className={lineVisible ? 'animate-fade-from-bottom' : 'hidden-section'}>...</section>
 */
export function useScrollAnimation<T extends HTMLElement = HTMLElement>(
  refs: RefObject<T> | RefObject<T>[]
): boolean | boolean[] {
  const refArray = Array.isArray(refs) ? refs : [refs];
  const [visibleArr, setVisibleArr] = useState(() => refArray.map(() => false));

  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    refArray.forEach((ref, idx) => {
      if (!ref.current) return;
      const observer = new window.IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisibleArr((prev) => {
              const next = [...prev];
              next[idx] = true;
              return next;
            });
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
  }, [refArray]);

  return Array.isArray(refs) ? visibleArr : visibleArr[0];
}
