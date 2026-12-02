import { useCallback, useEffect, useState } from 'react';
import { parseStudioRoute, studioHash, type StudioRoute } from '../data/studio';

export function useStudioNavigation() {
  const [route, setRoute] = useState(() => parseStudioRoute(location.hash));
  useEffect(() => {
    const sync = () => { if (!location.hash.startsWith('#/template/')) { const next = parseStudioRoute(location.hash); setRoute(current => studioHash(current) === studioHash(next) ? current : next); } };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);
  const navigate = useCallback((next: StudioRoute) => {
    setRoute(current => studioHash(current) === studioHash(next) ? current : next);
    const hash = studioHash(next);
    if (location.hash !== hash) location.hash = hash;
  }, []);
  return { route, navigate };
}
