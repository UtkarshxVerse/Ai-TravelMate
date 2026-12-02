import { useCallback, useEffect, useRef, useState } from 'react';
import AppIcon from './AppIcon.jsx';

/**
 * Reusable interactive image gallery — no external libraries.
 *
 * - Main image with hover-zoom (mouse position drives the zoom origin)
 * - Thumbnail strip to switch images, prev / next arrows, counter badge
 * - Optional autoplay (pauses on hover / when the lightbox is open)
 * - Click the main image to open a full-screen lightbox modal with
 *   keyboard navigation (Esc to close, ← / → to move)
 * - Captions: pass `captions[i]` or a single `caption` / `alt`
 * - Broken image URLs are skipped automatically (onError)
 *
 * Props: images[] (required), captions[]|caption, alt, autoplay (bool),
 *        interval (ms, default 4000), heightClass (Tailwind, default h-72)
 */
export default function ImageGallery({
  images = [],
  captions = [],
  caption = '',
  alt = '',
  autoplay = false,
  interval = 4000,
  heightClass = 'h-72',
}) {
  const [urls, setUrls] = useState(() => images.filter(Boolean));
  const [idx, setIdx] = useState(0);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const [lightbox, setLightbox] = useState(false);
  const [paused, setPaused] = useState(false);
  const timer = useRef(null);

  // Keep internal list in sync if the parent passes new images.
  useEffect(() => { setUrls(images.filter(Boolean)); setIdx(0); }, [images.join('|')]); // eslint-disable-line react-hooks/exhaustive-deps

  const go = useCallback(
    (dir) => setIdx((i) => (urls.length ? (i + dir + urls.length) % urls.length : 0)),
    [urls.length]
  );
  const next = useCallback(() => go(1), [go]);
  const prev = useCallback(() => go(-1), [go]);

  // Autoplay — paused on hover, in lightbox, or with a single image.
  useEffect(() => {
    if (!autoplay || paused || lightbox || urls.length < 2) return undefined;
    timer.current = setInterval(next, interval);
    return () => clearInterval(timer.current);
  }, [autoplay, paused, lightbox, urls.length, interval, next]);

  // Lightbox keyboard controls + body scroll lock.
  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') setLightbox(false);
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [lightbox, next, prev]);

  if (!urls.length) {
    return (
      <div className={`w-full ${heightClass} bg-gradient-to-br from-teal-500 to-cyan-600 rounded-3xl flex items-center justify-center`} aria-label={alt}><AppIcon name="world" className="h-14 w-14 brightness-0 invert" /></div>
    );
  }

  const currentCaption = captions[idx] || caption || alt;
  const dropBroken = (url) => () =>
    setUrls((list) => {
      const filtered = list.filter((u) => u !== url);
      setIdx((i) => Math.min(i, Math.max(filtered.length - 1, 0)));
      return filtered;
    });

  const onMouseMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`);
  };

  const arrowBtn =
    'absolute top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-black/45 hover:bg-black/70 text-white text-lg flex items-center justify-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity duration-300';

  return (
    <div className="w-full">
      {/* Main image */}
      <div
        className="group relative overflow-hidden rounded-3xl cursor-zoom-in select-none"
        onMouseEnter={() => { setZooming(true); setPaused(true); }}
        onMouseLeave={() => { setZooming(false); setPaused(false); }}
        onMouseMove={onMouseMove}
        onClick={() => setLightbox(true)}
        role="button"
        tabIndex={0}
        aria-label="Open image in full screen"
        onKeyDown={(e) => { if (e.key === 'Enter') setLightbox(true); }}
      >
        <img
          key={urls[idx]}
          src={urls[idx]}
          alt={currentCaption || alt}
          onError={dropBroken(urls[idx])}
          className={`w-full ${heightClass} object-cover gallery-fade transition-transform duration-500 ease-out`}
          style={{ transform: zooming ? 'scale(1.6)' : 'scale(1)', transformOrigin: origin }}
          draggable={false}
        />
        {urls.length > 1 && (
          <>
            <button type="button" aria-label="Previous image" className={`${arrowBtn} left-3`}
              onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>
            <button type="button" aria-label="Next image" className={`${arrowBtn} right-3`}
              onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
            <span className="absolute bottom-3 right-3 z-10 text-xs bg-black/55 text-white px-2.5 py-1 rounded-full">
              {idx + 1} / {urls.length}
            </span>
          </>
        )}
        {currentCaption && (
          <p className="absolute bottom-0 inset-x-0 z-[5] bg-gradient-to-t from-black/65 to-transparent text-white text-sm px-4 pt-8 pb-3 pointer-events-none">
            {currentCaption}
          </p>
        )}
        <span className="absolute top-3 right-3 z-10 text-xs bg-black/45 text-white px-2.5 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          ⤢ Click to expand
        </span>
      </div>

      {/* Thumbnail strip */}
      {urls.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto pb-1" role="tablist" aria-label="Gallery thumbnails">
          {urls.map((u, i) => (
            <button
              key={u + i}
              type="button"
              role="tab"
              aria-selected={i === idx}
              aria-label={`Show image ${i + 1}`}
              onClick={() => setIdx(i)}
              onMouseEnter={() => setIdx(i)}
              className={`shrink-0 rounded-xl overflow-hidden transition-all duration-300 ${
                i === idx ? 'ring-2 ring-teal-600 ring-offset-2 opacity-100' : 'opacity-60 hover:opacity-100'
              }`}
            >
              <img src={u} alt="" className="w-20 h-14 object-cover" loading="lazy" onError={dropBroken(u)} />
            </button>
          ))}
        </div>
      )}

      {/* Lightbox modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 gallery-fade"
          onClick={() => setLightbox(false)}
          role="dialog"
          aria-modal="true"
          aria-label={currentCaption || alt || 'Image viewer'}
        >
          <button type="button" aria-label="Close" className="absolute top-4 right-5 text-white hover:scale-110 transition-transform"><AppIcon name="close" className="h-8 w-8" /></button>
          {urls.length > 1 && (
            <>
              <button type="button" aria-label="Previous image" className="absolute left-3 md:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white text-2xl flex items-center justify-center transition-colors"
                onClick={(e) => { e.stopPropagation(); prev(); }}>‹</button>
              <button type="button" aria-label="Next image" className="absolute right-3 md:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/30 text-white text-2xl flex items-center justify-center transition-colors"
                onClick={(e) => { e.stopPropagation(); next(); }}>›</button>
            </>
          )}
          <figure className="max-w-5xl w-full text-center" onClick={(e) => e.stopPropagation()}>
            <img key={urls[idx]} src={urls[idx]} alt={currentCaption || alt}
              className="max-h-[82vh] w-auto mx-auto rounded-2xl object-contain gallery-fade shadow-2xl" draggable={false} />
            <figcaption className="text-white/90 text-sm mt-3">
              {currentCaption}{urls.length > 1 ? `  ·  ${idx + 1} / ${urls.length}` : ''}
              <span className="block text-white/50 text-xs mt-1">Esc to close · ← → to browse</span>
            </figcaption>
          </figure>
        </div>
      )}
    </div>
  );
}
