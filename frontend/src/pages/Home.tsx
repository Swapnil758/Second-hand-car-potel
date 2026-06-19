import React, { useState, useEffect } from 'react';
import { Search, MapPin, Calendar, ShieldCheck, Zap, MessageSquare } from 'lucide-react';
import { api } from '../utils/api';
import type { Car } from '../types';

interface HomeProps {
  onSearch: (params: Record<string, string>) => void;
  onCarSelect: (carId: string) => void;
}

export const Home: React.FC<HomeProps> = ({ onSearch, onCarSelect }) => {
  const [featuredCars, setFeaturedCars] = useState<Car[]>([]);
  const [searchBrand, setSearchBrand] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const cars = await api.get<Car[]>('/cars');
        // Filter out sold cars or just show the top 3 available
        setFeaturedCars(cars.slice(0, 3));
      } catch (error) {
        console.error('Failed to load featured cars', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({ brand: searchBrand, location: searchLocation });
  };

  const handlePopularSearch = (brand: string, location: string) => {
    onSearch({ brand, location });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '80px', paddingBottom: '100px' }}>
      
      {/* 1. Hero Section */}
      <div style={{ position: 'relative', padding: '100px 5% 60px 5%', textAlign: 'center' }}>
        <div className="bg-glow-top"></div>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="badge badge-info" style={{ alignSelf: 'center', fontSize: '0.8rem', padding: '6px 16px' }}>
            <Zap size={12} style={{ marginRight: '6px' }} />
            REAL-TIME REDIS MOCK INTEGRATION ENABLED
          </div>
          <h1 style={{ fontSize: '3.6rem', lineHeight: '1.1' }} className="gradient-text">
            Find Your Dream Car.<br />Verified & Guaranteed.
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.2rem', maxWidth: '600px', margin: '0 auto' }}>
            CarBazaar is the premium marketplace for certified second-hand cars. Schedule test drives, bargain directly, and secure transactions instantly.
          </p>

          {/* Search Box */}
          <form onSubmit={handleSearchSubmit} className="glass-panel" style={{ 
            display: 'flex', 
            gap: '15px', 
            padding: '16px', 
            borderRadius: 'var(--radius-lg)',
            marginTop: '30px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            <div style={{ flexGrow: 1, display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
              <Search size={18} style={{ color: 'var(--accent-primary)' }} />
              <input 
                type="text" 
                placeholder="What brand are you looking for? (e.g. BMW, Audi)" 
                style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.95rem' }}
                value={searchBrand}
                onChange={(e) => setSearchBrand(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '10px', alignItems: 'center', background: 'rgba(255,255,255,0.02)', padding: '10px 16px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)', minWidth: '200px' }}>
              <MapPin size={18} style={{ color: 'var(--accent-secondary)' }} />
              <input 
                type="text" 
                placeholder="Location (e.g. Delhi, Mumbai)" 
                style={{ background: 'none', border: 'none', color: 'white', width: '100%', outline: 'none', fontSize: '0.95rem' }}
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ height: '46px', padding: '0 30px' }}>
              Search Inventory
            </button>
          </form>

          {/* Popular / Cached Searches */}
          <div style={{ marginTop: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Popular searches (Pre-cached in Redis):</span>
            <button onClick={() => handlePopularSearch('BMW', 'Delhi')} className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)', padding: '4px 12px', fontSize: '0.75rem' }}>
              BMW in Delhi ⚡
            </button>
            <button onClick={() => handlePopularSearch('Audi', 'Mumbai')} className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)', padding: '4px 12px', fontSize: '0.75rem' }}>
              Audi in Mumbai ⚡
            </button>
            <button onClick={() => handlePopularSearch('Hyundai', 'Delhi')} className="btn btn-secondary btn-sm" style={{ borderRadius: 'var(--radius-full)', padding: '4px 12px', fontSize: '0.75rem' }}>
              Hyundai in Delhi
            </button>
          </div>

        </div>
      </div>

      {/* 2. Features Grid */}
      <div style={{ padding: '0 5%' }}>
        <h2 style={{ textAlign: 'center', fontSize: '2.2rem', marginBottom: '40px' }} className="gradient-text">
          Why Buyers & Sellers Trust CarBazaar
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '30px' }}>
          
          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ color: 'var(--accent-primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '10px', borderRadius: '8px', alignSelf: 'flex-start' }}>
              <ShieldCheck size={24} />
            </div>
            <h3>Document Verification</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Sellers upload critical documents (RC details, insurance). Our platform checks validation, instantly updating verification status for secure buyer browses.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ color: 'var(--accent-secondary)', background: 'rgba(34, 211, 238, 0.1)', padding: '10px', borderRadius: '8px', alignSelf: 'flex-start' }}>
              <MessageSquare size={24} />
            </div>
            <h3>Pricing Negotiation</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Send interactive, realistic bargain offers to listing owners. Sellers can immediately accept or reject bids via the central offers panel.
            </p>
          </div>

          <div className="glass-panel" style={{ padding: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div style={{ color: 'var(--accent-primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '10px', borderRadius: '8px', alignSelf: 'flex-start' }}>
              <Calendar size={24} />
            </div>
            <h3>Test Drive Scheduler</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
              Directly select open slots on verified vehicles to lock in dealer/seller approved test drives. Keep track of status approvals.
            </p>
          </div>

        </div>
      </div>

      {/* 3. Featured Car Listings */}
      <div style={{ padding: '0 5%' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '30px' }}>
          <div>
            <h2 style={{ fontSize: '2.2rem' }} className="gradient-text">Featured Listings</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem' }}>Pristine condition cars hand-picked for you</p>
          </div>
          <button onClick={() => onSearch({})} className="btn btn-secondary">
            View All Cars
          </button>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px 0', color: 'var(--text-secondary)' }}>Loading inventory...</div>
        ) : (
          <div className="grid-listings">
            {featuredCars.map((car) => (
              <div 
                key={car.id} 
                className="glass-panel glass-panel-interactive card-car"
                onClick={() => onCarSelect(car.id)}
                style={{ cursor: 'pointer' }}
              >
                <div className="card-car-img-container">
                  <img 
                    src={car.images && car.images.length > 0 ? car.images[0].imageUrl : 'https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&q=80&w=800'} 
                    alt={car.brand} 
                    className="card-car-img" 
                  />
                  <div style={{ position: 'absolute', top: '15px', right: '15px' }}>
                    <span className="badge badge-success">{car.status}</span>
                  </div>
                </div>
                <div className="card-car-content">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: '700' }}>{car.brand} {car.model}</h3>
                    <span style={{ color: 'var(--accent-secondary)', fontWeight: 800 }}>
                      ₹{car.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{car.variant}</p>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', borderTop: '1px solid var(--border-color)', paddingTop: '15px', marginTop: '5px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    <div>📅 Year: <strong>{car.year}</strong></div>
                    <div>⛽ Fuel: <strong>{car.fuelType}</strong></div>
                    <div>⚙️ Trans: <strong>{car.transmission}</strong></div>
                    <div>🛣️ driven: <strong>{car.kmDriven.toLocaleString()} km</strong></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
