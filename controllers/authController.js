const crypto =require("crypto");
const jwt =require("jsonwebtoken");
const User =require("../models/User");
const sendEmail =require("../utils/email");
const asyncHandler=require("../middlewares/asyncHandler")

const signToken =(userId)=>{
    return jwt.sign({id:userId},
        process.env.JWT_SECRET,{expiresIn :"id"});
}
exports.register =asyncHandler(async(req,res)=>{
    console.log("incoming body ",req.body);
    
    const{email,password} =req.body;
    if(!email || !password) 
     return res.status(400).json({message:"Email and password required"});

    // res.json({message:"Got the body",body:req.body})

    const existing =await User.findOne({email});
    if(existing) {
    return res.status(400).json({message :"User already exists"});
    }

    const user =await User.create({email ,password});
    const token =jwt.sign({id:user._id},process.env.JWT_SECRET,{
        expiresIn :"id"
    })

     return res.status(201).json({
        message :"User Created ",
        token ,
        user:{id:user._id,email :user.email},
  
    });
});
exports.login=asyncHandler(async (req,res)=>{
    const {email ,password} =req.body;
    if(!email || !password)  
     return res.status(400).json({message:"Email and password required"});

    const user =await User.findOne({email});
    if(!user || !(await user.matchPassword(password))){
        return res.status(401).json({message :"Invalid email or password"});
    }

    const token  =signToken (user._id);
    res.json({message:"Login succesfull",token})
});

exports.forgotPassword =asyncHandler(async (req,res)=>{
    const {email} =req.body
    if(!email)  
     return res.status(400).json({messgae :"Email required"});

    const user =await User.findOne({email});
    if(!user){
        return res.json({messgae :"if that email is registerd,u will get a password reset link"});
    }
const resetToken =crypto.randomBytes(32).toString("hex");
user.passwordResetToken =hashed;
user.passwordResetExpires =Date.now() + 24* 60 * 60;

await user.save({validateBeforeSave:false});

    const resetURL =`${process.env.CLIENT_URL}/reset-password/${resetToken}`;
    const html =`<P> Click the link below to reset your password ,it expired in 10 minutes.</p>
    <p><a href="${resetURL}">${resetURL}</a></p>;
    <p>If you did not request this ,ignore this email</p>`;

    const {info ,previewUrl} =await  sendEmail({
        to:user.email,
        subject :"Password reset",
        html
    });

    if(previewUrl) console.log("Ethereal prewview URL :",previewUrl);
    res.json({message : "If that email is registerd ,you will receive a password reset link"});
});

exports.resetPassword =asyncHandler(async (req,res)=>{
    const token = req.params.token;
    const {password} =req.body;
    if(!password) 
     return res.status(400).json({message :"New password required"});

    const hashedToken =crypto .createHash("sha256").
    update(token).digest("hex");

    const user =await User.findOne({
        passwordResetToken :hashedToken,
        passwordResetExpires:{$gt :Date.now()}
    });

    if(!user) 
     return res.status(400).json({message:"Token is expired"});

    user.password =password;
    user.passwordResetToken=undedined;
    user.passwordResetExpires =undefined;
    await user.save();
    res.json({message :"Password has beem reset successfullly "})
});






