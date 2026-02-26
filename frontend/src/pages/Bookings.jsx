import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '../components/ui/radio-group';
import { Label } from '../components/ui/label';
import { useAuth } from '../context/AuthContext';
import { bookingsAPI } from '../services/api';
import { toast } from 'sonner';
import {
  Calendar, MapPin, Users, CreditCard, Clock, CheckCircle, XCircle,
  AlertCircle, ChevronRight, Loader2, Building, ExternalLink, Wallet
} from 'lucide-react';

const BookingStatusBadge = ({ status }) => {
  const cfg = {
    pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock },
    confirmed: { color: 'bg-green-100 text-green-800', icon: CheckCircle },
    cancelled: { color: 'bg-red-100 text-red-800', icon: XCircle },
    completed: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle },
  };
  const c = cfg[status] || cfg.pending;
  const Icon = c.icon;
  return <Badge className={`${c.color} capitalize`}><Icon className="w-3 h-3 mr-1" />{status}</Badge>;
};

const PaymentStatusBadge = ({ status }) => {
  const cfg = {
    pending: 'bg-orange-100 text-orange-800',
    partial: 'bg-blue-100 text-blue-800',
    completed: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
  };
  return <Badge className={`${cfg[status] || cfg.pending} capitalize`}>{status}</Badge>;
};

const Bookings = () => {
  const { bookingId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('billplz');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [pollingStatus, setPollingStatus] = useState(null);

  // Stripe payment status polling
  const pollStripeStatus = useCallback(async (bId, sessionId, attempts = 0) => {
    if (attempts >= 8) {
      setPollingStatus(null);
      return;
    }
    try {
      setPollingStatus('checking');
      const result = await bookingsAPI.checkStripeStatus(bId, sessionId);
      if (result.payment_status === 'paid') {
        setPollingStatus('paid');
        toast.success('Payment confirmed!');
        // Refresh booking data
        const updated = await bookingsAPI.getById(bId);
        setSelectedBooking(updated);
        fetchBookings();
        return;
      } else if (result.status === 'expired') {
        setPollingStatus(null);
        toast.error('Payment session expired');
        return;
      }
      setTimeout(() => pollStripeStatus(bId, sessionId, attempts + 1), 2500);
    } catch {
      setPollingStatus(null);
    }
  }, []);

  useEffect(() => {
    const payment = searchParams.get('payment');
    const sessionId = searchParams.get('session_id');
    if (payment === 'success' && bookingId) {
      if (sessionId) {
        // Stripe: poll session status
        pollStripeStatus(bookingId, sessionId);
      } else {
        // Billplz: check payment status with backend
        (async () => {
          try {
            setPollingStatus('checking');
            await bookingsAPI.checkPayment(bookingId);
            const updated = await bookingsAPI.getById(bookingId);
            setSelectedBooking(updated);
            if (updated.paid_amount > 0) {
              setPollingStatus('paid');
              toast.success('Payment confirmed!');
            } else {
              setPollingStatus(null);
              toast.info('Payment is being processed. It may take a moment to confirm.');
            }
            fetchBookings();
          } catch {
            setPollingStatus(null);
          }
        })();
      }
    }
  }, [searchParams, bookingId, pollStripeStatus]);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/profile');
      return;
    }
    if (isAuthenticated) fetchBookings();
  }, [isAuthenticated, authLoading, navigate]);

  useEffect(() => {
    if (bookingId && isAuthenticated) {
      fetchSingleBooking(bookingId);
    }
  }, [bookingId, isAuthenticated]);

  const fetchBookings = async () => {
    try {
      const data = await bookingsAPI.getMyBookings();
      setBookings(data.bookings);
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSingleBooking = async (id) => {
    try {
      const booking = await bookingsAPI.getById(id);
      setSelectedBooking(booking);
    } catch (error) {
      console.error('Failed to fetch booking:', error);
    }
  };

  const handlePayment = async () => {
    const amount = parseFloat(paymentAmount);
    if (!selectedBooking || !amount || amount < 2) {
      toast.error('Minimum payment amount is RM2');
      return;
    }
    if (amount > selectedBooking.remaining_amount) {
      toast.error(`Amount cannot exceed remaining balance of ${selectedBooking.currency}${selectedBooking.remaining_amount}`);
      return;
    }

    setIsProcessing(true);
    try {
      const result = await bookingsAPI.createPayment(selectedBooking.booking_id, {
        booking_id: selectedBooking.booking_id,
        amount: amount,
        payment_method: paymentMethod
      });

      if ((paymentMethod === 'billplz' || paymentMethod === 'stripe' || paymentMethod === 'bayarcash') && result.bill_url) {
        window.location.href = result.bill_url;
      } else {
        toast.success('Payment initiated. Please complete the bank transfer.');
        setShowPaymentDialog(false);
        fetchBookings();
        fetchSingleBooking(selectedBooking.booking_id);
      }
    } catch (error) {
      toast.error(error.message || 'Failed to process payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCancelBooking = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await bookingsAPI.cancel(id);
      toast.success('Booking cancelled');
      fetchBookings();
      if (selectedBooking?.booking_id === id) setSelectedBooking(null);
    } catch (error) {
      toast.error(error.message || 'Failed to cancel booking');
    }
  };

  const filteredBookings = bookings.filter(b => activeTab === 'all' || b.booking_status === activeTab);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16">
        <div className="w-8 h-8 border-4 border-[#EB5A7E] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // Booking Detail View
  if (selectedBooking) {
    const remaining = selectedBooking.remaining_amount || 0;
    const depositAmt = selectedBooking.deposit_amount || 0;

    return (
      <div className="min-h-screen bg-gray-50 pt-16" data-testid="booking-detail">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => { setSelectedBooking(null); navigate('/bookings'); }} className="mb-6">
            &larr; Back to Bookings
          </Button>

          {/* Polling indicator */}
          {pollingStatus === 'checking' && (
            <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg flex items-center gap-3">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <span className="text-blue-800">Verifying payment status...</span>
            </div>
          )}
          {pollingStatus === 'paid' && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium">Payment confirmed successfully!</span>
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-2xl">{selectedBooking.trip_title}</CardTitle>
                  <p className="text-gray-600 mt-1">Booking ID: <span className="font-mono">{selectedBooking.booking_id}</span></p>
                </div>
                <BookingStatusBadge status={selectedBooking.booking_status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {selectedBooking.trip_image && (
                <div className="rounded-lg overflow-hidden h-48">
                  <img src={selectedBooking.trip_image} alt={selectedBooking.trip_title} className="w-full h-full object-cover" />
                </div>
              )}

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-[#EB5A7E]" />
                  <div>
                    <div className="text-sm text-gray-600">Trip Date</div>
                    <div className="font-semibold">{new Date(selectedBooking.start_date).toLocaleDateString()}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#EB5A7E]" />
                  <div>
                    <div className="text-sm text-gray-600">Guests</div>
                    <div className="font-semibold">{selectedBooking.guests}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-[#EB5A7E]" />
                  <div>
                    <div className="text-sm text-gray-600">Payment</div>
                    <PaymentStatusBadge status={selectedBooking.payment_status} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-[#EB5A7E]" />
                  <div>
                    <div className="text-sm text-gray-600">Trip Type</div>
                    <div className="font-semibold capitalize">{selectedBooking.trip_type}</div>
                  </div>
                </div>
              </div>

              {/* Payment Summary */}
              <div className="bg-gray-50 rounded-lg p-5">
                <h3 className="font-semibold mb-4 text-lg">Payment Summary</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Total Trip Amount</span>
                    <span className="font-bold text-lg">{selectedBooking.currency}{selectedBooking.total_amount}</span>
                  </div>
                  {depositAmt > 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Deposit Required</span>
                      <span>{selectedBooking.currency}{depositAmt}</span>
                    </div>
                  )}
                  <div className="border-t pt-3">
                    <div className="flex justify-between text-green-600">
                      <span className="font-medium">Paid Amount</span>
                      <span className="font-bold text-lg">{selectedBooking.currency}{selectedBooking.paid_amount}</span>
                    </div>
                  </div>
                  {remaining > 0 && (
                    <div className="flex justify-between text-orange-600">
                      <span className="font-medium">Remaining Balance</span>
                      <span className="font-bold text-lg">{selectedBooking.currency}{remaining}</span>
                    </div>
                  )}
                  {remaining > 0 && selectedBooking.payment_type === 'deposit' && (
                    <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <p className="text-sm text-blue-800">
                        <strong>Installment:</strong> You can pay any amount (min RM100/month). Full payment required 1 month before the trip.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment History */}
              {selectedBooking.payments?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Payment History</h3>
                  <div className="space-y-2">
                    {selectedBooking.payments.map((payment, index) => (
                      <div key={index} className="flex justify-between items-center p-3 bg-white border rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                            {payment.payment_method === 'stripe' ? <Wallet className="w-4 h-4 text-purple-600" /> :
                             payment.payment_method === 'billplz' ? <CreditCard className="w-4 h-4 text-blue-600" /> :
                             payment.payment_method === 'bayarcash' ? <CreditCard className="w-4 h-4 text-green-600" /> :
                             <Building className="w-4 h-4 text-gray-600" />}
                          </div>
                          <div>
                            <div className="font-medium capitalize text-sm">{payment.payment_method.replace('_', ' ')}</div>
                            <div className="text-xs text-gray-500">
                              {payment.paid_at ? new Date(payment.paid_at).toLocaleString() : 'Pending'}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-semibold">{selectedBooking.currency}{payment.amount}</div>
                            <PaymentStatusBadge status={payment.status} />
                          </div>
                          {payment.status === 'pending' && payment.bill_url && (
                            <a href={payment.bill_url} target="_blank" rel="noopener noreferrer">
                              <Button size="sm" variant="outline" className="text-xs">
                                <ExternalLink className="w-3 h-3 mr-1" /> Pay
                              </Button>
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Participants */}
              {selectedBooking.participant_details?.length > 0 && (
                <div>
                  <h3 className="font-semibold mb-3">Participants</h3>
                  <div className="space-y-2">
                    {selectedBooking.participant_details.map((p, i) => (
                      <div key={i} className="p-3 bg-white border rounded-lg flex justify-between">
                        <div>
                          <div className="font-medium">{p.name}</div>
                          <div className="text-sm text-gray-600">{p.email} | {p.phone}</div>
                        </div>
                        <Badge variant="outline">{p.client_id || 'Guest'}</Badge>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                {remaining > 0 && selectedBooking.booking_status !== 'cancelled' && (
                  <Button
                    onClick={() => {
                      setPaymentAmount('');
                      setShowPaymentDialog(true);
                    }}
                    className="bg-[#EB5A7E] hover:bg-[#d64566]"
                    data-testid="make-payment-btn"
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Make Payment
                  </Button>
                )}
                {selectedBooking.booking_status === 'pending' && (
                  <Button variant="outline" onClick={() => handleCancelBooking(selectedBooking.booking_id)} className="text-red-600 border-red-200 hover:bg-red-50">
                    Cancel Booking
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Payment Dialog */}
          <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Make Payment</DialogTitle>
                <DialogDescription>Choose amount and payment method</DialogDescription>
              </DialogHeader>
              <div className="space-y-5 py-4">
                {/* Amount Input */}
                <div>
                  <Label className="text-sm font-medium">Payment Amount ({selectedBooking?.currency})</Label>
                  <div className="mt-2">
                    <Input
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder={`Min RM2, max RM${remaining}`}
                      min="2"
                      max={remaining}
                      step="0.01"
                      className="text-lg"
                      data-testid="payment-amount-input"
                    />
                  </div>
                  <div className="flex gap-2 mt-2">
                    {depositAmt > 0 && selectedBooking?.paid_amount === 0 && (
                      <button onClick={() => setPaymentAmount(String(depositAmt))} className="px-3 py-1 text-xs bg-[#5ABFBB]/10 text-[#5ABFBB] rounded-full border border-[#5ABFBB]/30 hover:bg-[#5ABFBB]/20">
                        Deposit: {selectedBooking?.currency}{depositAmt}
                      </button>
                    )}
                    <button onClick={() => setPaymentAmount(String(Math.min(100, remaining)))} className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full border hover:bg-gray-200">
                      RM100
                    </button>
                    <button onClick={() => setPaymentAmount(String(Math.min(200, remaining)))} className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-full border hover:bg-gray-200">
                      RM200
                    </button>
                    <button onClick={() => setPaymentAmount(String(remaining))} className="px-3 py-1 text-xs bg-[#EB5A7E]/10 text-[#EB5A7E] rounded-full border border-[#EB5A7E]/30 hover:bg-[#EB5A7E]/20">
                      Full: {selectedBooking?.currency}{remaining}
                    </button>
                  </div>
                </div>

                {/* Payment Method */}
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer">
                    <RadioGroupItem value="billplz" id="billplz" />
                    <Label htmlFor="billplz" className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-blue-600" />
                          <div>
                            <div className="font-semibold">Billplz</div>
                            <div className="text-xs text-gray-600">FPX, Credit/Debit Card (Malaysia)</div>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded">+RM1.50 fee</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer mt-2">
                    <RadioGroupItem value="stripe" id="stripe" />
                    <Label htmlFor="stripe" className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Wallet className="w-5 h-5 text-purple-600" />
                          <div>
                            <div className="font-semibold">Stripe</div>
                            <div className="text-xs text-gray-600">International Cards, Apple Pay, Google Pay</div>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded">+4% fee</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer mt-2">
                    <RadioGroupItem value="bayarcash" id="bayarcash" />
                    <Label htmlFor="bayarcash" className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-5 h-5 text-green-600" />
                          <div>
                            <div className="font-semibold">Bayarcash</div>
                            <div className="text-xs text-gray-600">Online Banking, DuitNow, FPX</div>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">No fee</span>
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 p-4 border-2 rounded-lg hover:border-[#EB5A7E] cursor-pointer mt-2">
                    <RadioGroupItem value="bank_transfer" id="bank_transfer" />
                    <Label htmlFor="bank_transfer" className="flex-1 cursor-pointer">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Building className="w-5 h-5 text-gray-600" />
                          <div>
                            <div className="font-semibold">Bank Transfer</div>
                            <div className="text-xs text-gray-600">Manual transfer to bank account</div>
                          </div>
                        </div>
                        <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-0.5 rounded">No fee</span>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>

                {/* Fee Summary */}
                {paymentAmount && parseFloat(paymentAmount) >= 2 && (paymentMethod === 'billplz' || paymentMethod === 'stripe') && (
                  <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-sm">
                    <div className="flex justify-between text-gray-700">
                      <span>Amount:</span>
                      <span>RM{parseFloat(paymentAmount).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-orange-600">
                      <span>Processing fee{paymentMethod === 'billplz' ? ' (RM1.50)' : ' (4%)'}:</span>
                      <span>RM{paymentMethod === 'billplz' ? '1.50' : (parseFloat(paymentAmount) * 0.04).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-gray-900 border-t border-amber-200 pt-1 mt-1">
                      <span>Total charge:</span>
                      <span>RM{paymentMethod === 'billplz' ? (parseFloat(paymentAmount) + 1.50).toFixed(2) : (parseFloat(paymentAmount) * 1.04).toFixed(2)}</span>
                    </div>
                  </div>
                )}

                {paymentMethod === 'bank_transfer' && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-semibold text-blue-900 mb-2">Bank Details</h4>
                    <div className="text-sm text-blue-800 space-y-1">
                      <p><strong>Bank:</strong> Maybank</p>
                      <p><strong>Account:</strong> 5123 4567 8901</p>
                      <p><strong>Name:</strong> Seeker Adventure Sdn Bhd</p>
                      <p><strong>Reference:</strong> {selectedBooking?.booking_id}</p>
                    </div>
                  </div>
                )}

                <Button
                  onClick={handlePayment}
                  disabled={isProcessing || !paymentAmount || parseFloat(paymentAmount) < 2}
                  className="w-full bg-[#EB5A7E] hover:bg-[#d64566] h-12 text-lg"
                  data-testid="proceed-payment-btn"
                >
                  {isProcessing ? (
                    <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Processing...</>
                  ) : (
                    (() => {
                      const amt = parseFloat(paymentAmount) || 0;
                      const fee = paymentMethod === 'billplz' ? 1.50 : paymentMethod === 'stripe' ? amt * 0.04 : 0;
                      const total = (amt + fee).toFixed(2);
                      return `Pay ${selectedBooking?.currency}${total}${fee > 0 ? ' (incl. fee)' : ''}`;
                    })()
                  )}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  // Bookings List View
  return (
    <div className="min-h-screen bg-gray-50 pt-16" data-testid="bookings-list">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">My Bookings</h1>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-6">
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="confirmed">Confirmed</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
          </TabsList>
        </Tabs>

        {filteredBookings.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <Calendar className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No bookings found</h3>
              <p className="text-gray-600 mb-4">
                {activeTab === 'all' ? "You haven't made any bookings yet" : `No ${activeTab} bookings`}
              </p>
              <Button onClick={() => navigate('/adventures')} className="bg-[#EB5A7E] hover:bg-[#d64566]">
                Explore Adventures
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredBookings.map((booking) => (
              <Card key={booking.booking_id} className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => navigate(`/bookings/${booking.booking_id}`)}>
                <CardContent className="p-0">
                  <div className="flex">
                    <div className="w-32 h-32 md:w-48 md:h-36 flex-shrink-0">
                      <img src={booking.trip_image || 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b'} alt={booking.trip_title} className="w-full h-full object-cover rounded-l-lg" />
                    </div>
                    <div className="flex-1 p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-semibold text-gray-900 line-clamp-1">{booking.trip_title}</h3>
                          <p className="text-sm text-gray-600">{booking.booking_id}</p>
                        </div>
                        <BookingStatusBadge status={booking.booking_status} />
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-3">
                        <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{new Date(booking.start_date).toLocaleDateString()}</div>
                        <div className="flex items-center"><Users className="w-4 h-4 mr-1" />{booking.guests} guests</div>
                        <PaymentStatusBadge status={booking.payment_status} />
                      </div>
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="text-lg font-bold text-gray-900">{booking.currency}{booking.paid_amount}</span>
                          {booking.remaining_amount > 0 && (
                            <span className="text-sm text-orange-600 ml-2">({booking.currency}{booking.remaining_amount} remaining)</span>
                          )}
                        </div>
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      </div>
                    </div>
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

export default Bookings;
