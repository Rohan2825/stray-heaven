import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// ── All Pages ──────────────────────────────────────────────────────────────
import Home          from "./pages/Home";
import LoginPage     from "./pages/LoginPage";
import AdoptPage     from "./pages/AdoptPage";
import RescuePage    from "./pages/RescuePage";
import VolunteerPage from "./pages/VolunteerPage";
import DonatePage    from "./pages/DonatePage";
import BlogPage      from "./pages/BlogPage";
import AboutPage     from "./pages/AboutPage";
import VetDirectoryPage from "./pages/VetDirectoryPage";
import AnimalManagementPage from "./pages/AnimalManagementPage";
import VetManagementPage from "./pages/VetManagementPage";
import AdminAdoptionsPage from "./pages/AdminAdoptionsPage";
import ProtectedRoute from "./components/ProtectedRoute";
import RoleProtectedRoute from "./components/RoleProtectedRoute";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/" element={<Home />} />
          <Route path="/adopt" element={<AdoptPage />} />
          <Route path="/rescue" element={<RescuePage />} />
          <Route
            path="/volunteer"
            element={
              <RoleProtectedRoute allowedRoles={["volunteer"]}>
                <VolunteerPage />
              </RoleProtectedRoute>
            }
          />
          <Route
            path="/donate"
            element={
              <ProtectedRoute>
                <DonatePage />
              </ProtectedRoute>
            }
          />
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/vet-directory" element={<VetDirectoryPage />} />
          <Route path="/animal-management" element={<AnimalManagementPage />} />
          <Route path="/vet-management" element={<VetManagementPage />} />
          <Route path="/admin/adoptions" element={<AdminAdoptionsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;