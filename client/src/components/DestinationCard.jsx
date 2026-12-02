import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureGallery } from '../utils/gallery.js';
import AppIcon from './AppIcon.jsx';

export default function DestinationCard({ d, score, reasons, portrait = false, compact = false }) {
  const isWorldwide = d.source === 'worldwide';
  const gallery = ensureGallery(d, 'destination');
  const [imgIdx, setImgIdx] = useState(0);
  const hasGallery = gallery.length > 1;
  const imgCls = compact ? 'h-40 sm:h-44' : portrait ? 'aspect-[3/4]' : 'h-48';
  return (
    <div className="card card-hover overflow-hidden !p-0 group flex flex-col">
      {/* Interactive photo: hover zoom; when the place has a gallery,
          hovering cycles a mini-slideshow and dots let you peek ahead. */}
      <div className="img-zoom-wrap relative"
        onMouseEnter={() => hasGallery && setImgIdx(1)}
        onMouseLeave={() => setImgIdx(0)}>
        {gallery[imgIdx] ? (
          <img key={gallery[imgIdx]} src={gallery[imgIdx]} alt={d.name}
            className={`img-zoom gallery-fade ${imgCls} w-full object-cover`} loading="lazy" />
        ) : (
          <div className={`${imgCls} w-full bg-gradient-to-br from-teal-500 to-teal-800 flex items-center justify-center`}><AppIcon name="world" className="h-12 w-12 brightness-0 invert" /></div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />
        {d.rating && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-xs font-bold bg-white/95 text-teal-950 px-2.5 py-1 rounded-full shadow-soft">
            <AppIcon name="star" className="h-4 w-4" /> {d.rating}
          </span>
        )}
        {isWorldwide && (
          <span className="absolute top-3 right-3 inline-flex items-center gap-1 text-[11px] font-semibold bg-teal-700/90 text-white px-2.5 py-1 rounded-full"><AppIcon name="world" className="h-3.5 w-3.5 brightness-0 invert" />Worldwide</span>
        )}
        {hasGallery && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {gallery.slice(0, 4).map((g, i) => (
              <button key={g} type="button" aria-label={`Photo ${i + 1} of ${d.name}`}
                onMouseEnter={() => setImgIdx(i)} onClick={() => setImgIdx(i)}
                className={`h-2 rounded-full transition-all duration-300 ${i === imgIdx ? 'w-5 bg-white' : 'w-2 bg-white/60'}`} />
            ))}
          </div>
        )}
        {hasGallery && (
          <span className="absolute bottom-2.5 right-3 text-[11px] bg-black/50 text-white px-2 py-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <span className="inline-flex items-center gap-1"><AppIcon name="camera" className="h-3.5 w-3.5 brightness-0 invert" />{gallery.length}</span>
          </span>
        )}
      </div>
      <div className={`${compact ? 'p-4' : 'p-5'} flex flex-col flex-1`}>
        <div className="flex items-start justify-between gap-2">
          <h3 className={`font-extrabold ${compact ? 'text-base' : 'text-lg'} text-teal-950 leading-snug`}>{d.name}</h3>
          {d.avgDailyCost ? <span className={`chip shrink-0 ${compact ? '!px-2 !py-0.5 !text-[11px]' : ''}`}>₹{d.avgDailyCost}/day</span> : null}
        </div>
        <p className="text-sm text-slate-500 mt-0.5">{d.country}</p>
        {d.displayName && <p className="text-xs text-slate-400 mt-1 line-clamp-1">{d.displayName}</p>}
        <p className={`text-sm text-slate-600 mt-2 line-clamp-2 leading-relaxed ${compact ? 'text-[13px]' : ''}`}>{d.description}</p>
        <div className={`flex flex-wrap gap-1.5 ${compact ? 'mt-2' : 'mt-3'}`}>{(d.tags || []).slice(0, compact ? 2 : 4).map((t) => <span key={t} className={`chip ${compact ? '!px-2 !py-0.5 !text-[11px]' : ''}`}>{t}</span>)}</div>
        {score && <p className="text-xs mt-3 font-medium text-teal-700 bg-teal-50 rounded-lg px-2.5 py-1.5 flex items-center gap-1"><AppIcon name="sparkle" className="h-3.5 w-3.5" />AI match {score}{reasons?.length ? ' — ' + reasons.join(', ') : ''}</p>}
        {d._id && (
          <div className={`mt-auto ${compact ? 'pt-3' : 'pt-4'}`}>
            <Link to={`/destination/${d._id}`} className={`btn w-full ${compact ? '!py-2 !text-xs' : ''}`}>View & plan →</Link>
          </div>
        )}
      </div>
    </div>
  );
}
