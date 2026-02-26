import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import { hostAPI, tripsAPI } from '../services/api';
import { toast } from 'sonner';
import {
  Mountain, Calendar, DollarSign, Users, Plus, Edit, Trash2, Eye,
  FileDown, Loader2, MapPin, Clock, Star, ChevronRight,
  Image, CheckCircle, AlertCircle, UserCheck
} from 'lucide-react';

const HostDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [trips, setTrips] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('trips');
  const [isProcessing, setIsProcessing] = useState(false);

  // Trip dialog
  const [showTripDialog, setShowTripDialog] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [tripForm, setTripForm] = useState(getEmptyTripForm());

  // Booking detail dialog
  const [selectedUpcoming, setSelectedUpcoming] = useState(null);
  const [dateBookings, setDateBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  function getEmptyTripForm() {
    return {
      title: '', description: '', location: '', activity_type: 'hiking',
      duration: '', difficulty: 'Moderate', price: '', deposit_price: '',
      currency: 'RM', max_guests: '', trip_type: 'both', meeting_point: '',
      images: [''], included: [''], open_trip_dates: [''],
      itinerary: [{ day: 1, title: '', description: '', activities: [''] }]
    };
  }

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || user?.role !== 'host')) {
      navigate('/profile');
      return;
    }
    if (isAuthenticated && user?.role === 'host') fetchData();
  }, [isAuthenticated, authLoading, user, navigate]);

  const fetchData = async () => {
    try {
      const [statsData, tripsData, bookingsData, upcomingData] = await Promise.all([
        hostAPI.getStats(),
        hostAPI.getMyTrips(),
        hostAPI.getMyBookings(),
        hostAPI.getUpcomingTrips()
      ]);
      setStats(statsData);
      setTrips(tripsData.trips || []);
      setBookings(bookingsData.bookings || []);
      setUpcomingTrips(upcomingData.upcoming || []);
    } catch (error) {
      console.error('Failed to fetch host data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  // Trip CRUD
  const resetTripForm = () => { setTripForm(getEmptyTripForm()); setEditingTrip(null); };

  const openAddTrip = () => { resetTripForm(); setShowTripDialog(true); };

  const openEditTrip = (trip) => {
    setEditingTrip(trip);
    setTripForm({
      title: trip.title || '', description: trip.description || '',
      location: trip.location || '', activity_type: trip.activity_type || 'hiking',
      duration: trip.duration || '', difficulty: trip.difficulty || 'Moderate',
      price: String(trip.price || ''), deposit_price: String(trip.deposit_price || ''),
      currency: trip.currency || 'RM', max_guests: String(trip.max_guests || ''),
      trip_type: trip.trip_type || 'both', meeting_point: trip.meeting_point || '',
      images: trip.images?.length ? [...trip.images] : [''],
      included: trip.included?.length ? [...trip.included] : [''],
      open_trip_dates: trip.open_trip_dates?.length ? [...trip.open_trip_dates] : [''],
      itinerary: trip.itinerary?.length ? trip.itinerary.map(d => ({
        day: d.day, title: d.title || '', description: d.description || '',
        activities: d.activities?.length ? [...d.activities] : ['']
      })) : [{ day: 1, title: '', description: '', activities: [''] }]
    });
    setShowTripDialog(true);
  };

  const handleSaveTrip = async () => {
    if (!tripForm.title || !tripForm.location || !tripForm.price) {
      toast.error('Fill required fields: title, location, price');
      return;
    }
    setIsProcessing(true);
    try {
      const payload = {
        ...tripForm,
        price: parseFloat(tripForm.price),
        deposit_price: parseFloat(tripForm.deposit_price) || 0,
        max_guests: parseInt(tripForm.max_guests) || 10,
        images: tripForm.images.filter(Boolean),
        included: tripForm.included.filter(Boolean),
        open_trip_dates: tripForm.open_trip_dates.filter(Boolean),
        itinerary: tripForm.itinerary.filter(d => d.title).map(d => ({
          ...d, activities: d.activities.filter(Boolean)
        }))
      };
      if (editingTrip) {
        await tripsAPI.update(editingTrip.trip_id, payload);
        toast.success('Trip updated');
      } else {
        await tripsAPI.create(payload);
        toast.success('Trip created');
      }
      setShowTripDialog(false);
      resetTripForm();
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to save trip');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm('Archive this trip?')) return;
    try {
      await tripsAPI.delete(tripId);
      toast.success('Trip archived');
      fetchData();
    } catch (error) {
      toast.error('Failed to archive trip');
    }
  };

  // View bookings for a specific trip date
  const viewTripDateBookings = async (item) => {
    setSelectedUpcoming(item);
    setLoadingBookings(true);
    try {
      const data = await hostAPI.getTripDateBookings(item.trip_id, item.date);
      setDateBookings(data.bookings || []);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleExport = async (tripId, date) => {
    try {
      await hostAPI.exportBookings(tripId, date);
      toast.success('CSV exported');
    } catch {
      toast.error('Export failed');
    }
  };

  // List helpers
  const addListItem = (field) => setTripForm(p => ({ ...p, [field]: [...p[field], ''] }));
  const updateListItem = (field, idx, val) => setTripForm(p => {
    const u = [...p[field]]; u[idx] = val; return { ...p, [field]: u };
  });
  const removeListItem = (field, idx) => setTripForm(p => ({
    ...p, [field]: p[field].filter((_, i) => i !== idx)
  }));
  const addItineraryDay = () => setTripForm(p => ({
    ...p, itinerary: [...p.itinerary, { day: p.itinerary.length + 1, title: '', description: '', activities: [''] }]
  }));
  const updateItinerary = (idx, key, val) => setTripForm(p => {
    const it = [...p.itinerary]; it[idx] = { ...it[idx], [key]: val }; return { ...p, itinerary: it };
  });
  const addItineraryActivity = (dayIdx) => setTripForm(p => {
    const it = [...p.itinerary]; it[dayIdx] = { ...it[dayIdx], activities: [...it[dayIdx].activities, ''] }; return { ...p, itinerary: it };
  });
  const updateItineraryActivity = (dayIdx, actIdx, val) => setTripForm(p => {
    const it = [...p.itinerary]; const acts = [...it[dayIdx].activities]; acts[actIdx] = val;
    it[dayIdx] = { ...it[dayIdx], activities: acts }; return { ...p, itinerary: it };
  });

  if (authLoading || loading) {
    return <div className="min-h-screen flex items-center justify-center pt-16"><div className="w-8 h-8 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16" data-testid="host-dashboard">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Host Dashboard</h1>
            <p className="text-gray-600">Manage your trips and bookings</p>
          </div>
          <Button onClick={openAddTrip} className="bg-[#5ABFBB] hover:bg-[#4AA9A5] text-white" data-testid="create-trip-btn">
            <Plus className="w-4 h-4 mr-2" /> Create New Trip
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'My Trips', value: stats?.total_trips || 0, icon: Mountain, bg: 'bg-green-50', ic: 'text-green-600' },
            { label: 'Active Bookings', value: stats?.total_bookings || 0, icon: Calendar, bg: 'bg-blue-50', ic: 'text-blue-600' },
            { label: 'Revenue', value: `RM${(stats?.total_revenue || 0).toLocaleString()}`, icon: DollarSign, bg: 'bg-emerald-50', ic: 'text-emerald-600' },
            { label: 'Confirmed', value: stats?.confirmed_bookings || 0, icon: CheckCircle, bg: 'bg-purple-50', ic: 'text-purple-600' },
          ].map(s => (
            <Card key={s.label}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div><p className="text-sm text-gray-600">{s.label}</p><p className="text-2xl font-bold text-gray-900">{s.value}</p></div>
                  <div className={`w-12 h-12 rounded-full ${s.bg} flex items-center justify-center`}><s.icon className={`w-6 h-6 ${s.ic}`} /></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="trips" data-testid="tab-trips">My Trips</TabsTrigger>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">Upcoming Bookings</TabsTrigger>
            <TabsTrigger value="bookings" data-testid="tab-bookings">All Bookings</TabsTrigger>
          </TabsList>

          {/* My Trips Tab */}
          <TabsContent value="trips">
            <div className="space-y-4">
              {trips.length > 0 ? trips.map(trip => (
                <Card key={trip.trip_id} className="overflow-hidden" data-testid={`host-trip-${trip.trip_id}`}>
                  <CardContent className="p-0">
                    <div className="flex flex-col md:flex-row">
                      <div className="w-full md:w-48 h-36 bg-gray-200 flex-shrink-0">
                        {trip.images?.[0] && <img src={trip.images[0]} alt={trip.title} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 p-4">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-semibold text-lg text-gray-900">{trip.title}</h3>
                            <p className="text-sm text-gray-600 flex items-center"><MapPin className="w-3 h-3 mr-1" />{trip.location}</p>
                          </div>
                          <Badge className={trip.status === 'active' ? 'bg-green-100 text-green-800' : trip.status === 'draft' ? 'bg-gray-100 text-gray-800' : 'bg-red-100 text-red-800'}>
                            {trip.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm mb-3">
                          <div><span className="text-gray-500">Price:</span> <span className="font-medium">RM{trip.price}</span></div>
                          <div><span className="text-gray-500">Deposit:</span> <span className="font-medium">RM{trip.deposit_price}</span></div>
                          <div className="flex items-center"><Clock className="w-3 h-3 mr-1 text-gray-400" />{trip.duration}</div>
                          <div className="flex items-center"><Users className="w-3 h-3 mr-1 text-gray-400" />Max {trip.max_guests}</div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" onClick={() => navigate(`/trip/${trip.trip_id}`)} data-testid={`view-trip-${trip.trip_id}`}>
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openEditTrip(trip)} data-testid={`edit-trip-${trip.trip_id}`}>
                            <Edit className="w-3 h-3 mr-1" /> Edit
                          </Button>
                          <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteTrip(trip.trip_id)} data-testid={`delete-trip-${trip.trip_id}`}>
                            <Trash2 className="w-3 h-3 mr-1" /> Archive
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )) : (
                <Card>
                  <CardContent className="py-12 text-center">
                    <Mountain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">No trips yet</h3>
                    <p className="text-gray-600 mb-4">Create your first adventure trip</p>
                    <Button onClick={openAddTrip} className="bg-[#5ABFBB] hover:bg-[#4AA9A5]"><Plus className="w-4 h-4 mr-2" /> Create Trip</Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Upcoming Bookings Tab */}
          <TabsContent value="upcoming">
            <Card>
              <CardHeader><CardTitle>Upcoming Trip Dates</CardTitle></CardHeader>
              <CardContent>
                {upcomingTrips.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingTrips.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow" data-testid={`upcoming-${item.trip_id}-${item.date}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-lg overflow-hidden bg-gray-200 flex-shrink-0">
                            {item.trip_image && <img src={item.trip_image} alt="" className="w-full h-full object-cover" />}
                          </div>
                          <div>
                            <h4 className="font-semibold text-gray-900">{item.trip_title}</h4>
                            <div className="flex items-center gap-3 text-sm text-gray-600">
                              <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" />{new Date(item.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              <span className="flex items-center"><MapPin className="w-3 h-3 mr-1" />{item.location}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-center">
                            <div className="text-2xl font-bold text-gray-900">
                              {item.registered_guests}<span className="text-sm text-gray-500">/{item.max_guests}</span>
                            </div>
                            <div className="text-xs text-gray-500">registered</div>
                            <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                              <div className="bg-[#5ABFBB] h-2 rounded-full" style={{ width: `${Math.min(100, (item.registered_guests / item.max_guests) * 100)}%` }} />
                            </div>
                          </div>
                          <Button variant="outline" onClick={() => viewTripDateBookings(item)} data-testid={`view-details-${idx}`}>
                            Details <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No upcoming trip dates. Add open trip dates to your trips.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader><CardTitle>All Bookings for My Trips</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Booking</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Trip</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Date</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Guests</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Amount</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Paid</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Status</th>
                        <th className="text-left py-3 px-3 text-sm font-medium text-gray-600">Payment</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map((b) => (
                        <tr key={b.booking_id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-3 font-medium text-sm">{b.booking_id}</td>
                          <td className="py-3 px-3 text-sm max-w-[150px] truncate">{b.trip_title}</td>
                          <td className="py-3 px-3 text-sm">{b.start_date ? new Date(b.start_date).toLocaleDateString() : '-'}</td>
                          <td className="py-3 px-3 text-sm">{b.guests}</td>
                          <td className="py-3 px-3 text-sm font-medium">{b.currency}{b.total_amount}</td>
                          <td className="py-3 px-3 text-sm text-green-600 font-medium">{b.currency}{b.paid_amount || 0}</td>
                          <td className="py-3 px-3"><Badge className={b.booking_status === 'confirmed' ? 'bg-green-100 text-green-800' : b.booking_status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>{b.booking_status}</Badge></td>
                          <td className="py-3 px-3"><Badge className={b.payment_status === 'completed' ? 'bg-green-100 text-green-800' : b.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}>{b.payment_status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {bookings.length === 0 && <p className="text-gray-500 text-center py-8">No bookings for your trips yet</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Trip Date Bookings Dialog */}
        <Dialog open={!!selectedUpcoming} onOpenChange={() => setSelectedUpcoming(null)}>
          <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {selectedUpcoming?.trip_title} - {selectedUpcoming?.date && new Date(selectedUpcoming.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
              </DialogTitle>
            </DialogHeader>
            <div className="py-4">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Badge className="bg-[#5ABFBB]/10 text-[#5ABFBB]">
                    {selectedUpcoming?.registered_guests}/{selectedUpcoming?.max_guests} registered
                  </Badge>
                </div>
                <Button variant="outline" size="sm" onClick={() => selectedUpcoming && handleExport(selectedUpcoming.trip_id, selectedUpcoming.date)} data-testid="export-btn">
                  <FileDown className="w-4 h-4 mr-1" /> Export CSV
                </Button>
              </div>

              {loadingBookings ? (
                <div className="flex items-center justify-center py-8"><Loader2 className="w-6 h-6 animate-spin" /></div>
              ) : dateBookings.length > 0 ? (
                <div className="space-y-3">
                  {dateBookings.map((b, idx) => (
                    <div key={idx} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-semibold">{b.user_name || 'N/A'}</div>
                          <div className="text-sm text-gray-600">{b.booking_id} | {b.user_email || ''}</div>
                          <div className="text-sm text-gray-500">{b.client_id || ''}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{b.currency}{b.total_amount}</div>
                          <Badge className={b.payment_status === 'completed' ? 'bg-green-100 text-green-800' : b.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}>
                            {b.payment_status} - Paid: {b.currency}{b.paid_amount || 0}
                          </Badge>
                        </div>
                      </div>
                      {b.participant_details?.length > 0 && (
                        <div className="mt-2 pt-2 border-t">
                          <div className="text-xs font-medium text-gray-500 mb-1">Participants:</div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            {b.participant_details.map((p, pi) => (
                              <div key={pi} className="text-sm bg-gray-50 p-2 rounded">
                                <div className="font-medium">{p.name}</div>
                                <div className="text-gray-600">{p.email} | {p.phone}</div>
                                {p.nric && <div className="text-gray-500">NRIC: {p.nric}</div>}
                                {p.emergency_contact && <div className="text-gray-500">Emergency: {p.emergency_contact} ({p.emergency_contact_phone})</div>}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-8">No bookings for this date</p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Trip Create/Edit Dialog */}
        <Dialog open={showTripDialog} onOpenChange={setShowTripDialog}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingTrip ? 'Edit Trip' : 'Create New Trip'}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div><label className="text-sm font-medium">Title *</label><Input value={tripForm.title} onChange={(e) => setTripForm(p => ({ ...p, title: e.target.value }))} placeholder="Trip title" data-testid="trip-title-input" /></div>
                <div><label className="text-sm font-medium">Location *</label><Input value={tripForm.location} onChange={(e) => setTripForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Bali, Indonesia" /></div>
              </div>
              <div><label className="text-sm font-medium">Description</label><Textarea value={tripForm.description} onChange={(e) => setTripForm(p => ({ ...p, description: e.target.value }))} rows={3} /></div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div><label className="text-sm font-medium">Activity</label>
                  <Select value={tripForm.activity_type} onValueChange={(v) => setTripForm(p => ({ ...p, activity_type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="hiking">Hiking</SelectItem><SelectItem value="camping">Camping</SelectItem><SelectItem value="diving">Diving</SelectItem><SelectItem value="kayaking">Kayaking</SelectItem><SelectItem value="canyoning">Canyoning</SelectItem><SelectItem value="paragliding">Paragliding</SelectItem>
                  </SelectContent></Select></div>
                <div><label className="text-sm font-medium">Difficulty</label>
                  <Select value={tripForm.difficulty} onValueChange={(v) => setTripForm(p => ({ ...p, difficulty: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="Easy">Easy</SelectItem><SelectItem value="Moderate">Moderate</SelectItem><SelectItem value="Challenging">Challenging</SelectItem>
                  </SelectContent></Select></div>
                <div><label className="text-sm font-medium">Duration</label><Input value={tripForm.duration} onChange={(e) => setTripForm(p => ({ ...p, duration: e.target.value }))} placeholder="e.g. 3D2N" /></div>
                <div><label className="text-sm font-medium">Trip Type</label>
                  <Select value={tripForm.trip_type} onValueChange={(v) => setTripForm(p => ({ ...p, trip_type: v }))}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent>
                    <SelectItem value="open">Open</SelectItem><SelectItem value="private">Private</SelectItem><SelectItem value="both">Both</SelectItem>
                  </SelectContent></Select></div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div><label className="text-sm font-medium">Price (RM) *</label><Input type="number" value={tripForm.price} onChange={(e) => setTripForm(p => ({ ...p, price: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">Deposit (RM)</label><Input type="number" value={tripForm.deposit_price} onChange={(e) => setTripForm(p => ({ ...p, deposit_price: e.target.value }))} /></div>
                <div><label className="text-sm font-medium">Max Guests</label><Input type="number" value={tripForm.max_guests} onChange={(e) => setTripForm(p => ({ ...p, max_guests: e.target.value }))} /></div>
              </div>
              <div><label className="text-sm font-medium">Meeting Point</label><Input value={tripForm.meeting_point} onChange={(e) => setTripForm(p => ({ ...p, meeting_point: e.target.value }))} /></div>

              {/* Images */}
              <div>
                <div className="flex justify-between mb-2"><label className="text-sm font-medium flex items-center gap-1"><Image className="w-4 h-4" /> Images</label><Button type="button" variant="outline" size="sm" onClick={() => addListItem('images')}><Plus className="w-3 h-3" /></Button></div>
                {tripForm.images.map((img, idx) => (<div key={idx} className="flex gap-2 mb-2"><Input value={img} onChange={(e) => updateListItem('images', idx, e.target.value)} placeholder="Image URL" className="flex-1" />{tripForm.images.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('images', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}</div>))}
              </div>

              {/* Included */}
              <div>
                <div className="flex justify-between mb-2"><label className="text-sm font-medium">What's Included</label><Button type="button" variant="outline" size="sm" onClick={() => addListItem('included')}><Plus className="w-3 h-3" /></Button></div>
                {tripForm.included.map((item, idx) => (<div key={idx} className="flex gap-2 mb-2"><Input value={item} onChange={(e) => updateListItem('included', idx, e.target.value)} placeholder="e.g. Licensed guides" className="flex-1" />{tripForm.included.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('included', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}</div>))}
              </div>

              {/* Open Trip Dates */}
              <div>
                <div className="flex justify-between mb-2"><label className="text-sm font-medium">Open Trip Dates</label><Button type="button" variant="outline" size="sm" onClick={() => addListItem('open_trip_dates')}><Plus className="w-3 h-3" /></Button></div>
                {tripForm.open_trip_dates.map((d, idx) => (<div key={idx} className="flex gap-2 mb-2"><Input type="date" value={d} onChange={(e) => updateListItem('open_trip_dates', idx, e.target.value)} className="flex-1" />{tripForm.open_trip_dates.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('open_trip_dates', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}</div>))}
              </div>

              {/* Itinerary */}
              <div>
                <div className="flex justify-between mb-2"><label className="text-sm font-medium">Itinerary</label><Button type="button" variant="outline" size="sm" onClick={addItineraryDay}><Plus className="w-3 h-3 mr-1" /> Day</Button></div>
                {tripForm.itinerary.map((day, di) => (
                  <div key={di} className="p-3 border rounded-lg mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-[#5ABFBB]/10 text-[#5ABFBB]">Day {day.day}</Badge>
                      <Input value={day.title} onChange={(e) => updateItinerary(di, 'title', e.target.value)} placeholder="Day title" className="flex-1" />
                    </div>
                    <Textarea value={day.description} onChange={(e) => updateItinerary(di, 'description', e.target.value)} placeholder="Day description" rows={2} className="mb-2" />
                    <div className="ml-4">
                      <div className="flex justify-between mb-1"><span className="text-xs font-medium text-gray-500">Activities</span><Button type="button" variant="ghost" size="sm" onClick={() => addItineraryActivity(di)} className="h-6 text-xs"><Plus className="w-3 h-3" /></Button></div>
                      {day.activities.map((act, ai) => (<Input key={ai} value={act} onChange={(e) => updateItineraryActivity(di, ai, e.target.value)} placeholder="Activity" className="mb-1 text-sm" />))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button variant="outline" onClick={() => setShowTripDialog(false)}>Cancel</Button>
                <Button onClick={handleSaveTrip} disabled={isProcessing} className="bg-[#5ABFBB] hover:bg-[#4AA9A5]" data-testid="save-trip-btn">
                  {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}{editingTrip ? 'Update Trip' : 'Create Trip'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default HostDashboard;
