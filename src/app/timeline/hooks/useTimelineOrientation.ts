import { useState, useEffect } from 'react';
import type { Orientation } from '../types';

export function useTimelineOrientation(): Orientation {
  const [orientation, setOrientation] = useState<Orientation>(() =>
    window.innerWidth > window.innerHeight ? 'horizontal' : 'vertical',
  );

  useEffect(() => {
    function handleResize() {
      const newOrientation = window.innerWidth > window.innerHeight ? 'horizontal' : 'vertical';

      if (newOrientation !== orientation) {
        setOrientation(newOrientation);
      }
    }

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [orientation]);

  return orientation;
}
