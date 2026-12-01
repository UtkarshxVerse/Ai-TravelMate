import axios from 'axios';
const api=axios.create({baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'});
api.interceptors.request.use(c=>{const t=localStorage.getItem('tm_token'); if(t)c.headers.Authorization=`Bearer ${t}`; return c;});
export default api;
export const destinationsApi={
  list:(p)=>api.get('/destinations',{params:p}),
  get:(id)=>api.get(`/destinations/${id}`),
  semantic:(q)=>api.get('/destinations/search/semantic',{params:{q}}),
  recommend:(p)=>api.get('/destinations/recommendations/me',{params:p}),
  // 🌍 Worldwide: search ANY place on Earth (OpenStreetMap Nominatim + Open-Meteo, no key)
  worldwide:(q,limit=10)=>api.get('/destinations/worldwide',{params:{q,limit}}),
  // Find-or-create a Destination doc for a worldwide place / free-text query
  resolve:(body)=>api.post('/destinations/resolve', body),
  // 🖼️ Real cover photo for ANY place name (Wikimedia Commons / Wikipedia)
  cover:(q)=>api.get('/destinations/cover',{params:{q}}),
};
export const tripsApi={list:()=>api.get('/trips'), get:(id)=>api.get(`/trips/${id}`), create:(d)=>api.post('/trips',d), remove:(id)=>api.delete(`/trips/${id}`), comment:(id,text)=>api.post(`/trips/${id}/comments`,{text}), vote:(id,d)=>api.post(`/trips/${id}/vote`,d), addMember:(id,d)=>api.post(`/trips/${id}/members`,d)};
export const aiApi={generate:(d)=>api.post('/itineraries/generate',d)};
export const expensesApi={list:(tripId)=>api.get(`/expenses/trip/${tripId}`), create:(tripId,d)=>api.post(`/expenses/trip/${tripId}`,d), remove:(id)=>api.delete(`/expenses/${id}`), split:(tripId)=>api.get(`/expenses/trip/${tripId}/split`), settlements:(tripId)=>api.get(`/expenses/trip/${tripId}/settlements`)};
