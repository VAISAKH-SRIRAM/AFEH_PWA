import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { LogOut, Plus, Users, Calendar, WifiOff, CheckCircle, Clock, Eye } from 'lucide-react';
import { getUser, removeUser, getBookings, getPatients, getSyncQueue } from '@/lib/storage';
import { syncData, isOnline } from '@/lib/sync';
import { format } from 'date-fns';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [patients, setPatients] = useState([]);
  const [syncQueue, setSyncQueue] = useState([]);
  const [online, setOnline] = useState(isOnline());
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    loadUser();
    loadData();

    // Listen for online/offline events
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const loadUser = async () => {
    const userData = await getUser();
    if (!userData) {
      navigate('/login');
    } else {
      setUser(userData);
    }
  };

  const loadData = async () => {
    const [bookingsData, patientsData, queueData] = await Promise.all([
      getBookings(),
      getPatients(),
      getSyncQueue()
    ]);
    setBookings(bookingsData);
    setPatients(patientsData);
    setSyncQueue(queueData);
  };

  const handleLogout = async () => {
    await removeUser();
    toast.success('Logged out successfully');
    navigate('/');
  };

  const handleSync = async () => {
    setSyncing(true);
    const result = await syncData();
    if (result.success) {
      toast.success(`Synced ${result.synced} items successfully`);
      loadData();
    } else {
      toast.error('Sync failed. Please try again.');
    }
    setSyncing(false);
  };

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
          <div className="flex items-center gap-4">
            {/* Offline Indicator */}
            {!online && (
              <Badge variant="destructive" className="flex items-center gap-1">
                <WifiOff className="w-3 h-3" />
                Offline
              </Badge>
            )}
            {/* Sync Status */}
            {syncQueue.length > 0 && (
              <Badge variant="secondary" className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {syncQueue.length} pending
              </Badge>
            )}
            {/* Sync Button */}
            {online && syncQueue.length > 0 && (
              <Button 
                size="sm" 
                onClick={handleSync}
                disabled={syncing}
                className="bg-green-600 hover:bg-green-700"
                data-testid="sync-button"
              >
                {syncing ? 'Syncing...' : 'Sync Now'}
              </Button>
            )}
            <span className="text-sm text-gray-600">Welcome, {user?.username}</span>
            <Button 
              variant="outline" 
              size="sm"
              onClick={handleLogout}
              data-testid="logout-button"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Clinical Dashboard
          </h1>
          <p className="text-gray-600">Manage appointments and patient records</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
              <Calendar className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{bookings.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Patient Records</CardTitle>
              <Users className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{patients.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sync Status</CardTitle>
              {syncQueue.length > 0 ? <Clock className="h-4 w-4 text-orange-600" /> : <CheckCircle className="h-4 w-4 text-green-600" />}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{syncQueue.length > 0 ? `${syncQueue.length} Pending` : 'All Synced'}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="bookings" className="space-y-4">
          <TabsList>
            <TabsTrigger value="bookings" data-testid="bookings-tab">Bookings</TabsTrigger>
            <TabsTrigger value="patients" data-testid="patients-tab">Patient Records</TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>All Bookings</CardTitle>
                    <CardDescription>View and manage appointment bookings</CardDescription>
                  </div>
                  <Button 
                    onClick={() => navigate('/admin/patient/new')}
                    className="bg-blue-600 hover:bg-blue-700"
                    data-testid="create-patient-button"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Patient Record
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No bookings found</p>
                ) : (
                  <div className="space-y-3">
                    {bookings.map((booking) => (
                      <div 
                        key={booking.id} 
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                        data-testid={`booking-item-${booking.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <Badge variant="outline">{booking.token_number}</Badge>
                            <h3 className="font-semibold">{booking.patient_name}</h3>
                            <Badge variant={booking.booking_type === 'New' ? 'default' : 'secondary'}>
                              {booking.booking_type}
                            </Badge>
                            {!booking.synced && <Badge variant="secondary">Not Synced</Badge>}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {booking.mobile} • {format(new Date(booking.appointment_date), 'dd MMM yyyy')}
                          </p>
                        </div>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={() => navigate(`/admin/patient/new?bookingId=${booking.id}`)}
                          data-testid={`convert-booking-${booking.id}`}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          Create Record
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Patients Tab */}
          <TabsContent value="patients" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Patient Records</CardTitle>
                    <CardDescription>Complete clinical records with full details</CardDescription>
                  </div>
                  <Button 
                    onClick={() => navigate('/admin/patient/new')}
                    className="bg-blue-600 hover:bg-blue-700"
                    data-testid="new-patient-record-button"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    New Patient Record
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {patients.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No patient records found</p>
                ) : (
                  <div className="space-y-3">
                    {patients.map((patient) => (
                      <div 
                        key={patient.id} 
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                        onClick={() => navigate(`/admin/patient/${patient.id}`)}
                        data-testid={`patient-item-${patient.id}`}
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <h3 className="font-semibold">{patient.patient_name}</h3>
                            {patient.mr_number && <Badge variant="outline">MR: {patient.mr_number}</Badge>}
                            <Badge variant={patient.booking_type === 'New' ? 'default' : 'secondary'}>
                              {patient.booking_type}
                            </Badge>
                            {!patient.synced && <Badge variant="secondary">Not Synced</Badge>}
                          </div>
                          <p className="text-sm text-gray-600 mt-1">
                            {patient.mobile} • {format(new Date(patient.appointment_date), 'dd MMM yyyy')}
                            {patient.consulting_doctor && ` • Dr. ${patient.consulting_doctor}`}
                          </p>
                        </div>
                        <Button 
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(`/admin/patient/${patient.id}`);
                          }}
                          data-testid={`view-patient-${patient.id}`}
                        >
                          <Eye className="w-4 h-4 mr-2" />
                          View
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;