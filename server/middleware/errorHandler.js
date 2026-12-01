const notFound=(req,res,next)=>{const e=new Error('Not Found - '+req.originalUrl);res.status(404);next(e);};
const errorHandler=(err,req,res,next)=>{const s=res.statusCode===200?500:res.statusCode;res.status(s).json({message:err.message,stack:process.env.NODE_ENV==='production'?null:err.stack});};
module.exports={notFound,errorHandler};
