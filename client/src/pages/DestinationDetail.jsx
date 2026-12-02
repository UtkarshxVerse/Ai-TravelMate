import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import MapView from '../components/MapView.jsx';
import WeatherWidget from '../components/WeatherWidget.jsx';
import HotelCard from '../components/HotelCard.jsx';
import ImageGallery from '../components/ImageGallery.jsx';
import { ensureGallery } from '../utils/gallery.js';
import AppIcon from '../components/AppIcon.jsx';

export default function DestinationDetail() {
  const { id } = useParams(); const [d, setD] = useState(null); const [hotels, setHotels] = useState([]); const [reviews, setReviews] = useState([]);
  useEffect(() => { api.get(`/destinations/${id}`).then((r) => setD(r.data)); api.get(`/hotels/destination/${id}`).then((r) => setHotels(r.data)); api.get('/reviews', { params: { destination: id } }).then((r) => setReviews(r.data)); }, [id]);
  if (!d) return <div className="p-8">Loading...</div>;
  // Full interactive gallery: the destination's own `images[]` first, topped
  // up with themed fallbacks when the record only carries a single photo.
  const gallery = ensureGallery(d, 'destination');
  const captions = gallery.map((_, i) => i === 0
    ? `${d.name}, ${d.country}${d.highlights?.[0] ? ` — ${d.highlights[0]}` : ''}`
    : (d.highlights?.[i] || `${d.name} — photo ${i + 1}`));
  return (
    <div className="page-wrap">
      <ImageGallery images={gallery} captions={captions} alt={`${d.name}, ${d.country}`} autoplay heightClass="h-80 md:h-96" />
      <div className="flex flex-wrap justify-between mt-4 gap-3"><div><h1 className="text-3xl font-extrabold tracking-tight text-teal-950">{d.name}, {d.country}</h1><p className="inline-flex items-center gap-1"><AppIcon name="star" className="h-4 w-4" />{d.rating} ({d.ratingCount} reviews) • ₹{d.avgDailyCost}/day</p></div><Link to={`/planner?destination=${d._id}`} className="btn self-start">Plan with AI</Link></div>
      <p className="mt-3 text-slate-700">{d.description}</p>
      <div className="flex flex-wrap gap-2 mt-3">{d.tags?.map((t) => <span key={t} className="bg-teal-50 px-3 py-1 rounded-full text-sm">{t}</span>)}</div>
      <div className="grid md:grid-cols-2 gap-4 mt-6"><MapView center={d.coordinates} points={[{ ...d.coordinates, title: d.name }]} /><WeatherWidget destinationId={d._id} /></div>
      <h2 className="text-xl font-extrabold text-teal-950 mt-10 mb-3">Top Hotels</h2><div className="grid md:grid-cols-3 gap-4">{hotels.map((h) => <HotelCard key={h._id} h={h} />)}</div>
      <div className="mt-10 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-extrabold text-teal-950">Traveller reviews</h2><p className="text-sm text-slate-500 mt-1">{d.ratingCount || 0} reviews · {d.rating ? `${d.rating}/5 average` : 'Not yet rated'}</p></div><Link to={`/reviews?destination=${d._id}`} className="btn btn-outline">Read or write a review →</Link></div>
      <div className="mt-4">{reviews.length ? reviews.map((r) => <div key={r._id} className="card mb-2"><b>{r.user?.name || 'Traveler'}</b> <span className="text-amber-600 inline-flex items-center gap-0.5"> · {Array.from({ length: 5 }, (_, i) => <AppIcon key={i} name="star" className={`h-3.5 w-3.5 ${i >= r.rating ? 'grayscale opacity-25' : ''}`} />)}</span>{r.title && <h3 className="font-semibold mt-1">{r.title}</h3>}<p className="text-sm mt-1">{r.text}</p></div>) : <p className="text-slate-500">No reviews yet. Be the first to share your experience.</p>}</div>
    </div>
  );
}
