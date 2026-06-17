import React, { useState, useEffect, useRef } from 'react';
import { Box, Grid, Typography, Select, MenuItem, Button, FormControl, InputLabel, TextField } from '@mui/material';
import axiosInstance from "../../components/AxiosInstance";
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import { Visibility } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import PreviewPopup from "../../Forms/Add_Clinical_Form/Clinical_Preview";
import {useProject} from "../../components/ResearchContext";
import { Dialog, DialogTitle, DialogContent,DialogActions, IconButton} from '@mui/material';
import { List, ListItem, Link } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import EditNoteIcon from '@mui/icons-material/EditNote';
import ISRC_ReviewerReport from './ISRC_ReviewerReport';
import CommentIcon from '@mui/icons-material/Comment';

const ReviewerAssignmentGrid = ({setSelectedForm}) => {
  const fetchOnce = useRef(false);
  const [projectsData, setProjectsData] = useState({});
  const [assignedReviewers, setAssignedReviewers] = useState({});
  const [projectView, setProjectView] = useState({});
  const [openPreview, setOpenPreview] = useState(false);

  const navigate = useNavigate();

  const [isVersionDialogOpen, setIsVersionDialogOpen] = useState(false);
  const [selectedProjectForVersions, setSelectedProjectForVersions] = useState(null);

          //added reviewer
  const [openForm, setOpenForm] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [prefilledData, setPrefilledData] = useState({});
 //
   //added comment dialog
  const [commentDialogOpen, setCommentDialogOpen] = useState(false);
  const [comment, setComment] = useState('');

   //added view reviewer message
  const [openReviewerMessage, setOpenReviewerMessage] = useState(false);
  const [reviewerMessage, setReviewerMessage] = useState("");
  const [selectedData, setSelectedData] = useState({});

 // Context
  const { setProjectId, setnewProject } = useProject();

  const handleReviewerChange = (index, value) => { // Handle reviewer change
    setAssignedReviewers(prev => ({ ...prev, [index]: value }));
  };

  const handleAssign = async (item, index) => {
    const reviewer_code = assignedReviewers[index];
    let reviewer_name;
    if (projectsData?.reviewers?.length > 0) {
      const reviewer = projectsData.reviewers.find( (item) => item.emp_code === reviewer_code );
      if (reviewer) {
        reviewer_name = reviewer.name;
      }
    }
    if (!reviewer_code) {
      alert("Please select a reviewer before assigning.");
      return;
    }

    try {
      const response = await axiosInstance.post("/api/isrc/committee/assignproject", {
        projectData: item,
        reviewer_code: reviewer_code,
        reviewer_name : reviewer_name,
        type : "isrc"
      });

      if (response.status === 200) {
        alert("Reviewer assigned successfully.");
      }
    } catch (error) {
      console.error("Error assigning reviewer:", error);
      alert("Failed to assign reviewer. Please try again.");
    }
  };

  const openPdfVersionDialog = (projectItem) => { //Open pdf dialog
    setSelectedProjectForVersions(projectItem);
    setIsVersionDialogOpen(true);
  };

  const closePdfVersionDialog = () => { //Close pdf dialog
      setIsVersionDialogOpen(false);
      setSelectedProjectForVersions(null);
  };

  const handleViewIcon = async (item) => { // Handle view icon
        try {
            if(item.form_type === "biomedical-1") {
                setSelectedForm("biomedical-1");
                setProjectId(item.form_number);
                setnewProject(null);
                navigate("/basic/administrative")
            }
            else if(item.form_type === "biomedical-2") {
                setSelectedForm("biomedical-2");
                setProjectId(item.form_number);
                setnewProject(null);
                navigate("/basic/administrative")
            }
            else{
                const result = await handleGetProjectDetails(item.project_ref);
                setProjectView(result);
                setOpenPreview(true);
            }
        } catch (error) {
            console.log("Error occurred while fetching project data", error.message);
        }
  };

  const handleGetProjectDetails = async (project_ref) => { //Get project details
      try {
          const response = await axiosInstance.get("/api/investigator/projectdata", {
              params: { project_ref }  // <-- add `params`
          });
          return response.data;
          
      } catch (error) {
          console.log("Error occurred while fetching project data", error.message);
      }
  }

  const commonTextStyle = { fontSize: '16px' };

  const fetchData = async () => { //Get all projects
    if (fetchOnce.current) return;
    try{
      if(!fetchOnce.current) {
        fetchOnce.current = true;
        const response = await axiosInstance.get('/api/investigator/projects', {params : {type : "isrc_secretary"}});
        setProjectsData(response.data);
      }
    }
    catch(error) {
        console.log("Error occured while fetching projects");
    }
  };

  useEffect(() => {
      fetchData();
    }, []);

    //added get form data
  const handleOpenForm = async(item) => {
  setSelectedProject(item);
    try {
  const res = await axiosInstance.get("/api/isrc/reviewerform", {
      params: { project_ref: item.project_ref }
     });
     console.log("API DATA:", res.data);
     setPrefilledData(res.data || {});
    } catch (error) {
     console.log("Error fetching form");
   }

   setOpenForm(true);
 };
 
 
 //added reviwerreport
const handleReviewerSubmit = async (data) => {
  try {
  const payload = {
    ...data,
    project_ref: selectedProject?.project_ref
  };

  await axiosInstance.post("/api/isrc/reviewer_form", payload);
    alert("Form submitted successfully ✅");  

    setOpenForm(false); 

  } catch (error) {
    alert("Failed to submit form ❌");
  }
}


//added comment submit for see comments 181 to 215
const handleCommentSubmit = async () => {
    if (!comment ) {
        alert("Please enter a comment and select status");
        return;
    }

    const data = { 
        project_ref: selectedData?.project_ref,
        // isrc_secretary_comments: comment   // ✅ changed
          comments : comment,
    };

    try {
        const response = await axiosInstance.post(
            '/api/isrc/chair/comment',   // (route can remain same OR rename later)
            data,
            {
                params: { type: "isrc_secretary" }   // ✅ changed
            }
        );

        alert("Comment added successfully");
    } catch (error) {
        alert("comment failed to add");
    }

    setComment('');
  
  setCommentDialogOpen(false);
};
const handleViewReviewerMessage = (item) => {
    console.log(item); // 🔥 check this
    setOpenReviewerMessage(true);
    setReviewerMessage(item.comments);
}
  return (
    <Box>
      <Typography sx={{ fontSize: '22px', fontWeight: 'bold', mb: 2 }}>
        Reviewer Assignment
      </Typography>

      {/* Grid Header */}
      <Grid container spacing={2} sx={{ backgroundColor: '#4b1d77', color: 'white', p: 2, borderRadius: '5px 5px 0 0' }}>
        <Grid item size={1}><Typography sx={commonTextStyle}>S.No</Typography></Grid>
        <Grid item size={3}><Typography sx={commonTextStyle}>Project Title</Typography></Grid>
        <Grid item size={2}><Typography sx={commonTextStyle}>View</Typography></Grid>
        <Grid item size={2}><Typography sx={commonTextStyle}>Reviewers Assigned</Typography></Grid>
        <Grid item size={1}><Typography sx={commonTextStyle}>Assign</Typography></Grid>
        <Grid item size={1}><Typography sx={commonTextStyle}>Form</Typography></Grid>
        <Grid item size={1}><Typography sx={commonTextStyle}>Comment</Typography></Grid>
        <Grid item size={1}><Typography sx={commonTextStyle}>ReviewerComment</Typography></Grid>
      </Grid>

      {/* Grid Rows */}
      {Object.keys(projectsData).length > 0 ? projectsData?.projects.map((item, index) => (
        <Grid container spacing={2} alignItems="center" key={index} sx={{ p: 2, border: '0.5px solid #d1cdcd' }}>
          <Grid item size={1}><Typography>{index + 1}</Typography></Grid>
          <Grid item size={3}><Typography>{item.project_title}</Typography></Grid>
          <Grid item size={2} sx = {{display : "flex", gap : "25px"}}>
            <Visibility sx={{ fontSize: 24, cursor: "pointer" }} onClick={() => openPdfVersionDialog(item)} /> 
            <PictureAsPdfIcon sx={{ fontSize: 24, cursor: "pointer", color: 'red' }}
                  onClick={() => window.open(`http://localhost:4000/${item.project_pdf}.pdf`, "_blank")} />
          </Grid>
          {item.reviewer_name !== "" ? (
            <Grid item size = {2}>
              <TextField fullWidth value = {item.reviewer_name} disabled />
            </Grid>
          ) : (
            <Grid item size={2}>
              <FormControl fullWidth>
                <InputLabel>Select Reviewer</InputLabel>
                <Select key = {index} value={assignedReviewers[index] || ''} label="Select Reviewer" onChange={(e) => handleReviewerChange(index, e.target.value)} >    
                  {projectsData?.reviewers.map((reviewer, ind) => (
                    <MenuItem key={ind} value={reviewer.emp_code}>{reviewer.name}</MenuItem>
                  ))}           
                </Select>
              </FormControl>
            </Grid>
          )}
          <Grid item size={1}>
            <Button variant="contained" onClick={() => handleAssign(item, index)} disabled={!assignedReviewers[index]} >Assign </Button>
          </Grid>
            <Grid item xs={1}> <IconButton onClick={() => handleOpenForm(item)}>
            <EditNoteIcon color="primary" /> </IconButton>
          </Grid> 
          <Grid item size={1}>
  <IconButton
    onClick={() => {
      setSelectedData(item);
      setCommentDialogOpen(true);
    }}
  >
    <CommentIcon sx={{ color: "rebeccapurple" }} />
  </IconButton>
</Grid>
     <Grid item size={1}>
                        <IconButton onClick = {() => handleViewReviewerMessage(item)}>
                            <CommentIcon sx={{ color: "rebeccapurple" }} />
                        </IconButton>
                    </Grid>
        </Grid>
      )): <Box>All projects are assigned to reviewers or No projects exist to assign reviewers</Box>
        }

      {Object.keys(projectView).length > 0 && (
        <PreviewPopup open={openPreview} onClose={() => setOpenPreview(false)}
            formData={{
            administration: projectView?.administration,
            researchers: projectView?.researchers,
            participants: projectView?.participants,
            benefits: projectView?.benefits,
            paymentState: projectView?.paymentState,
            storage: projectView?.storage,
            additional: projectView?.additional,
            checkListData: projectView?.checkListData,
            investigatorsCount: projectView.investigatorsCount,
            fundingData: projectView.fundingData,
            overviewResearch: projectView.overviewResearch,
            methodologyData: projectView.methodologyData,
            consentData: projectView.consentData,
            declaration: projectView.declaration,
            funding_FormData : projectView.fundingDetails
        }}/>
        )}
        <Dialog open={isVersionDialogOpen} onClose={closePdfVersionDialog} maxWidth="md" fullWidth>
          <DialogTitle> PDF Versions for Project 
              <IconButton onClick={closePdfVersionDialog} sx={{ position: "absolute", right: 8, top: 8 }}>
                  <CloseIcon />
              </IconButton>
          </DialogTitle>
          <DialogContent dividers>
              {selectedProjectForVersions?.all_project_pdfs?.length > 0 ? (
                  <List>
                      {[...selectedProjectForVersions.all_project_pdfs].reverse().map((pdfUrl, index) => (
                          <ListItem key={index}>
                              <Link href={`http://localhost:4000/${pdfUrl}.pdf`}
                                  target="_blank" rel="noopener noreferrer" underline="hover" >
                                      Version {selectedProjectForVersions.all_project_pdfs.length - index}
                              </Link>
                          </ListItem>
                      ))}
                  </List>
                  ) : (
                      <Typography>No PDF versions available.</Typography>
                  )}
          </DialogContent>
        </Dialog>
        <ISRC_ReviewerReport
          open={openForm}
          onClose={() => setOpenForm(false)}
          onSubmit={handleReviewerSubmit}
          projectData={selectedProject}
          prefilledData={prefilledData}
        />
          {/* Comment Dialog */}
                <Dialog open={commentDialogOpen} onClose={() => setCommentDialogOpen(false)} maxWidth="md" fullWidth>
                <DialogTitle>Add Comment</DialogTitle>
                  <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <TextField label="Comment" multiline rows={4} value={comment} onChange={(e) => setComment(e.target.value)} maxWidth="md" fullWidth />
                  </DialogContent>
                  <DialogActions>
                    <Button onClick={() =>
                      setCommentDialogOpen(false)}>Cancel</Button>
                    <Button variant="contained" onClick={handleCommentSubmit}>Send</Button>
                  </DialogActions>
                </Dialog>
                   <Dialog open={openReviewerMessage} onClose={() => setOpenReviewerMessage(false)} fullWidth maxWidth="sm">
                <DialogTitle>Reviewer Comment</DialogTitle>
                <DialogContent>
                    <Typography>{reviewerMessage}</Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenReviewerMessage(false)}>Close</Button>
                </DialogActions>
            </Dialog>

    </Box>
  );
};

export default ReviewerAssignmentGrid;
