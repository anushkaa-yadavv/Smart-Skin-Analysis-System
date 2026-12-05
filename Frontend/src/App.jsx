import { Routes, Route, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ComingSoon from "./pages/ComingSoon";
import ProtectedRoute from "./components/ProtectedRoute";
import Layout from "./components/Layout";
import Profile from "./pages/Profile";
import DailyTracker from "./pages/DailyTracker";
import WellnessPlan from "./pages/WellnessPlan";
import Progress from "./pages/Progress";
import SkinAnalysis from "./pages/SkinAnalysis";
import HomeRemedies from "./pages/HomeRemedies";



function ComingSoonPage({ title }) {
  return (
    <ProtectedRoute>
      <Layout>
        <ComingSoon title={title} />
      </Layout>
    </ProtectedRoute>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route
        path="/home"
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />


      <Route
  path="/skin-analysis"
  element={
    <ProtectedRoute>
      <SkinAnalysis />
    </ProtectedRoute>
  }
/>



     <Route
  path="/wellness-plan"
  element={
    <ProtectedRoute>
      <WellnessPlan />
    </ProtectedRoute>
  }
/>



     <Route
  path="/daily-tracker"
  element={
    <ProtectedRoute>
      <DailyTracker />
    </ProtectedRoute>
  }
/>
      <Route
  path="/progress"
  element={
    <ProtectedRoute>
      <Progress />
    </ProtectedRoute>
  }
/>

<Route
  path="/home-remedies"
  element={
    <ProtectedRoute>
      <HomeRemedies />
    </ProtectedRoute>
  }
/>


      <Route path="/knowledge-support" element={<ComingSoonPage title="Knowledge & Support" />} />
      <Route
  path="/profile"
  element={
    <ProtectedRoute>
      <Profile />
    </ProtectedRoute>
  }
/>
      <Route path="/settings" element={<ComingSoonPage title="Settings" />} />
    </Routes>
  );
}
