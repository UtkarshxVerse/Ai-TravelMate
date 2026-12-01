const express=require('express'); const asyncHandler=require('express-async-handler');
const Hotel=require('../models/Hotel'); const {recommendHotels}=require('../services/ai/recommender'); const {protect}=require('../middleware/auth');
const router=express.Router();
router.get('/', asyncHandler(async(req,res)=>{ const q={}; if(req.query.destination)q.destination=req.query.destination; if(req.query.type)q.type=req.query.type; let list=await Hotel.find(q).populate('destination','name country'); if(req.query.maxPrice)list=list.filter(h=>h.pricePerNight<=Number(req.query.maxPrice)); if(req.query.recommend==='true')return res.json(recommendHotels(list,{budgetPerNight:Number(req.query.budgetPerNight)||4000})); res.json(list); }));
router.get('/destination/:destinationId', asyncHandler(async(req,res)=>{ res.json(await Hotel.find({destination:req.params.destinationId}).sort({rating:-1})); }));
router.get('/:id', asyncHandler(async(req,res)=>{ const h=await Hotel.findById(req.params.id).populate('destination'); if(!h){res.status(404); throw new Error('Hotel not found');} res.json(h); }));
router.post('/', protect, asyncHandler(async(req,res)=>{ res.status(201).json(await Hotel.create(req.body)); }));
module.exports=router;
