import { useEffect, useState } from 'react';
/** Re-renders when shared data changes in this tab or any other tab, then returns read(). */
export function useSync(read) {
  const [, tick] = useState(0);
  useEffect(() => {
    const f = () => tick((n) => n + 1);
    window.addEventListener('lamma:change', f); window.addEventListener('storage', f);
    return () => { window.removeEventListener('lamma:change', f); window.removeEventListener('storage', f); };
  }, []);
  return read();
}
