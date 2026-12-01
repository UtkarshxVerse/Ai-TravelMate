const express=require('express'); const asyncHandler=require('express-async-handler');
const User=require('../models/User'); const generateToken=require('../utils/generateToken'); const {protect}=require('../middleware/auth');
const router=express.Router();
router.post('/register', asyncHandler(async(req,res)=>{
 const {name,interests,homeCity}=req.body;
 const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';
 const password=typeof req.body.password==='string'?req.body.password:'';
 if(!name||!email||password.length<6){res.status(400);throw new Error('Name, valid email and a password of at least 6 characters are required');}
 if(await User.findOne({email})) {res.status(409);throw new Error('User already exists');}
 const u=await User.create({name:name.trim(),email,password,interests,homeCity});
 res.status(201).json({_id:u._id,name:u.name,email:u.email,interests:u.interests,role:u.role,token:generateToken(u._id)});
}));
router.post('/login', asyncHandler(async(req,res)=>{
 const email=typeof req.body.email==='string'?req.body.email.trim().toLowerCase():'';
 const u=await User.findOne({email});
 if(u && await u.matchPassword(req.body.password||'')){ res.json({_id:u._id,name:u.name,email:u.email,interests:u.interests,role:u.role,token:generateToken(u._id)});}
 else {res.status(401); throw new Error('Invalid email or password');}
}));
router.get('/me', protect, asyncHandler(async(req,res)=>{ res.json(req.user); }));
router.put('/me', protect, asyncHandler(async(req,res)=>{ const u=await User.findById(req.user._id); if(u){u.name=req.body.name||u.name; u.interests=req.body.interests||u.interests; u.homeCity=req.body.homeCity||u.homeCity; await u.save(); res.json(u);} }));
module.exports=router;
