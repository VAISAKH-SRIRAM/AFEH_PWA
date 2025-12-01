import React, { useRef, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Download, Home, CheckCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import { format } from 'date-fns';

const BookingSuccess = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const cardRef = useRef(null);
  const [isAnimating, setIsAnimating] = useState(true);
  const booking = location.state?.booking;

  useEffect(() => {
    if (!booking) {
      navigate('/');
    }
    setTimeout(() => setIsAnimating(false), 1000);
  }, [booking, navigate]);

  const downloadCard = async () => {
    if (!cardRef.current) return;

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: '#ffffff',
        scale: 2
      });
      
      const link = document.createElement('a');
      link.download = `booking-${booking.token_number}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Error downloading card:', error);
    }
  };

  if (!booking) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50 py-8 px-4 flex items-center justify-center">
      <div className="container mx-auto max-w-2xl">
        {/* Success Message */}
        <div className="text-center mb-8">
          <div className={`inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4 ${
            isAnimating ? 'animate-bounce' : ''
          }`}>
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Booking Confirmed!
          </h1>
          <p className="text-gray-600">Your appointment has been successfully booked</p>
        </div>

        {/* Booking Card */}
        <div 
          ref={cardRef}
          className={`transform transition-all duration-1000 ${
            isAnimating ? 'scale-95 opacity-0 rotate-3' : 'scale-100 opacity-100 rotate-0'
          }`}
          data-testid="booking-card"
        >
          <Card className="p-8 shadow-2xl border-4 border-blue-600 bg-gradient-to-br from-white to-blue-50">
            {/* Hospital Header */}
            <div className="text-center mb-6 pb-6 border-b-2 border-blue-200">
              <img 
                src="https://customer-assets.emergentagent.com/job_7b5beda7-2c8f-4bc5-ad96-7a281f7f183a/artifacts/fshz7h5o_Untitled.png" 
                alt="Ahalia Foundation Eye Hospital" 
                className="h-16 mx-auto mb-2"
              />
              <h2 className="text-xl font-bold text-gray-800">Ahalia Foundation Eye Hospital</h2>
            </div>

            {/* Token Number - Prominent */}
            <div className="bg-blue-600 text-white text-center py-6 rounded-xl mb-6 shadow-lg">
              <p className="text-sm uppercase tracking-wider mb-1">Token Number</p>
              <p className="text-5xl font-bold" data-testid="token-number">{booking.token_number}</p>
            </div>

            {/* Patient Details */}
            <div className="space-y-4 mb-6">
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Patient Name:</span>
                <span className="text-gray-900 font-semibold" data-testid="card-patient-name">{booking.patient_name}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Booking Type:</span>
                <span className="text-gray-900 font-semibold">{booking.booking_type}</span>
              </div>
              {booking.mr_number && (
                <div className="flex justify-between py-3 border-b border-gray-200">
                  <span className="text-gray-600 font-medium">MR Number:</span>
                  <span className="text-gray-900 font-semibold">{booking.mr_number}</span>
                </div>
              )}
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Mobile:</span>
                <span className="text-gray-900 font-semibold">{booking.mobile}</span>
              </div>
              <div className="flex justify-between py-3 border-b border-gray-200">
                <span className="text-gray-600 font-medium">Reference:</span>
                <span className="text-gray-900 font-semibold">{booking.reference}</span>
              </div>
              <div className="flex justify-between py-3">
                <span className="text-gray-600 font-medium">Appointment Date:</span>
                <span className="text-blue-600 font-bold text-lg" data-testid="card-appointment-date">
                  {format(new Date(booking.appointment_date), 'dd MMM yyyy')}
                </span>
              </div>
            </div>

            {/* Footer Note */}
            <div className="bg-red-50 border-l-4 border-red-600 p-4 rounded text-sm text-gray-700">
              <p className="font-semibold mb-1">Important:</p>
              <p>Please arrive 15 minutes before your appointment time. Bring this token and a valid ID.</p>
            </div>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 mt-8">
          <Button 
            onClick={downloadCard}
            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-6 text-lg rounded-full shadow-lg"
            data-testid="download-card-button"
          >
            <Download className="w-5 h-5 mr-2" />
            Download Card
          </Button>
          <Button 
            onClick={() => navigate('/')}
            variant="outline"
            className="flex-1 border-blue-600 text-blue-600 hover:bg-blue-50 py-6 text-lg rounded-full shadow-lg"
            data-testid="back-home-button"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BookingSuccess;