import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from '@/components/ui/sonner';
import HomePage from '@/components/HomePage';
import BookingForm from '@/components/BookingForm';
import BookingSuccess from '@/components/BookingSuccess';
import Login from '@/components/Login';
import AdminDashboard from '@/components/AdminDashboard';
import PatientRecordForm from '@/components/PatientRecordForm';
import OfflineIndicator from '@/components/OfflineIndicator';
import { startPeriodicSync } from '@/lib/sync';
import './App.css';

function App() {
  useEffect(() => {
    // Start periodic sync
    startPeriodicSync();

    // Listen for service worker messages
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'SYNC_DATA') {
          // Trigger sync when service worker requests it
          import('@/lib/sync').then(({ syncData }) => syncData());
        }
      });
    }
  }, []);

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/book-appointment" element={<BookingForm />} />
          <Route path="/booking-success" element={<BookingSuccess />} />
          <Route path="/login" element={<Login />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/patient/:id" element={<PatientRecordForm />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster position="top-center" richColors />
      <OfflineIndicator />
    </div>
  );
}

export default App;