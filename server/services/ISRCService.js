const {connectToMongo, getDB} = require("../models/db");
const {pool} = require("../models/db");

//Reviewer comments
const reviewerComments = async (data) => { 
    try{
        await connectToMongo(); //connect to database
        const reviewersCollection = getDB().collection("Reviewers");
        const result = await reviewersCollection.findOne({project_ref : data.project_ref});
        const commonFields = {
            project_title: data.project_title,
            reviewer_id: data.reviewer_id,
            reviewer_name: data.reviewer_name,
            project_pdf: data.project_pdf,
            type : data.type 
        };

        if (result) {
            const updateFields = data.type === "isrc"
                ? {
                    comments: data.comments,
                    status: data.status,
                    type : "isrc",
                    ...commonFields,
                }
                : data.type === "niec" ? {
                    niec_member_comments: data.comments,
                    niec_member_status: data.status,
                    type : "niec",
                    ...commonFields,
                } : {
                    pbac_member_comments: data.comments,
                    pbac_member_status: data.status,
                    type : "pbac",
                    ...commonFields
                };

            await reviewersCollection.updateOne(
                { project_ref: data.project_ref },
                { $set: updateFields }
            );
            return true;
        } 
        else {
            const comments =
                data.type === "isrc" ? { comments: data.comments, status: data.status }
                    : data.type === "niec"
                    ? { niec_member_comments: data.comments, niec_member_status: data.status }
                    : { pbac_member_comments: data.comments, pbac_member_status: data.status };
            const insertData = {
                project_id: data.project_id,
                project_ref: data.project_ref,
                ...commonFields,
                emp_code: data.email,
                ...comments,
                form_type: data.form_type,
                
            };

            const insertResult = await reviewersCollection.insertOne(insertData);
            return insertResult.acknowledged;
        }
    }
    catch(error) {
        console.log("Error occured while fetching projects");
        throw error;
    }
}

//Assign Reviewer 
const assignReviewers = async (data) => { 
    try{
        await connectToMongo(); //connect to database
        const projectsCollection = getDB().collection("Projects");
        let result;
        if(data.type === "pbac") {
            result = await projectsCollection.updateOne( { project_ref: data.projectData?.project_ref }, 
                { $set: { pbac_reviewer_id: data.reviewer_code, pbac_reviewer_name : data.reviewer_name,
                } });
        }
        else if(data.type === "isrc") {
            result = await projectsCollection.updateOne( { project_ref: data.projectData?.project_ref }, 
                { $set: { reviewer_id: data.reviewer_code, reviewer_name : data.reviewer_name,
                } });
        }
        else if(data.type === "niec") {
            result = await projectsCollection.updateOne( { project_ref: data.projectData?.project_ref }, 
                { $set: { niec_reviewer_id: data.reviewer_code, niec_reviewer_name : data.reviewer_name,
                } });
        }

        if(result.modifiedCount > 0) {
            return true;
        }
        return false;
    }
    catch(error) {
        console.log("Error occured while assigning reviewers");
        throw error;
    }
}
//Get projects data added 102 to 157
const getReviewedProjectsService = async (type) => { 
    try{
        await connectToMongo(); 
        const ProjectReviewCollection = getDB().collection("Reviewers");
        let filteredObj = {type : type};
        const projectsData = await ProjectReviewCollection.aggregate([
    {
        $match: { type: type }
    },
    {
        $sort: { created_at: -1 }
    },
    {
        $lookup: {
            from: "PDF_Versions",
            localField: "project_ref",
            foreignField: "project_ref",
            as: "pdf_info"
        }
    },
    {
        $lookup: {
            from: "Projects",
            localField: "project_ref",
            foreignField: "project_ref",
            as: "project_data"
        }
    },
    {
        $addFields: 
        {
            project_pdf_versions: { $arrayElemAt: ["$pdf_info.project_pdf", 0]},
            // Reviewer → already exists
            comments: "$comments",
            // Secretary → from Projects
            isrc_secretary_comments: { $arrayElemAt: ["$project_data.isrc_secretary_comments", 0]},
            // Chair → optional
            isrc_inv_comments: { $arrayElemAt: ["$project_data.isrc_inv_comments", 0]},
        }
    },
    {
        $project: {
            pdf_info: 0,
            project_data: 0
        }
     }
   ]).toArray();
      
    return projectsData;
    }
    catch(error) {
        console.log("Error occured while fetching isrc reviewer projects");
        throw error;
    }
}

//Reviewer comments
const chairMemberComments = async (data) => { 
    try{
        await connectToMongo(); //connect to database
        const projectsCollection = getDB().collection("Projects");
        let result;

             //at 20   151 to 161  ISRC SECRETARY (ADD THIS BLOCK)
        if (data.type === "isrc_secretary") {
            result = await projectsCollection.updateOne(
                { project_ref: data.project_ref },
                {
                    $set: {
                        isrc_secretary_comments: data.comments
                    }
                }
            );
        }

        if(data.type === "isrc") {
            result = await projectsCollection.updateOne( { project_ref: data.project_ref },
                { $set: { isrc_inv_comments: data.comments, status : data.status ,
                    //new niec 
                       isrcApproved: data.status?.toLowerCase() === "approved"
                } }
                
            );
        }
        else if(data.type === "niec") {
            result = await projectsCollection.updateOne( { project_ref: data.project_ref },
                { $set: { niec_inv_comments: data.comments, niec_status : data.status,
                   niecApproved: data.status?.toLowerCase() === "approved"
                 } }
            );
        }
        else if(data.type === "pbac") {
            result = await projectsCollection.updateOne( { project_ref: data.project_ref },
                { $set: { pbac_inv_comments: data.comments, pbac_status : data.status,
                      pbacApproved: data.status?.toLowerCase() === "approved"
                 } }
            );
        }
        if(result.modifiedCount >= 0) {
            return true;
        }
        return false;
    }
    catch(error) {
        console.log("Error occured while fetching projects");
        throw error;
    }
}

// added review form

const saveIsrcFormService = async (project_ref, sections) => {
  const query = `
    INSERT INTO isrc_review_form (project_ref, sections)
    VALUES ($1, $2)
    ON CONFLICT (project_ref)
    DO UPDATE SET
      sections = EXCLUDED.sections,
      updated_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;

  const values = [project_ref, sections];

  const result = await pool.query(query, values);

  return result.rows[0];
};

// GET
const getIsrcFormService = async (project_ref) => {
  try {
    const result = await pool.query(
      "SELECT * FROM isrc_review_form WHERE project_ref = $1",
      [project_ref]
    );

    return result.rows[0] || null;

  } catch (error) {
    throw error;
  }
};


module.exports = {reviewerComments, assignReviewers, getReviewedProjectsService, chairMemberComments, saveIsrcFormService, getIsrcFormService}