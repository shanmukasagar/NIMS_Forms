import React, { useState,useEffect } from "react";
import { Typography,Table,TableHead, TableRow,TableCell, TableBody,Dialog,DialogTitle,DialogContent,
   DialogActions,Button, Radio} from "@mui/material";

  const ISRC_ReviewerReport = ({ open,  onClose,projectData,onSubmit,prefilledData }) => {
  const [formData, setFormData] = useState({
    sections: {},
  });
const isEditable = !!onSubmit;

  const handleChange = (path, value) => {
    const keys = path.split(".");
    const updated = { ...formData };
    let temp = updated;

    keys.forEach((key, i) => {
      if (i === keys.length - 1) {
        temp[key] = value;
      } else {
        temp[key] = { ...temp[key] };
        temp = temp[key];
      }
    });

    setFormData(updated);
  };
  
  const renderSection = (title, sectionKey, questions) => (
    <>
      <Typography variant="h6" mt={3}>
        {title}
      </Typography>

      <Table size="small" sx={{ border: "1px solid #ccc" }}>
        <TableHead sx={{ background: "#f5f5f5" }}>
          <TableRow>
            <TableCell>S.No</TableCell>
            <TableCell>Question</TableCell>
            <TableCell align="center">Yes</TableCell>
            <TableCell align="center">No</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {questions.map((q, index) => (
            <TableRow key={index}>
              <TableCell>{index + 1}</TableCell>
              <TableCell>{q}</TableCell>

              <TableCell align="center">
                <Radio
                  disabled={!isEditable}  
                  checked={
                    formData.sections?.[sectionKey]?.[`q${index + 1}`] === "Y"
                  }
                  onChange={() =>
                    handleChange(
                      `sections.${sectionKey}.q${index + 1}`,
                      "Y"
                    )
                  }
                />
              </TableCell>

              <TableCell align="center">
                <Radio
                 disabled={!isEditable}  
                  checked={
                    formData.sections?.[sectionKey]?.[`q${index + 1}`] === "N"
                  }
                  onChange={() =>
                    handleChange(
                      `sections.${sectionKey}.q${index + 1}`,
                      "N"
                    )
                  }
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </>
  );
  

 useEffect(() => {
    console.log("Prefill Data:", prefilledData);  
     if (prefilledData && prefilledData.sections) {
     setFormData({
      sections: prefilledData.sections || {}
     });
     } else {
     setFormData({ sections: {} });
     }
     }, [prefilledData]);
return (
    
  <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
    
    <DialogTitle>ISRC Reviewer Report</DialogTitle>

    <DialogContent>
      {/* <Typography sx={{ mb: 2 }}>
  Status: <b>{projectData?.isrc_status}</b>
</Typography>

<Typography sx={{ mb: 2 }}>
  Comments: <b>{projectData?.isrc_inv_comments || "No comments"}</b>
</Typography> */}
<Typography sx={{ mb: 2 }}>
  Project Title: <b>{projectData?.project_title || "No title"}</b>
</Typography>
<Typography sx={{ mb: 2 }}>
  Investigator Name: <b>{projectData?.investigator_name || "No name"}</b>
</Typography>
      {/* A */}
      {renderSection("A. TITLE", "A", [
         "Is the title brief",
         "Is the title clear",
         "Focus on central theme",
         "Mentions study design like Randomised,cross-sectional, cohort,propspective,retrospective",
         "Contains the PICO elements",
         "Has abbreviations"
      ])}

      {/* B */}
      {renderSection("B. PROJECT SUMMARY", "B", [
         "Design aligns with question i.e methods are well presented",
         "Hypothesis is presented or research objective is clearly mentioned"
      ])}

      {/* C */}
      {renderSection("C. INTRODUCTION AND BACKGROUND", "C", [
         "Is the issue topical",
         "Is the background information leading up to the question concisely presented"
      ])}

      {/* D */}
      {renderSection("D. REVIEW OF LITERATURE", "D", [
         "Is it precise",
         "Does it bring out out the lacunae in the literature",
         "Helps in generating the research question",
         "Is there a lacunae in literature"
      ])}

      {/* E */}
      {renderSection("E. AIMS", "E", [
         "Do the aims mention what is expected to be achieved by the study",
      ])}

      {/* F */}
      {renderSection("F. OBJECTIVES", "F", [
         "Is the Primary objective clearly defined",
         "Do they stem from the research question formulated",
         "Do objectives include participants, intervention, evaluation ",
         "Are the Secondary objectives defined",
         "Do they include the adverse effects and adverse events"
      ])}

      {/* G */}
      {renderSection("G. MATERIAL AND METHODS", "G", [
         "Study area defined",
         "Study population: Is the target population to be enrolled in the study defined? Are patients selected from the target population as per the listed inclusion and exclusion criteria?",
         "Is the Sample size listed?",
         "Is Study design mentioned",
         "Description of measures taken  to minimize/avoid bias including randomization  and  blinding Randomization mentioned",
         "Maintenance of randomization codes and procedures for breaking codes are listed",
         "In case of Observational Study Are the controls matched?",
         "Study intervention listed in detail?",
    
         `Study duration:
          a. Duration of subject enrollment
          b. Duration of subject participation
          c. Description of discontinuation criteria`,

        `Method of measurement of the outcome of interest:  
          a. Are they any possible biases? Yes, have asked for correction
          b. Is the  outcome  variable   and its measurements clearly defined
          c. Are the visits at which these outcomes recorded listed out?
          d. Definitions of the dependent (outcome) and independent variables clear`,
          
        `Data Collection Methods: 
          a. Are there any quality  control issues regarding them? 
          b. Is all information required for the research included in the data collection form 
          c. Is the Case Record form Complete? And includes all the elements of
         data collection methods`,
        `STATISTICAL METHODS
          a. Statistical hypothesis 
          b. Sample size determination
          c. Definition of analysis set
          d. Analysis of demographic data and baseline characteristics
          e. Analysis of efficacy and safety parameters.                           
          f. Does this require additional statistician’s review`,    
      ])}

      {/* H */}
      {renderSection("H. LANGUAGE", "H", [
        "Clear and concise",
        "Consistent without excessive adjectives or adverbs and long sentences",
      ])}
      {renderSection("J. Reviewers Decision", "J", [
        "Accepted",
        "Requires Minor Modification",
        "Requires additional internal Review",
        "Requires External review",
        "Requires Statistical review",
      ])}
         {renderSection("H. ISRC-PRM First Decision", "K", [
        "Accept",
        "Accept the protocol with minor revision by the PI",
        "Re-submit the protocol to the PI for substantial revision",
        "Re-submit/reject,possibly with a recommendation to seek assistance from experts in study design,statistics,or the other relevant fields"
      ])}
    </DialogContent>

  <DialogActions>
  {isEditable ? (
    <>
      <Button onClick={onClose}>Cancel</Button>

      <Button
        variant="contained"
        onClick={() =>
          onSubmit({
            ...formData,
            project_ref: projectData?.project_ref
          })
        }
      >
        Submit
      </Button>
    </>
  ) : (
    <Button onClick={onClose}>Close</Button>
  )}
</DialogActions>
  </Dialog>
);
}

export default ISRC_ReviewerReport;