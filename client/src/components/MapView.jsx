// Interactive Map - Leaflet / react-leaflet
// Install already in package.json. If react-leaflet fails in dev, the placeholder below still shows coordinates list.
// To enable full map: uncomment MapContainer imports and ensure leaflet CSS is loaded in index.html (already linked).
import {useEffect, useState} from 'react';
import AppIcon from './AppIcon.jsx';
export default function MapView({points=[], center, height='320px'}){
  const pts=points.length?points:(center?[{lat:center.lat,lng:center.lng,title:'Destination'}]:[]);
  const [MapComp,setMapComp]=useState(null);
  useEffect(()=>{ let mounted=true; (async()=>{ try{ const rl=await import('react-leaflet'); const L=await import('leaflet'); if(mounted) setMapComp({rl,L}); }catch(e){ /* placeholder fallback */ } })(); return ()=>{mounted=false;}; },[]);
  if(!pts.length) return <div className="card" style={{height}}>No coordinates to show on map.</div>;
  if(!MapComp){
    return (<div className="card" style={{minHeight:height}}><h3 className="font-bold mb-2 flex items-center gap-2"><AppIcon name="map" />Map (Leaflet placeholder)</h3>
      <p className="text-sm text-slate-500 mb-3">Center: {pts[0].lat}, {pts[0].lng} • {pts.length} stop(s). Leaflet map loads in browser when dependencies are installed.</p>
      <ul className="text-sm space-y-1">{pts.map((p,i)=><li key={i} className="flex items-start gap-1"><AppIcon name="pin" className="h-4 w-4 mt-0.5" /><span>{p.title||p.name||`Stop ${i+1}`} — {p.lat?.toFixed?.(4)||p.lat}, {p.lng?.toFixed?.(4)||p.lng} <a className="text-teal-600 underline" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/?mlat=${p.lat}&mlon=${p.lng}#map=12/${p.lat}/${p.lng}`}>OpenStreetMap</a></span></li>)}</ul></div>);
  }
  const {MapContainer,TileLayer,Marker,Popup}=MapComp.rl;
  return (<div style={{height}} className="rounded-2xl overflow-hidden border"><MapContainer center={[pts[0].lat,pts[0].lng]} zoom={11} style={{height:'100%',width:'100%'}}><TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap"/>{pts.map((p,i)=><Marker key={i} position={[p.lat,p.lng]}><Popup>{p.title||p.name||`Stop ${i+1}`}</Popup></Marker>)}</MapContainer></div>);
}
