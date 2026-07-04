import { Routes, Route } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Shelters from './pages/Shelters';
import CrisisUpdates from './pages/CrisisUpdates';
import ReportIncident from './pages/ReportIncident';
import ResourceNeeds from './pages/ResourceNeeds';
import VolunteerSignup from './pages/VolunteerSignup';
import MyTasks from './pages/MyTasks';
import Donate from './pages/Donate';

import AdminSosDashboard from './pages/admin/AdminSosDashboard';
import AdminShelters from './pages/admin/AdminShelters';
import AdminCrisisUpdates from './pages/admin/AdminCrisisUpdates';
import AdminIncidents from './pages/admin/AdminIncidents';
import AdminResourceNeeds from './pages/admin/AdminResourceNeeds';
import AdminVolunteers from './pages/admin/AdminVolunteers';
import AdminContactsAndDonations from './pages/admin/AdminContactsAndDonations';

export default function App() {
  const { loading } = useAuth();

  // wait for the initial /auth/me check before rendering routes, otherwise
  // a logged-in user briefly flashes the login page on refresh
  if (loading) return null;

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* everything below shares the navbar + container layout */}
      <Route
        path="/*"
        element={
          <div className="layout">
            <Navbar />
            <main className="container">
              <Routes>
                <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
                <Route path="/shelters" element={<ProtectedRoute><Shelters /></ProtectedRoute>} />
                <Route path="/updates" element={<ProtectedRoute><CrisisUpdates /></ProtectedRoute>} />
                <Route path="/report-incident" element={<ProtectedRoute allowedRoles={['public', 'volunteer']}><ReportIncident /></ProtectedRoute>} />
                <Route path="/resource-needs" element={<ProtectedRoute allowedRoles={['public', 'volunteer']}><ResourceNeeds /></ProtectedRoute>} />
                <Route path="/volunteer" element={<ProtectedRoute allowedRoles={['public', 'volunteer']}><VolunteerSignup /></ProtectedRoute>} />
                <Route path="/my-tasks" element={<ProtectedRoute allowedRoles={['volunteer']}><MyTasks /></ProtectedRoute>} />
                <Route path="/donate" element={<ProtectedRoute><Donate /></ProtectedRoute>} />

                <Route path="/admin/sos" element={<ProtectedRoute allowedRoles={['admin']}><AdminSosDashboard /></ProtectedRoute>} />
                <Route path="/admin/shelters" element={<ProtectedRoute allowedRoles={['admin']}><AdminShelters /></ProtectedRoute>} />
                <Route path="/admin/updates" element={<ProtectedRoute allowedRoles={['admin']}><AdminCrisisUpdates /></ProtectedRoute>} />
                <Route path="/admin/incidents" element={<ProtectedRoute allowedRoles={['admin']}><AdminIncidents /></ProtectedRoute>} />
                <Route path="/admin/resources" element={<ProtectedRoute allowedRoles={['admin']}><AdminResourceNeeds /></ProtectedRoute>} />
                <Route path="/admin/volunteers" element={<ProtectedRoute allowedRoles={['admin']}><AdminVolunteers /></ProtectedRoute>} />
                <Route path="/admin/contacts" element={<ProtectedRoute allowedRoles={['admin']}><AdminContactsAndDonations /></ProtectedRoute>} />
              </Routes>
            </main>
          </div>
        }
      />
    </Routes>
  );
}