const {getProjectsService, getClinicalProjectData, approvalService, approveHODService, projectChanges,
    getInvestigatorStatus, getInvestigatorEmails,uploadMeetingDataService } = require("../services/InvestigatorService");
const { downloadApproval } = require("../services/pdf/ISRCApprovalPdf.js");
const { downloadPBACApproval } = require("../services/pdf/PBACApprovalPdf.js");
const {downloadApprovalPdfService} = require("../services/pdf/NIECApprovalPdf");

    
//Niec Added 
const uploadMeetingDataController = async (req, res) => {
  try {
    const result = await uploadMeetingDataService(req);  // 🔥 CALL SERVICE
    res.json(result);
  } catch (error) {
    console.error("UPLOAD ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

// 🔹 PDF Download Controller
const downloadApprovalPdfController = async (req, res) => {
  try {
    await downloadApprovalPdfService(req, res);
  } catch (error) {
    console.error("PDF ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

//Get all projects
const getProjectsController = async (req, res) => {

    try {
        const email = req.user.email;
        const type = req.query.type;
        const role = req.user.selectedRole; // TAKE ROLE FROM TOKEN
        
        // PRINCIPAL INVESTIGATOR SECURITY
        if (
            role === "Principal/CoInvestigator" &&
            type !== "investigators"
        ) {

            return res.status(403).json({
                error: "Access Denied"
            });
        }
        // ADMIN SECURITY
        // if (
        //     role === "Admin" &&
        //     type !== "admin"
        // ) {
        //     return res.status(403).json({
        //         error: "Access Denied"
        //     });
        // }

if (
    role === "Admin"
    &&
    (
        type !== "admin" &&
        type !== "isrc_member" &&
        type !== "niec_member" &&
        type !== "pbac_member"
    )
) {
    return res.status(403).json({
        error: "Access Denied"
    });
}
        // ISRC SECRETARY SECURITY
        if (
            role === "ISRC Member Secretary" &&
            type !== "isrc_secretary"
        ) {
            return res.status(403).json({
                error: "Access Denied"
            });
        }
        // ISRC MEMBER SECURITY

        if (
            role === "ISRC Committee Member" &&
            type !== "isrc_member"
        ) {

            return res.status(403).json({
                error: "Access Denied"
            });
        }
        const result = await getProjectsService(
            email, type, role);
        res.status(200).json(result);
    }
    catch(error) {
        console.log("Error occured while fetching projects");
        res.status(500).json("Internal server error");
    }
}

const getOverallProjectController = async (req, res) => {
    try {
        const { project_ref } = req.query;
        const userEmail = req.user.email;
        const userRole = req.user.selectedRole;
        const result = await getClinicalProjectData(
            project_ref, userEmail,userRole
        );

        res.status(200).json(result);
    }
    catch(error) {
        console.log(error);
        res.status(500).json("Internal server error");
    }
}

//Check all investigators approved the project or not
const checkInvestigatorApproval = async (req, res) => {
    try{
        const token = req.query.token;
        const tableName = req.query.tableName;
        const result = await approvalService(token, tableName);
        if(result) {
            return res.status(200).json("Approval");
        }
        return res.status(400).json("Error occured");
    }
    catch(error) {
        console.log("Error occured while fetching project data");
        res.status(500).json("Internal server error");
    }
}

//HOD approval controller
const approveHOD = async (req, res) => {
    const { token, tableName } = req.query;

    try {
        const result = await approveHODService(token, tableName);
        res.status(200).json({ message: result });
    } catch (err) {
        console.error('HOD Approval Error:', err.message);
        res.status(500).json({ message: err.message || "Server error" });
    }
};

//Project changes controller
const projectChangesController = async (req, res) => {
    const data = req.body;
    try {
        const result = await projectChanges(data);
        res.status(200).json({ message: result });
    } catch (err) {
        console.error('Project changes Error:', err.message);
        res.status(500).json({ message: err.message || "Server error" });
    }
};

//Project status controller

const investigatorStatusController = async (req, res) => {
    const {tableName, formId} = req.query;
    const numericFormId = Number(formId);
    try {
        const result = await getInvestigatorStatus(tableName, numericFormId);
        res.status(200).json(result);
    } catch (err) {
        console.error('Investigator staus Error:', err.message);
        res.status(500).json({ message: err.message || "Server error" });
    }
};

//Project investigators emails controller
const investigatorEmailsController = async (req, res) => {
    const {tableName, formId} = req.query;
    const numericFormId = Number(formId);
    try {
        const result = await getInvestigatorEmails(tableName, numericFormId);
        res.status(200).json(result);
    } catch (err) {
        console.error('Investigator staus Error:', err.message);
        res.status(500).json({ message: err.message || "Server error" });
    }
};

module.exports = {getProjectsController, getOverallProjectController, checkInvestigatorApproval, 
    approveHOD, projectChangesController, investigatorStatusController, investigatorEmailsController,downloadApproval, downloadPBACApproval, uploadMeetingDataController,downloadApprovalPdfController};