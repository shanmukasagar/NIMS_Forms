const express = require('express');
const router = express.Router();
const { sendMail } = require('../controllers/MailController');
const { verifyToken, authorizeRoles } = require("../config/VerifyToken");
const multer = require('multer');
const path = require('path');

// Temp storage for attachments
const upload = multer({ dest: 'media/projects/mails' });

// router.post('/send', upload.array('attachments'), sendMail);
router.post("/send", verifyToken, authorizeRoles("Principal Investigator", "Co-Investigator", "Principal/CoInvestigator", "Admin", "Super Admin","Hod"),  upload.array('attachments'), sendMail);
module.exports = router;
