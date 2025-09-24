const express =require("express");
const authRoutes=require("./routes/auth");
const errorHandler =require("./middlewares/errorHandler")

const app =express();

app.use(express.json());

app.use('/api/auth',authRoutes);
app.use(errorHandler);
// app.use(express.urlencoded({extended:true}));
module.exports=app;