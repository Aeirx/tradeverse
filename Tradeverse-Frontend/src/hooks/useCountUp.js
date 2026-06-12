import { useEffect, useState } from "react";

/**
 * Eased 0→1 progress factor that runs once on mount. Pages multiply their
 * headline numbers by this to get the design's "count-up" entrance without
 * re-animating on every live-price tick.
 */
export function useCountUp(ms = 1100) {
  const [k, setK] = useState(0);

  useEffect(() => {
    let raf;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / ms);
      setK(1 - Math.pow(1 - p, 3)); // ease-out cubic
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return k;
}
