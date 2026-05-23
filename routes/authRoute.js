const express = require('express');
const User = require('../models/User');
const authRouter = express.Router();
const bcrypt  = require('bcrypt');
const jwt = require('jsonwebtoken')



authRouter.post('/signup', async (req, res)=> {
    try {
        const {username, password} = req.body;
        const result = await User.findOne({username})
        if (result) {
            return res.status(400).json({
                success:false,
                message:"User already exists!"});
        }
        const hashedpass = await bcrypt.hash(password, 10);
        const newUser = await User.create({username:username, password:hashedpass});
        res.status(201).json({
            success:true,
            message:"User created successfully!",
            user: newUser
        });
    }
    catch (error) {
        res.status(400).json({
            success:false,
            message:"Error while signup"})
    }
})

const generateAccessToken = async (user) => {
    const token = jwt.sign({id:user._id}, process.env.JWT_SECRET, {expiresIn:"2d"})
    return token;
}
authRouter.post('/login', async (req, res)=> {
    try {
        const {username, password} = req.body;
        const user = await User.findOne({username:username});
        if (!user) {
            return res.status(400).json({
                success:false,
                message:"Username and password is incorrect."
            });
        }
        const passwordMatch = await bcrypt.compare(password,user.password);
        if(!passwordMatch) {
            return res.status(400).json({
                success:false,
                message:"Username and password is incorrect."
            });
        }
        const token = await generateAccessToken(user);
        return res.status(200).json({
            success:true,
            message:"Login successfull",
            user:user,
            token:token,
        })

    }
    catch (error) {
        return res.status(500).json({message:"Error while login",
            err:error.message
        })
    }
})

//profile with auth middleware
const verifyToken = require('../middlewares/auth')
authRouter.get('/profile',verifyToken,(req, res)=> {
    try {
        
        return res.status(200).json( {
            data:req.user.id,
            
        })
    }
    catch(error) {
        res.status(403).json({
            success:false,
            message:error.message
        })
    }
})

module.exports =  authRouter;