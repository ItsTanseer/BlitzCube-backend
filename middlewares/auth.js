const jwt = require('jsonwebtoken');
const verifyToken = async(req, res, next)=> {
    //ways tokens can be recieved, sent by frontend
    const token = req.headers["authorization"];
    if (!token) {
        return res.status(403).json({
            success:false,
            message:"A token is required for authentication"
        });
    }
    try {
        
        const decodedData = jwt.verify(token, process.env.JWT_SECRET)
        req.user = decodedData;

    } catch (error) {
        return res.status(403).json({
            success:false,
            message:"Invalid token"
        });
    }
    return next();
}

module.exports = verifyToken;