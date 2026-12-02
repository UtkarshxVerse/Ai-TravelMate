import {useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import {tripsApi} from '../api/client';
import {useAuth} from '../context/AuthContext.jsx';
import AppIcon from '../components/AppIcon.jsx';

// Cover header for a trip card. Uses the trip's coverUrl (API: destination's
// persisted Wikimedia cover, or its gallery hero) and falls back — while the
// photo loads, if it errors, or if a place has no photo at all — to a
// designed gradient banner with the destination name. Never blank/broken.
function TripCover({trip}){
  const [failed,setFailed]=useState(false);
  const name=trip.destination?.name||trip.customDestination||trip.title||'Destination';
  const cover=trip.coverUrl||trip.destination?.coverUrl||trip.destination?.images?.[0];
  return (
    <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-teal-500 via-cyan-500 to-amber-500">
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white px-4 text-center">
        <span className="mb-1"><AppIcon name="world" className="h-10 w-10 brightness-0 invert" /></span>
        <span className="font-bold text-lg drop-shadow">{name}</span>
        {trip.destination?.country && <span className="text-xs text-white/85">{trip.destination.country}</span>}
      </div>
      {cover && !failed && (
        <img src={cover} alt={name} loading="lazy" onError={()=>setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"/>
      )}
    </div>
  );
}

export default function MyTrips(){
  const [trips,setTrips]=useState([]);
  const [deletingId,setDeletingId]=useState('');
  const [deleteError,setDeleteError]=useState('');
  const {user}=useAuth();
  useEffect(()=>{ tripsApi.list().then(r=>setTrips(r.data)).catch(()=>{}); },[]);
  const deleteTrip=async(trip)=>{
    if(!window.confirm(`Delete "${trip.title}"? This can't be undone.`)) return;
    setDeletingId(trip._id); setDeleteError('');
    try{
      await tripsApi.remove(trip._id);
      setTrips(current=>current.filter(item=>item._id!==trip._id));
    }catch(err){
      setDeleteError(err.response?.data?.message||'Unable to delete this trip. Please try again.');
    }finally{
      setDeletingId('');
    }
  };
  return (<div className="page-wrap"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="section-eyebrow">Your collection</p><h1 className="section-title mt-1.5">My Trips</h1><p className="text-sm text-slate-500 mt-1.5">Every plan you have made — seeded places and anywhere else in the world.</p></div><Link to="/planner" className="btn btn-accent">+ New AI Trip</Link></div>
  {deleteError && <p role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{deleteError}</p>}
  {trips.length===0 && <p className="mt-6 text-slate-500">No trips yet. Create one with the AI Planner!</p>}
  <div className="grid md:grid-cols-3 gap-4 mt-6">{trips.map(t=>(
    <article key={t._id} className="card card-hover group overflow-hidden !p-0 hover:shadow-md">
      <Link to={`/trips/${t._id}`} className="block">
        <TripCover trip={t}/>
        <div className="p-4">
          <h3 className="font-bold">{t.title}</h3>
          <p className="text-sm text-slate-500">{t.destination?.name||t.customDestination||'Destination'} • ₹{t.budget} • {t.travelers} travelers</p>
          <p className="chip mt-3">{t.status} • {t.members?.length} members</p>
        </div>
      </Link>
      <div className="flex gap-2 px-4 pb-4">
        <Link to={`/trips/${t._id}`} className="btn flex-1 text-center">View trip</Link>
        {String(t.owner?._id||t.owner)===String(user?._id||user?.id) && <button type="button" disabled={deletingId===t._id} onClick={()=>deleteTrip(t)} className="btn !bg-rose-50 !text-rose-700 hover:!bg-rose-100 disabled:opacity-60">{deletingId===t._id?'Deleting...':'Delete'}</button>}
      </div>
    </article>))}</div></div>);
}
