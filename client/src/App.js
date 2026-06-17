import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { Box, CssBaseline, CircularProgress } from '@mui/material';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import "./App.css";
import axiosInstance from "./components/AxiosInstance";
import { ProjectProvider } from './components/ResearchContext';
import ProtectedRoute from './components/ProtectRoute';

// Lazy Load Components
const Sidebar = lazy(() => import('./components/SideMenu'));
const Header = lazy(() => import("./components/AppBar"));
const AuthForm = lazy(() => import('./components/AuthForm'));
const AddClinicalTrails = lazy(() => import('./components/AddClinicalTrails'));
const ClinicalTrailList = lazy(() => import("./components/ClinicalTrailsList"));
const Administration = lazy(() => import('./Forms/Basic_Information/Administration'));
const DetailsInvestigator = lazy(() => import('./Forms/Basic_Information/Details_Investigator'));
const FundingDetails = lazy(() => import('./Forms/Basic_Information/Funding_Details'));
const CheckList = lazy(() => import('./Forms/Declaration/CheckList'));
const Declaration = lazy(() => import('./Forms/Declaration/Declaration'));
const AdditionalInformation = lazy(() => import('./Forms/Other_Issues/Additional_Information'));
const Benefits = lazy(() => import('./Forms/Participant_Information/Benifits'));
const Compensation = lazy(() => import('./Forms/Participant_Information/Compensation'));
const Confidentiality = lazy(() => import('./Forms/Participant_Information/Confidentiality'));
const InformedConsent = lazy(() => import('./Forms/Participant_Information/Informed_Consent'));
const ResearchParticipants = lazy(() => import('./Forms/Participant_Information/Research_Participants'));
const ResearchOverview = lazy(() => import('./Forms/Research_Information/Overview_Research'));
const ClinicalPreview = lazy(() => import('./Forms/Add_Clinical_Form/Clinical_Preview'));
const AmendmentForm = lazy(() => import('./Forms/NIEC_Forms/Amendment'));
const AmendmentTemplate = lazy(() => import('./Forms/NIEC_Forms/AmendmentTemplate'));
const SAEReporting = lazy(() => import('./Forms/NIEC_Forms/SAE_Reporting'));
const CompletionReport = lazy(() => import('./Forms/NIEC_Forms/CompletionReport'));
const ProgressReport = lazy(() => import('./Forms/NIEC_Forms/ProgressReport'));
const ProtocolDeviation = lazy(() => import('./Forms/NIEC_Forms/Protocol_Deviation'));
const TerminationReport = lazy(() => import('./Forms/NIEC_Forms/TerminationReport'));

//Funding
const SelfFunding = lazy(() => import('./Forms/Funding_Forms/Self_Funding'));
const IndustryFunding = lazy(() => import('./Forms/Funding_Forms/Industry_Funding'));
const FundingAgency = lazy(() => import('./Forms/Funding_Forms/Funding_Studies'));

// Roles
const ISRC_Member = lazy(() => import('./Roles/ISRC/ISRC_Member'));
const ClinicalFormFeedback = lazy(() => import('./Roles/Investigators/ClinicalTrailFeedback'));
const InvestigatorDashboard = lazy(() => import('./Roles/Investigators/components/Dashboard'));
const InvestigatorStudy = lazy(() => import('./Roles/Investigators/components/StudyList'));
const InvestigatorsApproval = lazy(() => import('./Roles/Investigators/components/InvestigatorsApproval'));
const HODApproval = lazy(() => import('./Roles/Investigators/components/HODApproval'));
const AssignReviewers = lazy(() => import('./Roles/ISRC/AssignReviewers'));
const ISRCChairMemberDecision = lazy(() => import('./Roles/ISRC/ISRC_Chair_Decision'));

const NIEC_Member = lazy(() => import('./Roles/NIEC/NIEC_Member'));
const NIEC_Reviewers = lazy(() => import('./Roles/NIEC/NIEC_Reviewers'));
const NIECChairMemberDecision = lazy(() => import('./Roles/NIEC/NIEC_Chair'));

const PBAC_Member = lazy(() => import('./Roles/PBAC/PBAC_Member'));
const PBAC_Reviewers = lazy(() => import('./Roles/PBAC/PBAC_Reviewer'));
const PBACChairMemberDecision = lazy(() => import('./Roles/PBAC/PBAC_Chair'));

const AdminDashboard = lazy(() => import('./Roles/Admin/AdminDashboard'));
const AddUsers = lazy(() => import('./Roles/Admin/AddUsers'));
const DeleteUsers = lazy(() => import('./Roles/Admin/DeleteUsers'));

const App = () => {
  const [adminId, setAdminId] = useState(null);
  const location = useLocation();
  const isRegistration = location.pathname === '/register';
  const [user, setUser] = useState(null);
  const [userName, setUserName] = useState('');
  const navigate = useNavigate();
  const fetchOnce = useRef(false);
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedForm, setSelectedForm] = useState("");

  const verifyUser = async () => {
    try {
      const res = await axiosInstance.get('/api/user/verify');
      setUser(res.data.email);
      setUserName(res.data?.name);
      setSelectedRole(res.data.selectedRole || "");
    } catch (error) {
      setUser(null);
      setUserName('');
      navigate('/register');
      console.log("User is not logged in");
    }
  };

  useEffect(() => {
    verifyUser();
  }, [location.pathname]);

  return (
    <Suspense fallback={<Box sx={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CircularProgress /></Box>}>
      {isRegistration ? (
        <Routes>
          <Route path="/register" element={<AuthForm selectedRole={selectedRole} setSelectedRole={setSelectedRole} />} />
        </Routes>
      ) : (
        user && (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            <CssBaseline />
            <Header user = {user} userName = {userName} selectedRole = {selectedRole}/>
            <Box sx={{ display: 'flex', marginTop: '90px' }}>
              <Sidebar selectedRole={selectedRole} selectedForm={selectedForm} />
              <Box component="main" sx={{ flexGrow: 1, marginLeft: '20px', padding: '20px', overflow: 'auto', height: 'calc(100vh - 90px)' }}>
                <Routes>
                  {/* Basic Info */}
                  <Route path="/" element={
                    <Administration setAdminId={setAdminId} selectedForm={selectedForm} />} />
                  <Route path="/basic/administrative" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <Administration setAdminId={setAdminId} selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                
                  <Route path="/basic/details" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <DetailsInvestigator adminId={adminId} selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/basic/funding" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <FundingDetails selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  {/* Research */}
                  <Route path="/research/overview" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ResearchOverview selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  {/* Participant Info */}
                  <Route path="/participant/recruitment" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ResearchParticipants selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/participant/benefits" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <Benefits selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/participant/informedconsent" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <InformedConsent selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path='/participant/compensation' element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <Compensation selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/participant/confidentiality" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <Confidentiality selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                    {/* Other Issues */}
                    <Route path="/issues/additional" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <AdditionalInformation selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  {/* Declaration */}
                  <Route path="/declaration" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <Declaration selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/checklist" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <CheckList selectedForm={selectedForm} />
                    </ProtectedRoute>
                  } />


                  {/* Clinical Trials */}
                  <Route path="/addclinicaltrails" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <AddClinicalTrails user={user} />
                    </ProtectedRoute>
                  } />
                  <Route path="/clinicalpreview" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ClinicalPreview />
                    </ProtectedRoute>
                  } />
                  <Route path="/clinicaltrail" element={
                    <ClinicalTrailList />} />
                  {/* NIEC Forms */}
                  <Route path="/amendment" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <AmendmentForm />
                    </ProtectedRoute>
                  } />
                  <Route path="/amendment/template" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <AmendmentTemplate />
                    </ProtectedRoute>
                  } />
                  <Route path="/sae/reporting" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <SAEReporting />
                    </ProtectedRoute>
                  } />
                  <Route path="/industry-funding" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <IndustryFunding />
                    </ProtectedRoute>
                  } />
                  <Route path="/study/progress" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ProgressReport />
                    </ProtectedRoute>
                  } />
                  <Route path="/study/completion" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <CompletionReport />
                    </ProtectedRoute>
                  } />
                  <Route path="/termination" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <TerminationReport />
                    </ProtectedRoute>
                  } />
                  <Route path="/protocol/deviation" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ProtocolDeviation />
                    </ProtectedRoute>
                  } />

                  {/* Funding */}
                  <Route path="/self-funding" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <SelfFunding />
                    </ProtectedRoute>
                  } />
                
                  <Route path="/funding-agency" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <FundingAgency />
                    </ProtectedRoute>
                  } />

                  {/* Roles */}
                  <Route path="/isrc/commitee/member" element={
                    <ProtectedRoute allowedRoles={["ISRC Committee Member","Admin"]} selectedRole={selectedRole}>
                      <ISRC_Member user={user} setSelectedForm={setSelectedForm} selectedRole={selectedRole} />
                    </ProtectedRoute>
                  } />
                  <Route path="/investigator/feedback" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <ClinicalFormFeedback />
                    </ProtectedRoute>
                  } />

                    <Route path="/investigator" element={
                   <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                    <InvestigatorDashboard user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                   } />
                <Route path="/investigator/studylist" element={
                < ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                    <InvestigatorStudy setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                   } />
                  <Route path="/investigator/approval" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator"]} selectedRole={selectedRole}>
                      <InvestigatorsApproval />
                    </ProtectedRoute>
                  } />
                  <Route path="/hod/approval" element={
                    <ProtectedRoute allowedRoles={["Principal/CoInvestigator","HOD"]} selectedRole={selectedRole}>
                      <HODApproval />
                    </ProtectedRoute>
                  } />
                  {/* <Route path="/isrc/chair/assignreviewers" element={
                    <ProtectedRoute allowedRoles={["ISRC Member Secretary","ISRC Committee Chair"]} selectedRole={selectedRole}>
                      <AssignReviewers user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } /> */}
                  <Route path="/isrc/chair/assignreviewers"element={
                    <ProtectedRoute allowedRoles={["ISRC Member Secretary", "ISRC Committee Chair"]}selectedRole={selectedRole}>
                    <AssignReviewers user={user} setSelectedForm={setSelectedForm}/>
                    </ProtectedRoute>
                    }/> 
                    
                  <Route path="/isrc/chair/decision" element={
                    <ProtectedRoute allowedRoles={["ISRC Committee Chair", "ISRC Member Secretary"]} selectedRole={selectedRole}>
                      <ISRCChairMemberDecision user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } />

                   <Route path="/nice/member" element={
                    <ProtectedRoute allowedRoles={["NIMS IEC committee- member","Admin","Super Admin"]} selectedRole={selectedRole}>
                   <NIEC_Member user={user} setSelectedForm={setSelectedForm} selectedRole={selectedRole} />
                   </ProtectedRoute>
                   } />
               
                  <Route path="/niec/secretary/assignreviewers" element={
                    <ProtectedRoute allowedRoles={["NIMS IEC CommitteeMember-secretary","NIMS IEC Committee - Chairman","Admin","Super Admin"]} selectedRole={selectedRole}>
                      <NIEC_Reviewers user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/nice/chair/decision" element={
                    <ProtectedRoute allowedRoles={["NIMS IEC Committee - Chairman","NIMS IEC CommitteeMember-secretary","Admin","Super Admin"]} selectedRole={selectedRole}>
                      <NIECChairMemberDecision user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } />

                  <Route path="/pbac/commitee/member" element={
                    <ProtectedRoute allowedRoles={["PBAC Committee Member","Admin","Super Admin"]} selectedRole={selectedRole}>
                      <PBAC_Member user={user} setSelectedForm={setSelectedForm} selectedRole={selectedRole} />
                    </ProtectedRoute>
                  } />

                  <Route path="/pbac/chair/assignreviewers" element={
                    <ProtectedRoute allowedRoles={["PBAC Member Secretary","PBAC Committee Chair"]} selectedRole={selectedRole}>
                      <PBAC_Reviewers user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } />
                  <Route path="/pbac/chair/decision" element={
                    <ProtectedRoute allowedRoles={["PBAC Member Secretary","PBAC Committee Chair"]} selectedRole={selectedRole}>
                      <PBACChairMemberDecision user={user} setSelectedForm={setSelectedForm} />
                    </ProtectedRoute>
                  } />

                 <Route path="/admin/dashboard" element={
                   <ProtectedRoute allowedRoles={["Admin", "ISRC Committee Member","Super Admin",
                    "PBAC Committee Member","NIMS IEC committee- member"]} selectedRole={selectedRole}>
                   <AdminDashboard user={user} setSelectedForm={setSelectedForm} />
                  </ProtectedRoute>
                  } />
                  <Route path="/admin/addusers" element={
                    <ProtectedRoute allowedRoles={["Admin", "Super Admin"]} selectedRole={selectedRole}>
                      <AddUsers selectedRole={selectedRole} setSelectedRole={setSelectedRole} />
                    </ProtectedRoute>
                  } />
                  <Route path="/admin/deleteusers" element={
                    <ProtectedRoute allowedRoles={["Admin", "Super Admin"]} selectedRole={selectedRole}>
                      <DeleteUsers selectedRole={selectedRole} setSelectedRole={setSelectedRole} />
                    </ProtectedRoute>
                  } />
                </Routes>
              </Box>
            </Box>
          </Box>
        )
      )}
    </Suspense>
  );
};

export default App;
