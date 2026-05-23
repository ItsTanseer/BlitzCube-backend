const mongoose  =  require('mongoose');
const SolvesSchema = new mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User'
    },
    
    time: Number,
    scramble:String,
    dnf:{
        type:Boolean,
        default:false
    }
}, {timestamps: true})
const Solves = mongoose.model('Solves',SolvesSchema);
module.exports = Solves;