import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import './App.css';

import Navbar from './Components/Navbar';
import Footer from './Components/Footer/Footer';

import UptimeDowntime from './assets/Pages/UptimeDowntime';

import DailyReport from './assets/Pages/DailyReport';
import Reportbydate from './assets/Pages/Reportbydate';
import Reportbymonth from './assets/Pages/ReportbyMonth';
import Reportbyyear from './assets/Pages/ReportbyYear';
import Summary from './assets/Pages/Summary';
import DownloadReport from './assets/Pages/report';
import Login from './assets/Pages/login';
import About from './assets/Pages/about';

import StatusDaywise from './assets/Pages/Status_Daywise';
import StatusMonthwise from './assets/Pages/Status_Monthwise';
import StatusYearwise from './assets/Pages/Status_Yearwise';
import StatusWeekwise from './assets/Pages/Status_Weekwise';

// Layout wrapper component
const Layout = ({ children }) => (
  <div className="container">
    <div className="left">
      <Navbar />
    </div>
    <div className="Right">
      {children}
      <Footer />
    </div>
  </div>
);

function AppRoutes() {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  return (
    <Routes>
      {/* Redirect from "/" to "/login" without layout */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Login page (no layout) */}
      <Route path="/login" element={<Login />} />

      {/* Routes with layout */}
      <Route
        path="/status-daywise"
        element={
          <Layout>
           <StatusDaywise/>
          </Layout>
        }
      />

       <Route
        path="/status-weekwise"
        element={
          <Layout>
           <StatusWeekwise/>
          </Layout>
        }
      />

       <Route
        path="/status-monthwise"
        element={
          <Layout>
           <StatusMonthwise/>
          </Layout>
        }
      />

      <Route
        path="/status-yearwise"
        element={
          <Layout>
           <StatusYearwise/>
          </Layout>
        }
      />
      
     
    <Route
  path="/excel-reports"
  element={
    <Layout>
      <div className="report-wrapper">
        
        <DailyReport />
        <Reportbydate />
        <Reportbymonth />
        <Reportbyyear />
      </div>
    </Layout>
  }
/>

      <Route
        path="/summary"
        element={
          <Layout>
            <Summary />
          </Layout>
        }
      />
     
  <Route
  path="/excel-reports"
  element={
    <Layout>
      <div className="report-wrapper" style={{display:"flex", backgroundColor:"red"}}>
        <DailyReport />
        <Reportbydate />
        <Reportbymonth />
        <Reportbyyear />
      </div>
    </Layout>
  }
/>

       <Route
        path="/about"
        element={
          <Layout>
            <About />
          </Layout>
        }
      />
      {/* Fallback for unknown routes */}
      <Route
        path="*"
        element={
          <Layout>
            <h1>404 - Page Not Found</h1>
          </Layout>
        }
      />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
