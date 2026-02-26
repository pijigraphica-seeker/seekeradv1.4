import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { useAuth } from '../context/AuthContext';
import { hostAPI } from '../services/api';
import { toast } from 'sonner';
import { UserPlus, CheckCircle, Loader2, ArrowLeft } from 'lucide-react';

const BecomeHost = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const [form, setForm] = useState({
    company_name: '',
    phone: '',
    description: '',
    experience_years: '',
    activity_types: [],
    website: ''
  });

  const activityOptions = [
    { value: 'hiking', label: 'Hiking' },
    { value: 'camping', label: 'Camping' },
    { value: 'diving', label: 'Diving' },
    { value: 'kayaking', label: 'Kayaking' },
    { value: 'canyoning', label: 'Canyoning' },
    { value: 'paragliding', label: 'Paragliding' }
  ];

  const toggleActivity = (value) => {
    setForm(prev => ({
      ...prev,
      activity_types: prev.activity_types.includes(value)
        ? prev.activity_types.filter(a => a !== value)
        : [...prev.activity_types, value]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please sign in first to apply as a host');
      navigate('/profile');
      return;
    }
    if (!form.phone || !form.description || form.activity_types.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }
    setIsSubmitting(true);
    try {
      await hostAPI.apply({
        ...form,
        experience_years: parseInt(form.experience_years) || 0
      });
      setSubmitted(true);
      toast.success('Application submitted successfully!');
    } catch (error) {
      toast.error(error.message || 'Failed to submit application');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 pt-20 px-4" data-testid="host-application-success">
        <div className="max-w-lg mx-auto text-center py-16">
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Application Submitted!</h1>
          <p className="text-gray-600 mb-8">
            Thank you for applying to become a host at Seeker Adventure. Our admin team will review your application and get back to you soon.
          </p>
          <Button onClick={() => navigate('/')} className="bg-[#EB5A7E] hover:bg-[#D64566] text-white rounded-full px-8">
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 px-4 pb-12" data-testid="become-host-page">
      <div className="max-w-2xl mx-auto">
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 hover:text-gray-900 mb-6 text-sm">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back
        </button>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-[#EB5A7E]/10 flex items-center justify-center mx-auto mb-4">
            <UserPlus className="w-8 h-8 text-[#EB5A7E]" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Become a Host</h1>
          <p className="text-gray-600">
            Share your adventure expertise with travelers from around the world. Fill in the form below and our admin team will review your application.
          </p>
        </div>

        <Card>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              {!isAuthenticated && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800">
                  Please <button type="button" onClick={() => navigate('/profile')} className="underline font-medium">sign in</button> first before applying.
                </div>
              )}

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Company / Brand Name</label>
                <Input value={form.company_name} onChange={(e) => setForm(p => ({ ...p, company_name: e.target.value }))} placeholder="Your company or brand name (optional)" data-testid="host-company-input" />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Phone Number *</label>
                <Input value={form.phone} onChange={(e) => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+60 12-345 6789" required data-testid="host-phone-input" />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Tell us about yourself *</label>
                <Textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))} placeholder="Describe your experience as an adventure guide, what makes you unique, and what kind of trips you'd like to host..." rows={4} required data-testid="host-description-input" />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Years of Experience</label>
                <Input type="number" value={form.experience_years} onChange={(e) => setForm(p => ({ ...p, experience_years: e.target.value }))} placeholder="e.g. 5" min="0" data-testid="host-experience-input" />
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Activity Types *</label>
                <div className="flex flex-wrap gap-2">
                  {activityOptions.map(opt => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleActivity(opt.value)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                        form.activity_types.includes(opt.value)
                          ? 'bg-[#EB5A7E] text-white border-[#EB5A7E]'
                          : 'bg-white text-gray-700 border-gray-300 hover:border-[#EB5A7E]'
                      }`}
                      data-testid={`activity-${opt.value}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-1">Website (Optional)</label>
                <Input value={form.website} onChange={(e) => setForm(p => ({ ...p, website: e.target.value }))} placeholder="https://yourwebsite.com" />
              </div>

              <div className="pt-4 border-t">
                <Button type="submit" disabled={isSubmitting || !isAuthenticated} className="w-full bg-[#EB5A7E] hover:bg-[#D64566] text-white py-6 text-lg font-semibold rounded-xl" data-testid="submit-host-application">
                  {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <UserPlus className="w-5 h-5 mr-2" />}
                  Submit Application
                </Button>
                <p className="text-xs text-gray-500 text-center mt-3">
                  By submitting, you agree to our Terms & Conditions. Our admin team will review your application within 2-3 business days.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default BecomeHost;
