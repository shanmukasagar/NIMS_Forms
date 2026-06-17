
const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { verifyToken, authorizeRoles } = require("../config/VerifyToken");
const { userRegister, userLogin, verifyUser, userLogout, deleteUser } = require("../controllers/UserController");

// Rate limiter for login endpoint
const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,  // 15 minutes
    max: 10,                     // max 10 attempts per 15 minutes
    message: {
        error: "Too many login attempts. Please try again after 15 minutes."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiter for register endpoint
const registerRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,  // 1 hour
    max: 5,                      // max 5 registrations per hour per IP
    message: {
        error: "Too many registration attempts. Please try again after 1 hour."
    },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post("/register", registerRateLimiter, userRegister);
router.post("/login", loginRateLimiter, userLogin);
router.get("/verify", verifyToken, verifyUser);
router.get("/logout", userLogout);
router.delete("/delete",verifyToken,authorizeRoles("Admin","Super Admin"), deleteUser);

module.exports = router;