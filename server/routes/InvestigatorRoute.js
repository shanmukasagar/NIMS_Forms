const express = require('express');
const router = express.Router();
const {verifyToken,  authorizeRoles} = require("../config/VerifyToken");
const {getProjectsController, getOverallProjectController, checkInvestigatorApproval, investigatorEmailsController, 
    approveHOD, projectChangesController, investigatorStatusController,downloadPBACApproval,
   uploadMeetingDataController, downloadApprovalPdfController,downloadApproval} = require("../controllers/InvestigatorController")
const multer = require("multer");

router.get("/projects",  verifyToken,
   authorizeRoles(
      "Principal/CoInvestigator","ISRC Member Secretary","ISRC Committee Member",
      "ISRC Committee Chair","PBAC Member Secretary","PBAC Committee Member",
      "PBAC Committee Chair","NIMS IEC committee- member",
      "NIMS IEC CommitteeMember-secretary","NIMS IEC Committee - Chairman",
      "Admin","Super Admin",  "Add Users",
      // "ISRC Member Secretary","ISRC Committee Member",
   ),
   getProjectsController
);

router.get( "/projectdata",verifyToken,
   authorizeRoles(
      "Principal/CoInvestigator","ISRC Member Secretary",
      "ISRC Committee Member", "ISRC Committee Chair", "PBAC Member Secretary",
      "PBAC Committee Member","PBAC Committee Chair",
      "NIMS IEC committee- member",  "NIMS IEC CommitteeMember-secretary",
      "NIMS IEC Committee - Chairman","Admin", "Super Admin"
   ),
   getOverallProjectController
);

router.get("/approve",checkInvestigatorApproval);
router.get( '/hod-approve',  approveHOD);
router.post( "/changes", verifyToken, authorizeRoles(   "Principal/CoInvestigator"),projectChangesController);
router.get('/approvedstatus', verifyToken,  authorizeRoles( "Principal/CoInvestigator","Admin","Super Admin"
   ),investigatorStatusController );
   
router.get("/mails",verifyToken,  authorizeRoles( "Principal/CoInvestigator","Admin","Super Admin"),
investigatorEmailsController);
router.get("/approval-letter/:projectRef", verifyToken,authorizeRoles("Admin", "Super Admin"), downloadApproval);
router.get("/pbac-approval-letter/:projectRef", verifyToken, authorizeRoles("Admin", "Super Admin"),downloadPBACApproval);

const upload = multer({
   storage: multer.memoryStorage()
});

router.post("/niec/complete-meeting", verifyToken,authorizeRoles("Admin", "Super Admin"),
upload.fields([
    { name: "file1" },
    { name: "file2" }
  ]),
  uploadMeetingDataController
);
router.get( "/niec/download/:projectRef",  verifyToken, authorizeRoles("Admin", "Super Admin"), downloadApprovalPdfController );

module.exports = router;