import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Mountain, Users, Award, MapPin } from 'lucide-react';
import { contentAPI } from '../services/api';

const About = () => {
  const [content, setContent] = useState(null);

  useEffect(() => {
    contentAPI.getSection('about').then(setContent).catch(() => {});
  }, []);

  const title = content?.title || 'About Seeker Adventure';
  const story = content?.story || 'Seeker Adventure was born from a passion for exploring the great outdoors. We believe that adventure travel should be accessible, safe, and unforgettable.';
  const mission = content?.mission || 'To connect adventure seekers with the most breathtaking destinations and experienced guides across Southeast Asia.';
  const vision = content?.vision || 'To be the leading adventure travel platform in Southeast Asia, making extraordinary experiences accessible to everyone.';
  const whyChooseUs = content?.why_choose_us || 'With years of experience and a network of certified guides, we ensure every trip is safe, well-organized, and truly memorable.';

  return (
    <div className="min-h-screen bg-white pt-16" data-testid="about-page">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.unsplash.com/photo-1501555088652-021faa106b9b"
            alt="About Us"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 text-center px-4">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4" data-testid="about-title">{title}</h1>
          <p className="text-lg text-white/90 max-w-2xl mx-auto" data-testid="about-story">{story}</p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4" data-testid="about-mission-title">Our Mission</h2>
              <p className="text-base text-gray-700 leading-relaxed" data-testid="about-mission">{mission}</p>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4" data-testid="about-vision-title">Our Vision</h2>
              <p className="text-base text-gray-700 leading-relaxed" data-testid="about-vision">{vision}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Why Choose Us</h2>
          <p className="text-base text-gray-700 leading-relaxed max-w-2xl mx-auto" data-testid="about-why-choose">{whyChooseUs}</p>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { icon: Mountain, value: '50+', label: 'Adventures', color: 'text-[#EB5A7E]', bg: 'bg-[#EB5A7E]/10' },
              { icon: Users, value: '5000+', label: 'Happy Adventurers', color: 'text-[#5ABFBB]', bg: 'bg-[#5ABFBB]/10' },
              { icon: Award, value: '10+', label: 'Years Experience', color: 'text-[#F5A623]', bg: 'bg-[#F5A623]/10' },
              { icon: MapPin, value: '25+', label: 'Destinations', color: 'text-purple-600', bg: 'bg-purple-100' },
            ].map((stat) => (
              <Card key={stat.label} className="text-center border-0 shadow-md">
                <CardContent className="p-6">
                  <div className={`w-14 h-14 mx-auto mb-3 ${stat.bg} rounded-full flex items-center justify-center`}>
                    <stat.icon className={`w-7 h-7 ${stat.color}`} />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                  <div className="text-sm text-gray-600">{stat.label}</div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-gradient-to-r from-[#EB5A7E] to-[#D64566]">
        <div className="max-w-4xl mx-auto text-center px-4">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Ready to Start Your Adventure?</h2>
          <p className="text-lg text-white/90 mb-8">
            Join us for an unforgettable journey through Indonesia's most breathtaking landscapes.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button
              onClick={() => window.location.href = '/adventures'}
              className="px-8 py-3 bg-white text-[#EB5A7E] font-semibold rounded-full hover:bg-gray-100 transition-colors"
              data-testid="about-explore-btn"
            >
              Explore Adventures
            </button>
            <button
              onClick={() => window.open('https://wa.me/601170001232', '_blank')}
              className="px-8 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-full hover:bg-white/10 transition-colors"
              data-testid="about-contact-btn"
            >
              Contact Us
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
