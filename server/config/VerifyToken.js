require('dotenv').config();

const jwt = require('jsonwebtoken');
const secretKey = process.env.SECRET_KEY;

const createToken = async (email, selectedRole = "", userName) => {
    return jwt.sign({ email:email,  name: userName,selectedRole: selectedRole},
        secretKey,
        {
            expiresIn: '1h'
        }
    );
};

// VERIFY TOKEN
const verifyToken = (req, res, next) => {
    const token = req.cookies?.token;

    try {
        if (!token) {
            return res.status(401).json({
                error: "Unauthorized - No Token"
            });
        }
        const decoded = jwt.verify(token, secretKey);
        req.user = decoded;
        next();

    } catch (error) {
        console.log("JWT Error:", error.message);
        return res.status(403).json({
            error: "Invalid Token"
        });
    }
};

// ROLE AUTHORIZATION
const authorizeRoles = (...allowedRoles) => {

    return (req, res, next) => {

        try {
            // const userRole = req.user.role;
            const userRole = req.user.selectedRole;

            if (!allowedRoles.includes(userRole)) {
                return res.status(403).json({
                    error: "Access Denied"
                });
            }

            next();

        } catch (error) {

            console.log(error.message);

            return res.status(500).json({
                error: "Internal Server Error"
            });
        }
    };
};

module.exports = { createToken,verifyToken,authorizeRoles};
