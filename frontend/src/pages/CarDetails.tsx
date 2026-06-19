import React, { useState, useEffect } from 'react';
import { Heart, Calendar, ShieldCheck, DollarSign, Award, ChevronLeft, Star } from 'lucide-react';
import { api } from '../utils/api';
import type { Car, Wishlist, Review } from '../types';
import confetti from 'canvas-confetti';

interface CarDetailsProps {
  carId: string;
  currentUser: any | null;
  onBack: () => void;
  onNavigateToDashboard: () => void;
}

export const CarDetails: React.FC<CarDetailsProps> = ({ carId, currentUser, onBack, onNavigateToDashboard }) => {
  const [car, setCar] = useState<Car | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [inWishlist, setInWishlist] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form states
  const [offerAmount, setOfferAmount] = useState('');
  const [offerSuccess, setOfferSuccess] = useState('');
  const [offerError, setOfferError] = useState('');

  const [bookingDate, setBookingDate] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState('');
  const [bookingError, setBookingError] = useState('');

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState('');

  const fetchCarDetails = async () => {
    try {
      const data = await api.get<Car>(`/cars/${carId}`);
      setCar(data);

      const fetchedReviews = await api.get<Review[]>(`/reviews/car/${carId}`);
      setReviews(fetchedReviews);

      if (currentUser) {
        const wishlist = await api.get<Wishlist[]>('/wishlist/my');
        const exists = wishlist.some((item) => item.car.id === carId);
        setInWishlist(exists);
      }
    } catch (error) {
      console.error('Failed to fetch car details', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarDetails();
  }, [carId]);

  const handleToggleWishlist = async () => {
    if (!currentUser) {
      alert('Please log in to add to wishlist');
      return;
    }

    try {
      if (inWishlist) {
        await api.delete(`/wishlist/remove/${carId}`);
        setInWishlist(false);
      } else {
        await api.post(`/wishlist/add/${carId}`);
        setInWishlist(true);
        confetti({ particleCount: 30, spread: 60, origin: { y: 0.8 } });
      }
    } catch (error: any) {
      alert(error.message || 'Wishlist operation failed');
    }
  };

  const handleMakeOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setOfferError('');
    setOfferSuccess('');

    if (!currentUser) {
      setOfferError('You must sign in to submit an offer');
      return;
    }

    try {
      const amount = parseFloat(offerAmount);
      if (isNaN(amount) || amount <= 0) {
        setOfferError('Please enter a valid offer amount');
        return;
      }

      await api.post('/offers/make', { carId, amount });
      setOfferSuccess(`Your offer of ₹${amount.toLocaleString('en-IN')} has been submitted successfully!`);
      setOfferAmount('');
      confetti({ particleCount: 50, spread: 80, origin: { y: 0.6 } });
    } catch (err: any) {
      setOfferError(err.message || 'Failed to submit offer');
    }
  };

  const handleScheduleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setBookingError('');
    setBookingSuccess('');

    if (!currentUser) {
      setBookingError('You must sign in to request a test drive');
      return;
    }

    try {
      if (!bookingDate) {
        setBookingError('Please select a valid date & time');
        return;
      }

      await api.post('/bookings/request', { carId, bookingDate });
      setBookingSuccess('Test drive request submitted successfully! Monitor approval state in your dashboard.');
      setBookingDate('');
      confetti({ particleCount: 40, colors: ['#22d3ee', '#818cf8'] });
    } catch (err: any) {
      setBookingError(err.message || 'Booking submission failed');
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewSuccess('');

    if (!currentUser) {
      alert('Sign in to leave reviews');
      return;
    }

    try {
      if (!reviewComment.trim()) {
        alert('Comment cannot be empty');
        return;
      }

      await api.post(`/reviews/car/${carId}`, { rating: reviewRating, comment: reviewComment });
      setReviewComment('');
      setReviewSuccess('Review added successfully');
      
      // Refresh reviews
      const fetchedReviews = await api.get<Review[]>(`/reviews/car/${carId}`);
      setReviews(fetchedReviews);
    } catch (error: any) {
      alert(error.message || 'Failed to post review');
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--text-secondary)' }}>Loading car specifics...</div>;
  }

  if (!car) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 20px' }}>
        <h2>Car Details Not Found</h2>
        <button onClick={onBack} className="btn btn-secondary" style={{ marginTop: '20px' }}>Go Back</button>
      </div>
    );
  }

  const isSeller = currentUser && car.seller.id === currentUser.userId;

  return (
    <div style={{ padding: '40px 5% 120px 5%', display: 'flex', flexDirection: 'column', gap: '30px' }}>
      
      {/* Back Header */}
      <div>
        <button onClick={onBack} className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
          <ChevronLeft size={16} /> Back to Browse
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
        
        {/* Left Column: Media & Spec Sheet & Reviews */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Main Image Slider */}
          <div className="glass-panel" style={{ overflow: 'hidden', height: '480px', position: 'relative' }}>
            <img 
              src={car.images && car.images.length > 0 ? car.images[0].imageUrl : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800'} 
              alt={car.brand} 
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            
            <button 
              onClick={handleToggleWishlist}
              style={{ 
                position: 'absolute', 
                top: '20px', 
                right: '20px', 
                background: inWishlist ? 'rgba(239, 68, 68, 0.2)' : 'rgba(11, 15, 25, 0.6)',
                border: inWishlist ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid var(--border-color)',
                borderRadius: '50%',
                width: '45px',
                height: '45px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: inWishlist ? '#ef4444' : 'white',
                cursor: 'pointer',
                transition: 'all var(--transition-fast)'
              }}
            >
              <Heart size={20} fill={inWishlist ? '#ef4444' : 'none'} />
            </button>
          </div>

          {/* Gallery Thumbnails */}
          {car.images && car.images.length > 1 && (
            <div style={{ display: 'flex', gap: '15px' }}>
              {car.images.map((img) => (
                <div key={img.id} className="glass-panel" style={{ width: '100px', height: '70px', overflow: 'hidden', borderRadius: 'var(--radius-sm)' }}>
                  <img src={img.imageUrl} alt="Car Thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>
          )}

          {/* Description Specs Sheet */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ fontSize: '1.6rem' }} className="gradient-text">Specifications & Metadata</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Brand & Model</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.brand} {car.model}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Variant</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.variant}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Manufacturing Year</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.year}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>KM Driven</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.kmDriven.toLocaleString()} km</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Fuel Type</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.fuelType}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Transmission</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.transmission}</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Owner Count</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.ownerCount} Previous Owner</strong>
              </div>
              <div>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block' }}>Listing Location</span>
                <strong style={{ fontSize: '1.05rem' }}>{car.location}</strong>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '20px', marginTop: '10px' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Insurance Details</span>
              <p style={{ fontSize: '0.95rem' }}>{car.insuranceDetails || 'No insurance details provided by owner.'}</p>
            </div>

            <div>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', display: 'block', marginBottom: '6px' }}>Registration Details</span>
              <p style={{ fontSize: '0.95rem', fontFamily: 'monospace' }}>{car.rcDetails || 'Not Provided'}</p>
            </div>
          </div>

          {/* User Reviews */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <h2 style={{ fontSize: '1.6rem' }} className="gradient-text">Customer Reviews & Ratings</h2>
            
            {/* List */}
            {reviews.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No reviews yet. Be the first to leave feedback!</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {reviews.map((rev) => (
                  <div key={rev.id} style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <strong>{rev.reviewer.name}</strong>
                      <div style={{ display: 'flex', color: 'var(--warning)', gap: '2px' }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} size={14} fill={i < rev.rating ? 'var(--warning)' : 'none'} />
                        ))}
                      </div>
                    </div>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{rev.comment}</p>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                      {new Date(rev.createdDate).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Add Review Form */}
            {currentUser && !isSeller && (
              <form onSubmit={handleAddReview} style={{ marginTop: '20px', borderTop: '1px solid var(--border-color)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <h3>Add a Review</h3>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                  <span className="form-label" style={{ marginBottom: 0 }}>Rating:</span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button 
                        key={star} 
                        type="button" 
                        onClick={() => setReviewRating(star)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--warning)' }}
                      >
                        <Star size={20} fill={star <= reviewRating ? 'var(--warning)' : 'none'} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <textarea 
                    className="form-input" 
                    rows={3} 
                    placeholder="Describe your review details..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                  />
                </div>
                {reviewSuccess && <p style={{ color: 'var(--success)', fontSize: '0.85rem' }}>{reviewSuccess}</p>}
                <button type="submit" className="btn btn-secondary btn-sm" style={{ alignSelf: 'flex-start' }}>
                  Submit Review
                </button>
              </form>
            )}
          </div>

        </div>

        {/* Right Column: Pricing & Quick Actions Card */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          
          {/* Main Pricing & Info */}
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <span className="badge badge-info" style={{ alignSelf: 'flex-start' }}>{car.status}</span>
            <h1 style={{ fontSize: '2.4rem' }}>{car.brand} {car.model}</h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>{car.variant}</p>
            
            <div style={{ margin: '15px 0', padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', textAlign: 'center' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', textTransform: 'uppercase' }}>Asking Price</span>
              <strong style={{ fontSize: '2.2rem', color: 'var(--accent-secondary)' }}>
                ₹{car.price.toLocaleString('en-IN')}
              </strong>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              <ShieldCheck size={18} style={{ color: 'var(--success)' }} />
              <span>Owner details verified via RC Registry</span>
            </div>
          </div>

          {/* Seller Metadata */}
          <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '15px' }}>
            <div style={{ width: '45px', height: '45px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifySelf: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem' }}>
              {car.seller.name.charAt(0)}
            </div>
            <div>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Listed by</span>
              <strong style={{ fontSize: '0.95rem' }}>{car.seller.name}</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block' }}>Role: {car.seller.role}</span>
            </div>
          </div>

          {/* Customer Booking & Negotiation Panel */}
          {currentUser && !isSeller && car.status === 'AVAILABLE' && (
            <>
              {/* Pricing & Negotiation Form */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', fontSize: '1.2rem' }}>
                  <DollarSign size={18} style={{ color: 'var(--accent-secondary)' }} />
                  Bargain - Make an Offer
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '15px' }}>
                  Enter your price offer. The seller will be notified to accept/reject.
                </p>
                <form onSubmit={handleMakeOffer} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input 
                      type="number" 
                      className="form-input" 
                      placeholder="Enter Offer Amount (INR)"
                      value={offerAmount}
                      onChange={(e) => setOfferAmount(e.target.value)}
                    />
                  </div>
                  {offerSuccess && <p style={{ color: 'var(--success)', fontSize: '0.85rem' }}>{offerSuccess}</p>}
                  {offerError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{offerError}</p>}
                  <button type="submit" className="btn btn-accent" style={{ width: '100%' }}>
                    Send Offer
                  </button>
                </form>
              </div>

              {/* Schedule Test Drive Form */}
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px', fontSize: '1.2rem' }}>
                  <Calendar size={18} style={{ color: 'var(--accent-primary)' }} />
                  Schedule Test Drive
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '15px' }}>
                  Select an available date & time to request approval.
                </p>
                <form onSubmit={handleScheduleBooking} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <input 
                      type="datetime-local" 
                      className="form-input"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                    />
                  </div>
                  {bookingSuccess && <p style={{ color: 'var(--success)', fontSize: '0.85rem' }}>{bookingSuccess}</p>}
                  {bookingError && <p style={{ color: 'var(--danger)', fontSize: '0.85rem' }}>{bookingError}</p>}
                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                    Request Booking
                  </button>
                </form>
              </div>
            </>
          )}

          {isSeller && (
            <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
              <Award size={24} style={{ color: 'var(--accent-primary)', marginBottom: '10px' }} />
              <h4>Listing Owner Dashboard</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px' }}>
                You are the owner of this listed car. Open your profile dashboard to manage details, view booking test drives, review bargain bids, or upload verification credentials.
              </p>
              <button onClick={onNavigateToDashboard} className="btn btn-primary btn-sm" style={{ width: '100%', marginTop: '15px' }}>
                Manage in Dashboard
              </button>
            </div>
          )}

          {!currentUser && (
            <div className="glass-panel" style={{ padding: '30px', textAlign: 'center' }}>
              <h4>Log In to Transact</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '8px' }}>
                Sign in to bargain, request booking test drives, or write ratings feedback.
              </p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
};
