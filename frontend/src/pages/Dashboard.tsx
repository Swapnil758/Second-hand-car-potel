import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Check, X, FileText, CreditCard, DollarSign, Calendar, Eye, Heart, CloudLightning } from 'lucide-react';
import { api } from '../utils/api';
import type { Car, Booking, Offer, Wishlist, DocumentVerify, Role } from '../types';
import confetti from 'canvas-confetti';

interface DashboardProps {
  role: Role;
  onCarSelect: (carId: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ role, onCarSelect }) => {
  const [activeTab, setActiveTab] = useState('');
  
  // Data lists
  const [cars, setCars] = useState<Car[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [wishlist, setWishlist] = useState<Wishlist[]>([]);

  // Create listing form states
  const [isAddingCar, setIsAddingCar] = useState(false);
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [year, setYear] = useState('');
  const [fuelType, setFuelType] = useState('PETROL');
  const [transmission, setTransmission] = useState('MANUAL');
  const [kmDriven, setKmDriven] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [ownerCount, setOwnerCount] = useState('1');
  const [insurance, setInsurance] = useState('');
  const [rcDetails, setRcDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // S3 Document Upload Form states
  const [uploadCarId, setUploadCarId] = useState('');
  const [docType, setDocType] = useState('RC_BOOK');
  const [dummyFilename, setDummyFilename] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState('');
  const [documents, setDocuments] = useState<DocumentVerify[]>([]);

  const loadData = async () => {
    try {
      if (role === 'CUSTOMER') {
        const myBookings = await api.get<Booking[]>('/bookings/my');
        setBookings(myBookings);
        const myOffers = await api.get<Offer[]>('/offers/sent');
        setOffers(myOffers);
        const myWish = await api.get<Wishlist[]>('/wishlist/my');
        setWishlist(myWish);
      } else if (role === 'SELLER' || role === 'DEALER') {
        const myCars = await api.get<Car[]>('/cars/my');
        setCars(myCars);
        const bookingReqs = await api.get<Booking[]>('/bookings/requests');
        setBookings(bookingReqs);
        const offerReqs = await api.get<Offer[]>('/offers/received');
        setOffers(offerReqs);
      }
    } catch (error) {
      console.error('Failed to load dashboard data', error);
    }
  };

  useEffect(() => {
    // Set default active tab based on role
    if (role === 'CUSTOMER') {
      setActiveTab('bookings');
    } else {
      setActiveTab('my-cars');
    }
    loadData();
  }, [role]);

  const handleCreateCar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const carPayload = {
        brand,
        model,
        variant,
        year: parseInt(year),
        fuelType,
        transmission,
        kmDriven: parseInt(kmDriven),
        price: parseFloat(price),
        location,
        ownerCount: parseInt(ownerCount),
        insuranceDetails: insurance,
        rcDetails,
        images: imageUrl ? [{ imageUrl }] : []
      };

      await api.post('/cars', carPayload);
      setIsAddingCar(false);
      
      // Reset Form
      setBrand('');
      setModel('');
      setVariant('');
      setYear('');
      setKmDriven('');
      setPrice('');
      setLocation('');
      setInsurance('');
      setRcDetails('');
      setImageUrl('');

      loadData();
      confetti({ particleCount: 40, spread: 60 });
    } catch (error: any) {
      alert(error.message || 'Failed to list car');
    }
  };

  const handleDeleteCar = async (carId: string) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;
    try {
      await api.delete(`/cars/${carId}`);
      loadData();
    } catch (error: any) {
      alert(error.message || 'Failed to delete car');
    }
  };

  // Manage Bookings
  const handleBookingAction = async (bookingId: string, status: 'APPROVED' | 'CANCELLED') => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      loadData();
      if (status === 'APPROVED') {
        confetti({ particleCount: 30, colors: ['#10b981'] });
      }
    } catch (error: any) {
      alert(error.message || 'Operation failed');
    }
  };

  // Manage Offers
  const handleOfferAction = async (offerId: string, status: 'ACCEPTED' | 'REJECTED') => {
    try {
      await api.put(`/offers/${offerId}/respond`, { status });
      loadData();
      if (status === 'ACCEPTED') {
        confetti({ particleCount: 30, colors: ['#10b981'] });
      }
    } catch (error: any) {
      alert(error.message || 'Offer response failed');
    }
  };

  // Simulate Document Upload to S3
  const handleDocUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadCarId) {
      alert('Select a car to link the document');
      return;
    }
    setUploadSuccess('');
    setUploadProgress(0);

    // Simulate progress bar movement
    const interval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev === null) return 0;
        if (prev >= 100) {
          clearInterval(interval);
          completeDocUpload();
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const completeDocUpload = async () => {
    try {
      await api.post('/documents/upload', {
        carId: uploadCarId,
        docType,
        filename: dummyFilename || 'cert_document.pdf'
      });
      setUploadSuccess(`Document verified and uploaded directly to S3 bucket!`);
      setUploadProgress(null);
      setDummyFilename('');
      
      // Load docs for selected car
      const docs = await api.get<DocumentVerify[]>(`/documents/car/${uploadCarId}`);
      setDocuments(docs);
    } catch (error: any) {
      alert(error.message || 'Failed to upload document details');
      setUploadProgress(null);
    }
  };

  const handleSelectCarForDocs = async (carId: string) => {
    setUploadCarId(carId);
    setUploadSuccess('');
    try {
      const docs = await api.get<DocumentVerify[]>(`/documents/car/${carId}`);
      setDocuments(docs);
    } catch (error) {
      console.error(error);
    }
  };

  // Simulate Payment Gateway Checkout
  const handlePaymentCheckout = async (booking: Booking) => {
    try {
      const checkoutAmount = 25000.0; // Simulated Booking Fee
      
      const payload = {
        bookingId: booking.id,
        amount: checkoutAmount,
        gateway: 'stripe'
      };

      await api.post('/payments/charge', payload);
      
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 }
      });

      alert(`Stripe Checkout Success! ₹${checkoutAmount.toLocaleString()} booking fee paid. Test drive schedule locked.`);
      loadData();
    } catch (error: any) {
      alert(error.message || 'Payment checkout failed');
    }
  };

  return (
    <div className="dashboard-layout">
      
      {/* Sidebar Navigation */}
      <div className="dashboard-sidebar">
        <div style={{ padding: '0 16px 20px 16px', borderBottom: '1px solid var(--border-color)', marginBottom: '15px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Log in Role</span>
          <strong style={{ fontSize: '1.1rem', color: 'var(--accent-secondary)' }}>{role}</strong>
        </div>

        {role === 'CUSTOMER' && (
          <>
            <button onClick={() => setActiveTab('bookings')} className={`dashboard-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}>
              <Calendar size={18} />
              Bookings & Drives
            </button>
            <button onClick={() => setActiveTab('offers')} className={`dashboard-sidebar-item ${activeTab === 'offers' ? 'active' : ''}`}>
              <DollarSign size={18} />
              Bids & Offers
            </button>
            <button onClick={() => setActiveTab('wishlist')} className={`dashboard-sidebar-item ${activeTab === 'wishlist' ? 'active' : ''}`}>
              <Heart size={18} />
              Saved Wishlist
            </button>
          </>
        )}

        {(role === 'SELLER' || role === 'DEALER') && (
          <>
            <button onClick={() => setActiveTab('my-cars')} className={`dashboard-sidebar-item ${activeTab === 'my-cars' ? 'active' : ''}`}>
              <Eye size={18} />
              My Car Listings
            </button>
            <button onClick={() => setActiveTab('bookings')} className={`dashboard-sidebar-item ${activeTab === 'bookings' ? 'active' : ''}`}>
              <Calendar size={18} />
              Drive Requests
            </button>
            <button onClick={() => setActiveTab('offers')} className={`dashboard-sidebar-item ${activeTab === 'offers' ? 'active' : ''}`}>
              <DollarSign size={18} />
              Offers Received
            </button>
            <button onClick={() => setActiveTab('verification')} className={`dashboard-sidebar-item ${activeTab === 'verification' ? 'active' : ''}`}>
              <FileText size={18} />
              Document Center
            </button>
          </>
        )}
      </div>

      {/* Content Area */}
      <div className="dashboard-content">
        
        {/* TAB 1: Bookings & Test Drives */}
        {activeTab === 'bookings' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">Test Drive Bookings</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {role === 'CUSTOMER' ? 'Monitor test drive approvals and pay booking fee deposits.' : 'Approve or cancel test drive requests from customers.'}
              </p>
            </div>

            {bookings.length === 0 ? (
              <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No active test drive schedules found.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {bookings.map((booking) => (
                  <div key={booking.id} className="glass-panel" style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <h3 onClick={() => onCarSelect(booking.car.id)} style={{ fontSize: '1.2rem', cursor: 'pointer', textDecoration: 'underline' }}>
                          {booking.car.brand} {booking.car.model}
                        </h3>
                        <span className={`badge ${
                          booking.status === 'APPROVED' ? 'badge-success' :
                          booking.status === 'COMPLETED' ? 'badge-info' :
                          booking.status === 'CANCELLED' ? 'badge-danger' : 'badge-warning'
                        }`}>{booking.status}</span>
                      </div>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        📅 Scheduled: <strong>{new Date(booking.bookingDate).toLocaleString()}</strong>
                      </p>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        👤 {role === 'CUSTOMER' ? `Seller: ${booking.car.seller.name}` : `Customer: ${booking.user.name}`} | 📍 {booking.car.location}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      {role === 'CUSTOMER' && booking.status === 'PENDING' && (
                        <button onClick={() => handleBookingAction(booking.id, 'CANCELLED')} className="btn btn-danger btn-sm">
                          Cancel Request
                        </button>
                      )}
                      
                      {role === 'CUSTOMER' && booking.status === 'APPROVED' && (
                        <button onClick={() => handlePaymentCheckout(booking)} className="btn btn-primary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <CreditCard size={14} />
                          Pay Booking Fee (₹25k)
                        </button>
                      )}

                      {(role === 'SELLER' || role === 'DEALER') && booking.status === 'PENDING' && (
                        <>
                          <button onClick={() => handleBookingAction(booking.id, 'APPROVED')} className="btn btn-primary btn-sm">
                            <Check size={14} /> Approve
                          </button>
                          <button onClick={() => handleBookingAction(booking.id, 'CANCELLED')} className="btn btn-danger btn-sm">
                            <X size={14} /> Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Offers & Price Negotiations */}
        {activeTab === 'offers' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">Pricing Negotiation Bids</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                {role === 'CUSTOMER' ? 'Track your sent bargaining offers.' : 'Review bargaining offers received from buyers.'}
              </p>
            </div>

            {offers.length === 0 ? (
              <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                No negotiation offers recorded.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                {offers.map((offer) => (
                  <div key={offer.id} className="glass-panel" style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                        <h3 onClick={() => onCarSelect(offer.car.id)} style={{ fontSize: '1.2rem', cursor: 'pointer', textDecoration: 'underline' }}>
                          {offer.car.brand} {offer.car.model}
                        </h3>
                        <span className={`badge ${
                          offer.status === 'ACCEPTED' ? 'badge-success' :
                          offer.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'
                        }`}>{offer.status}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '15px', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-muted)' }}>Asking Price: <strong style={{ color: 'white' }}>₹{offer.car.price.toLocaleString()}</strong></span>
                        <span style={{ color: 'var(--text-muted)' }}>Bargained Bid: <strong style={{ color: 'var(--accent-secondary)' }}>₹{offer.offerAmount.toLocaleString()}</strong></span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '6px' }}>
                        👤 {role === 'CUSTOMER' ? `Seller: ${offer.car.seller.name}` : `Buyer: ${offer.buyer.name}`}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      {(role === 'SELLER' || role === 'DEALER') && offer.status === 'PENDING' && (
                        <>
                          <button onClick={() => handleOfferAction(offer.id, 'ACCEPTED')} className="btn btn-primary btn-sm">
                            <Check size={14} /> Accept Bid
                          </button>
                          <button onClick={() => handleOfferAction(offer.id, 'REJECTED')} className="btn btn-danger btn-sm">
                            <X size={14} /> Decline
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Customer Wishlist */}
        {activeTab === 'wishlist' && role === 'CUSTOMER' && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">Saved Vehicles Wishlist</h2>
            {wishlist.length === 0 ? (
              <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                Your wishlist is empty. Browse listings to save cars.
              </div>
            ) : (
              <div className="grid-listings">
                {wishlist.map((item) => (
                  <div key={item.id} className="glass-panel card-car" onClick={() => onCarSelect(item.car.id)} style={{ cursor: 'pointer' }}>
                    <div className="card-car-img-container">
                      <img src={item.car.images && item.car.images.length > 0 ? item.car.images[0].imageUrl : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800'} alt={item.car.brand} className="card-car-img" />
                    </div>
                    <div className="card-car-content">
                      <h3>{item.car.brand} {item.car.model}</h3>
                      <p style={{ color: 'var(--accent-secondary)', fontWeight: 800 }}>₹{item.car.price.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Seller Cars Inventory Management */}
        {activeTab === 'my-cars' && (role === 'SELLER' || role === 'DEALER') && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">My Listed Inventory</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Create, update, and manage your vehicle marketplace cards.</p>
              </div>
              <button onClick={() => setIsAddingCar(!isAddingCar)} className="btn btn-primary btn-sm">
                <Plus size={16} /> Add Vehicle Listing
              </button>
            </div>

            {isAddingCar && (
              <div className="glass-panel" style={{ padding: '30px' }}>
                <h3 style={{ marginBottom: '20px' }}>List New Car</h3>
                <form onSubmit={handleCreateCar} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label">Brand Name</label>
                    <input type="text" className="form-input" placeholder="e.g. BMW, Mercedes" value={brand} onChange={(e) => setBrand(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Model Name</label>
                    <input type="text" className="form-input" placeholder="e.g. X5, C-Class" value={model} onChange={(e) => setModel(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Variant / Edition</label>
                    <input type="text" className="form-input" placeholder="e.g. xDrive30d Luxury Line" value={variant} onChange={(e) => setVariant(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Manufacturing Year</label>
                    <input type="number" className="form-input" placeholder="e.g. 2021" value={year} onChange={(e) => setYear(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Fuel Type</label>
                    <select className="form-select" value={fuelType} onChange={(e) => setFuelType(e.target.value)}>
                      <option value="PETROL">Petrol</option>
                      <option value="DIESEL">Diesel</option>
                      <option value="CNG">CNG</option>
                      <option value="ELECTRIC">Electric</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Transmission</label>
                    <select className="form-select" value={transmission} onChange={(e) => setTransmission(e.target.value)}>
                      <option value="MANUAL">Manual</option>
                      <option value="AUTOMATIC">Automatic</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">KM Driven</label>
                    <input type="number" className="form-input" placeholder="e.g. 25000" value={kmDriven} onChange={(e) => setKmDriven(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Asking Price (INR)</label>
                    <input type="number" className="form-input" placeholder="e.g. 4500000" value={price} onChange={(e) => setPrice(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Listing Location</label>
                    <input type="text" className="form-input" placeholder="e.g. Delhi, Mumbai" value={location} onChange={(e) => setLocation(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Number of Owners</label>
                    <select className="form-select" value={ownerCount} onChange={(e) => setOwnerCount(e.target.value)}>
                      <option value="1">1st Owner</option>
                      <option value="2">2nd Owner</option>
                      <option value="3">3rd Owner</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Registration RC Number</label>
                    <input type="text" className="form-input" placeholder="e.g. DL3C-AA-1234" value={rcDetails} onChange={(e) => setRcDetails(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Insurance Details</label>
                    <input type="text" className="form-input" placeholder="e.g. Comprehensive active till Oct 2026" value={insurance} onChange={(e) => setInsurance(e.target.value)} required />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label className="form-label">Car Image URL</label>
                    <input type="url" className="form-input" placeholder="https://images.unsplash.com/..." value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} />
                  </div>
                  
                  <div style={{ gridColumn: 'span 2', display: 'flex', gap: '10px', marginTop: '10px' }}>
                    <button type="submit" className="btn btn-primary">List Car Card</button>
                    <button type="button" onClick={() => setIsAddingCar(false)} className="btn btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {cars.length === 0 ? (
              <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                You have not listed any cars yet.
              </div>
            ) : (
              <div className="grid-listings">
                {cars.map((car) => (
                  <div key={car.id} className="glass-panel card-car">
                    <div className="card-car-img-container">
                      <img src={car.images && car.images.length > 0 ? car.images[0].imageUrl : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800'} alt={car.brand} className="card-car-img" />
                      <div style={{ position: 'absolute', top: '10px', right: '10px' }}>
                        <span className="badge badge-warning">{car.status}</span>
                      </div>
                    </div>
                    <div className="card-car-content" style={{ padding: '15px' }}>
                      <h4 onClick={() => onCarSelect(car.id)} style={{ cursor: 'pointer', textDecoration: 'underline' }}>{car.brand} {car.model}</h4>
                      <p style={{ color: 'var(--accent-secondary)', fontWeight: 700, fontSize: '0.95rem' }}>₹{car.price.toLocaleString()}</p>
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', borderTop: '1px solid var(--border-color)', paddingTop: '10px' }}>
                        <button onClick={() => handleSelectCarForDocs(car.id)} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 8px', fontSize: '0.75rem' }}>
                          <FileText size={12} /> Verification Docs
                        </button>
                        <button onClick={() => handleDeleteCar(car.id)} className="btn btn-danger btn-sm" style={{ padding: '4px' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 5: Document S3 Center */}
        {activeTab === 'verification' && (role === 'SELLER' || role === 'DEALER') && (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
            <div>
              <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">Document S3 Center</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Upload verification certificates for your listed cars. To sell a car, you must upload verified RC Book & Insurance documents.</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px' }}>
              
              {/* Upload Panel */}
              <div className="glass-panel" style={{ padding: '25px' }}>
                <h3 style={{ marginBottom: '15px' }}>Upload Form</h3>
                
                <form onSubmit={handleDocUpload} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  <div className="form-group">
                    <label className="form-label">Link to Listing Car</label>
                    <select className="form-select" value={uploadCarId} onChange={(e) => handleSelectCarForDocs(e.target.value)}>
                      <option value="">-- Select Car --</option>
                      {cars.map((c) => (
                        <option key={c.id} value={c.id}>{c.brand} {c.model} ({c.rcDetails})</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Document Certificate Type</label>
                    <select className="form-select" value={docType} onChange={(e) => setDocType(e.target.value)}>
                      <option value="RC_BOOK">Registration Certificate (RC Book)</option>
                      <option value="INSURANCE">Insurance Certificate Policy</option>
                      <option value="POLLUTION_CERT">Pollution Certificate (PUC)</option>
                      <option value="DRIVING_LICENSE">Driving License (DL)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Certificate Filename</label>
                    <input type="text" className="form-input" placeholder="e.g. rc_card.pdf" value={dummyFilename} onChange={(e) => setDummyFilename(e.target.value)} required />
                  </div>

                  {uploadProgress !== null && (
                    <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '4px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '4px' }}>
                        <span>Uploading to AWS S3...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.1)', height: '6px', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ background: 'var(--accent-secondary)', width: `${uploadProgress}%`, height: '100%', transition: 'width 0.2s' }}></div>
                      </div>
                    </div>
                  )}

                  {uploadSuccess && (
                    <p style={{ color: 'var(--success)', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <CloudLightning size={14} /> {uploadSuccess}
                    </p>
                  )}

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={uploadProgress !== null || !uploadCarId}>
                    Simulate S3 Upload
                  </button>
                </form>
              </div>

              {/* Status List */}
              <div className="glass-panel" style={{ padding: '25px' }}>
                <h3 style={{ marginBottom: '15px' }}>Linked Documents</h3>
                {!uploadCarId ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>Select a listed car from the left dropdown to view uploaded verification documents.</p>
                ) : documents.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', fontStyle: 'italic' }}>No documents uploaded yet for this vehicle. Upload RC & Insurance to activate listing.</p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {documents.map((doc) => (
                      <div key={doc.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '10px' }}>
                        <div>
                          <strong>{doc.docType}</strong>
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" style={{ display: 'block', fontSize: '0.7rem', color: 'var(--accent-secondary)', wordBreak: 'break-all' }}>
                            {doc.fileUrl}
                          </a>
                        </div>
                        <span className={`badge ${
                          doc.status === 'VERIFIED' ? 'badge-success' :
                          doc.status === 'REJECTED' ? 'badge-danger' : 'badge-warning'
                        }`}>{doc.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
