const express=require('express'); const asyncHandler=require('express-async-handler');
const Hotel=require('../models/Hotel'); const {recommendHotels}=require('../services/ai/recommender'); const {protect}=require('../middleware/auth');
const {searchHotels}=require('../services/bookingHotelsService');
const router=express.Router();
const mockHotels=[
  {id:'101',name:'Jaipur Heritage Haveli',photo:'https://via.placeholder.com/600x400?text=Sample+Hotel',rating:8.7,price:4200,currency:'INR'},
  {id:'102',name:'Pink City Grand',photo:'https://via.placeholder.com/600x400?text=Sample+Hotel',rating:8.2,price:3100,currency:'INR'}
];

function getMockHotels(city){
  const isJaipur=city.toLowerCase()==='jaipur';
  return mockHotels.map((hotel,index)=>({
    ...hotel,
    id:`demo-${hotel.id}`,
    name:isJaipur?hotel.name:`${city} Demo Stay ${index+1}`,
    location:city,
    isMock:true
  }));
}

router.get('/', asyncHandler(async(req,res)=>{
  if(req.query.city!==undefined||req.query.checkin!==undefined||req.query.checkout!==undefined){
    const city=String(req.query.city||'Jaipur').trim();
    if(city.length>100){res.status(400);throw new Error('city query param must be 100 characters or fewer');}
    const checkin=String(req.query.checkin||'');
    const checkout=String(req.query.checkout||'');
    const validDate=(value)=>/^\d{4}-\d{2}-\d{2}$/.test(value)&&!Number.isNaN(Date.parse(`${value}T00:00:00Z`))&&new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value;
    if(!validDate(checkin)||!validDate(checkout)||checkout<=checkin){res.status(400);throw new Error('Valid check-in and check-out dates are required; check-out must be after check-in');}
    const adults=Number(req.query.adults||2);
    const rooms=Number(req.query.rooms||1);
    if(!Number.isInteger(adults)||adults<1||adults>10||!Number.isInteger(rooms)||rooms<1||rooms>5){res.status(400);throw new Error('Adults must be 1–10 and rooms must be 1–5');}
    try {
      return res.json(await searchHotels({city,checkin,checkout,adults,rooms}));
    } catch(error) {
      if(error.upstreamStatus===429||error.response?.status===429){
        console.warn('RapidAPI limit reached — serving clearly marked sample hotel data');
        return res.json(getMockHotels(city));
      }
      if(error.statusCode)res.status(error.statusCode);
      throw error;
    }
  }
  const q={};
  if(req.query.destination)q.destination=req.query.destination;
  if(req.query.type)q.type=req.query.type;
  let list=await Hotel.find(q).populate('destination','name country');
  if(req.query.maxPrice)list=list.filter(h=>h.pricePerNight<=Number(req.query.maxPrice));
  if(req.query.recommend==='true')return res.json(recommendHotels(list,{budgetPerNight:Number(req.query.budgetPerNight)||4000}));
  res.json(list);
}));
router.get('/destination/:destinationId', asyncHandler(async(req,res)=>{ res.json(await Hotel.find({destination:req.params.destinationId}).sort({rating:-1})); }));
router.get('/:id', asyncHandler(async(req,res)=>{ const h=await Hotel.findById(req.params.id).populate('destination'); if(!h){res.status(404); throw new Error('Hotel not found');} res.json(h); }));
router.post('/', protect, asyncHandler(async(req,res)=>{ res.status(201).json(await Hotel.create(req.body)); }));
module.exports=router;
