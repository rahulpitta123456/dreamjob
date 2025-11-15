import React, { useContext } from "react";
import { Routes, Route } from "react-router-dom";
import { AuthContext } from "./context/AuthContext";
import NavBarUser from "./components/NavBar";
import NavBarAdmin from "./components/Admin/AdminNavBar";
import HomePage from "./pages/HomePage";
import Register from "./pages/Register";
import Login from "./pages/Login";
import AdminLogin from "./pages/Admin/AdminLogin";
import AddJob from "./pages/Admin/AddJob";
import ViewJobs from "./pages/Admin/ViewJob";
import EditJob from "./pages/Admin/EditJob";
import Applications from "./pages/Admin/Applications";
import JobsNow from "./pages/JobsNow";
import OurClients from "./pages/OurClients";
// import OurService from "./pages/OurServices";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import ApplyForm from "./pages/ApplyForm";
// import AdminAnalytics from "./pages/Admin/Analytics";
import Analytics from "./pages/Admin/Analytics";
import MyApplications from "./pages/MyApplication";
import OurServices from "./pages/OurServices";
import Footer from "./pages/Footer";
import UserAnalyticsDashboard from "./pages/UserAnalyticsDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyOtp from "./pages/VerifyOtp";
import ResetPassword from "./pages/ResetPassword";

const App = () => {
  const { role,token } = useContext(AuthContext);

  return (
    <div>
      {role === "admin" ? <NavBarAdmin /> : <NavBarUser />}

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/jobs" element={<JobsNow />}/>
        <Route path="/clients" element={<OurClients />}/>
        <Route path="/allservices" element={<OurServices />}/>
        <Route path="/about" element={<AboutUs />}/>
        <Route path="/contact" element={<ContactUs />}/>
        <Route path="/apply/:jobId" element={<ApplyForm />} />
        <Route path="/my-applications" element={<MyApplications />}/>
        <Route path="/user-analytics" element={<UserAnalyticsDashboard />}/>
        <Route path="/forgot-password" element={<ForgotPassword />} />
  <Route path="/verify-otp" element={<VerifyOtp />} />
  <Route path="/reset-password" element={<ResetPassword />} />




        {/* Admin Pages */}
        <Route path="/admin/login" element={<AdminLogin />} />
        {/* <Route path="/admin/dashboard" element={<h1>Admin Dashboard</h1>} /> */}
        <Route path="/admin/add-job" element={<AddJob />} />
        // <Route path="/admin/view-jobs" element={<ViewJobs />} />
        <Route path="/edit-job/:id" element={<EditJob />} />
        <Route path="/admin/applications/:id" element={<Applications />} />
        <Route path="/admin/analytics" element={<Analytics />} />
        {/* <Route path="/admin/contact" element={<h1>Contact</h1>} /> */} 
      </Routes>
      <Footer />
    </div>
  );
};

export default App;
