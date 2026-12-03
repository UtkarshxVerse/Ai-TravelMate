import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ensureGallery } from '../utils/gallery.js';
import AppIcon from './AppIcon.jsx';

export default function HotelCard({ h }) {
  const hotel = h.hotel || h;
  const displayName = String(hotel.name || '').replace(/^sample\s+/i, '');
  const gallery = ensureGallery(hotel, 'hotel');
  const [imgIdx, setImgIdx] = useState(0);
  const hasGallery = gallery.length > 1;
  return (
    <div className="card card-hover !p-0 overflow-hidden group flex flex-col">
      {/* Hotel photo with hover zoom; arrows peek through the gallery. */}
      <div className="img-zoom-wrap relative">
        <img key={gallery[imgIdx]} src={gallery[imgIdx]} alt={hotel.name}
          className="img-zoom gallery-fade h-44 w-full object-cover" loading="lazy" />
        {hotel.rating > 0 && (
          <span className="absolute top-3 left-3 inline-flex items-center gap-1 text-xs font-bold bg-white/95 text-teal-950 px-2.5 py-1 rounded-full shadow-soft">
            <AppIcon name="star" className="h-4 w-4" /> {hotel.rating} <span className="font-medium text-slate-500">({hotel.ratingCount || 0})</span>
          </span>
        )}
        {hasGallery && (
          <>
            <button type="button" aria-label="Previous hotel photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setImgIdx((imgIdx - 1 + gallery.length) % gallery.length)}>‹</button>
            <button type="button" aria-label="Next hotel photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => setImgIdx((imgIdx + 1) % gallery.length)}>›</button>
            <span className="absolute bottom-2 right-2 text-[11px] bg-black/50 text-white px-2 py-0.5 rounded-full">
              {imgIdx + 1}/{gallery.length}
            </span>
          </>
        )}
      </div>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-extrabold text-teal-950 leading-snug">{displayName}</h3>
        <p className="text-sm text-slate-500 mt-1">
          <span className="inline-flex gap-0.5">{Array.from({ length: 5 }, (_, i) => <AppIcon key={i} name="star" className={`h-3.5 w-3.5 ${i >= (hotel.stars || 3) ? 'grayscale opacity-25' : ''}`} />)}</span>
          {' · '}{hotel.type}{hotel.rating > 0 ? ` · ${hotel.rating} guest rating` : ' · Not yet rated'}
        </p>
        <p className="mt-2.5"><span className="text-lg font-extrabold text-teal-800">₹{hotel.pricePerNight}</span> <span className="text-sm text-slate-500">/ night</span></p>
        <div className="flex flex-wrap gap-1.5 mt-3">{(hotel.amenities || []).map((a) => <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full">{a}</span>)}</div>
        {h.score && <p className="text-xs font-medium text-teal-700 bg-teal-50 rounded-lg px-2.5 py-1.5 mt-3 flex items-center gap-1"><AppIcon name="sparkle" className="h-3.5 w-3.5" />AI match {h.score}: {h.reasons?.join(', ')}</p>}
        {hotel._id && <Link to={`/reviews?hotel=${hotel._id}`} className="mt-4 inline-flex w-fit text-sm font-bold text-teal-700 hover:text-teal-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-600">Read or write reviews →</Link>}
      </div>
    </div>
  );
}
