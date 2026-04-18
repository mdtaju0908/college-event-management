import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const ProtectedRoute = ({ children, roles }) => {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user'));
  const token = localStorage.getItem('token');

  useEffect(() => {
    const timer = setTimeout(() => {
      const ok = !!token && !!user && (!roles || !roles.length || roles.includes(user.role));
      setAuthorized(ok);
      setChecking(false);
      if (!ok) {
        setTimeout(() => navigate('/login', { replace: true }), 800);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [token, user, roles, navigate]);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-600">Checking authentication...</div>
      </div>
    );
  }
  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-slate-700 font-semibold">Please login to continue</div>
      </div>
    );
  }
  return children;
};

export default ProtectedRoute;
