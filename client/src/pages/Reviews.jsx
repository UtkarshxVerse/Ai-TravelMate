import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext.jsx';
import AppIcon from '../components/AppIcon.jsx';

export default function Reviews() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const initialHotel = params.get('hotel') || '';
  const initialDestination = params.get('destination') || '';
  const [targetType, setTargetType] = useState(initialHotel ? 'hotel' : 'destination');
  const [targetId, setTargetId] = useState(initialHotel || initialDestination);
  const [destinations, setDestinations] = useState([]);
  const [hotels, setHotels] = useState([]);
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ rating: '5', title: '', text: '' });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const targets = targetType === 'hotel' ? hotels : destinations;
  const selectedTarget = targets.find((item) => item._id === targetId);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/reviews', {
        params: {
          targetType,
          ...(targetId ? { [targetType]: targetId } : {}),
        },
      });
      setList(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not load reviews. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [targetId, targetType]);

  useEffect(() => {
    Promise.all([api.get('/destinations'), api.get('/hotels')])
      .then(([destinationResponse, hotelResponse]) => {
        setDestinations(destinationResponse.data);
        setHotels(hotelResponse.data);
      })
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Could not load destinations and stays.');
      });
  }, []);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  const chooseType = (type) => {
    setTargetType(type);
    setTargetId('');
    setParams({});
    setNotice('');
  };

  const chooseTarget = (id) => {
    setTargetId(id);
    setParams(id ? { [targetType]: id } : {});
    setNotice('');
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!targetId) {
      setError(`Choose a ${targetType} before submitting your review.`);
      return;
    }
    setSubmitting(true);
    setError('');
    setNotice('');
    try {
      await api.post('/reviews', {
        targetType,
        [targetType]: targetId,
        rating: Number(form.rating),
        title: form.title.trim(),
        text: form.text.trim(),
      });
      setForm({ rating: '5', title: '', text: '' });
      setNotice('Your review has been published. Thank you for sharing your experience!');
      await loadReviews();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Your review could not be submitted. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrap max-w-5xl">
      <p className="section-eyebrow">Real experiences, shared</p>
      <h1 className="section-title mt-1.5">Reviews &amp; ratings</h1>
      <p className="mt-2 max-w-2xl text-slate-600">Find feedback for a destination or a stay, then help fellow travellers with a review of your own.</p>

      <div className="mt-7 flex flex-wrap gap-2" role="group" aria-label="Choose what to review">
        <button type="button" className={`btn ${targetType === 'destination' ? '' : 'btn-outline'}`} aria-pressed={targetType === 'destination'} onClick={() => chooseType('destination')}>Destinations</button>
        <button type="button" className={`btn ${targetType === 'hotel' ? '' : 'btn-outline'}`} aria-pressed={targetType === 'hotel'} onClick={() => chooseType('hotel')}>Hotels &amp; stays</button>
      </div>

      <label className="mt-4 block max-w-xl">
        <span className="field-label">Choose a {targetType === 'hotel' ? 'stay' : 'destination'}</span>
        <select className="input" value={targetId} onChange={(event) => chooseTarget(event.target.value)}>
          <option value="">All {targetType === 'hotel' ? 'stays' : 'destinations'}</option>
          {targets.map((target) => (
            <option key={target._id} value={target._id}>
              {target.name}{targetType === 'hotel' && target.destination?.name ? ` · ${target.destination.name}` : target.country ? ` · ${target.country}` : ''}
            </option>
          ))}
        </select>
      </label>

      {user ? (
        <form onSubmit={submit} className="card mt-6 grid gap-4">
          <div>
            <h2 className="font-bold text-teal-950">Share your experience</h2>
            <p className="text-sm text-slate-500 mt-1">{selectedTarget ? `Reviewing ${selectedTarget.name}.` : `Select a ${targetType} above to get started.`}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <label>
              <span className="field-label">Rating</span>
              <select className="input" value={form.rating} onChange={(event) => setForm({ ...form, rating: event.target.value })}>
                <option value="5">5 - Excellent</option>
                <option value="4">4 - Good</option>
                <option value="3">3 - It was okay</option>
                <option value="2">2 - Disappointing</option>
                <option value="1">1 - Poor</option>
              </select>
            </label>
            <label>
              <span className="field-label">Review title</span>
              <input className="input" maxLength="100" placeholder="What should other travellers know?" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            </label>
          </div>
          <label>
            <span className="field-label">Your review</span>
            <textarea className="input min-h-28 resize-y" maxLength="2000" placeholder="Share helpful details about your visit or stay…" value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} required />
          </label>
          <div><button className="btn btn-accent" disabled={submitting || !targetId}>{submitting ? 'Publishing…' : 'Publish review'}</button></div>
        </form>
      ) : (
        <div className="mt-6 rounded-2xl border border-teal-900/10 bg-teal-50 p-5">
          <p className="font-semibold text-teal-950">Want to leave a review?</p>
          <p className="mt-1 text-sm text-slate-600">Sign in to share your experience with the community.</p>
          <Link className="btn btn-accent mt-3" to="/login">Log in to review</Link>
        </div>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      {notice && <p className="mt-4 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800" role="status">{notice}</p>}

      <section className="mt-10" aria-live="polite">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="section-eyebrow">{selectedTarget ? selectedTarget.name : targetType === 'hotel' ? 'Places to stay' : 'Places to explore'}</p>
            <h2 className="section-title mt-1">{targetId ? 'Traveller reviews' : `Latest ${targetType === 'hotel' ? 'stay' : 'destination'} reviews`}</h2>
          </div>
          <span className="text-sm text-slate-500">{list.length} {list.length === 1 ? 'review' : 'reviews'}</span>
        </div>
        {loading ? <p className="py-8 text-center text-slate-500">Loading reviews…</p> : list.length ? (
          <div className="grid gap-3">
            {list.map((review) => {
              const reviewedItem = review[targetType];
              return (
                <article key={review._id} className="card">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-teal-950">{review.title || 'Traveller review'}</p>
                      <p className="mt-1 text-sm text-slate-500">{review.user?.name || 'Traveler'}{reviewedItem?.name ? ` · ${reviewedItem.name}` : ''} · {new Date(review.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-700" aria-label={`${review.rating} out of 5 stars`}>{Array.from({ length: 5 }, (_, i) => <AppIcon key={i} name="star" className={`h-3.5 w-3.5 ${i >= review.rating ? 'grayscale opacity-25' : ''}`} />)}<span className="ml-1">{review.rating}/5</span></span>
                  </div>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700">{review.text}</p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="card py-10 text-center">
            <AppIcon name="sparkle" className="h-8 w-8" />
            <p className="mt-2 font-semibold text-teal-950">No reviews here yet</p>
            <p className="mt-1 text-sm text-slate-500">Be the first to share a helpful experience.</p>
          </div>
        )}
      </section>
    </div>
  );
}
