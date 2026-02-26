// Mock data for Seeker Adventure platform

export const adventureTrips = [
  {
    id: '1',
    title: 'Mount Merbabu & Mount Prau Expedition',
    location: 'Central Java, Indonesia',
    activityType: 'hiking',
    duration: '5D4N',
    difficulty: 'Moderate',
    price: 899,
    depositPrice: 50,
    currency: 'RM',
    rating: 4.9,
    reviewCount: 127,
    images: [
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
      'https://images.pexels.com/photos/4763809/pexels-photo-4763809.jpeg',
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75',
      'https://images.unsplash.com/photo-1568736333626-be878c584b98'
    ],
    maxGuests: 12,
    tripType: 'both',
    openTripDates: [
      '2025-04-03',
      '2025-04-24',
      '2025-05-01',
      '2025-05-28',
      '2025-08-07'
    ],
    included: [
      'Licensed mountain guides',
      'Group porters for shared equipment',
      'National park permits & hiking insurance',
      'Tents (1 tent for 3 people)',
      'All meals & snacks during the hike',
      'Transportation from YIA Airport',
      'Post-hike hotel accommodation',
      'Group photographer'
    ],
    itinerary: [
      {
        day: 1,
        title: 'Arrival & Journey to Base Camp',
        activities: [
          'Pick up from Yogyakarta International Airport (YIA)',
          'Drive to Selo Village (3 hours)',
          'Meet the team & equipment check',
          'Light lunch at local warung',
          'Trek to Merbabu Base Camp (2-3 hours)',
          'Set up camp & orientation briefing',
          'Dinner and rest'
        ],
        meals: 'Lunch, Dinner',
        accommodation: 'Mountain tent camping',
        distance: '5km trek',
        elevation: '2,400m'
      },
      {
        day: 2,
        title: 'Summit Mount Merbabu',
        activities: [
          'Wake up at 2:00 AM',
          'Light breakfast & preparation',
          'Start summit push at 3:00 AM',
          'Reach Merbabu Summit (3,145m) for sunrise',
          'Explore crater & photo session',
          'Descend back to base camp',
          'Rest and lunch',
          'Afternoon: Trek to Prau base area',
          'Set up camp & enjoy sunset views',
          'Dinner and stargazing'
        ],
        meals: 'Breakfast, Lunch, Dinner',
        accommodation: 'Mountain tent camping',
        distance: '12km trek',
        elevation: '3,145m summit'
      },
      {
        day: 3,
        title: 'Mount Prau Sunrise & Descent',
        activities: [
          'Wake up at 4:00 AM',
          'Light breakfast',
          'Trek to Prau Summit (2,565m)',
          'Witness spectacular 360° sunrise views',
          'Photography session at the famous Prau meadow',
          'Return to camp for full breakfast',
          'Pack up and start descent',
          'Lunch at checkpoint',
          'Arrive at pickup point',
          'Transfer to hotel in Yogyakarta'
        ],
        meals: 'Breakfast, Lunch, Dinner',
        accommodation: 'Hotel in Yogyakarta',
        distance: '8km trek',
        elevation: '2,565m summit'
      },
      {
        day: 4,
        title: 'Rest & Cultural Experience',
        activities: [
          'Free breakfast at hotel',
          'Morning: Rest and recovery',
          'Optional: Visit Borobudur Temple',
          'Lunch at local restaurant',
          'Afternoon: Explore Malioboro Street',
          'Traditional Javanese dinner',
          'Return to hotel'
        ],
        meals: 'Breakfast, Lunch, Dinner',
        accommodation: 'Hotel in Yogyakarta',
        distance: 'Free day',
        elevation: 'Sea level'
      },
      {
        day: 5,
        title: 'Departure',
        activities: [
          'Breakfast at hotel',
          'Check out',
          'Last minute shopping (optional)',
          'Transfer to Yogyakarta Airport',
          'End of adventure - Safe travels!'
        ],
        meals: 'Breakfast',
        accommodation: 'N/A',
        distance: 'Transfer only',
        elevation: 'N/A'
      }
    ],
    description: 'Conquer two magnificent peaks in Central Java. This all-inclusive expedition takes you through stunning mountain landscapes with experienced guides.',
    meetingPoint: 'Yogyakarta International Airport (YIA)',
    featured: true
  },
  {
    id: '2',
    title: 'Mount Rinjani Summit Trek',
    location: 'Lombok, Indonesia',
    activityType: 'hiking',
    duration: '4D3N',
    difficulty: 'Challenging',
    price: 750,
    depositPrice: 50,
    currency: 'RM',
    rating: 4.8,
    reviewCount: 98,
    images: [
      'https://images.unsplash.com/photo-1501555088652-021faa106b9b',
      'https://images.pexels.com/photos/5653212/pexels-photo-5653212.jpeg',
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75'
    ],
    maxGuests: 10,
    tripType: 'both',
    openTripDates: [
      '2025-04-10',
      '2025-05-15',
      '2025-06-20',
      '2025-07-25'
    ],
    included: [
      'Experienced trekking guides',
      'Porter services',
      'Camping equipment',
      'All meals during trek',
      'Park entrance fees',
      'Transportation'
    ],
    description: 'Trek to the summit of Mount Rinjani, one of Indonesia\'s most iconic volcanoes. Experience breathtaking crater lake views.',
    meetingPoint: 'Lombok International Airport',
    featured: true
  },
  {
    id: '3',
    title: 'Komodo Island Diving Expedition',
    location: 'Komodo National Park, Indonesia',
    activityType: 'diving',
    duration: '4D3N',
    difficulty: 'Intermediate',
    price: 1200,
    depositPrice: 100,
    currency: 'RM',
    rating: 5.0,
    reviewCount: 156,
    images: [
      'https://images.unsplash.com/photo-1517627043994-b991abb62fc8',
      'https://images.unsplash.com/photo-1682687982167-d7fb3ed8541d',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b'
    ],
    maxGuests: 8,
    tripType: 'both',
    openTripDates: [
      '2025-05-05',
      '2025-06-10',
      '2025-07-15',
      '2025-08-20'
    ],
    included: [
      'Certified dive masters',
      '10 dives',
      'Full diving equipment',
      'Liveaboard accommodation',
      'All meals',
      'Marine park fees',
      'Airport transfers'
    ],
    description: 'Explore world-class diving sites in Komodo National Park. Encounter manta rays, sharks, and vibrant coral reefs.',
    meetingPoint: 'Labuan Bajo Airport',
    featured: true
  },
  {
    id: '4',
    title: 'Raja Ampat Kayaking Adventure',
    location: 'Raja Ampat, West Papua',
    activityType: 'kayaking',
    duration: '6D5N',
    difficulty: 'Moderate',
    price: 1350,
    depositPrice: 100,
    currency: 'RM',
    rating: 4.9,
    reviewCount: 82,
    images: [
      'https://images.unsplash.com/photo-1588472235276-7638965471e2',
      'https://images.unsplash.com/photo-1620903669944-de50fbe78210',
      'https://images.unsplash.com/photo-1576176539998-0237d1ac6a85'
    ],
    maxGuests: 12,
    tripType: 'both',
    openTripDates: [
      '2025-06-01',
      '2025-07-10',
      '2025-08-15',
      '2025-09-20'
    ],
    included: [
      'Expert kayak guides',
      'Kayaking equipment',
      'Snorkeling gear',
      'Island hopping tours',
      'Camping equipment',
      'All meals',
      'Boat transfers'
    ],
    description: 'Paddle through the pristine waters of Raja Ampat, exploring hidden lagoons and remote islands.',
    meetingPoint: 'Sorong Airport',
    featured: false
  },
  {
    id: '5',
    title: 'Bromo Sunrise Camping Trek',
    location: 'East Java, Indonesia',
    activityType: 'camping',
    duration: '3D2N',
    difficulty: 'Easy',
    price: 450,
    depositPrice: 50,
    currency: 'RM',
    rating: 4.7,
    reviewCount: 203,
    images: [
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75',
      'https://images.pexels.com/photos/4484242/pexels-photo-4484242.jpeg',
      'https://images.unsplash.com/photo-1576176539998-0237d1ac6a85'
    ],
    maxGuests: 15,
    tripType: 'both',
    openTripDates: [
      '2025-04-15',
      '2025-05-20',
      '2025-06-25',
      '2025-07-30'
    ],
    included: [
      'Camping equipment',
      'Local guides',
      'Meals during trek',
      'Jeep to sunrise viewpoint',
      'Park entrance fees',
      'Transportation from Surabaya'
    ],
    description: 'Experience the iconic Mount Bromo sunrise from a camping perspective. Perfect for beginners.',
    meetingPoint: 'Surabaya Airport',
    featured: false
  },
  {
    id: '6',
    title: 'Bali Waterfall Canyoning',
    location: 'Bali, Indonesia',
    activityType: 'canyoning',
    duration: '1D',
    difficulty: 'Moderate',
    price: 280,
    depositPrice: 30,
    currency: 'RM',
    rating: 4.8,
    reviewCount: 145,
    images: [
      'https://images.unsplash.com/photo-1528543606781-2f6e6857f318',
      'https://images.pexels.com/photos/33448068/pexels-photo-33448068.jpeg',
      'https://images.unsplash.com/photo-1568736333626-be878c584b98'
    ],
    maxGuests: 8,
    tripType: 'both',
    openTripDates: [
      '2025-04-05',
      '2025-04-12',
      '2025-04-19',
      '2025-04-26'
    ],
    included: [
      'Professional canyoning guides',
      'Safety equipment',
      'Lunch',
      'Transportation',
      'Insurance'
    ],
    description: 'Rappel down stunning waterfalls and navigate natural water slides in Bali\'s hidden canyons.',
    meetingPoint: 'Ubud Center',
    featured: false
  },
  {
    id: '7',
    title: 'Sumatra Jungle Trekking',
    location: 'Sumatra, Indonesia',
    activityType: 'hiking',
    duration: '5D4N',
    difficulty: 'Challenging',
    price: 980,
    depositPrice: 80,
    currency: 'RM',
    rating: 4.9,
    reviewCount: 67,
    images: [
      'https://images.unsplash.com/photo-1501555088652-021faa106b9b',
      'https://images.pexels.com/photos/4763809/pexels-photo-4763809.jpeg',
      'https://images.unsplash.com/photo-1568736333626-be878c584b98'
    ],
    maxGuests: 10,
    tripType: 'both',
    openTripDates: [
      '2025-05-10',
      '2025-06-15',
      '2025-07-20'
    ],
    included: [
      'Jungle guides',
      'Camping equipment',
      'All meals',
      'Orangutan viewing permits',
      'Transportation',
      'Porter services'
    ],
    description: 'Trek through pristine rainforest and encounter wild orangutans in their natural habitat.',
    meetingPoint: 'Medan Airport',
    featured: false
  },
  {
    id: '8',
    title: 'Paragliding Bali Adventure',
    location: 'Bali, Indonesia',
    activityType: 'paragliding',
    duration: '1D',
    difficulty: 'Easy',
    price: 350,
    depositPrice: 50,
    currency: 'RM',
    rating: 5.0,
    reviewCount: 189,
    images: [
      'https://images.unsplash.com/photo-1618083707368-b3823daa2626',
      'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b',
      'https://images.unsplash.com/photo-1510312305653-8ed496efae75'
    ],
    maxGuests: 6,
    tripType: 'both',
    openTripDates: [
      '2025-04-08',
      '2025-04-15',
      '2025-04-22',
      '2025-04-29'
    ],
    included: [
      'Certified tandem pilot',
      'All equipment',
      'Photo & video package',
      'Insurance',
      'Hotel pickup'
    ],
    description: 'Soar above Bali\'s stunning coastline with experienced tandem pilots. No experience needed!',
    meetingPoint: 'Hotel Pickup (Bali)',
    featured: false
  }
];

export const activityTypes = [
  { id: 'all', name: 'All Adventures', icon: 'compass' },
  { id: 'hiking', name: 'Hiking', icon: 'mountain' },
  { id: 'camping', name: 'Camping', icon: 'tent' },
  { id: 'diving', name: 'Diving', icon: 'waves' },
  { id: 'kayaking', name: 'Kayaking', icon: 'ship' },
  { id: 'canyoning', name: 'Canyoning', icon: 'droplets' },
  { id: 'paragliding', name: 'Paragliding', icon: 'plane' }
];

export const testimonials = [
  {
    id: 1,
    name: 'Sarah Johnson',
    country: 'Malaysia',
    rating: 5,
    comment: 'The Merbabu expedition was life-changing! Professional guides, stunning views, and well-organized.',
    tripId: '1',
    date: '2025-02-15'
  },
  {
    id: 2,
    name: 'Ahmad Rizal',
    country: 'Singapore',
    rating: 5,
    comment: 'Best diving experience ever in Komodo! The team was amazing and safety was top priority.',
    tripId: '3',
    date: '2025-02-10'
  },
  {
    id: 3,
    name: 'Emily Chen',
    country: 'Australia',
    rating: 5,
    comment: 'Raja Ampat kayaking was incredible. Worth every penny! Highly recommend Seeker Adventure.',
    tripId: '4',
    date: '2025-01-28'
  }
];

export const mockUser = {
  id: 'user1',
  name: 'Guest User',
  email: 'guest@example.com',
  isAuthenticated: false
};

export const mockBookings = [];
