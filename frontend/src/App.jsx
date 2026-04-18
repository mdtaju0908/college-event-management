import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import EventListPage from './pages/EventListPage';
import CreateEventPage from './pages/CreateEventPage';
import FormBuilderPage from './pages/FormBuilderPage';
import EventFormsPage from './pages/EventFormsPage';
import CertificateCustomizationPage from './pages/CertificateCustomizationPage';
import MyCertificatesPage from './pages/MyCertificatesPage';
import VerifyCertificatePage from './pages/VerifyCertificatePage';
import OwnerDashboardPage from './pages/OwnerDashboardPage';
import FormFillPage from './pages/FormFillPage.jsx';
import FormResponsesPage from './pages/FormResponsesPage.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';


function App() {

    return (
        <Router>
            <Toaster position="top-right" />
            <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                <Route path="/owner" element={<ProtectedRoute roles={['OWNER']}><OwnerDashboardPage /></ProtectedRoute>} />
                <Route path="/events" element={<ProtectedRoute><EventListPage /></ProtectedRoute>} />
                <Route path="/events/create" element={<ProtectedRoute roles={['ADMIN','OWNER']}><CreateEventPage /></ProtectedRoute>} />
                <Route path="/events/:eventId/forms" element={<ProtectedRoute><EventFormsPage /></ProtectedRoute>} />
                <Route path="/events/:eventId/forms/create" element={<ProtectedRoute roles={['ADMIN','OWNER']}><FormBuilderPage /></ProtectedRoute>} />
                <Route path="/forms/:formId" element={<FormFillPage />} />
                <Route path="/forms/:formId/responses" element={<ProtectedRoute roles={['ADMIN','OWNER']}><FormResponsesPage /></ProtectedRoute>} />
                <Route path="/certificates" element={<ProtectedRoute><MyCertificatesPage /></ProtectedRoute>} />
                <Route path="/certificates/customize/:eventId" element={<ProtectedRoute roles={['ADMIN','OWNER']}><CertificateCustomizationPage /></ProtectedRoute>} />
                <Route path="/verify" element={<VerifyCertificatePage />} />

                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
