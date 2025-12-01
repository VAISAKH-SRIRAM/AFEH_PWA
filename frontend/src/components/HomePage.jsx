import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Eye } from 'lucide-react';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <img 
              src="https://customer-assets.emergentagent.com/job_7b5beda7-2c8f-4bc5-ad96-7a281f7f183a/artifacts/fshz7h5o_Untitled.png" 
              alt="Ahalia Foundation Eye Hospital" 
              className="h-12 object-contain"
            />
          </div>
          <Button 
            onClick={() => navigate('/login')} 
            variant="outline"
            className="border-blue-600 text-blue-600 hover:bg-blue-50"
            data-testid="header-login-button"
          >
            Login
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="max-w-4xl mx-auto text-center">
          {/* Hero Section */}
          <div className="mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 mb-6 rounded-full bg-blue-100">
              <Eye className="w-10 h-10 text-blue-600" />
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Welcome to<br />
              <span className="text-blue-600">Ahalia Foundation</span><br />
              <span className="text-red-600">Eye Hospital</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto" style={{ fontFamily: 'Inter, sans-serif' }}>
              Comprehensive eye care services with state-of-the-art facilities. 
              Book your appointment today and experience world-class treatment.
            </p>
          </div>

          {/* CTA Button */}
          <div className="space-y-4">
            <Button 
              size="lg"
              onClick={() => navigate('/book-appointment')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
              data-testid="book-appointment-button"
            >
              Book an Appointment
            </Button>
            <p className="text-sm text-gray-500">Available for both new and returning patients</p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-2xl">👁️</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Expert Care</h3>
              <p className="text-gray-600 text-sm">Experienced ophthalmologists and modern equipment</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-2xl">⏰</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Easy Booking</h3>
              <p className="text-gray-600 text-sm">Quick online appointments, even offline</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
                <span className="text-2xl">🏥</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Complete Records</h3>
              <p className="text-gray-600 text-sm">Comprehensive patient management system</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HomePage;