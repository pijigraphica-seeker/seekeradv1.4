import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { tripsAPI, bookingsAPI, wishlistAPI, usersAPI, reviewsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { Input } from '../components/ui/input';
import { toast } from 'sonner';
import {
  MapPin,
  Calendar as CalendarIcon,
  Users,
  Star,
  Heart,
  Share2,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Plus,
  Minus,
  Loader2,
  MessageSquare,
  ThumbsUp
} from 'lucide-react';

const TripDetail = () => {
  const { id, slug, activity } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  
  const [trip, setTrip] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [tripType, setTripType] = useState('open');
  const [paymentType, setPaymentType] = useState('deposit');
  const [guestCount, setGuestCount] = useState(1);
  const [showBookingDialog, setShowBookingDialog] = useState(false);
  const [bookingStep, setBookingStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Participant details
  const [participants, setParticipants] = useState([{
    client_id: '',
    name: '',
    email: '',
    phone: '',
    nric: '',
    emergency_contact: '',
    emergency_contact_phone: ''
  }]);

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState({ average_rating: 0, total: 0, rating_breakdown: {} });
  const [reviewText, setReviewText] = useState('');
  const [reviewRating, setReviewRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [userBookings, setUserBookings] = useState([]);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState('');

  useEffect(() => {
    const fetchTrip = async () => {
      try {
        let data;
        if (slug) {
          data = await tripsAPI.getBySlug(slug);
        } else {
          data = await tripsAPI.getById(id);
        }
        setTrip(data);
        
        // Check wishlist status if authenticated
        if (isAuthenticated) {
          try {
            const wishlistStatus = await wishlistAPI.check(data.trip_id);
            setIsFavorite(wishlistStatus.in_wishlist);
          } catch (e) {
            // Ignore wishlist errors
          }
        }
      } catch (error) {
        console.error('Failed to fetch trip:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [id, slug, isAuthenticated]);

  // Fetch reviews
  useEffect(() => {
    if (!trip) return;
    const fetchReviews = async () => {
      try {
        const data = await reviewsAPI.getByTrip(trip.trip_id);
        setReviews(data.reviews || []);
        setReviewStats({
          average_rating: data.average_rating || 0,
          total: data.total || 0,
          rating_breakdown: data.rating_breakdown || {}
        });
      } catch (e) {
        // Ignore
      }
    };
    fetchReviews();
  }, [trip]);

  // Fetch user bookings for this trip (to enable review)
  useEffect(() => {
    if (!isAuthenticated) return;
    const fetchUserBookings = async () => {
      try {
        const data = await bookingsAPI.getMyBookings();
        const tripBookings = (data.bookings || []).filter(
          b => b.trip_id === id && ['confirmed', 'completed'].includes(b.booking_status)
        );
        setUserBookings(tripBookings);
        if (tripBookings.length > 0) setSelectedBookingForReview(tripBookings[0].booking_id);
      } catch (e) {
        // Ignore
      }
    };
    fetchUserBookings();
  }, [id, isAuthenticated]);

  // Update first participant with user data when logged in
  useEffect(() => {
    if (user && participants[0].name === '') {
      setParticipants([{
        client_id: user.client_id || '',
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        nric: user.nric || '',
        emergency_contact: user.emergency_contact || '',
        emergency_contact_phone: user.emergency_contact_phone || ''
      }]);
    }
  }, [user]);

  // Update participant count when guest count changes
  useEffect(() => {
    if (guestCount > participants.length) {
      const newParticipants = [...participants];
      for (let i = participants.length; i < guestCount; i++) {
        newParticipants.push({
          client_id: '',
          name: '',
          email: '',
          phone: '',
          nric: '',
          emergency_contact: '',
          emergency_contact_phone: ''
        });
      }
      setParticipants(newParticipants);
    } else if (guestCount < participants.length) {
      setParticipants(participants.slice(0, guestCount));
    }
  }, [guestCount]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Trip not found</h2>
          <Button onClick={() => navigate('/adventures')} className="mt-4">
            Back to Adventures
          </Button>
        </div>
      </div>
    );
  }

  const handleNextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % trip.images.length);
  };

  const handlePrevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + trip.images.length) % trip.images.length);
  };

  const handleFavoriteToggle = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to add to wishlist');
      navigate('/profile');
      return;
    }
    
    try {
      if (isFavorite) {
        await wishlistAPI.remove(trip.trip_id);
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(trip.trip_id);
        toast.success('Added to wishlist');
      }
      setIsFavorite(!isFavorite);
    } catch (error) {
      toast.error(error.message);
    }
  };

  const updateParticipant = (index, field, value) => {
    const newParticipants = [...participants];
    newParticipants[index] = { ...newParticipants[index], [field]: value };
    setParticipants(newParticipants);
  };

  const lookupClientId = async (index, clientId) => {
    if (!clientId || clientId.length < 6) return;
    
    try {
      const userData = await usersAPI.getByClientId(clientId);
      const newParticipants = [...participants];
      newParticipants[index] = {
        ...newParticipants[index],
        client_id: userData.client_id,
        name: userData.name,
        email: userData.email,
        phone: userData.phone || '',
        nric: userData.nric || '',
        emergency_contact: userData.emergency_contact || '',
        emergency_contact_phone: userData.emergency_contact_phone || ''
      };
      setParticipants(newParticipants);
      toast.success(`Found member: ${userData.name}`);
    } catch (error) {
      toast.error('Client ID not found. Please register or enter details manually.');
    }
  };

  const handleBookingSubmit = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to book');
      navigate('/profile');
      return;
    }

    if (!selectedDate) {
      toast.error('Please select a trip date');
      return;
    }

    // Validate participants
    for (let i = 0; i < participants.length; i++) {
      const p = participants[i];
      if (!p.name || !p.email || !p.phone) {
        toast.error(`Please fill in all required fields for participant ${i + 1}`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const bookingData = {
        trip_id: trip.trip_id,
        trip_type: tripType,
        start_date: selectedDate || new Date().toISOString().split('T')[0],
        guests: guestCount,
        payment_type: paymentType,
        participant_details: participants.map(p => ({
          client_id: p.client_id || 'GUEST',
          name: p.name,
          email: p.email,
          phone: p.phone,
          nric: p.nric,
          emergency_contact: p.emergency_contact,
          emergency_contact_phone: p.emergency_contact_phone
        }))
      };

      const booking = await bookingsAPI.create(bookingData);
      toast.success('Booking created! Proceed to payment.');
      setShowBookingDialog(false);
      navigate(`/bookings/${booking.booking_id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to create booking');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewSubmit = async () => {
    if (!reviewRating) { toast.error('Please select a rating'); return; }
    if (!reviewText.trim()) { toast.error('Please write a review'); return; }
    if (!selectedBookingForReview) { toast.error('No eligible booking found'); return; }

    setSubmittingReview(true);
    try {
      await reviewsAPI.create({
        trip_id: id,
        booking_id: selectedBookingForReview,
        rating: reviewRating,
        comment: reviewText.trim()
      });
      toast.success('Review submitted!');
      setReviewText('');
      setReviewRating(0);
      // Refresh reviews
      const data = await reviewsAPI.getByTrip(id);
      setReviews(data.reviews || []);
      setReviewStats({ average_rating: data.average_rating, total: data.total, rating_breakdown: data.rating_breakdown });
    } catch (error) {
      toast.error(error.message);
    } finally {
      setSubmittingReview(false);
    }
  };

  const totalPrice = paymentType === 'deposit'
    ? (trip.deposit_price || trip.depositPrice) * guestCount 
    : trip.price * guestCount;
  
  const maxGuests = trip.max_guests || trip.maxGuests;
  const depositPrice = trip.deposit_price || trip.depositPrice;
  const openDates = trip.open_trip_dates || trip.openTripDates || [];

  return (
    <div className="min-h-screen bg-white pt-16">
      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Button
          variant="ghost"
          onClick={() => navigate('/adventures')}
          className="hover:bg-gray-100"
          data-testid="back-button"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Adventures
        </Button>
      </div>

      {/* Image Gallery */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <div className="relative aspect-[16/9] md:aspect-[21/9] rounded-2xl overflow-hidden group">
          <img
            src={trip.images[currentImageIndex]}
            alt={trip.title}
            className="w-full h-full object-cover"
          />
          
          {/* Navigation Arrows */}
          {trip.images.length > 1 && (
            <>
              <button
                onClick={handlePrevImage}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNextImage}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center shadow-lg transition-all"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          {/* Image Counter */}
          <div className="absolute bottom-4 right-4 px-3 py-1 bg-black/60 text-white text-sm rounded-full">
            {currentImageIndex + 1} / {trip.images.length}
          </div>

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 flex space-x-2">
            <button
              onClick={handleFavoriteToggle}
              className="w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center transition-all hover:scale-110"
              data-testid="favorite-button"
            >
              <Heart
                className={`w-5 h-5 ${
                  isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-700'
                }`}
              />
            </button>
            <button className="w-10 h-10 rounded-full bg-white/90 hover:bg-white flex items-center justify-center transition-all hover:scale-110">
              <Share2 className="w-5 h-5 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Thumbnail Images */}
        {trip.images.length > 1 && (
          <div className="flex gap-2 mt-4 overflow-x-auto">
            {trip.images.map((image, index) => (
              <button
                key={index}
                onClick={() => setCurrentImageIndex(index)}
                className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                  currentImageIndex === index ? 'border-[#EB5A7E]' : 'border-transparent hover:border-gray-300'
                }`}
              >
                <img src={image} alt={`${trip.title} ${index + 1}`} className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Title and Rating */}
            <div className="mb-6">
              {trip.featured && (
                <Badge className="mb-3 bg-[#EB5A7E] hover:bg-[#d64566] text-white">
                  Featured
                </Badge>
              )}
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3" data-testid="trip-title">
                {trip.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-gray-600">
                <div className="flex items-center">
                  <MapPin className="w-5 h-5 mr-1" />
                  <span>{trip.location}</span>
                </div>
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400 mr-1" />
                  <span className="font-semibold text-gray-900">{trip.rating}</span>
                  <span className="ml-1">({trip.review_count || trip.reviewCount} reviews)</span>
                </div>
              </div>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <Card>
                <CardContent className="p-4">
                  <CalendarIcon className="w-6 h-6 text-[#EB5A7E] mb-2" />
                  <div className="text-sm text-gray-600">Duration</div>
                  <div className="font-semibold text-gray-900">{trip.duration}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <Users className="w-6 h-6 text-[#EB5A7E] mb-2" />
                  <div className="text-sm text-gray-600">Max Group</div>
                  <div className="font-semibold text-gray-900">{maxGuests} people</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <AlertCircle className="w-6 h-6 text-[#EB5A7E] mb-2" />
                  <div className="text-sm text-gray-600">Difficulty</div>
                  <div className="font-semibold text-gray-900">{trip.difficulty}</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <MapPin className="w-6 h-6 text-[#EB5A7E] mb-2" />
                  <div className="text-sm text-gray-600">Meeting Point</div>
                  <div className="font-semibold text-gray-900 text-xs">{trip.meeting_point || trip.meetingPoint}</div>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="w-full justify-start border-b rounded-none h-auto p-0 bg-transparent">
                <TabsTrigger
                  value="overview"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#EB5A7E] data-[state=active]:bg-transparent"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  value="itinerary"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#EB5A7E] data-[state=active]:bg-transparent"
                >
                  Itinerary
                </TabsTrigger>
                <TabsTrigger
                  value="included"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#EB5A7E] data-[state=active]:bg-transparent"
                >
                  What's Included
                </TabsTrigger>
                <TabsTrigger
                  value="dates"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#EB5A7E] data-[state=active]:bg-transparent"
                >
                  Available Dates
                </TabsTrigger>
                <TabsTrigger
                  value="reviews"
                  className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#EB5A7E] data-[state=active]:bg-transparent"
                  data-testid="reviews-tab"
                >
                  Reviews ({reviewStats.total})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <div className="prose max-w-none">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">About This Adventure</h3>
                  <p className="text-gray-700 leading-relaxed">{trip.description}</p>
                </div>
              </TabsContent>

              <TabsContent value="itinerary" className="mt-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Day by Day Itinerary</h3>
                {trip.itinerary && trip.itinerary.length > 0 ? (
                  <div className="space-y-6">
                    {trip.itinerary.map((day, index) => (
                      <Card key={day.day} className="border-2 hover:border-[#5ABFBB] transition-colors">
                        <CardContent className="p-6">
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#EB5A7E] to-[#F5A623] flex items-center justify-center">
                              <span className="text-white font-bold text-lg">{day.day}</span>
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-bold text-gray-900 mb-2">
                                Day {day.day}: {day.title}
                              </h4>
                              <div className="flex flex-wrap gap-4 mb-4 text-sm">
                                {day.distance && (
                                  <div className="flex items-center text-gray-600">
                                    <span className="text-[#5ABFBB] mr-1">📍</span>
                                    {day.distance}
                                  </div>
                                )}
                                {day.elevation && (
                                  <div className="flex items-center text-gray-600">
                                    <span className="text-[#EB5A7E] mr-1">⛰️</span>
                                    {day.elevation}
                                  </div>
                                )}
                                {day.meals && (
                                  <div className="flex items-center text-gray-600">
                                    <span className="text-[#F5A623] mr-1">🍽️</span>
                                    {day.meals}
                                  </div>
                                )}
                              </div>
                              <div className="space-y-2">
                                {day.activities?.map((activity, actIndex) => (
                                  <div key={actIndex} className="flex items-start">
                                    <CheckCircle className="w-4 h-4 text-[#5ABFBB] mr-2 mt-0.5 flex-shrink-0" />
                                    <span className="text-gray-700 text-sm">{activity}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Detailed itinerary coming soon...
                  </div>
                )}
              </TabsContent>

              <TabsContent value="included" className="mt-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">What's Included</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {trip.included?.map((item, index) => (
                    <div key={index} className="flex items-start">
                      <CheckCircle className="w-5 h-5 text-[#5ABFBB] mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-gray-700">{item}</span>
                    </div>
                  ))}
                </div>
              </TabsContent>

              <TabsContent value="dates" className="mt-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Open Trip Dates</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {openDates.map((date, index) => (
                    <Card 
                      key={index} 
                      className={`border-2 cursor-pointer transition-colors ${
                        selectedDate === date ? 'border-[#EB5A7E] bg-[#EB5A7E]/5' : 'hover:border-[#5ABFBB]'
                      }`}
                      onClick={() => setSelectedDate(date)}
                    >
                      <CardContent className="p-4">
                        <CalendarIcon className="w-5 h-5 text-[#EB5A7E] mb-2" />
                        <div className="font-semibold text-gray-900">
                          {new Date(date).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-900">
                    <strong>Private Trip:</strong> Want to choose your own date? Select "Private Trip" when booking.
                  </p>
                </div>
              </TabsContent>

              {/* Reviews Tab */}
              <TabsContent value="reviews" className="mt-6" data-testid="reviews-section">
                {/* Rating Summary */}
                <div className="flex flex-col md:flex-row gap-8 mb-8 p-6 bg-gray-50 rounded-xl">
                  <div className="text-center md:text-left">
                    <div className="text-5xl font-bold text-gray-900">{reviewStats.average_rating || '0.0'}</div>
                    <div className="flex items-center justify-center md:justify-start mt-2">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`w-5 h-5 ${s <= Math.round(reviewStats.average_rating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'}`} />
                      ))}
                    </div>
                    <p className="text-sm text-gray-500 mt-1">{reviewStats.total} review{reviewStats.total !== 1 ? 's' : ''}</p>
                  </div>
                  <div className="flex-1 space-y-2">
                    {[5,4,3,2,1].map(star => {
                      const count = reviewStats.rating_breakdown[String(star)] || 0;
                      const pct = reviewStats.total > 0 ? (count / reviewStats.total) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <span className="text-sm text-gray-600 w-6">{star}</span>
                          <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                          <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-sm text-gray-500 w-8">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Write Review Form */}
                {isAuthenticated && userBookings.length > 0 && (
                  <div className="mb-8 p-6 border-2 border-dashed border-gray-200 rounded-xl" data-testid="write-review-form">
                    <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                      <MessageSquare className="w-5 h-5 text-[#EB5A7E]" />
                      Write a Review
                    </h4>
                    <div className="flex items-center gap-1 mb-4">
                      {[1,2,3,4,5].map(s => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setReviewRating(s)}
                          onMouseEnter={() => setHoverRating(s)}
                          onMouseLeave={() => setHoverRating(0)}
                          data-testid={`star-rating-${s}`}
                        >
                          <Star className={`w-8 h-8 transition-colors cursor-pointer ${
                            s <= (hoverRating || reviewRating) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300 hover:text-yellow-300'
                          }`} />
                        </button>
                      ))}
                      {reviewRating > 0 && <span className="ml-2 text-sm text-gray-500">{reviewRating}/5</span>}
                    </div>
                    <textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your adventure experience..."
                      className="w-full p-3 border border-gray-200 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-[#EB5A7E]/30 focus:border-[#EB5A7E]"
                      rows={4}
                      data-testid="review-text-input"
                    />
                    <div className="flex justify-end mt-3">
                      <Button
                        onClick={handleReviewSubmit}
                        disabled={submittingReview || !reviewRating || !reviewText.trim()}
                        className="bg-[#EB5A7E] hover:bg-[#d64566] text-white"
                        data-testid="submit-review-btn"
                      >
                        {submittingReview ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                        Submit Review
                      </Button>
                    </div>
                  </div>
                )}

                {/* Review List */}
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.review_id} className="flex gap-4 pb-6 border-b border-gray-100 last:border-0" data-testid={`review-${review.review_id}`}>
                        <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[#EB5A7E] to-[#F5A623] flex items-center justify-center overflow-hidden">
                          {review.user_avatar ? (
                            <img src={review.user_avatar} alt={review.user_name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-white font-bold text-lg">{(review.user_name || '?')[0].toUpperCase()}</span>
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-semibold text-gray-900">{review.user_name}</span>
                            <span className="text-xs text-gray-400">
                              {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5 mb-2">
                            {[1,2,3,4,5].map(s => (
                              <Star key={s} className={`w-4 h-4 ${s <= review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                            ))}
                          </div>
                          <p className="text-gray-700 text-sm leading-relaxed">{review.comment}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="font-medium">No reviews yet</p>
                    <p className="text-sm mt-1">Be the first to share your experience!</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 border-2 shadow-xl">
              <CardContent className="p-6">
                <div className="mb-6">
                  <div className="flex items-baseline justify-between mb-2">
                    <div>
                      <span className="text-3xl font-bold text-gray-900">
                        {trip.currency}{trip.price}
                      </span>
                      <span className="text-gray-600 ml-2">/ person</span>
                    </div>
                  </div>
                  <div className="text-sm text-gray-600">
                    Deposit from <span className="font-semibold text-[#5ABFBB]">{trip.currency}{depositPrice}</span>
                  </div>
                </div>

                <Dialog open={showBookingDialog} onOpenChange={setShowBookingDialog}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full bg-gradient-to-r from-[#EB5A7E] to-[#F5A623] hover:from-[#d64566] hover:to-[#e09316] text-white h-12 text-lg font-semibold mb-3"
                      data-testid="book-now-button"
                    >
                      Book Now
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>Book Your Adventure</DialogTitle>
                      <DialogDescription>
                        Complete your booking for {trip.title}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-6 py-4">
                      {/* Step 1: Trip Options */}
                      {bookingStep === 1 && (
                        <>
                          {/* Trip Type Selection */}
                          <div>
                            <Label className="text-base font-semibold mb-3 block">Trip Type</Label>
                            <RadioGroup value={tripType} onValueChange={setTripType}>
                              <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer">
                                <RadioGroupItem value="open" id="open" />
                                <Label htmlFor="open" className="flex-1 cursor-pointer">
                                  <div className="font-semibold">Open Trip</div>
                                  <div className="text-sm text-gray-600">Join scheduled group with fixed dates</div>
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer mt-2">
                                <RadioGroupItem value="private" id="private" />
                                <Label htmlFor="private" className="flex-1 cursor-pointer">
                                  <div className="font-semibold">Private Trip</div>
                                  <div className="text-sm text-gray-600">Choose your own date and group</div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </div>

                          {/* Date Selection for Open Trip */}
                          {tripType === 'open' && openDates.length > 0 && (
                            <div>
                              <Label className="text-base font-semibold mb-3 block">Select Date</Label>
                              <div className="grid grid-cols-2 gap-2">
                                {openDates.map((date, index) => (
                                  <button
                                    key={index}
                                    onClick={() => setSelectedDate(date)}
                                    className={`p-3 rounded-lg border-2 text-sm transition-all ${
                                      selectedDate === date
                                        ? 'border-[#EB5A7E] bg-[#EB5A7E]/10'
                                        : 'border-gray-200 hover:border-[#EB5A7E]'
                                    }`}
                                  >
                                    {new Date(date).toLocaleDateString('en-US', {
                                      month: 'short',
                                      day: 'numeric',
                                      year: 'numeric'
                                    })}
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Date Selection for Private Trip */}
                          {tripType === 'private' && (
                            <div>
                              <Label className="text-base font-semibold mb-3 block">Choose Your Preferred Date</Label>
                              <Input
                                type="date"
                                value={selectedDate || ''}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                min={new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                                className="w-full p-3 text-base"
                                data-testid="private-date-picker"
                              />
                              <p className="text-xs text-gray-500 mt-1">Private trips can be booked at least 7 days in advance</p>
                            </div>
                          )}

                          {/* Guest Count */}
                          <div>
                            <Label className="text-base font-semibold mb-3 block">Number of Guests</Label>
                            <div className="flex items-center gap-4">
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setGuestCount(Math.max(1, guestCount - 1))}
                                disabled={guestCount <= 1}
                              >
                                <Minus className="w-4 h-4" />
                              </Button>
                              <span className="text-2xl font-bold w-12 text-center">{guestCount}</span>
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={() => setGuestCount(Math.min(maxGuests, guestCount + 1))}
                                disabled={guestCount >= maxGuests}
                              >
                                <Plus className="w-4 h-4" />
                              </Button>
                              <span className="text-sm text-gray-500">Max {maxGuests}</span>
                            </div>
                          </div>

                          {/* Payment Type */}
                          <div>
                            <Label className="text-base font-semibold mb-3 block">Payment Option</Label>
                            <RadioGroup value={paymentType} onValueChange={setPaymentType}>
                              <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer">
                                <RadioGroupItem value="deposit" id="deposit" />
                                <Label htmlFor="deposit" className="flex-1 cursor-pointer">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <div className="font-semibold">Deposit</div>
                                      <div className="text-sm text-gray-600">Pay deposit now, balance in installments</div>
                                    </div>
                                    <div className="text-xl font-bold text-[#5ABFBB]">
                                      {trip.currency}{depositPrice * guestCount}
                                    </div>
                                  </div>
                                  <div className="text-xs text-gray-500 mt-1">
                                    Balance: {trip.currency}{(trip.price - depositPrice) * guestCount} (min RM100/month, full payment 1 month before trip)
                                  </div>
                                </Label>
                              </div>
                              <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer mt-2">
                                <RadioGroupItem value="full" id="full" />
                                <Label htmlFor="full" className="flex-1 cursor-pointer">
                                  <div className="flex justify-between items-center">
                                    <div>
                                      <div className="font-semibold">Full Payment</div>
                                      <div className="text-sm text-gray-600">Pay complete amount now</div>
                                    </div>
                                    <div className="text-xl font-bold text-[#5ABFBB]">
                                      {trip.currency}{trip.price * guestCount}
                                    </div>
                                  </div>
                                </Label>
                              </div>
                            </RadioGroup>
                          </div>

                          <Button
                            onClick={() => setBookingStep(2)}
                            className="w-full bg-[#EB5A7E] hover:bg-[#d64566] text-white h-12"
                            disabled={!selectedDate}
                          >
                            Continue to Participant Details
                          </Button>
                        </>
                      )}

                      {/* Step 2: Participant Details */}
                      {bookingStep === 2 && (
                        <>
                          <div className="text-sm text-gray-600 mb-4">
                            Please fill in details for all {guestCount} participant(s). 
                            If participant is an existing member, enter their Client ID (e.g., SA-000001) to auto-fill.
                          </div>

                          {participants.map((participant, index) => (
                            <div key={index} className="border rounded-lg p-4 mb-4">
                              <h4 className="font-semibold mb-4">
                                Participant {index + 1} {index === 0 && "(You)"}
                              </h4>
                              
                              <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                  <Label>Client ID (if existing member)</Label>
                                  <div className="flex gap-2 mt-1">
                                    <Input
                                      placeholder="SA-XXXXXX"
                                      value={participant.client_id}
                                      onChange={(e) => updateParticipant(index, 'client_id', e.target.value)}
                                    />
                                    <Button
                                      type="button"
                                      variant="outline"
                                      onClick={() => lookupClientId(index, participant.client_id)}
                                    >
                                      Lookup
                                    </Button>
                                  </div>
                                </div>
                                
                                <div>
                                  <Label>Full Name *</Label>
                                  <Input
                                    value={participant.name}
                                    onChange={(e) => updateParticipant(index, 'name', e.target.value)}
                                    required
                                    className="mt-1"
                                  />
                                </div>
                                
                                <div>
                                  <Label>Email *</Label>
                                  <Input
                                    type="email"
                                    value={participant.email}
                                    onChange={(e) => updateParticipant(index, 'email', e.target.value)}
                                    required
                                    className="mt-1"
                                  />
                                </div>
                                
                                <div>
                                  <Label>Phone *</Label>
                                  <Input
                                    value={participant.phone}
                                    onChange={(e) => updateParticipant(index, 'phone', e.target.value)}
                                    placeholder="+60 XX-XXX XXXX"
                                    required
                                    className="mt-1"
                                  />
                                </div>
                                
                                <div>
                                  <Label>NRIC/Passport</Label>
                                  <Input
                                    value={participant.nric}
                                    onChange={(e) => updateParticipant(index, 'nric', e.target.value)}
                                    className="mt-1"
                                  />
                                </div>
                                
                                <div>
                                  <Label>Emergency Contact</Label>
                                  <Input
                                    value={participant.emergency_contact}
                                    onChange={(e) => updateParticipant(index, 'emergency_contact', e.target.value)}
                                    className="mt-1"
                                  />
                                </div>
                                
                                <div>
                                  <Label>Emergency Phone</Label>
                                  <Input
                                    value={participant.emergency_contact_phone}
                                    onChange={(e) => updateParticipant(index, 'emergency_contact_phone', e.target.value)}
                                    className="mt-1"
                                  />
                                </div>
                              </div>
                            </div>
                          ))}

                          {/* Summary */}
                          <div className="p-4 bg-gray-50 rounded-lg">
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-gray-600">Total Trip Amount:</span>
                              <span className="text-xl font-bold text-gray-900">
                                {trip.currency}{trip.price * guestCount}
                              </span>
                            </div>
                            {paymentType === 'deposit' && (
                              <>
                                <div className="flex justify-between items-center text-[#5ABFBB] mb-1">
                                  <span className="font-medium">Deposit (pay now):</span>
                                  <span className="text-lg font-bold">{trip.currency}{depositPrice * guestCount}</span>
                                </div>
                                <div className="flex justify-between items-center text-orange-600 mb-2">
                                  <span className="font-medium">Remaining balance:</span>
                                  <span className="font-bold">{trip.currency}{(trip.price - depositPrice) * guestCount}</span>
                                </div>
                                <p className="text-xs text-gray-600 p-2 bg-blue-50 rounded border border-blue-200">
                                  Balance payable in monthly installments (min RM100/month). Full payment required 1 month before trip date.
                                </p>
                              </>
                            )}
                          </div>

                          <div className="text-xs text-gray-600">
                            By proceeding, you agree to our{' '}
                            <Link to="/terms" className="text-[#EB5A7E] hover:underline">Terms & Conditions</Link>
                          </div>

                          <div className="flex gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => setBookingStep(1)}
                              className="flex-1"
                            >
                              Back
                            </Button>
                            <Button
                              onClick={handleBookingSubmit}
                              disabled={isSubmitting}
                              className="flex-1 bg-gradient-to-r from-[#EB5A7E] to-[#F5A623] hover:from-[#d64566] hover:to-[#e09316] text-white"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                  Processing...
                                </>
                              ) : (
                                'Confirm Booking'
                              )}
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>

                <p className="text-sm text-gray-600 text-center mb-4">
                  Secure your spot today
                </p>

                <div className="space-y-3 pt-4 border-t">
                  <div className="flex items-start">
                    <AlertCircle className="w-5 h-5 text-orange-500 mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">All bookings are non-refundable per <Link to="/terms" className="text-[#EB5A7E] underline">T&C</Link></span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-[#5ABFBB] mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Monthly installment available (min RM100/month)</span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-[#5ABFBB] mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">
                      {trip.has_insurance !== false ? 'Licensed guides & full insurance included' : 'Licensed & professional guides (insurance not included)'}
                    </span>
                  </div>
                  <div className="flex items-start">
                    <CheckCircle className="w-5 h-5 text-[#5ABFBB] mr-2 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-gray-700">Full payment required 1 month before trip</span>
                  </div>
                </div>

                {/* WhatsApp Support */}
                <div className="mt-4 pt-4 border-t">
                  <a 
                    href="https://wa.me/601170001232" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 w-full p-3 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
                  >
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                    </svg>
                    <span className="font-medium">Chat with us on WhatsApp</span>
                  </a>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TripDetail;
