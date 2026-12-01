const jwt=require('jsonwebtoken');
const User=require('../models/User');
const protect=async(req,res,next)=>{
 if(!req.headers.authorization?.startsWith('Bearer ')) return res.status(401).json({message:'No token'});
 try{
  const token=req.headers.authorization.split(' ')[1];
  const decoded=jwt.verify(token,process.env.JWT_SECRET);
  req.user=await User.findById(decoded.id).select('-password');
  if(!req.user) return res.status(401).json({message:'Not authorized'});
  return next();
 }catch(e){return res.status(401).json({message:'Not authorized'});}
};
const optionalAuth=async(req,res,next)=>{try{if(req.headers.authorization){const t=req.headers.authorization.split(' ')[1];const d=jwt.verify(t,process.env.JWT_SECRET);req.user=await User.findById(d.id).select('-password');}}catch(e){}next();};
module.exports={protect,optionalAuth};
