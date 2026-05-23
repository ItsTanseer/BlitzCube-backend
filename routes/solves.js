const express = require('express');
const Solves = require('../Schemas/SolveSchema');
const verifyToken = require('../middlewares/auth');


const addTimeRouter = express.Router();
addTimeRouter.post('/addtime',verifyToken, async (req,res)=> {
    try {

        const { time, scramble, dnf} = req.body;
        const today = new Date().toISOString().split("T")[0]
        const newSolve = await Solves.create({userId:req.user.id,  time:dnf?null:time, scramble:scramble, dnf:dnf, date:today});
        res.status(201).json({
            success:true,
            message: "Time added",
            data:newSolve
        })
    }
    catch(error) {
        res.status(500).json({
            success:false,
            message:"Failed to add time"

        })
    }

})

addTimeRouter.get('/solves',verifyToken, async (req,res)=> {
    try {
        const solves = await Solves.find({userId:req.user.id})
        .sort({createdAt: 1}); 
        res.json({
            success:true,
            data:solves
        })
    }
    catch(error) {
        res.status(500).json( {
            success:false,
            message:"Error fetching solves"
        })
    }
    
    
    


})

addTimeRouter.delete('/solves/:id', verifyToken, async (req, res)=> {
    try {
        const solveId = req.params.id;
       
        const deleted =await  Solves.findOneAndDelete({_id:solveId, userId:req.user.id})
        if (!deleted) {
            return res.status(404).json({
                success: false,
                message:"Solve not found or unauthorized user"
            })
        }
        return res.json({
            success:true,
            message:"Solve deleted successfully"
        })
    }
    catch(error) {
        res.status(500).json({
            success:false,
            message:"Error deleting solve"
        })
    }
})

module.exports = addTimeRouter;