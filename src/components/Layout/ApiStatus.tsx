import React, { useState, useEffect } from 'react';
import {Snackbar,  } from '@mui/material';
import { api } from '../../services/api';

export const ApiStatus: React.FC = () => {
  const [apiStatus, setApiStatus] = useState<'connected' | 'disconnected' | 'checking'>('checking');
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    const checkApiStatus = async () => {
      try {
        await api.get('/health');
        setApiStatus('connected');
      } catch (error) {
        setApiStatus('disconnected');
        setShowAlert(true);
      }
    };

    checkApiStatus();
    
    const interval = setInterval(checkApiStatus, 30000);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <>
    
    </>
  );
};