import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import TripCard from '../components/TripCard';
import AirbnbSearchBar from '../components/AirbnbSearchBar';
import { activityTypes, testimonials } from '../mock/mockData';
import { tripsAPI, contentAPI } from '../services/api';
import { Mountain, Tent, Ship, Waves, Droplets, Plane, Compass, Star, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Home = () => {
  const navigate = useNavigate();
  const [featuredTrips, setFeaturedTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [content, setContent] = useState(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const [data, contentData] = await Promise.all([
          tripsAPI.getAll({ featured: true, limit: 6 }),
          contentAPI.getAll().catch(() => null)
        ]);
        setFeaturedTrips(data.trips);
        if (contentData) setContent(contentData);
      } catch (error) {
        console.error('Failed to fetch trips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const iconMap = {
    compass: Compass,
    mountain: Mountain,
    tent: Tent,
    waves: Waves,
    ship: Ship,
    droplets: Droplets,
    plane: Plane
  };

  const handleSearch = (searchData) => {
    navigate('/adventures');
  };

  return (
    <div className="min-h-screen bg-white" style={{ isolation: 'isolate' }}>
      {/* Hero Section */}
      <section className="relative bg-white pt-20 md:pt-24 pb-8 md:pb-12 px-4" data-testid="hero-section">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-6 md:mb-8">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-3 md:mb-4">
              {content?.hero?.title || <>Find your next <span className="text-[#EB5A7E]">adventure</span></>}
            </h1>
            <p className="text-base md:text-lg text-gray-600">
              {content?.hero?.subtitle || 'Discover unique outdoor experiences across Indonesia'}
            </p>
          </div>
          <div className="mb-6 md:mb-8">
            <AirbnbSearchBar onSearch={handleSearch} />
          </div>
        </div>
      </section>

      {/* Hero Images */}
      <section className="bg-white px-4 pb-10 hidden sm:block overflow-hidden" data-testid="hero-images">
        <div className="max-w-7xl mx-auto overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-[300px] md:h-[400px] overflow-hidden">
            <div className="relative rounded-2xl md:rounded-3xl overflow-hidden h-full min-h-0">
              <img
                src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b"
                alt="Mountain Adventure"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-4 md:bottom-6 left-4 md:left-6 text-white">
                <h3 className="text-lg md:text-2xl font-bold mb-1">Mountain Trekking</h3>
                <p className="text-sm md:text-base text-white/90">Explore peaks & valleys</p>
              </div>
            </div>
            <div className="hidden md:grid grid-rows-2 gap-4 h-full min-h-0 overflow-hidden">
              <div className="relative rounded-3xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1517627043994-b991abb62fc8"
                  alt="Diving"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold mb-1">Diving</h3>
                  <p className="text-sm text-white/90">Underwater wonders</p>
                </div>
              </div>
              <div className="relative rounded-3xl overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1588472235276-7638965471e2"
                  alt="Kayaking"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 left-4 text-white">
                  <h3 className="text-xl font-bold mb-1">Kayaking</h3>
                  <p className="text-sm text-white/90">Paddle pristine waters</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Activity Types */}
      <section className="bg-white py-8 md:py-12 px-4 border-t border-gray-100" data-testid="activity-types">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-4 md:mb-6">Browse by activity</h2>

          {/* Mobile: Horizontal scroll */}
          <div className="md:hidden flex gap-3 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
            {activityTypes.map((activity) => {
              const Icon = iconMap[activity.icon];
              return (
                <Link key={activity.id} to={`/adventures?activity=${activity.id}`} className="flex-shrink-0">
                  <div className="flex flex-col items-center p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-all min-w-[80px]">
                    <div className="w-8 h-8 mb-1 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-[#EB5A7E]" />
                    </div>
                    <span className="text-xs font-medium text-gray-700 text-center whitespace-nowrap">{activity.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Desktop: Grid */}
          <div className="hidden md:grid md:grid-cols-4 lg:grid-cols-7 gap-4">
            {activityTypes.map((activity) => {
              const Icon = iconMap[activity.icon];
              return (
                <Link key={activity.id} to={`/adventures?activity=${activity.id}`} className="group">
                  <div className="flex flex-col items-center p-4 rounded-2xl hover:bg-gray-50 transition-all border border-transparent hover:border-gray-200 hover:shadow-md">
                    <div className="w-10 h-10 mb-2 flex items-center justify-center">
                      <Icon className="w-6 h-6 text-gray-700 group-hover:text-[#EB5A7E] transition-colors" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 text-center">{activity.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Trips */}
      <section className="bg-white py-8 md:py-16 px-4" data-testid="featured-trips">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 md:mb-8">
            <h2 className="text-xl md:text-2xl font-semibold text-gray-900 mb-1 md:mb-2">Popular adventures</h2>
            <p className="text-sm md:text-base text-gray-600">Hand-picked experiences loved by adventurers</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {loading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="bg-gray-200 rounded-2xl h-48 md:h-64"></div>
                  <div className="mt-3 h-4 bg-gray-200 rounded w-3/4"></div>
                  <div className="mt-2 h-4 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))
            ) : (
              featuredTrips.map((trip) => (
                <TripCard key={trip.trip_id} trip={trip} />
              ))
            )}
          </div>

          <div className="text-center mt-10">
            <Link to="/adventures">
              <Button variant="outline" className="rounded-full px-6 py-6 border-2 border-gray-900 text-gray-900 hover:bg-gray-50 font-semibold">
                Show all adventures
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="bg-gray-50 py-16 px-4" data-testid="why-choose-us">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-semibold text-gray-900 mb-10 text-center">Why book with Seeker Adventure</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            <div className="text-center">
              <div className="w-12 h-12 mb-4 flex items-center justify-center mx-auto">
                <CheckCircle className="w-10 h-10 text-[#5ABFBB]" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{content?.features?.feature_1_title || 'Licensed & Professional'}</h3>
              <p className="text-gray-600">{content?.features?.feature_1_text || 'Professional guides, permits, and certified adventure operators for your safety.'}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mb-4 flex items-center justify-center mx-auto">
                <Star className="w-10 h-10 text-[#F5A623]" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{content?.features?.feature_2_title || 'Expert Local Guides'}</h3>
              <p className="text-gray-600">{content?.features?.feature_2_text || 'Certified guides who know every trail, dive site, and hidden gem intimately.'}</p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 mb-4 flex items-center justify-center mx-auto">
                <Mountain className="w-10 h-10 text-[#EB5A7E]" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{content?.features?.feature_3_title || 'Flexible Booking'}</h3>
              <p className="text-gray-600">{content?.features?.feature_3_text || 'Open trips or private trips on your schedule. Deposit or full payment options available.'}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white py-16 px-4" data-testid="testimonials">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-2xl font-semibold text-gray-900 mb-8">Guest reviews</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="p-6 rounded-2xl border border-gray-200 hover:shadow-lg transition-shadow">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 text-gray-900 fill-gray-900" />
                  ))}
                </div>
                <p className="text-gray-700 mb-4">{testimonial.comment}</p>
                <div>
                  <p className="font-semibold text-gray-900">{testimonial.name}</p>
                  <p className="text-sm text-gray-500">{testimonial.country}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-[#EB5A7E] py-20 px-4" data-testid="cta-section">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready for your next adventure?</h2>
          <p className="text-xl text-white/90 mb-8">Join thousands who have discovered Indonesia's hidden gems with us.</p>
          <Link to="/adventures">
            <Button className="bg-white text-[#EB5A7E] hover:bg-gray-100 px-8 py-6 text-lg font-semibold rounded-full shadow-xl hover:shadow-2xl transform hover:scale-105 transition-all">
              Explore adventures
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
