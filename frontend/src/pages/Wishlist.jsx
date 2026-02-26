import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { useAuth } from '../context/AuthContext';
import { wishlistAPI } from '../services/api';
import { toast } from 'sonner';
import { Heart, MapPin, Star, Trash2 } from 'lucide-react';

const Wishlist = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/profile');
      return;
    }

    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated, authLoading, navigate]);

  const fetchWishlist = async () => {
    try {
      const data = await wishlistAPI.getAll();
      setWishlist(data.wishlist || []);
    } catch (error) {
      console.error('Failed to fetch wishlist:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (tripId) => {
    try {
      await wishlistAPI.remove(tripId);
      setWishlist(wishlist.filter(item => item.trip_id !== tripId));
      toast.success('Removed from wishlist');
    } catch (error) {
      toast.error('Failed to remove from wishlist');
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
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Wishlist</h1>

        {wishlist.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <Heart className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Your wishlist is empty</h3>
              <p className="text-gray-600 mb-6">
                Save your favorite adventures to book them later
              </p>
              <Link to="/adventures">
                <Button className="bg-[#EB5A7E] hover:bg-[#d64566]">
                  Explore Adventures
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlist.map((item) => (
              <Card key={item.wishlist_id} className="overflow-hidden group">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={item.trip_image || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b'}
                    alt={item.trip_title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={() => handleRemove(item.trip_id)}
                    className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 hover:bg-white flex items-center justify-center transition-all hover:scale-110"
                    data-testid={`remove-wishlist-${item.trip_id}`}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </button>
                </div>
                <CardContent className="p-4">
                  <div className="flex items-center text-sm text-gray-600 mb-2">
                    <MapPin className="w-4 h-4 mr-1" />
                    {item.trip_location}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-3 line-clamp-2">
                    {item.trip_title}
                  </h3>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xl font-bold text-gray-900">RM{item.trip_price}</span>
                      <span className="text-sm text-gray-500 ml-1">/ person</span>
                    </div>
                    <Link to={`/trip/${item.trip_id}`}>
                      <Button className="bg-[#EB5A7E] hover:bg-[#d64566]">
                        View Trip
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Wishlist;
