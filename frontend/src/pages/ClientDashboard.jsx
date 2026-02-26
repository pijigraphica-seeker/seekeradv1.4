import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI, wishlistAPI } from '../services/api';
import { 
  Calendar, 
  CreditCard, 
  Heart, 
  User, 
  Clock, 
  CheckCircle, 
  MapPin,
  ArrowRight,
  Mountain
} from 'lucide-react';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    upcomingTrips: 0,
    completedTrips: 0,
    wishlistCount: 0
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/profile');
      return;
    }

    if (isAuthenticated) {
      fetchData();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const fetchData = async () => {
    try {
      const [bookingsData, wishlistData] = await Promise.all([
        bookingsAPI.getMyBookings({ limit: 5 }),
        wishlistAPI.getAll()
      ]);

      setBookings(bookingsData.bookings);
      setWishlist(wishlistData.wishlist || []);
      
      const upcoming = bookingsData.bookings.filter(b => 
        ['pending', 'confirmed'].includes(b.booking_status)
      ).length;
      const completed = bookingsData.bookings.filter(b => 
        b.booking_status === 'completed'
      ).length;

      setStats({
        totalBookings: bookingsData.total,
        upcomingTrips: upcoming,
        completedTrips: completed,
        wishlistCount: (wishlistData.wishlist || []).length
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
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
    <div className="min-h-screen bg-gray-50 pt-16">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="text-gray-600">
            Client ID: <span className="font-semibold text-[#5ABFBB]">{user?.client_id}</span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Bookings</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.totalBookings}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#EB5A7E]/10 flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-[#EB5A7E]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Upcoming Trips</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.upcomingTrips}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-[#5ABFBB]/10 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-[#5ABFBB]" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Completed</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.completedTrips}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Wishlist</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.wishlistCount}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                  <Heart className="w-6 h-6 text-red-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Recent Bookings</CardTitle>
                <Link to="/bookings">
                  <Button variant="ghost" size="sm">
                    View All <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {bookings.length === 0 ? (
                  <div className="text-center py-8">
                    <Mountain className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 mb-4">No bookings yet</p>
                    <Link to="/adventures">
                      <Button className="bg-[#EB5A7E] hover:bg-[#d64566]">
                        Explore Adventures
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {bookings.map((booking) => (
                      <Link 
                        key={booking.booking_id} 
                        to={`/bookings/${booking.booking_id}`}
                        className="block"
                      >
                        <div className="flex items-center gap-4 p-4 rounded-lg border hover:border-[#EB5A7E] transition-colors">
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0">
                            <img 
                              src={booking.trip_image || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b'} 
                              alt={booking.trip_title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-gray-900 truncate">
                              {booking.trip_title}
                            </h4>
                            <div className="flex items-center gap-3 text-sm text-gray-600 mt-1">
                              <span className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                {new Date(booking.start_date).toLocaleDateString()}
                              </span>
                              <span>{booking.guests} guests</span>
                            </div>
                          </div>
                          <div className="text-right flex flex-col items-end gap-1">
                            <Badge className={
                              booking.booking_status === 'confirmed' ? 'bg-green-100 text-green-800' :
                              booking.booking_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                              booking.booking_status === 'cancelled' ? 'bg-red-100 text-red-800' :
                              'bg-blue-100 text-blue-800'
                            }>
                              {booking.booking_status}
                            </Badge>
                            <div className="text-sm font-semibold text-gray-900">
                              {booking.currency}{booking.paid_amount || 0} paid
                            </div>
                            {booking.remaining_amount > 0 && booking.booking_status !== 'cancelled' && (
                              <Button size="sm" className="bg-[#EB5A7E] hover:bg-[#d64566] text-white text-xs h-7 px-3" data-testid={`pay-btn-${booking.booking_id}`}>
                                <CreditCard className="w-3 h-3 mr-1" /> Pay {booking.currency}{booking.remaining_amount}
                              </Button>
                            )}
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Card */}
            <Card>
              <CardHeader>
                <CardTitle>Your Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#EB5A7E] to-[#F5A623] flex items-center justify-center overflow-hidden">
                    {user?.avatar ? (
                      <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-white" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{user?.name}</h4>
                    <p className="text-sm text-gray-600">{user?.email}</p>
                  </div>
                </div>
                
                {(!user?.phone || !user?.nric || !user?.emergency_contact) && (
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200 mb-4">
                    <p className="text-sm text-yellow-800">
                      Complete your profile for faster booking
                    </p>
                  </div>
                )}
                
                <Link to="/profile">
                  <Button variant="outline" className="w-full">
                    Edit Profile
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Wishlist Preview */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Wishlist</CardTitle>
                <Link to="/wishlist">
                  <Button variant="ghost" size="sm">
                    View All
                  </Button>
                </Link>
              </CardHeader>
              <CardContent>
                {wishlist.length === 0 ? (
                  <div className="text-center py-4">
                    <Heart className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">No saved trips yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {wishlist.slice(0, 3).map((item) => (
                      <Link 
                        key={item.wishlist_id} 
                        to={`/trip/${item.trip_id}`}
                        className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors"
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img 
                            src={item.trip_image || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b'} 
                            alt={item.trip_title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h5 className="text-sm font-medium text-gray-900 truncate">
                            {item.trip_title}
                          </h5>
                          <p className="text-xs text-gray-600">
                            {item.trip_location}
                          </p>
                        </div>
                        <span className="text-sm font-semibold text-[#EB5A7E]">
                          RM{item.trip_price}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Link to="/adventures">
                  <Button className="w-full bg-[#EB5A7E] hover:bg-[#d64566]">
                    <Mountain className="w-4 h-4 mr-2" />
                    Explore Adventures
                  </Button>
                </Link>
                <Link to="/bookings">
                  <Button variant="outline" className="w-full">
                    <CreditCard className="w-4 h-4 mr-2" />
                    View Payments
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;
