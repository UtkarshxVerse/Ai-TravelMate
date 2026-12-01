const express=require('express'); const asyncHandler=require('express-async-handler');
const Expense=require('../models/Expense'); const Trip=require('../models/Trip'); const {settlements}=require('../services/expenseSplitter'); const {protect}=require('../middleware/auth');
const router=express.Router(); router.use(protect);
async function getAccessibleTrip(tripId,user,res){
 const t=await Trip.findById(tripId);
 if(!t){res.status(404);throw new Error('Trip not found');}
 const canAccess=String(t.owner)===String(user._id)||t.members.some(m=>String(m.user)===String(user._id));
 if(!canAccess){res.status(403);throw new Error('Not authorized to access this trip');}
 return t;
}
async function getTripMembers(tripId,user,res){ const t=await getAccessibleTrip(tripId,user,res); return t.members.length?t.members.map(m=>({name:m.name||m.email, user:m.user})):[{name:'Owner',user:t.owner}]; }
router.get('/trip/:tripId', asyncHandler(async(req,res)=>{ await getAccessibleTrip(req.params.tripId,req.user,res); res.json(await Expense.find({trip:req.params.tripId}).sort({date:-1})); }));
router.post('/trip/:tripId', asyncHandler(async(req,res)=>{
 await getAccessibleTrip(req.params.tripId,req.user,res);
 const members=await getTripMembers(req.params.tripId,req.user,res);
 const amount=Number(req.body.amount);
 if(!req.body.title||!Number.isFinite(amount)||amount<=0){res.status(400);throw new Error('A title and positive amount are required');}
 const paidByName=typeof req.body.paidByName==='string'?req.body.paidByName.trim():'';
 const payer=members.find(m=>m.name===paidByName);
 if(!payer){res.status(400);throw new Error('Choose a trip member who paid this expense');}
 let splits=req.body.splits;
 if(req.body.splitType==='equal' && !splits){
  const cents=Math.round(amount*100);
  const base=Math.floor(cents/members.length), remainder=cents%members.length;
  splits=members.map((m,i)=>({name:m.name, amount:(base+(i<remainder?1:0))/100}));
 }
 const e=await Expense.create({...req.body, amount, trip:req.params.tripId, paidBy:payer.user||undefined, paidByName:payer.name, splits});
 res.status(201).json(e);
}));
router.put('/:id', asyncHandler(async(req,res)=>{
 const e=await Expense.findById(req.params.id);
 if(!e){res.status(404);throw new Error('Expense not found');}
 await getAccessibleTrip(e.trip,req.user,res);
 Object.assign(e,req.body,{trip:e.trip});
 await e.save(); res.json(e);
}));
router.delete('/:id', asyncHandler(async(req,res)=>{
 const e=await Expense.findById(req.params.id);
 if(!e){res.status(404);throw new Error('Expense not found');}
 await getAccessibleTrip(e.trip,req.user,res);
 await Expense.findByIdAndDelete(req.params.id); res.json({message:'Deleted'});
}));
router.get('/trip/:tripId/split', asyncHandler(async(req,res)=>{ await getAccessibleTrip(req.params.tripId,req.user,res); const expenses=await Expense.find({trip:req.params.tripId}); const members=await getTripMembers(req.params.tripId,req.user,res); const byCategory={}; expenses.forEach(e=>byCategory[e.category]=(byCategory[e.category]||0)+e.amount); res.json({total:expenses.reduce((s,e)=>s+e.amount,0), count:expenses.length, byCategory, perPerson: members.length? Math.round(expenses.reduce((s,e)=>s+e.amount,0)/members.length):0, members}); }));
router.get('/trip/:tripId/settlements', asyncHandler(async(req,res)=>{ await getAccessibleTrip(req.params.tripId,req.user,res); const expenses=await Expense.find({trip:req.params.tripId}); const members=await getTripMembers(req.params.tripId,req.user,res); res.json(settlements(expenses, members)); }));
module.exports=router;
