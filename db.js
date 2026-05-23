require('dotenv').config()
const mongoose  =  require('mongoose');
const url = process.env.MONGO_DB_URL

const connectDb = async  ()=> {
    try {
        await mongoose.connect(url);
        console.log("Connected to MongoDB");

    }
    catch(error) {
        console.log("Error connecting  to mongodb");
        
    }
    
}

module.exports = connectDb;



