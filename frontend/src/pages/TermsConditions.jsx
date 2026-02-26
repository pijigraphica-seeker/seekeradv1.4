import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { ArrowLeft, Shield, AlertTriangle, Calendar, CreditCard, Camera, Mountain, Users, Heart, Scale, Phone } from 'lucide-react';

const TermsConditions = () => {
  const sections = [
    {
      id: 'booking',
      title: '1.0 Booking & Payment Policy',
      icon: CreditCard,
      content: [
        {
          subtitle: '1.1 Payment Methods',
          text: 'Payments may be made via:\n• Deposit (FPX) / Credit/Debit Card\n• Full payment (Credit/Debit Card)\n• Installment by monthly to our bank account via WhatsApp group update'
        },
        {
          subtitle: '1.2 Booking Confirmation & Admin Verification',
          text: 'A booking is confirmed only when:\n• Payment is successfully processed\n• Permit/passport details (if applicable) are submitted\n• Participant is added to the official WhatsApp group\n• Admin verification is completed\n\nAll changes requested by participants must be double-confirmed by Seeker Adventure admin before being accepted.'
        },
        {
          subtitle: '1.3 Incomplete Information',
          text: 'Failure to submit accurate personal or permit information by the deadline may result in cancellation without refund.'
        }
      ]
    },
    {
      id: 'itinerary',
      title: '2.0 Tentative Itinerary & Pre-Book Trips',
      icon: Calendar,
      content: [
        {
          subtitle: '2.1 Tentative Schedules',
          text: 'All itineraries are subject to change based on weather, permit availability, safety, or operational concerns.'
        },
        {
          subtitle: '2.2 Pre-Book Trips',
          text: 'Trips marked as Pre-Book are not finalised. Dates may change depending on permit limitations, seasonal access, or quota restrictions. Participants acknowledge that pre-book dates are tentative until final confirmation by Seeker Adventure.'
        },
        {
          subtitle: '2.3 Trip Adjustments',
          text: 'Possible causes for reschedule or adjustment:\n• Natural Factors: Weather, landslides, floods, disasters\n• Government/Park Regulations: Trail closures, maintenance, safety restrictions\n• Operational Issues: Guide availability, transportation or accommodation disruptions\n\nParticipants will be notified as early as possible if adjustments occur.'
        }
      ]
    },
    {
      id: 'cancellation',
      title: '3.0 Cancellation, Refund & Rescheduling Policy',
      icon: AlertTriangle,
      content: [
        {
          subtitle: '3.1 Participant-Initiated Cancellation',
          text: 'All bookings are non-refundable. No refunds for voluntary cancellations, missed departures, incomplete travel requirements, or personal scheduling conflicts.'
        },
        {
          subtitle: '3.2 Cancellation by Seeker Adventure',
          text: '(a) Operational Cancellations – Full Refund\nCancellation due to non-safety operational reasons will result in a full refund within 14–21 working days.\n\n(b) Safety-Related Cancellations – Reschedule Only\nIf a trip is cancelled due to safety concerns, the trip will be rescheduled to the nearest available date. No refund will be provided. Additional charges may apply.'
        },
        {
          subtitle: '3.3 Reschedule Timeline',
          text: '• Malaysia Trips: Changes must be made more than 2 months before trip date\n• Non-Malaysia Trips: Changes must be made more than 3 months before trip date\n\nAll changes are subject to admin approval and availability.'
        },
        {
          subtitle: '3.4 Promotional Bookings',
          text: 'Promotional bookings are strictly non-refundable. Eligible for one-time reschedule only.'
        },
        {
          subtitle: '3.5 No-Show Policy',
          text: 'Failure to arrive at the designated meeting point at the scheduled time will be considered a no-show, and is non-refundable.'
        }
      ]
    },
    {
      id: 'pricing',
      title: '4.0 Pricing & Eligibility',
      icon: Scale,
      content: [
        {
          subtitle: '4.1 Malaysians vs Non-Malaysians',
          text: 'Prices differ for Malaysian and non-Malaysian participants due to permit, park, and administrative fees.'
        },
        {
          subtitle: '4.2 Indonesia Trips',
          text: 'Prices for Indonesia trips are fixed for all foreigners except WNI (Indonesian residents), who are subject to local pricing.'
        },
        {
          subtitle: '4.3 Fitness Requirements',
          text: 'Participants must be physically and mentally capable for the chosen adventure. Seeker Adventure reserves the right to deny participation for safety reasons.'
        }
      ]
    },
    {
      id: 'media',
      title: '5.0 Media Consent & Promotion',
      icon: Camera,
      content: [
        {
          text: 'By participating, you consent to Seeker Adventure using your photos/videos for promotional purposes. If you do not wish to appear, you must inform us in writing before the trip date.'
        }
      ]
    },
    {
      id: 'safety',
      title: '6.0 Risks, Safety & Liability',
      icon: Shield,
      content: [
        {
          text: 'Adventure activities carry inherent risks including injury, permanent or temporary disability, exposure to extreme weather, equipment damage, or property loss.\n\n• Participants assume all risk and responsibility for personal safety\n• Travel/accident insurance is strongly recommended\n• Seeker Adventure is not liable for loss, delays, or injuries caused by third parties, participants\' negligence, or events outside our reasonable control'
        }
      ]
    },
    {
      id: 'responsibilities',
      title: '7.0 Participant Responsibilities',
      icon: Users,
      content: [
        {
          text: 'Participants must:\n• Follow all SOPs, safety briefings, and guide instructions\n• Disclose relevant medical conditions\n• Respect equipment, local regulations, communities, and environment\n\nFailure to comply may result in removal without refund.'
        }
      ]
    },
    {
      id: 'special',
      title: '8.0 Special Circumstances',
      icon: AlertTriangle,
      content: [
        {
          subtitle: '8.1 Personal Emergencies',
          text: 'No refund is given. Reschedule may be allowed subject to admin approval, availability, and extra charges.'
        },
        {
          subtitle: '8.2 Force Majeure',
          text: 'Seeker Adventure is not liable for cancellations caused by natural disasters, pandemics, government restrictions, civil unrest, or transport shutdowns. Reschedule options may be offered where feasible.'
        }
      ]
    },
    {
      id: 'third-party',
      title: '9.0 Third-Party Providers & Contractors',
      icon: Mountain,
      content: [
        {
          text: 'Some trip components (guides, transport, accommodation) may be provided by third-party contractors. Seeker Adventure is not responsible for failures or negligence by these providers unless under our direct control.'
        }
      ]
    },
    {
      id: 'privacy',
      title: '10.0 Data Privacy & Personal Information',
      icon: Shield,
      content: [
        {
          text: 'Personal data collected (passport/IC, emergency contacts) is used for permit applications, communication, and emergency purposes. Data will be handled according to privacy regulations and not shared with third parties except where legally required or necessary for trip operations.'
        }
      ]
    },
    {
      id: 'age',
      title: '11.0 Age, Consent & Guest Eligibility',
      icon: Users,
      content: [
        {
          text: '• Participants must be 18+ or have guardian consent\n• Minors must be accompanied by a responsible adult\n• Unregistered participants cannot join trips'
        }
      ]
    },
    {
      id: 'conduct',
      title: '12.0 Code of Conduct & Environmental Responsibility',
      icon: Heart,
      content: [
        {
          text: 'Participants must:\n• Respect local laws, communities, and cultural norms\n• Avoid littering or damaging natural areas\n• Follow Leave No Trace principles\n\nNon-compliance may result in removal without refund.'
        }
      ]
    },
    {
      id: 'insurance',
      title: '13.0 Insurance & Medical Disclaimer',
      icon: Shield,
      content: [
        {
          text: '• Participants are responsible for personal insurance covering medical, accident, evacuation, and adventure activity risks\n• Seeker Adventure is not liable for medical or evacuation costs\n• Contact us to add-on insurance if needed'
        }
      ]
    },
    {
      id: 'contact',
      title: '14.0 Contact Information',
      icon: Phone,
      content: [
        {
          text: 'For any questions regarding these terms and conditions, please contact us:\n\nEmail: info@seekeradventure.com\nWhatsApp: +60 XX-XXX XXXX\nInstagram: @seekeradventure_'
        }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-white pt-16">
      {/* Header */}
      <div className="bg-gradient-to-r from-[#2B3A67] to-[#3d4f80] text-white py-16">
        <div className="max-w-4xl mx-auto px-4">
          <Link to="/" className="inline-flex items-center text-white/80 hover:text-white mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Link>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Terms & Conditions</h1>
          <p className="text-xl text-white/90">
            Please read these terms carefully before booking with Seeker Adventure
          </p>
        </div>
      </div>

      {/* Introduction */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-[#EB5A7E]/10 border border-[#EB5A7E]/20 rounded-2xl p-6 mb-12">
          <p className="text-gray-700">
            These Terms & Conditions govern all bookings and participation with Seeker Adventure 
            ("we", "us", "our"). By making a booking, you acknowledge that you have read, 
            understood, and agreed to all terms below.
          </p>
        </div>

        {/* Table of Contents */}
        <div className="bg-gray-50 rounded-2xl p-6 mb-12">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Table of Contents</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="text-[#2B3A67] hover:text-[#EB5A7E] text-sm py-1 transition-colors"
              >
                {section.title}
              </a>
            ))}
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-12">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <section key={section.id} id={section.id} className="scroll-mt-24">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-10 rounded-full bg-[#5ABFBB]/20 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#5ABFBB]" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                </div>
                
                <div className="space-y-6 pl-13">
                  {section.content.map((item, index) => (
                    <div key={index}>
                      {item.subtitle && (
                        <h3 className="text-lg font-semibold text-gray-800 mb-2">
                          {item.subtitle}
                        </h3>
                      )}
                      <div className="text-gray-700 whitespace-pre-line leading-relaxed">
                        {item.text}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Footer CTA */}
        <div className="mt-16 text-center">
          <div className="bg-gradient-to-r from-[#EB5A7E] to-[#F5A623] rounded-2xl p-8 text-white">
            <h3 className="text-2xl font-bold mb-4">Ready to Start Your Adventure?</h3>
            <p className="text-white/90 mb-6">
              By booking with us, you confirm that you have read and agreed to these terms.
            </p>
            <Link to="/adventures">
              <Button className="bg-white text-[#EB5A7E] hover:bg-gray-100 px-8 py-3 text-lg font-semibold">
                Explore Adventures
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TermsConditions;
