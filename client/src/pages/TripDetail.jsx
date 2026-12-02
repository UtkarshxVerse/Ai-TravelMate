import {useEffect,useState} from 'react';
import {useParams, Link} from 'react-router-dom';
import api, {tripsApi} from '../api/client';
import ItineraryDay from '../components/ItineraryDay.jsx';
import {useTripExpenses, SplitSettleSection} from '../components/ExpenseSplitter.jsx';
import MapView from '../components/MapView.jsx';
import WeatherWidget from '../components/WeatherWidget.jsx';
import BudgetChart from '../components/BudgetChart.jsx';
import {useAuth} from '../context/AuthContext.jsx';
import AppIcon from '../components/AppIcon.jsx';
export default function TripDetail(){
  const {id}=useParams(); const [trip,setTrip]=useState(null); const [itins,setItins]=useState([]); const [comment,setComment]=useState('');
  const {user}=useAuth();
  const load=()=>{ tripsApi.get(id).then(r=>setTrip(r.data)); api.get(`/itineraries/trip/${id}`).then(r=>setItins(r.data)).catch(()=>{}); };
  useEffect(load,[id]);
  // The Split section below needs the trip's expenses data (paid amounts,
  // per-expense splits) plus split/settlements — all from this one hook.
  // Recording/viewing expenses themselves now lives on /expenses.
  const expenseData=useTripExpenses(id);
  if(!trip) return <div className="p-8">Loading trip...</div>;
  const itin=itins[0]; const points=itin?.days?.flatMap(d=>d.activities||[]).filter(a=>a.coordinates).map(a=>({...a.coordinates,title:a.title}))|| (trip.destination?.coordinates?[{...trip.destination.coordinates,title:trip.destination.name}]:[]);
  const vote=async(a,v)=>{ await tripsApi.vote(id,{activityId:String(a._id||a.title), activityTitle:a.title, vote:v}); load(); };
  const coverUrl=trip.coverUrl||trip.destination?.coverUrl||trip.destination?.images?.[0];
  const coverSourceUrl=trip.coverSourceUrl||trip.destination?.coverSourceUrl;
  const placeName=trip.destination?.name||trip.customDestination||trip.title;
  const canManageMembers=String(trip.owner?._id||trip.owner)===String(user?._id||user?.id);
  return (<div className="page-wrap">
  {/* Cover header: real photo for ANY place (seeded gallery hero or a
      Wikimedia cover fetched for worldwide places). Gradient + place-name
      banner sits underneath, so the header is never blank if there's no
      photo or it fails to load. Photo source is credited when known. */}
  <div className="relative h-56 md:h-72 rounded-[1.75rem] overflow-hidden shadow-lift bg-gradient-to-br from-teal-500 via-cyan-500 to-amber-500 mb-6">
    <div className="absolute inset-0 flex items-center justify-center text-white text-2xl font-bold px-4 text-center">{placeName}</div>
    {coverUrl && <img src={coverUrl} alt={placeName} className="absolute inset-0 h-full w-full object-cover" onError={e=>{e.currentTarget.style.display='none';}}/>}
    <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent"/>
    <div className="absolute bottom-0 left-0 right-0 p-5 flex items-end justify-between gap-3">
      <div><h1 className="text-3xl font-bold text-white drop-shadow">{trip.title}</h1>
      <p className="text-white/85 text-sm mt-1">{trip.destination?.name||trip.customDestination} • ₹{trip.budget} • {trip.travelers} travelers • {trip.pace}</p></div>
      {coverSourceUrl && <a href={coverSourceUrl} target="_blank" rel="noreferrer" className="shrink-0 inline-flex items-center gap-1 text-[11px] bg-black/45 text-white/90 px-2 py-1 rounded-full hover:bg-black/65"><AppIcon name="camera" className="h-3.5 w-3.5 brightness-0 invert" />Photo: Wikimedia ↗</a>}
    </div>
  </div>
  {/* In-page quick links — expenses are managed on their own /expenses page */}
  <nav className="flex flex-wrap gap-2 mt-5" aria-label="On this trip page">
    <a href="#itinerary" className="chip hover:bg-teal-100 inline-flex items-center gap-1"><AppIcon name="calendar" className="h-4 w-4" />Itinerary</a>
    <a href="#split" className="chip hover:bg-teal-100 inline-flex items-center gap-1"><AppIcon name="handshake" className="h-4 w-4" />Split &amp; Settle Up</a>
    <a href="#group" className="chip hover:bg-teal-100 inline-flex items-center gap-1"><AppIcon name="users" className="h-4 w-4" />Group &amp; Comments</a>
    <Link to={`/expenses?trip=${id}`} className="btn btn-outline !py-1.5 !px-3.5 !text-xs inline-flex items-center gap-1"><AppIcon name="receipt" className="h-4 w-4" />Manage expenses →</Link>
  </nav>
  <div className="grid md:grid-cols-2 gap-4 mt-6"><MapView points={points}/>{trip.destination?._id && <WeatherWidget destinationId={trip.destination._id}/>}</div>
  {itin?.budgetBreakdown && <div className="mt-4"><BudgetChart breakdown={itin.budgetBreakdown}/></div>}
  <section id="itinerary" className="scroll-mt-24"><h2 className="text-xl font-extrabold text-teal-950 mt-10 mb-3">Itinerary</h2>{itin? itin.days.map(d=><div key={d.day} className="mb-3"><ItineraryDay day={d} onVote={vote}/></div>) : <p className="text-slate-500">No itinerary yet — generate one in AI Planner.</p>}</section>
  {/* Split & Settle Up: balances & settlements ONLY (dark-teal band).
      Trip Expenses moved to its own page — see the "Manage expenses"
      link in the quick-links row above (/expenses?trip=<id>). */}
  <SplitSettleSection data={expenseData} onMembersChanged={load} canManageMembers={canManageMembers}/>
  <div id="group" className="grid md:grid-cols-2 gap-4 mt-14 scroll-mt-24"><div className="card"><h3 className="font-bold mb-2 flex items-center gap-2"><AppIcon name="users" />Group Members</h3>{trip.members?.map(m=><p key={m._id} className="text-sm">{m.name||m.user?.name||'Member'} — {m.role}</p>)}
    <p className="text-xs text-slate-500 mt-3">Add or manage your group from Split &amp; Settle Up.</p></div>
  <div className="card"><h3 className="font-bold mb-2 flex items-center gap-2"><AppIcon name="chat" />Comments & Votes</h3>{trip.comments?.map((c,i)=><p key={i} className="text-sm border-b py-1"><b>{c.name}:</b> {c.text}</p>)}
    <form className="flex gap-2 mt-3" onSubmit={async e=>{e.preventDefault(); await tripsApi.comment(id,comment); setComment(''); load();}}><input className="input" placeholder="Add a comment..." value={comment} onChange={e=>setComment(e.target.value)} required/><button className="btn">Post</button></form>
    <p className="text-xs text-slate-500 mt-2">Votes: {trip.votes?.length||0} recorded — use the vote buttons on itinerary activities.</p></div></div>
  </div>);
}
