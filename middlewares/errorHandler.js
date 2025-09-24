module.exports=(err,req,res,next) =>{
    console.error(err.stack );

    if(res.headersSent){
        return next(err)
    }
    
    res.status(err.statusCode || 500).json({
        success:false,
        message:err.message || "Server Error"
});
}