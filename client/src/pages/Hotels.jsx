import {useCallback,useEffect,useState} from 'react';
import api from '../api/client';
import HotelCard from '../components/HotelCard.jsx';
function dateOffset(days){
  const date=new Date();
  date.setDate(date.getDate()+days);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
function formatPrice(price,currency){
  if(price==null)return 'Price unavailable';
  try{return new Intl.NumberFormat(undefined,{style:'currency',currency}).format(price);}
  catch{return `${currency} ${price.toLocaleString()}`;}
}
export default function Hotels(){
  const [list,setList]=useState([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [recommended,setRecommended]=useState(false);
  const [city,setCity]=useState('');
  const [checkin,setCheckin]=useState(()=>dateOffset(1));
  const [checkout,setCheckout]=useState(()=>dateOffset(2));
  const [adults,setAdults]=useState(1);
  const [rooms,setRooms]=useState(1);
  const [liveHotels,setLiveHotels]=useState([]);
  const [searchedCity,setSearchedCity]=useState('');
  const [searching,setSearching]=useState(false);
  const [searchError,setSearchError]=useState('');
  const load=useCallback(async(recommend=false)=>{
    setSearchedCity('');setLiveHotels([]);setSearchError('');
    setLoading(true);setError('');setRecommended(recommend);
    try{const {data}=await api.get('/hotels',{params:recommend?{recommend:'true',budgetPerNight:4000}:{}});setList(data);}
    catch(e){setError(e.response?.data?.message||'Could not load stays. Please try again.');}
    finally{setLoading(false);}
  },[]);
  const clearSearch=()=>{
    setCity('');
    setSearchedCity('');
    setLiveHotels([]);
    setSearchError('');
  };
  const search=async(event)=>{
    event.preventDefault();
    const query=city.trim();
    if(!query){setSearchError('Enter a city to search for hotels.');return;}
    setSearching(true);setSearchError('');setSearchedCity(query);
    try{
      const {data}=await api.get('/hotels',{params:{city:query,checkin,checkout,adults,rooms}});
      setLiveHotels((Array.isArray(data)?data:[]).filter((hotel)=>!hotel.isMock));
    }catch(e){
      setLiveHotels([]);
      setSearchError(e.response?.data?.message||'Could not search hotels. Please try again.');
    }finally{setSearching(false);}
  };
  useEffect(()=>{load();},[load]);
  return (<div className="page-wrap">
    <div className="rounded-[2rem] bg-gradient-to-br from-teal-950 via-teal-900 to-teal-700 px-6 py-8 md:px-10 md:py-11 text-white shadow-lift">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-teal-200">Your trip, your kind of stay</p>
      <div className="mt-2 flex flex-wrap items-end justify-between gap-5">
        <div><h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">Hotels &amp; stays</h1><p className="mt-2 max-w-xl text-sm md:text-base text-white/75">Browse places to stay and find traveller reviews before you book.</p></div>
        <button className="btn !bg-white !text-teal-900 hover:!bg-teal-50" onClick={()=>load(!recommended)}>{recommended?'Show all stays':'AI picks under ₹4000/night'}</button>
      </div>
    </div>
    <section className="card mt-6">
      <h2 className="text-xl font-extrabold text-teal-950">Search Google Hotels stays</h2>
      <p className="mt-1 text-sm text-slate-500">Compare available stays for your dates.</p>
      <form className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6" onSubmit={search}>
        <label className="block lg:col-span-2"><span className="field-label">City</span>
          <input className="input w-full" value={city} onChange={(event)=>setCity(event.target.value)} placeholder="e.g. London" maxLength={100} required />
        </label>
        <label className="block"><span className="field-label">Check-in</span>
          <input className="input w-full" type="date" value={checkin} min={dateOffset(0)} onChange={(event)=>setCheckin(event.target.value)} required />
        </label>
        <label className="block"><span className="field-label">Check-out</span>
          <input className="input w-full" type="date" value={checkout} min={checkin||dateOffset(1)} onChange={(event)=>setCheckout(event.target.value)} required />
        </label>
        <label className="block"><span className="field-label">Adults</span>
          <input className="input w-full" type="number" min="1" max="10" value={adults} onChange={(event)=>setAdults(Number(event.target.value))} required />
        </label>
        <label className="block"><span className="field-label">Rooms</span>
          <input className="input w-full" type="number" min="1" max="5" value={rooms} onChange={(event)=>setRooms(Number(event.target.value))} required />
        </label>
        <div className="sm:col-span-2 lg:col-span-6">
          <button className="btn" type="submit" disabled={searching}>{searching?'Searching…':'Search hotels'}</button>
        </div>
      </form>
      {searchError&&<p className="mt-3 text-sm text-red-700" role="alert">{searchError}</p>}
      {searching&&<p className="mt-5 text-sm text-slate-500" aria-live="polite">Searching Google Hotels…</p>}
      {searchedCity&&!searching&&!searchError&&<div className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-teal-950">Results for {searchedCity}</h3>
          <button type="button" className="text-sm font-bold text-teal-700 hover:text-teal-900" onClick={clearSearch}>Clear search</button>
        </div>
        {liveHotels.length?
          <div className="mt-3 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {liveHotels.map((hotel,index)=><article className="card !p-0 overflow-hidden" key={hotel.id||`${hotel.name}-${index}`}>
              {hotel.photo&&<img className="h-44 w-full object-cover" src={hotel.photo} alt={hotel.name} loading="lazy" />}
              <div className="p-4">
                <h4 className="font-bold text-teal-950">{hotel.name}</h4>
                {hotel.location&&<p className="mt-1 text-sm text-slate-500">{hotel.location}</p>}
                {hotel.rating&&hotel.rating!=='N/A'&&<p className="mt-2 text-sm text-amber-600">{hotel.rating} rating</p>}
                <p className="mt-3 text-lg font-extrabold text-teal-800">{formatPrice(hotel.price,hotel.currency)}</p>
                <p className="text-xs text-slate-500">Total for selected stay</p>
              </div>
            </article>)}
          </div>:
          <p className="mt-2 text-sm text-slate-500">No hotels found for these dates.</p>}
      </div>}
    </section>
    {!searching&&!searchedCity&&<>
      {error&&<p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
      {loading?<p className="py-12 text-center text-slate-500">Finding stays…</p>:list.length?
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 mt-7">{list.map((h,i)=><HotelCard key={h.hotel?._id||h._id||i} h={h}/>)}</div>:
        !error&&<div className="card mt-7 py-12 text-center"><h2 className="font-bold text-teal-950">No stays to show yet</h2><p className="mt-1 text-sm text-slate-500">Try all stays or check back later.</p><button className="btn btn-outline mt-4" onClick={()=>load(false)}>Show all stays</button></div>}
    </>}
  </div>);
}
