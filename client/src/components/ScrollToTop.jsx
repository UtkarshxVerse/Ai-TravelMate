import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// Every page navigation opens at the TOP of the new page.
// Runs on pathname (and search, when it represents a different page view),
// never on hash — so in-page anchors are unaffected. Scroll is instant
// ('auto', not smooth) so the new page is already at the top on render,
// and the browser's automatic scroll restoration is disabled.
export default function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, search]);

  return null;
}
