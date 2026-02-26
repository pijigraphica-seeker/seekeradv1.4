import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import TripCard from '../components/TripCard';
import { activityTypes } from '../mock/mockData';
import { tripsAPI } from '../services/api';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Badge } from '../components/ui/badge';
import { Search, SlidersHorizontal, X, Mountain, Tent, Ship, Waves, Droplets, Plane, Compass } from 'lucide-react';

const Adventures = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedActivity, setSelectedActivity] = useState(searchParams.get('activity') || 'all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [showFilters, setShowFilters] = useState(false);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  const iconMap = {
    compass: Compass,
    mountain: Mountain,
    tent: Tent,
    waves: Waves,
    ship: Ship,
    droplets: Droplets,
    plane: Plane
  };

  useEffect(() => {
    const fetchTrips = async () => {
      setLoading(true);
      try {
        const params = {};
        if (selectedActivity !== 'all') params.activity_type = selectedActivity;
        if (selectedDifficulty !== 'all') params.difficulty = selectedDifficulty;
        if (searchQuery) params.search = searchQuery;
        params.sort_by = sortBy;
        params.limit = 50;

        const data = await tripsAPI.getAll(params);
        setTrips(data.trips);
        setTotal(data.total);
      } catch (error) {
        console.error('Failed to fetch trips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [selectedActivity, selectedDifficulty, sortBy, searchQuery]);

  const handleActivityChange = (activityId) => {
    setSelectedActivity(activityId);
    if (activityId !== 'all') {
      setSearchParams({ activity: activityId });
    } else {
      setSearchParams({});
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedActivity('all');
    setSelectedDifficulty('all');
    setSortBy('created_at');
    setSearchParams({});
  };

  const hasActiveFilters = searchQuery || selectedActivity !== 'all' || selectedDifficulty !== 'all';

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      {/* Header */}
      <div className="bg-white border-b sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">
            Discover Adventures
          </h1>

          {/* Search and Filter Bar */}
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <Input
                placeholder="Search by destination or activity..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
                data-testid="search-input"
              />
            </div>

            {/* Filter Button */}
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="h-12 md:w-auto w-full border-2 hover:border-[#EB5A7E]"
              data-testid="filters-button"
            >
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              Filters
              {hasActiveFilters && (
                <Badge className="ml-2 bg-[#EB5A7E]">Active</Badge>
              )}
            </Button>
          </div>

          {/* Activity Type Pills */}
          <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
            {activityTypes.map((activity) => {
              const Icon = iconMap[activity.icon];
              return (
                <button
                  key={activity.id}
                  onClick={() => handleActivityChange(activity.id)}
                  data-testid={`activity-${activity.id}`}
                  className={`flex items-center px-4 py-2 rounded-full border-2 transition-all whitespace-nowrap ${
                    selectedActivity === activity.id
                      ? 'bg-[#EB5A7E] border-[#EB5A7E] text-white'
                      : 'bg-white border-gray-200 text-gray-700 hover:border-[#EB5A7E]'
                  }`}
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {activity.name}
                </button>
              );
            })}
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg border">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Difficulty Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Difficulty Level
                  </label>
                  <Select value={selectedDifficulty} onValueChange={setSelectedDifficulty}>
                    <SelectTrigger data-testid="difficulty-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Levels</SelectItem>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Moderate">Moderate</SelectItem>
                      <SelectItem value="Challenging">Challenging</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sort By
                  </label>
                  <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger data-testid="sort-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created_at">Latest</SelectItem>
                      <SelectItem value="price_asc">Price: Low to High</SelectItem>
                      <SelectItem value="price_desc">Price: High to Low</SelectItem>
                      <SelectItem value="rating">Highest Rated</SelectItem>
                      <SelectItem value="title">Name</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Clear Filters */}
                <div className="flex items-end">
                  <Button
                    variant="outline"
                    onClick={clearFilters}
                    disabled={!hasActiveFilters}
                    className="w-full"
                    data-testid="clear-filters"
                  >
                    <X className="w-4 h-4 mr-2" />
                    Clear Filters
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Results Count */}
        <div className="mb-6">
          <p className="text-gray-600">
            <span className="font-semibold text-gray-900">{total}</span> adventures found
          </p>
        </div>

        {/* Trip Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-2xl h-64"></div>
                <div className="mt-3 h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="mt-2 h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : trips.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="trips-grid">
            {trips.map((trip) => (
              <TripCard key={trip.trip_id} trip={trip} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="w-24 h-24 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Search className="w-12 h-12 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No adventures found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters or search terms</p>
            <Button onClick={clearFilters} className="bg-[#EB5A7E] hover:bg-[#d64566] text-white">
              Clear All Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Adventures;
