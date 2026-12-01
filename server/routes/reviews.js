const express=require('express'); const asyncHandler=require('express-async-handler');
const mongoose=require('mongoose');
const Review=require('../models/Review'); const Destination=require('../models/Destination'); const Hotel=require('../models/Hotel'); const {protect}=require('../middleware/auth');
const router=express.Router();

async function updateRating(Model, id) {
 const [result]=await Review.aggregate([
  {$match:{[Model.modelName==='Hotel'?'hotel':'destination']:new mongoose.Types.ObjectId(id)}},
  {$group:{_id:null, rating:{$avg:'$rating'}, count:{$sum:1}}}
 ]);
 await Model.findByIdAndUpdate(id,{rating:result?Math.round(result.rating*10)/10:0,ratingCount:result?result.count:0});
}

router.get('/', asyncHandler(async(req,res)=>{
 const q={};
 if(req.query.destination)q.destination=req.query.destination;
 if(req.query.hotel)q.hotel=req.query.hotel;
 if(req.query.targetType)q.targetType=req.query.targetType;
 res.json(await Review.find(q).populate('user','name avatar').populate('destination','name country').populate({path:'hotel',select:'name destination',populate:{path:'destination',select:'name'}}).sort({createdAt:-1}));
}));
router.post('/', protect, asyncHandler(async(req,res)=>{
 const {targetType}=req.body;
 const targetId=targetType==='hotel'?req.body.hotel:req.body.destination;
 if(!['destination','hotel'].includes(targetType)||!mongoose.isValidObjectId(targetId)){res.status(400);throw new Error('Choose a valid destination or hotel to review');}
 const Model=targetType==='hotel'?Hotel:Destination;
 if(!await Model.exists({_id:targetId})){res.status(404);throw new Error(`${targetType==='hotel'?'Hotel':'Destination'} not found`);}
 const rating=Number(req.body.rating);
 const text=typeof req.body.text==='string'?req.body.text.trim():'';
 if(!Number.isInteger(rating)||rating<1||rating>5||!text){res.status(400);throw new Error('A rating from 1 to 5 and review text are required');}
 const reviewData={user:req.user._id,targetType,rating,text,title:typeof req.body.title==='string'?req.body.title.trim().slice(0,100):''};
 reviewData[targetType]=targetId;
 const r=await Review.create(reviewData);
 await updateRating(Model,targetId);
 res.status(201).json(await r.populate('user','name avatar'));
}));
router.delete('/:id', protect, asyncHandler(async(req,res)=>{
 const r=await Review.findById(req.params.id);
 if(!r){res.status(404);throw new Error('Review not found');}
 if(String(r.user)!==String(req.user._id)&&req.user.role!=='admin'){res.status(403);throw new Error('Not authorized to delete this review');}
 const Model=r.targetType==='hotel'?Hotel:Destination;
 const targetId=r[r.targetType];
 await Review.findByIdAndDelete(req.params.id);
 if(targetId)await updateRating(Model,targetId);
 res.json({message:'Deleted'});
}));
router.post('/:id/helpful', asyncHandler(async(req,res)=>{
 const r=await Review.findByIdAndUpdate(req.params.id,{$inc:{helpful:1}},{new:true});
 if(!r){res.status(404);throw new Error('Review not found');}
 res.json(r);
}));
module.exports=router;
