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
import { adminAPI, tripsAPI, hostAPI, contentAPI, getTripUrl } from '../services/api';
import { toast } from 'sonner';
import {
  Users, Calendar, DollarSign, Mountain, CheckCircle, XCircle,
  AlertCircle, Eye, UserCheck, Loader2, Plus, Edit, Trash2,
  Image, CreditCard, RefreshCw, ChevronRight, MapPin, FileDown,
  ToggleLeft, ToggleRight, FileText, Save, Star, MessageSquare
} from 'lucide-react';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [stats, setStats] = useState(null);
  const [hostApplications, setHostApplications] = useState([]);
  const [allBookings, setAllBookings] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [allTrips, setAllTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [siteContent, setSiteContent] = useState(null);
  const [contentSaving, setContentSaving] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Reviews management state
  const [allReviews, setAllReviews] = useState([]);
  const [editingReview, setEditingReview] = useState(null);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [reviewForm, setReviewForm] = useState({ trip_id: '', user_name: '', rating: 5, comment: '' });

  const isWebdev = user?.role === 'webdev';

  // Trip management state
  const [showTripDialog, setShowTripDialog] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [tripForm, setTripForm] = useState({
    title: '', description: '', location: '', activity_type: 'hiking',
    duration: '', difficulty: 'Moderate', price: '', deposit_price: '',
    currency: 'RM', max_guests: '', trip_type: 'both', meeting_point: '',
    images: [''], included: [''], open_trip_dates: ['']
  });

  // Booking detail dialog
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [bookingStatusUpdate, setBookingStatusUpdate] = useState('');
  const [paymentStatusUpdate, setPaymentStatusUpdate] = useState('');

  // CRM state
  const [upcomingTrips, setUpcomingTrips] = useState([]);
  const [selectedUpcoming, setSelectedUpcoming] = useState(null);
  const [dateBookings, setDateBookings] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(false);

  useEffect(() => {
    if (!authLoading && (!isAuthenticated || !['admin', 'webdev'].includes(user?.role))) {
      navigate('/profile');
      return;
    }
    if (isAuthenticated && ['admin', 'webdev'].includes(user?.role)) {
      if (user?.role === 'webdev') setActiveTab('content');
      fetchData();
    }
  }, [isAuthenticated, authLoading, user, navigate]);

  const fetchData = async () => {
    try {
      if (isWebdev) {
        const contentData = await contentAPI.getAll().catch(() => null);
        if (contentData) setSiteContent(contentData);
        setLoading(false);
        return;
      }
      const [statsData, applicationsData, bookingsData, usersData, tripsData, upcomingData, contentData, reviewsData] = await Promise.all([
        adminAPI.getStats(),
        adminAPI.getHostApplications({ status: 'pending' }),
        adminAPI.getBookings({ limit: 50 }),
        adminAPI.getUsers({ limit: 50 }),
        tripsAPI.getAll({ limit: 50 }),
        adminAPI.getUpcomingTrips(),
        contentAPI.getAll().catch(() => null),
        adminAPI.getAllReviews({ limit: 50 }).catch(() => ({ reviews: [] }))
      ]);
      setStats(statsData);
      setHostApplications(applicationsData.applications || []);
      setAllBookings(bookingsData.bookings || []);
      setAllUsers(usersData.users || []);
      setAllTrips(tripsData.trips || []);
      setUpcomingTrips(upcomingData.upcoming || []);
      if (contentData) setSiteContent(contentData);
      setAllReviews(reviewsData.reviews || []);
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const saveContent = async (section) => {
    setContentSaving(true);
    try {
      await contentAPI.updateSection(section, siteContent[section]);
      toast.success(`${section.charAt(0).toUpperCase() + section.slice(1)} content saved!`);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setContentSaving(false);
    }
  };

  const updateContentField = (section, field, value) => {
    setSiteContent(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleHostApproval = async (hostId, status) => {
    setIsProcessing(true);
    try {
      await adminAPI.updateHostStatus(hostId, {
        status,
        rejection_reason: status === 'rejected' ? rejectionReason : null
      });
      toast.success(`Host application ${status}`);
      setSelectedApplication(null);
      setRejectionReason('');
      const applicationsData = await adminAPI.getHostApplications({ status: 'pending' });
      setHostApplications(applicationsData.applications || []);
    } catch (error) {
      toast.error(error.message || 'Failed to update status');
    } finally {
      setIsProcessing(false);
    }
  };

  // Trip CRUD
  const resetTripForm = () => {
    setTripForm({
      title: '', description: '', location: '', activity_type: 'hiking',
      duration: '', difficulty: 'Moderate', price: '', deposit_price: '',
      currency: 'RM', max_guests: '', trip_type: 'both', meeting_point: '',
      images: [''], included: [''], open_trip_dates: [''],
      itinerary: [{ day: 1, title: '', description: '', activities: [''] }],
      has_insurance: true
    });
    setEditingTrip(null);
  };

  const openAddTrip = () => {
    resetTripForm();
    setShowTripDialog(true);
  };

  const openEditTrip = (trip) => {
    setEditingTrip(trip);
    setTripForm({
      title: trip.title,
      description: trip.description,
      location: trip.location,
      activity_type: trip.activity_type,
      duration: trip.duration,
      difficulty: trip.difficulty,
      price: String(trip.price),
      deposit_price: String(trip.deposit_price),
      currency: trip.currency || 'RM',
      max_guests: String(trip.max_guests),
      trip_type: trip.trip_type,
      meeting_point: trip.meeting_point,
      images: trip.images?.length ? [...trip.images] : [''],
      included: trip.included?.length ? [...trip.included] : [''],
      open_trip_dates: trip.open_trip_dates?.length ? [...trip.open_trip_dates] : [''],
      itinerary: trip.itinerary?.length ? trip.itinerary.map(d => ({
        day: d.day, title: d.title || '', description: d.description || '',
        activities: d.activities?.length ? [...d.activities] : ['']
      })) : [{ day: 1, title: '', description: '', activities: [''] }],
      has_insurance: trip.has_insurance !== false
    });
    setShowTripDialog(true);
  };

  const handleSaveTrip = async () => {
    if (!tripForm.title || !tripForm.location || !tripForm.price) {
      toast.error('Please fill in required fields (title, location, price)');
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
        has_insurance: tripForm.has_insurance,
        itinerary: (tripForm.itinerary || []).filter(d => d.title).map(d => ({
          ...d, activities: (d.activities || []).filter(Boolean)
        }))
      };
      if (editingTrip) {
        await tripsAPI.update(editingTrip.trip_id, payload);
        toast.success('Trip updated successfully');
      } else {
        await tripsAPI.create(payload);
        toast.success('Trip created successfully');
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
    if (!window.confirm('Are you sure you want to archive this trip?')) return;
    try {
      await tripsAPI.delete(tripId);
      toast.success('Trip archived');
      fetchData();
    } catch (error) {
      toast.error('Failed to archive trip');
    }
  };

  // Booking management
  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await adminAPI.updateBookingStatus(bookingId, status);
      toast.success(`Booking status updated to ${status}`);
      setSelectedBooking(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to update booking status');
    }
  };

  const handleConfirmPayment = async (bookingId, paymentId) => {
    try {
      await adminAPI.confirmPayment(bookingId, paymentId);
      toast.success('Payment confirmed');
      fetchData();
    } catch (error) {
      toast.error('Failed to confirm payment');
    }
  };

  // List helpers
  const addListItem = (field) => setTripForm(prev => ({ ...prev, [field]: [...prev[field], ''] }));
  const updateListItem = (field, idx, val) => setTripForm(prev => {
    const updated = [...prev[field]];
    updated[idx] = val;
    return { ...prev, [field]: updated };
  });
  const removeListItem = (field, idx) => setTripForm(prev => ({
    ...prev, [field]: prev[field].filter((_, i) => i !== idx)
  }));

  // Itinerary helpers
  const addItineraryDay = () => setTripForm(p => ({
    ...p, itinerary: [...(p.itinerary || []), { day: (p.itinerary || []).length + 1, title: '', description: '', activities: [''] }]
  }));
  const updateItinerary = (idx, key, val) => setTripForm(p => {
    const it = [...(p.itinerary || [])]; it[idx] = { ...it[idx], [key]: val }; return { ...p, itinerary: it };
  });
  const addItineraryActivity = (dayIdx) => setTripForm(p => {
    const it = [...(p.itinerary || [])]; it[dayIdx] = { ...it[dayIdx], activities: [...it[dayIdx].activities, ''] }; return { ...p, itinerary: it };
  });
  const updateItineraryActivity = (dayIdx, actIdx, val) => setTripForm(p => {
    const it = [...(p.itinerary || [])]; const acts = [...it[dayIdx].activities]; acts[actIdx] = val;
    it[dayIdx] = { ...it[dayIdx], activities: acts }; return { ...p, itinerary: it };
  });


  // CRM: View bookings for a specific trip date
  const viewTripDateBookings = async (item) => {
    setSelectedUpcoming(item);
    setLoadingBookings(true);
    try {
      const data = await adminAPI.getTripDateBookings(item.trip_id, item.date);
      setDateBookings(data.bookings || []);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoadingBookings(false);
    }
  };

  const handleToggleTripStatus = async (tripId) => {
    try {
      const result = await adminAPI.toggleTripStatus(tripId);
      toast.success(result.message);
      fetchData();
    } catch (error) {
      toast.error('Failed to toggle status');
    }
  };

  const handleToggleFeatured = async (tripId) => {
    try {
      const result = await adminAPI.toggleTripFeatured(tripId);
      toast.success(result.message);
      fetchData();
    } catch (error) {
      toast.error('Failed to toggle featured');
    }
  };

  const handleChangeUserRole = async (userId, newRole) => {
    try {
      await adminAPI.updateUserRole(userId, newRole);
      toast.success(`User role updated to ${newRole}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId, email) => {
    if (!window.confirm(`Delete user ${email}? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteUser(userId);
      toast.success('User deleted');
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to delete user');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!window.confirm(`Delete booking ${bookingId}? This cannot be undone.`)) return;
    try {
      await adminAPI.deleteBooking(bookingId);
      toast.success('Booking deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete booking');
    }
  };

  // Review management
  const openAddReview = () => {
    setEditingReview(null);
    setReviewForm({ trip_id: '', user_name: '', rating: 5, comment: '' });
    setShowReviewDialog(true);
  };

  const openEditReview = (review) => {
    setEditingReview(review);
    setReviewForm({ trip_id: review.trip_id, user_name: review.user_name, rating: review.rating, comment: review.comment });
    setShowReviewDialog(true);
  };

  const handleSaveReview = async () => {
    setIsProcessing(true);
    try {
      if (editingReview) {
        await adminAPI.updateReview(editingReview.review_id, { rating: reviewForm.rating, comment: reviewForm.comment });
        toast.success('Review updated');
      } else {
        if (!reviewForm.trip_id) { toast.error('Please select a trip'); setIsProcessing(false); return; }
        await adminAPI.createReview(reviewForm);
        toast.success('Review created');
      }
      setShowReviewDialog(false);
      fetchData();
    } catch (error) {
      toast.error(error.message || 'Failed to save review');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Delete this review?')) return;
    try {
      await adminAPI.deleteReview(reviewId);
      toast.success('Review deleted');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete review');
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


  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-16" data-testid="admin-dashboard">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{isWebdev ? 'Content Manager' : 'Admin Dashboard'}</h1>
            <p className="text-gray-600">{isWebdev ? 'Manage website content' : 'Manage your adventure platform'}</p>
          </div>
          {!isWebdev && (
            <Button onClick={openAddTrip} className="bg-[#EB5A7E] hover:bg-[#D64566] text-white" data-testid="add-trip-btn">
              <Plus className="w-4 h-4 mr-2" /> Add Trip
            </Button>
          )}
        </div>

        {/* Stats Grid */}
        {!isWebdev && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Users', value: stats?.total_users || 0, icon: Users, color: 'blue' },
            { label: 'Active Trips', value: stats?.total_trips || 0, icon: Mountain, color: 'green' },
            { label: 'Total Bookings', value: stats?.total_bookings || 0, icon: Calendar, color: 'purple' },
            { label: 'Revenue', value: `RM${(stats?.total_revenue || 0).toLocaleString()}`, icon: DollarSign, color: 'pink' }
          ].map((stat) => (
            <Card key={stat.label}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 rounded-full bg-${stat.color}-100 flex items-center justify-center`}>
                    <stat.icon className={`w-6 h-6 text-${stat.color}-600`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        )}

        {/* Pending Hosts Alert */}
        {!isWebdev && stats?.pending_hosts > 0 && (
          <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <span className="text-yellow-800"><strong>{stats.pending_hosts}</strong> host application(s) pending review</span>
            </div>
            <Button variant="outline" size="sm" onClick={() => setActiveTab('hosts')} className="border-yellow-600 text-yellow-700 hover:bg-yellow-100">
              Review Now
            </Button>
          </div>
        )}

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-6">
            {!isWebdev && <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="crm" data-testid="tab-crm">CRM</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="bookings" data-testid="tab-bookings">Bookings</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="payments" data-testid="tab-payments">Payments</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="hosts" data-testid="tab-hosts">Hosts</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>}
            {!isWebdev && <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews</TabsTrigger>}
            <TabsTrigger value="content" data-testid="tab-content">Content</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader><CardTitle>Recent Bookings</CardTitle></CardHeader>
                <CardContent>
                  {stats?.recent_bookings?.length > 0 ? (
                    <div className="space-y-4">
                      {stats.recent_bookings.map((booking) => (
                        <div key={booking.booking_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{booking.trip_title}</p>
                            <p className="text-sm text-gray-600">{booking.booking_id}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{booking.currency}{booking.total_amount}</p>
                            <Badge className={booking.payment_status === 'completed' ? 'bg-green-100 text-green-800' : booking.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}>
                              {booking.payment_status}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">No recent bookings</p>
                  )}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Pending Host Applications</CardTitle></CardHeader>
                <CardContent>
                  {hostApplications.length > 0 ? (
                    <div className="space-y-4">
                      {hostApplications.slice(0, 5).map((app) => (
                        <div key={app.host_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium">{app.user_name}</p>
                            <p className="text-sm text-gray-600">{app.user_email}</p>
                          </div>
                          <Button size="sm" variant="outline" onClick={() => { setSelectedApplication(app); setActiveTab('hosts'); }}>
                            <Eye className="w-4 h-4 mr-1" /> Review
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-4">No pending applications</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>


          {/* CRM Tab - Upcoming Trip Bookings */}
          <TabsContent value="crm">
            <Card>
              <CardHeader><CardTitle>Upcoming Trip Dates - Registration Overview</CardTitle></CardHeader>
              <CardContent>
                {upcomingTrips.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingTrips.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-md transition-shadow" data-testid={`crm-trip-${idx}`}>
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
                            <div className="text-2xl font-bold text-gray-900">{item.registered_guests}<span className="text-sm text-gray-500">/{item.max_guests}</span></div>
                            <div className="text-xs text-gray-500">registered</div>
                            <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                              <div className="bg-[#EB5A7E] h-2 rounded-full" style={{ width: `${Math.min(100, (item.registered_guests / item.max_guests) * 100)}%` }} />
                            </div>
                          </div>
                          <Button variant="outline" onClick={() => viewTripDateBookings(item)} data-testid={`crm-details-${idx}`}>
                            Details <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8"><Calendar className="w-12 h-12 text-gray-300 mx-auto mb-3" /><p className="text-gray-500">No upcoming trip dates</p></div>
                )}
              </CardContent>
            </Card>

            {/* Trip Date Bookings Dialog */}
            <Dialog open={!!selectedUpcoming} onOpenChange={() => setSelectedUpcoming(null)}>
              <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedUpcoming?.trip_title} - {selectedUpcoming?.date && new Date(selectedUpcoming.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' })}</DialogTitle>
                </DialogHeader>
                <div className="py-4">
                  <div className="flex items-center justify-between mb-4">
                    <Badge className="bg-[#EB5A7E]/10 text-[#EB5A7E]">{selectedUpcoming?.registered_guests}/{selectedUpcoming?.max_guests} registered</Badge>
                    <Button variant="outline" size="sm" onClick={() => selectedUpcoming && handleExport(selectedUpcoming.trip_id, selectedUpcoming.date)} data-testid="admin-export-btn">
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
                              <div className="font-semibold">{b.user_name || 'N/A'} <span className="text-sm text-[#5ABFBB]">({b.client_id || ''})</span></div>
                              <div className="text-sm text-gray-600">{b.booking_id} | {b.user_email || ''}</div>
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
                                    {p.emergency_contact && <div className="text-gray-500">Emergency: {p.emergency_contact}</div>}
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
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Trips / Products</CardTitle>
                  <Button onClick={openAddTrip} size="sm" className="bg-[#EB5A7E] hover:bg-[#D64566] text-white" data-testid="add-trip-btn-2">
                    <Plus className="w-4 h-4 mr-2" /> Add Trip
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {allTrips.length > 0 ? allTrips.map((trip) => (
                    <div key={trip.trip_id} className="flex flex-col md:flex-row gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow" data-testid={`trip-row-${trip.trip_id}`}>
                      <div className="w-full md:w-40 h-28 rounded-lg overflow-hidden flex-shrink-0 bg-gray-200">
                        {trip.images?.[0] && <img src={trip.images[0]} alt={trip.title} className="w-full h-full object-cover" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-semibold text-gray-900">{trip.title}</h4>
                            <p className="text-sm text-gray-600">{trip.location}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={trip.featured ? 'bg-[#EB5A7E]/10 text-[#EB5A7E]' : 'bg-gray-100 text-gray-600'}>
                              {trip.featured ? 'Featured' : trip.status}
                            </Badge>
                            {trip.has_insurance !== false ? (
                              <Badge className="bg-green-100 text-green-700 text-xs">Insured</Badge>
                            ) : (
                              <Badge className="bg-orange-100 text-orange-700 text-xs">No Insurance</Badge>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm mb-3">
                          <div><span className="text-gray-500">Price:</span> <span className="font-medium">RM{trip.price}</span></div>
                          <div><span className="text-gray-500">Deposit:</span> <span className="font-medium">RM{trip.deposit_price}</span></div>
                          <div><span className="text-gray-500">Duration:</span> <span className="font-medium">{trip.duration}</span></div>
                          <div><span className="text-gray-500">Max:</span> <span className="font-medium">{trip.max_guests} guests</span></div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditTrip(trip)} data-testid={`edit-trip-${trip.trip_id}`}>
                            <Edit className="w-3 h-3 mr-1" /> Edit
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => navigate(getTripUrl(trip))}>
                            <Eye className="w-3 h-3 mr-1" /> View
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleToggleFeatured(trip.trip_id)} data-testid={`featured-trip-${trip.trip_id}`} className={trip.featured ? 'text-[#F5A623] border-[#F5A623]/30' : 'text-gray-500'}>
                            <Star className={`w-3 h-3 mr-1 ${trip.featured ? 'fill-[#F5A623]' : ''}`} /> {trip.featured ? 'Unfeature' : 'Feature'}
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleToggleTripStatus(trip.trip_id)} data-testid={`toggle-trip-${trip.trip_id}`} className={trip.status === 'active' ? 'text-orange-600' : 'text-green-600'}>
                            {trip.status === 'active' ? <><ToggleRight className="w-3 h-3 mr-1" /> Deactivate</> : <><ToggleLeft className="w-3 h-3 mr-1" /> Activate</>}
                          </Button>
                          <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700" onClick={() => handleDeleteTrip(trip.trip_id)}>
                            <Trash2 className="w-3 h-3 mr-1" /> Archive
                          </Button>
                        </div>
                      </div>
                    </div>
                  )) : (
                    <p className="text-gray-500 text-center py-8">No trips found</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bookings Tab */}
          <TabsContent value="bookings">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>All Bookings</CardTitle>
                  <Button variant="outline" size="sm" onClick={fetchData}><RefreshCw className="w-4 h-4 mr-1" /> Refresh</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Booking ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Trip</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Date</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Guests</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Status</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Payment</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allBookings.map((booking) => (
                        <tr key={booking.booking_id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-sm">{booking.booking_id}</td>
                          <td className="py-3 px-4 max-w-[200px] truncate text-sm">{booking.trip_title}</td>
                          <td className="py-3 px-4 text-sm">{booking.start_date ? new Date(booking.start_date).toLocaleDateString() : '-'}</td>
                          <td className="py-3 px-4 text-sm">{booking.guests}</td>
                          <td className="py-3 px-4 text-sm font-medium">{booking.currency}{booking.total_amount}</td>
                          <td className="py-3 px-4">
                            <Badge className={booking.booking_status === 'confirmed' ? 'bg-green-100 text-green-800' : booking.booking_status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>
                              {booking.booking_status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <Badge className={booking.payment_status === 'completed' ? 'bg-green-100 text-green-800' : booking.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}>
                              {booking.payment_status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex gap-1">
                              <Select onValueChange={(val) => handleUpdateBookingStatus(booking.booking_id, val)}>
                                <SelectTrigger className="h-8 w-[120px] text-xs">
                                  <SelectValue placeholder="Update" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Pending</SelectItem>
                                  <SelectItem value="confirmed">Confirmed</SelectItem>
                                  <SelectItem value="completed">Completed</SelectItem>
                                  <SelectItem value="cancelled">Cancelled</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button variant="outline" size="sm" className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteBooking(booking.booking_id)} data-testid={`delete-booking-${booking.booking_id}`}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {allBookings.length === 0 && <p className="text-gray-500 text-center py-8">No bookings yet</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments">
            <Card>
              <CardHeader><CardTitle>Payment Management</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Booking</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Trip</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Total</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Paid</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Remaining</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Payment Status</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Type</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allBookings.map((booking) => (
                        <tr key={booking.booking_id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 text-sm font-medium">{booking.booking_id}</td>
                          <td className="py-3 px-4 text-sm max-w-[180px] truncate">{booking.trip_title}</td>
                          <td className="py-3 px-4 text-sm font-medium">{booking.currency}{booking.total_amount}</td>
                          <td className="py-3 px-4 text-sm font-medium text-green-600">{booking.currency}{booking.paid_amount || 0}</td>
                          <td className="py-3 px-4 text-sm font-medium text-orange-600">{booking.currency}{booking.remaining_amount || booking.total_amount}</td>
                          <td className="py-3 px-4">
                            <Badge className={booking.payment_status === 'completed' ? 'bg-green-100 text-green-800' : booking.payment_status === 'partial' ? 'bg-blue-100 text-blue-800' : 'bg-orange-100 text-orange-800'}>
                              {booking.payment_status}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">{booking.payment_type || 'full'}</td>
                          <td className="py-3 px-4">
                            {booking.payments?.filter(p => p.status === 'pending').map((p) => (
                              <Button key={p.payment_id} size="sm" className="bg-green-600 hover:bg-green-700 text-white text-xs" onClick={() => handleConfirmPayment(booking.booking_id, p.payment_id)}>
                                <CheckCircle className="w-3 h-3 mr-1" /> Confirm RM{p.amount}
                              </Button>
                            ))}
                            {(!booking.payments || booking.payments.filter(p => p.status === 'pending').length === 0) && (
                              <span className="text-xs text-gray-400">No pending</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {allBookings.length === 0 && <p className="text-gray-500 text-center py-8">No bookings yet</p>}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Host Applications Tab */}
          <TabsContent value="hosts">
            <Card>
              <CardHeader><CardTitle>Host Applications</CardTitle></CardHeader>
              <CardContent>
                {hostApplications.length > 0 ? (
                  <div className="space-y-4">
                    {hostApplications.map((app) => (
                      <div key={app.host_id} className="p-4 border rounded-lg" data-testid={`host-app-${app.host_id}`}>
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="font-semibold text-lg">{app.user_name}</h4>
                            <p className="text-gray-600">{app.user_email}</p>
                            {app.company_name && <p className="text-sm text-[#5ABFBB]">{app.company_name}</p>}
                          </div>
                          <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                        </div>
                        <p className="text-gray-700 mb-4">{app.description}</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                          <div><span className="text-gray-500">Experience:</span> <span className="ml-1 font-medium">{app.experience_years} years</span></div>
                          <div><span className="text-gray-500">Phone:</span> <span className="ml-1 font-medium">{app.phone}</span></div>
                          <div className="col-span-2"><span className="text-gray-500">Activities:</span> <span className="ml-1 font-medium">{app.activity_types?.join(', ')}</span></div>
                        </div>
                        <div className="flex gap-2">
                          <Button onClick={() => handleHostApproval(app.host_id, 'approved')} disabled={isProcessing} className="bg-green-600 hover:bg-green-700" data-testid={`approve-host-${app.host_id}`}>
                            <CheckCircle className="w-4 h-4 mr-1" /> Approve
                          </Button>
                          <Button variant="outline" onClick={() => setSelectedApplication(app)} className="text-red-600 border-red-200 hover:bg-red-50">
                            <XCircle className="w-4 h-4 mr-1" /> Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <UserCheck className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No pending host applications</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <Card>
              <CardHeader><CardTitle>All Users</CardTitle></CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Client ID</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Name</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Email</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Role</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Joined</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allUsers.map((u) => (
                        <tr key={u.user_id} className="border-b hover:bg-gray-50">
                          <td className="py-3 px-4 font-medium text-[#5ABFBB] text-sm">{u.client_id}</td>
                          <td className="py-3 px-4 text-sm">{u.name}</td>
                          <td className="py-3 px-4 text-sm">{u.email}</td>
                          <td className="py-3 px-4">
                            <Badge className={u.role === 'admin' ? 'bg-purple-100 text-purple-800' : u.role === 'host' ? 'bg-blue-100 text-blue-800' : u.role === 'webdev' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'}>
                              {u.role}
                            </Badge>
                          </td>
                          <td className="py-3 px-4 text-sm">{new Date(u.created_at).toLocaleDateString()}</td>
                          <td className="py-3 px-4">
                            <div className="flex gap-2">
                              <Select onValueChange={(val) => handleChangeUserRole(u.user_id, val)}>
                                <SelectTrigger className="h-8 w-[120px] text-xs" data-testid={`role-select-${u.user_id}`}>
                                  <SelectValue placeholder="Change role" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="client">Client</SelectItem>
                                  <SelectItem value="host">Host</SelectItem>
                                  <SelectItem value="webdev">WebDev</SelectItem>
                                  <SelectItem value="admin">Admin</SelectItem>
                                </SelectContent>
                              </Select>
                              {u.role !== 'admin' && (
                                <Button variant="outline" size="sm" className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDeleteUser(u.user_id, u.email)} data-testid={`delete-user-${u.user_id}`}>
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reviews Tab */}
          <TabsContent value="reviews" data-testid="reviews-tab">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2"><MessageSquare className="w-5 h-5 text-[#F5A623]" /> All Reviews</CardTitle>
                  <Button onClick={openAddReview} size="sm" className="bg-[#EB5A7E] hover:bg-[#D64566] text-white" data-testid="add-review-btn">
                    <Plus className="w-4 h-4 mr-2" /> Add Review
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {allReviews.length > 0 ? (
                  <div className="space-y-3">
                    {allReviews.map((review) => (
                      <div key={review.review_id} className="p-4 border rounded-lg hover:shadow-sm transition-shadow" data-testid={`review-${review.review_id}`}>
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-semibold text-gray-900">{review.user_name}</span>
                              <div className="flex items-center gap-0.5">
                                {[...Array(5)].map((_, i) => (
                                  <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? 'text-[#F5A623] fill-[#F5A623]' : 'text-gray-300'}`} />
                                ))}
                              </div>
                              {review.admin_created && <Badge className="bg-purple-100 text-purple-700 text-xs">Admin</Badge>}
                            </div>
                            <p className="text-sm text-[#5ABFBB] mb-1">{review.trip_title || review.trip_id}</p>
                            <p className="text-sm text-gray-700">{review.comment}</p>
                            <p className="text-xs text-gray-400 mt-1">{new Date(review.created_at).toLocaleDateString()}</p>
                          </div>
                          <div className="flex gap-1 ml-4">
                            <Button variant="outline" size="sm" onClick={() => openEditReview(review)} data-testid={`edit-review-${review.review_id}`}>
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button variant="outline" size="sm" className="text-red-600" onClick={() => handleDeleteReview(review.review_id)} data-testid={`delete-review-${review.review_id}`}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">No reviews yet</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Content CMS Tab */}
          <TabsContent value="content" data-testid="content-tab">
            {siteContent ? (
              <div className="space-y-6">
                {/* Hero Section */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-[#EB5A7E]" /> Homepage Hero</CardTitle>
                    <Button size="sm" onClick={() => saveContent('hero')} disabled={contentSaving} className="bg-[#EB5A7E] hover:bg-[#d64566]" data-testid="save-hero">
                      {contentSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Hero Title</label>
                      <Input value={siteContent.hero?.title || ''} onChange={(e) => updateContentField('hero', 'title', e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Hero Subtitle</label>
                      <Textarea value={siteContent.hero?.subtitle || ''} onChange={(e) => updateContentField('hero', 'subtitle', e.target.value)} rows={3} className="mt-1" />
                    </div>
                  </CardContent>
                </Card>

                {/* Features Section */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-[#5ABFBB]" /> Homepage Features</CardTitle>
                    <Button size="sm" onClick={() => saveContent('features')} disabled={contentSaving} className="bg-[#EB5A7E] hover:bg-[#d64566]" data-testid="save-features">
                      {contentSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="p-4 bg-gray-50 rounded-lg space-y-2">
                        <label className="text-sm font-medium text-gray-700">Feature {i} Title</label>
                        <Input value={siteContent.features?.[`feature_${i}_title`] || ''} onChange={(e) => updateContentField('features', `feature_${i}_title`, e.target.value)} />
                        <label className="text-sm font-medium text-gray-700">Feature {i} Description</label>
                        <Textarea value={siteContent.features?.[`feature_${i}_text`] || ''} onChange={(e) => updateContentField('features', `feature_${i}_text`, e.target.value)} rows={2} />
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Footer Section */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-[#F5A623]" /> Footer</CardTitle>
                    <Button size="sm" onClick={() => saveContent('footer')} disabled={contentSaving} className="bg-[#EB5A7E] hover:bg-[#d64566]" data-testid="save-footer">
                      {contentSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save
                    </Button>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Company Description</label>
                      <Textarea value={siteContent.footer?.company_description || ''} onChange={(e) => updateContentField('footer', 'company_description', e.target.value)} rows={3} className="mt-1" />
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="text-sm font-medium text-gray-700">Email</label>
                        <Input value={siteContent.footer?.email || ''} onChange={(e) => updateContentField('footer', 'email', e.target.value)} className="mt-1" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">Phone</label>
                        <Input value={siteContent.footer?.phone_1 || ''} onChange={(e) => updateContentField('footer', 'phone_1', e.target.value)} className="mt-1" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-700">WhatsApp Number</label>
                        <Input value={siteContent.footer?.whatsapp || ''} onChange={(e) => updateContentField('footer', 'whatsapp', e.target.value)} className="mt-1" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Facebook URL</label>
                      <Input value={siteContent.footer?.facebook_url || ''} onChange={(e) => updateContentField('footer', 'facebook_url', e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Instagram URL</label>
                      <Input value={siteContent.footer?.instagram_url || ''} onChange={(e) => updateContentField('footer', 'instagram_url', e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">TikTok URL</label>
                      <Input value={siteContent.footer?.tiktok_url || ''} onChange={(e) => updateContentField('footer', 'tiktok_url', e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Location</label>
                      <Input value={siteContent.footer?.location || ''} onChange={(e) => updateContentField('footer', 'location', e.target.value)} className="mt-1" />
                    </div>
                  </CardContent>
                </Card>

                {/* About Section */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-purple-500" /> About Page</CardTitle>
                    <Button size="sm" onClick={() => saveContent('about')} disabled={contentSaving} className="bg-[#EB5A7E] hover:bg-[#d64566]" data-testid="save-about">
                      {contentSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Page Title</label>
                      <Input value={siteContent.about?.title || ''} onChange={(e) => updateContentField('about', 'title', e.target.value)} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Our Story</label>
                      <Textarea value={siteContent.about?.story || ''} onChange={(e) => updateContentField('about', 'story', e.target.value)} rows={4} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Mission</label>
                      <Textarea value={siteContent.about?.mission || ''} onChange={(e) => updateContentField('about', 'mission', e.target.value)} rows={3} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Vision</label>
                      <Textarea value={siteContent.about?.vision || ''} onChange={(e) => updateContentField('about', 'vision', e.target.value)} rows={3} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Why Choose Us</label>
                      <Textarea value={siteContent.about?.why_choose_us || ''} onChange={(e) => updateContentField('about', 'why_choose_us', e.target.value)} rows={3} className="mt-1" />
                    </div>
                  </CardContent>
                </Card>

                {/* Booking Policy */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2"><FileText className="w-5 h-5 text-red-500" /> Booking Policy</CardTitle>
                    <Button size="sm" onClick={() => saveContent('booking_policy')} disabled={contentSaving} className="bg-[#EB5A7E] hover:bg-[#d64566]" data-testid="save-policy">
                      {contentSaving ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Save className="w-4 h-4 mr-1" />} Save
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Non-Refundable Text</label>
                      <Textarea value={siteContent.booking_policy?.non_refundable_text || ''} onChange={(e) => updateContentField('booking_policy', 'non_refundable_text', e.target.value)} rows={2} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Full Payment Text</label>
                      <Textarea value={siteContent.booking_policy?.full_payment_text || ''} onChange={(e) => updateContentField('booking_policy', 'full_payment_text', e.target.value)} rows={2} className="mt-1" />
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Min Installment Text</label>
                      <Input value={siteContent.booking_policy?.min_installment || ''} onChange={(e) => updateContentField('booking_policy', 'min_installment', e.target.value)} className="mt-1" />
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card><CardContent className="py-12 text-center text-gray-500">Loading content...</CardContent></Card>
            )}
          </TabsContent>
        </Tabs>

        {/* Rejection Dialog */}
        <Dialog open={!!selectedApplication} onOpenChange={() => setSelectedApplication(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reject Host Application</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-gray-600">Provide a reason for rejecting {selectedApplication?.user_name}'s application</p>
              <Textarea placeholder="Reason for rejection..." value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)} rows={4} />
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setSelectedApplication(null)}>Cancel</Button>
                <Button onClick={() => handleHostApproval(selectedApplication.host_id, 'rejected')} disabled={isProcessing || !rejectionReason} className="bg-red-600 hover:bg-red-700">
                  {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  Confirm Rejection
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Trip Add/Edit Dialog */}
        <Dialog open={showTripDialog} onOpenChange={setShowTripDialog}>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingTrip ? 'Edit Trip' : 'Add New Trip'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Title *</label>
                  <Input value={tripForm.title} onChange={(e) => setTripForm(p => ({ ...p, title: e.target.value }))} placeholder="Trip title" data-testid="trip-title-input" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Location *</label>
                  <Input value={tripForm.location} onChange={(e) => setTripForm(p => ({ ...p, location: e.target.value }))} placeholder="e.g. Bali, Indonesia" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Description</label>
                <Textarea value={tripForm.description} onChange={(e) => setTripForm(p => ({ ...p, description: e.target.value }))} placeholder="Trip description" rows={3} />
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Activity Type</label>
                  <Select value={tripForm.activity_type} onValueChange={(val) => setTripForm(p => ({ ...p, activity_type: val }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hiking">Hiking</SelectItem>
                      <SelectItem value="camping">Camping</SelectItem>
                      <SelectItem value="diving">Diving</SelectItem>
                      <SelectItem value="kayaking">Kayaking</SelectItem>
                      <SelectItem value="canyoning">Canyoning</SelectItem>
                      <SelectItem value="paragliding">Paragliding</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Difficulty</label>
                  <Select value={tripForm.difficulty} onValueChange={(val) => setTripForm(p => ({ ...p, difficulty: val }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Moderate">Moderate</SelectItem>
                      <SelectItem value="Challenging">Challenging</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Duration</label>
                  <Input value={tripForm.duration} onChange={(e) => setTripForm(p => ({ ...p, duration: e.target.value }))} placeholder="e.g. 3D2N" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Trip Type</label>
                  <Select value={tripForm.trip_type} onValueChange={(val) => setTripForm(p => ({ ...p, trip_type: val }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="both">Both</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Price (RM) *</label>
                  <Input type="number" value={tripForm.price} onChange={(e) => setTripForm(p => ({ ...p, price: e.target.value }))} placeholder="899" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Deposit (RM)</label>
                  <Input type="number" value={tripForm.deposit_price} onChange={(e) => setTripForm(p => ({ ...p, deposit_price: e.target.value }))} placeholder="50" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Max Guests</label>
                  <Input type="number" value={tripForm.max_guests} onChange={(e) => setTripForm(p => ({ ...p, max_guests: e.target.value }))} placeholder="12" />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">Meeting Point</label>
                <Input value={tripForm.meeting_point} onChange={(e) => setTripForm(p => ({ ...p, meeting_point: e.target.value }))} placeholder="e.g. Airport pickup" />
              </div>

              {/* Insurance Toggle */}
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <label className="text-sm font-medium text-gray-700">Insurance Included</label>
                  <p className="text-xs text-gray-500">Toggle whether this trip includes insurance</p>
                </div>
                <button
                  type="button"
                  onClick={() => setTripForm(p => ({ ...p, has_insurance: !p.has_insurance }))}
                  className="flex items-center gap-2"
                  data-testid="trip-insurance-toggle"
                >
                  {tripForm.has_insurance ? (
                    <ToggleRight className="w-8 h-8 text-green-500" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-gray-400" />
                  )}
                  <span className={`text-sm font-medium ${tripForm.has_insurance ? 'text-green-600' : 'text-gray-500'}`}>
                    {tripForm.has_insurance ? 'Yes' : 'No'}
                  </span>
                </button>
              </div>

              {/* Images */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700 flex items-center gap-1"><Image className="w-4 h-4" /> Image URLs</label>
                  <Button type="button" variant="outline" size="sm" onClick={() => addListItem('images')}><Plus className="w-3 h-3 mr-1" /> Add</Button>
                </div>
                {tripForm.images.map((img, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <Input value={img} onChange={(e) => updateListItem('images', idx, e.target.value)} placeholder="https://images.unsplash.com/..." className="flex-1" />
                    {tripForm.images.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('images', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}
                  </div>
                ))}
              </div>

              {/* Included items */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">What's Included</label>
                  <Button type="button" variant="outline" size="sm" onClick={() => addListItem('included')}><Plus className="w-3 h-3 mr-1" /> Add</Button>
                </div>
                {tripForm.included.map((item, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <Input value={item} onChange={(e) => updateListItem('included', idx, e.target.value)} placeholder="e.g. Licensed guides" className="flex-1" />
                    {tripForm.included.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('included', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}
                  </div>
                ))}
              </div>

              {/* Open trip dates */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Open Trip Dates</label>
                  <Button type="button" variant="outline" size="sm" onClick={() => addListItem('open_trip_dates')}><Plus className="w-3 h-3 mr-1" /> Add</Button>
                </div>
                {tripForm.open_trip_dates.map((d, idx) => (
                  <div key={idx} className="flex gap-2 mb-2">
                    <Input type="date" value={d} onChange={(e) => updateListItem('open_trip_dates', idx, e.target.value)} className="flex-1" />
                    {tripForm.open_trip_dates.length > 1 && <Button variant="outline" size="sm" onClick={() => removeListItem('open_trip_dates', idx)} className="text-red-500"><Trash2 className="w-3 h-3" /></Button>}
                  </div>
                ))}
              </div>

              {/* Itinerary */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-gray-700">Itinerary</label>
                  <Button type="button" variant="outline" size="sm" onClick={addItineraryDay}><Plus className="w-3 h-3 mr-1" /> Add Day</Button>
                </div>
                {(tripForm.itinerary || []).map((day, di) => (
                  <div key={di} className="p-3 border rounded-lg mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-[#EB5A7E]/10 text-[#EB5A7E]">Day {day.day}</Badge>
                      <Input value={day.title} onChange={(e) => updateItinerary(di, 'title', e.target.value)} placeholder="Day title" className="flex-1" />
                    </div>
                    <Textarea value={day.description} onChange={(e) => updateItinerary(di, 'description', e.target.value)} placeholder="Description" rows={2} className="mb-2" />
                    <div className="ml-4">
                      <div className="flex justify-between mb-1"><span className="text-xs font-medium text-gray-500">Activities</span><Button type="button" variant="ghost" size="sm" onClick={() => addItineraryActivity(di)} className="h-6 text-xs"><Plus className="w-3 h-3" /></Button></div>
                      {(day.activities || []).map((act, ai) => (<Input key={ai} value={act} onChange={(e) => updateItineraryActivity(di, ai, e.target.value)} placeholder="Activity" className="mb-1 text-sm" />))}
                    </div>
                  </div>
                ))}
              </div>


              <div className="flex gap-2 justify-end pt-4 border-t">
                <Button variant="outline" onClick={() => setShowTripDialog(false)}>Cancel</Button>
                <Button onClick={handleSaveTrip} disabled={isProcessing} className="bg-[#EB5A7E] hover:bg-[#D64566] text-white" data-testid="save-trip-btn">
                  {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingTrip ? 'Update Trip' : 'Create Trip'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Review Add/Edit Dialog */}
        <Dialog open={showReviewDialog} onOpenChange={setShowReviewDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingReview ? 'Edit Review' : 'Add New Review'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              {!editingReview && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Trip</label>
                  <Select value={reviewForm.trip_id} onValueChange={(val) => setReviewForm(p => ({ ...p, trip_id: val }))}>
                    <SelectTrigger data-testid="review-trip-select"><SelectValue placeholder="Select trip" /></SelectTrigger>
                    <SelectContent>
                      {allTrips.map((t) => (
                        <SelectItem key={t.trip_id} value={t.trip_id}>{t.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {!editingReview && (
                <div>
                  <label className="text-sm font-medium text-gray-700">Reviewer Name</label>
                  <Input value={reviewForm.user_name} onChange={(e) => setReviewForm(p => ({ ...p, user_name: e.target.value }))} placeholder="Name" data-testid="review-name-input" />
                </div>
              )}
              <div>
                <label className="text-sm font-medium text-gray-700">Rating</label>
                <div className="flex gap-1 mt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button key={star} type="button" onClick={() => setReviewForm(p => ({ ...p, rating: star }))} data-testid={`review-star-${star}`}>
                      <Star className={`w-6 h-6 ${star <= reviewForm.rating ? 'text-[#F5A623] fill-[#F5A623]' : 'text-gray-300'}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700">Comment</label>
                <Textarea value={reviewForm.comment} onChange={(e) => setReviewForm(p => ({ ...p, comment: e.target.value }))} rows={3} placeholder="Write review..." data-testid="review-comment-input" />
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowReviewDialog(false)}>Cancel</Button>
                <Button onClick={handleSaveReview} disabled={isProcessing} className="bg-[#EB5A7E] hover:bg-[#D64566] text-white" data-testid="save-review-btn">
                  {isProcessing && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {editingReview ? 'Update' : 'Create'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminDashboard;
