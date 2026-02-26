import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthCallback = () => {
  const navigate = useNavigate();
  const { processGoogleCallback } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    // Use ref to prevent double processing in StrictMode
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const processAuth = async () => {
      // Extract session_id from URL fragment
      const hash = window.location.hash;
      const sessionId = hash.split('session_id=')[1]?.split('&')[0];

      if (!sessionId) {
        console.error('No session_id found in URL');
        navigate('/profile', { replace: true });
        return;
      }

      try {
        const response = await processGoogleCallback(sessionId);
        // Clear the hash from URL
        window.history.replaceState(null, '', window.location.pathname);
        
        // Navigate to dashboard based on role
        const dashboardPath = response.user.role === 'admin' 
          ? '/admin/dashboard' 
          : response.user.role === 'host'
          ? '/host/dashboard'
          : '/client/dashboard';
        
        navigate(dashboardPath, { 
          replace: true,
          state: { user: response.user }
        });
      } catch (error) {
        console.error('Auth callback error:', error);
        navigate('/profile', { replace: true });
      }
    };

    processAuth();
  }, [processGoogleCallback, navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
