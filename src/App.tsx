import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthRefresh } from './components/Auth/AuthRefresh';
import { RoleRoute,  } from './components/Auth/RoleRoute';
import Login from './pages/Login';
import ChangePassword from './pages/ChangePassword';
import Dashboard from './pages/Dashboard';
import Patients from './pages/Patients';
import PatientDetail from './pages/PatientDetail';
import Appointments from './pages/Appointments';
import Users from './pages/Users';



function App() {
  return (
      <Router>
        <AuthRefresh>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            <Route
              path="/admin"
              element={
                <RoleRoute roles={["admin"]}>
                  <Dashboard />
                </RoleRoute>
              }
            />
            
            <Route
              path="/doctor"
              element={
                <RoleRoute roles={["doctor"]}>
                  <Dashboard />
                </RoleRoute>
              }
            />
            
            <Route
              path="/reception"
              element={
                <RoleRoute roles={["reception"]}>
                  <Dashboard />
                </RoleRoute>
              }
            />
            
            <Route
              path="/patients"
              element={
                <RoleRoute roles={["admin", "doctor", "reception"]}>
                  <Patients />
                </RoleRoute>
              }
            />
            
            <Route
              path="/patients/:id"
              element={
                <RoleRoute roles={["admin", "doctor", "reception"]}>
                  <PatientDetail />
                </RoleRoute>
              }
            />
            
            <Route
              path="/appointments"
              element={
                <RoleRoute roles={["admin", "doctor", "reception"]}>
                  <Appointments />
                </RoleRoute>
              }
            />
            
            <Route
              path="/medical-records"
              element={
                <RoleRoute roles={["admin", "doctor"]}>
                  <Dashboard />
                </RoleRoute>
              }
            />
            
            <Route
              path="/users"
              element={
                <RoleRoute roles={["admin"]}>
                  <Users />
                </RoleRoute>
              }
            />
            
          </Routes>
        </AuthRefresh>
      </Router>
  );
}

export default App;