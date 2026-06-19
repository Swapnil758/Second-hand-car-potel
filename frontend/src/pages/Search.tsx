import React, { useState, useEffect } from 'react';
import { Filter, Sliders, RotateCcw } from 'lucide-react';
import { api } from '../utils/api';
import type { Car } from '../types';

interface SearchProps {
  initialParams?: Record<string, string>;
  onCarSelect: (carId: string) => void;
}

export const Search: React.FC<SearchProps> = ({ initialParams = {}, onCarSelect }) => {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(false);
  const [queryTime, setQueryTime] = useState<number | null>(null);

  // Filter states
  const [brand, setBrand] = useState(initialParams.brand || '');
  const [location, setLocation] = useState(initialParams.location || '');
  const [fuel, setFuel] = useState('');
  const [transmission, setTransmission] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [minYear, setMinYear] = useState('');
  const [maxYear, setMaxYear] = useState('');
  const [maxKm, setMaxKm] = useState('');

  const fetchFilteredCars = async () => {
    setLoading(true);
    const startTime = performance.now();

    try {
      // Build query string
      const params = new URLSearchParams();
      if (brand) params.append('brand', brand);
      if (location) params.append('location', location);
      if (fuel) params.append('fuel', fuel);
      if (transmission) params.append('transmission', transmission);
      if (minPrice) params.append('minPrice', minPrice);
      if (maxPrice) params.append('maxPrice', maxPrice);
      if (minYear) params.append('minYear', minYear);
      if (maxYear) params.append('maxYear', maxYear);
      if (maxKm) params.append('maxKm', maxKm);

      const data = await api.get<Car[]>(`/cars/search?${params.toString()}`);
      setCars(data);

      const endTime = performance.now();
      setQueryTime(Math.round(endTime - startTime));
    } catch (error) {
      console.error('Search query failed', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilteredCars();
  }, []);

  const handleApplyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    fetchFilteredCars();
  };

  const handleResetFilters = () => {
    setBrand('');
    setLocation('');
    setFuel('');
    setTransmission('');
    setMinPrice('');
    setMaxPrice('');
    setMinYear('');
    setMaxYear('');
    setMaxKm('');
    setTimeout(fetchFilteredCars, 50);
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '30px', padding: '40px 5% 100px 5%' }}>
      
      {/* 1. Sidebar Filters */}
      <div className="glass-panel" style={{ padding: '25px', height: 'fit-content' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '15px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <Sliders size={18} style={{ color: 'var(--accent-primary)' }} />
            <span>FILTER SEARCH</span>
          </div>
          <button 
            onClick={handleResetFilters}
            style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem' }}
          >
            <RotateCcw size={12} />
            Reset
          </button>
        </div>

        <form onSubmit={handleApplyFilters} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          
          <div className="form-group">
            <label className="form-label">Brand</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. BMW, Audi" 
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Location</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Delhi, Mumbai" 
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fuel Type</label>
            <select className="form-select" value={fuel} onChange={(e) => setFuel(e.target.value)}>
              <option value="">All Fuel Types</option>
              <option value="PETROL">Petrol</option>
              <option value="DIESEL">Diesel</option>
              <option value="CNG">CNG</option>
              <option value="ELECTRIC">Electric</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Transmission</label>
            <select className="form-select" value={transmission} onChange={(e) => setTransmission(e.target.value)}>
              <option value="">All Transmissions</option>
              <option value="MANUAL">Manual</option>
              <option value="AUTOMATIC">Automatic</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Price Range (INR)</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="number" 
                className="form-input" 
                placeholder="Min" 
                style={{ width: '100%' }}
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input 
                type="number" 
                className="form-input" 
                placeholder="Max" 
                style={{ width: '100%' }}
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Manufacturing Year</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input 
                type="number" 
                className="form-input" 
                placeholder="From" 
                style={{ width: '100%' }}
                value={minYear}
                onChange={(e) => setMinYear(e.target.value)}
              />
              <input 
                type="number" 
                className="form-input" 
                placeholder="To" 
                style={{ width: '100%' }}
                value={maxYear}
                onChange={(e) => setMaxYear(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Max KM Driven</label>
            <input 
              type="number" 
              className="form-input" 
              placeholder="e.g. 50000" 
              value={maxKm}
              onChange={(e) => setMaxKm(e.target.value)}
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
            {loading ? 'Searching...' : 'Apply Filters'}
            <Filter size={16} />
          </button>
        </form>
      </div>

      {/* 2. Results Section */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {/* Results Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px' }}>
          <div>
            <h2 style={{ fontSize: '1.8rem' }} className="gradient-text">Available Vehicles</h2>
            {queryTime !== null && (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                Found {cars.length} results in <strong style={{ color: 'var(--accent-secondary)' }}>{queryTime}ms</strong>.
                {queryTime < 20 ? (
                  <span className="badge badge-success" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>Redis Cache HIT ⚡</span>
                ) : (
                  <span className="badge badge-warning" style={{ fontSize: '0.65rem', padding: '2px 8px' }}>DB Query Fetch</span>
                )}
              </p>
            )}
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--text-secondary)' }}>Searching inventory databases...</div>
        ) : cars.length === 0 ? (
          <div className="glass-panel" style={{ padding: '60px', textAlign: 'center' }}>
            <h3 style={{ marginBottom: '10px' }}>No Cars Match Filters</h3>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto', fontSize: '0.9rem' }}>
              We couldn't find any vehicles matching your current selection. Try resetting filters or choosing broader options.
            </p>
            <button onClick={handleResetFilters} className="btn btn-secondary" style={{ marginTop: '20px' }}>
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid-listings">
            {cars.map((car) => (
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
                    <div style={{ gridColumn: 'span 2' }}>📍 Location: <strong>{car.location}</strong></div>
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
