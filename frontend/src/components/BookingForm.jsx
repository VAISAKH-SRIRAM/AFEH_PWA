import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { CalendarIcon, ArrowLeft } from 'lucide-react';
import { format } from 'date-fns';
import { saveBooking, getNextTokenNumber, addToSyncQueue } from '@/lib/storage';
import { v4 as uuidv4 } from 'uuid';

function uuid() {
  return uuidv4();
}

const BookingForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    bookingType: 'New',
    mrNumber: '',
    patientName: '',
    mobile: '',
    reference: '',
    appointmentDate: null
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.patientName.trim()) {
      toast.error('Patient name is required');
      return;
    }
    if (!formData.mobile.trim()) {
      toast.error('Mobile number is required');
      return;
    }
    if (formData.mobile.length < 10) {
      toast.error('Please enter a valid mobile number');
      return;
    }
    if (!formData.appointmentDate) {
      toast.error('Appointment date is required');
      return;
    }
    if (!formData.reference) {
      toast.error('Reference is required');
      return;
    }

    setLoading(true);
    
    try {
      const tokenNumber = await getNextTokenNumber();
      const booking = {
        id: uuid(),
        booking_type: formData.bookingType,
        mr_number: formData.mrNumber || null,
        patient_name: formData.patientName,
        mobile: formData.mobile,
        reference: formData.reference,
        appointment_date: format(formData.appointmentDate, 'yyyy-MM-dd'),
        token_number: tokenNumber,
        created_at: new Date().toISOString(),
        synced: false
      };

      // Save to local storage
      await saveBooking(booking);
      
      // Add to sync queue
      await addToSyncQueue({
        type: 'create_booking',
        data: booking
      });

      toast.success('Booking created successfully!');
      
      // Navigate to success page with booking data
      navigate('/booking-success', { state: { booking } });
    } catch (error) {
      console.error('Error creating booking:', error);
      toast.error('Failed to create booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-red-50 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        <Button 
          variant="ghost" 
          onClick={() => navigate('/')}
          className="mb-4"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="shadow-xl border-t-4 border-t-blue-600">
          <CardHeader>
            <CardTitle className="text-3xl" style={{ fontFamily: 'Work Sans, sans-serif' }}>
              Book an Appointment
            </CardTitle>
            <CardDescription>Fill in your details to schedule your visit</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Booking Type */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Booking Type *</Label>
                <RadioGroup 
                  value={formData.bookingType} 
                  onValueChange={(value) => setFormData({ ...formData, bookingType: value })}
                  className="flex gap-4"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="New" id="new" data-testid="booking-type-new" />
                    <Label htmlFor="new" className="cursor-pointer">New Patient</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="Old" id="old" data-testid="booking-type-old" />
                    <Label htmlFor="old" className="cursor-pointer">Returning Patient</Label>
                  </div>
                </RadioGroup>
              </div>

              {/* MR Number */}
              {formData.bookingType === 'Old' && (
                <div className="space-y-2 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                  <Label htmlFor="mrNumber" className="text-base font-semibold">MR Number</Label>
                  <Input
                    id="mrNumber"
                    placeholder="Enter your Medical Record number"
                    value={formData.mrNumber}
                    onChange={(e) => setFormData({ ...formData, mrNumber: e.target.value })}
                    className="bg-white"
                    data-testid="mr-number-input"
                  />
                  <p className="text-xs text-blue-700">If you have visited before, please provide your MR number</p>
                </div>
              )}

              {/* Patient Name */}
              <div className="space-y-2">
                <Label htmlFor="patientName" className="text-base font-semibold">Patient Name *</Label>
                <Input
                  id="patientName"
                  placeholder="Enter full name"
                  value={formData.patientName}
                  onChange={(e) => setFormData({ ...formData, patientName: e.target.value })}
                  required
                  data-testid="patient-name-input"
                />
              </div>

              {/* Mobile Number */}
              <div className="space-y-2">
                <Label htmlFor="mobile" className="text-base font-semibold">Mobile Number *</Label>
                <Input
                  id="mobile"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                  required
                  data-testid="mobile-input"
                />
              </div>

              {/* Reference */}
              <div className="space-y-2">
                <Label htmlFor="reference" className="text-base font-semibold">How did you hear about us? *</Label>
                <Select value={formData.reference} onValueChange={(value) => setFormData({ ...formData, reference: value })} required>
                  <SelectTrigger data-testid="reference-select">
                    <SelectValue placeholder="Select a reference" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Newspaper">Newspaper</SelectItem>
                    <SelectItem value="Friends">Friends / Family</SelectItem>
                    <SelectItem value="Camp">Medical Camp</SelectItem>
                    <SelectItem value="Social Media">Social Media</SelectItem>
                    <SelectItem value="Doctor Referral">Doctor Referral</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Appointment Date */}
              <div className="space-y-2">
                <Label className="text-base font-semibold">Appointment Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!formData.appointmentDate && 'text-muted-foreground'}`}
                      data-testid="appointment-date-picker"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {formData.appointmentDate ? format(formData.appointmentDate, 'PPP') : 'Pick a date'}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={formData.appointmentDate}
                      onSelect={(date) => setFormData({ ...formData, appointmentDate: date })}
                      disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Submit Button */}
              <Button 
                type="submit" 
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg rounded-full shadow-lg"
                disabled={loading}
                data-testid="confirm-booking-button"
              >
                {loading ? 'Creating Booking...' : 'Confirm Booking'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BookingForm;