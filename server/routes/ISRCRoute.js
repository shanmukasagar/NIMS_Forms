const express = require('express');
const router = express.Router();
const {verifyToken,authorizeRoles} = require("../config/VerifyToken");

const {ISRCReviewerController,assignReviewerController,getISRCProjectsController,
   ISRCChairController, saveIsrcFormController,getIsrcFormController
} = require("../controllers/ISRCController");

// ISRC REVIEWER
router.post("/committee/comment",verifyToken,authorizeRoles(
      "ISRC Committee Member", "ISRC Member Secretary","PBAC Committee Member","NIMS IEC committee- member"
),
   ISRCReviewerController
);
router.post( "/committee/assignproject",verifyToken, authorizeRoles(
      "ISRC Member Secretary", "PBAC Committee Member Secretary", "NIEC Committee Member Secretary"
   ),
   assignReviewerController
);

router.get("/chair/projects",  verifyToken,authorizeRoles(
      "ISRC Committee Chair",
      "ISRC Member Secretary","Admin","Super Admin","NIMS IEC Committee - Chairman","PBAC Committee Chair",
      "PBAC Member Secretary","NIMS IEC CommitteeMember-secretary",
      "NIMS IEC Committee - Chairman"
   ),
   getISRCProjectsController
);

router.post( "/chair/comment",verifyToken, authorizeRoles(
      "ISRC Committee Chair","ISRC Member Secretary",
      "NIMS IEC Committee - Chairman","PBAC Committee Chair", 
   ),
   ISRCChairController
);

// //added reviwerform
router.post(   "/reviewer_form",  verifyToken, authorizeRoles("ISRC Committee Member", "ISRC Committee Chair",  
   "ISRC Member Secretary",),
   saveIsrcFormController);
router.get(   "/reviewerform", verifyToken,authorizeRoles(
      "ISRC Committee Member", "ISRC Committee Chair",  "ISRC Member Secretary",  "Principal/CoInvestigator"
      ,"Admin","Super Admin" 
   ),
   getIsrcFormController
);

module.exports = router;