import React, { useState } from 'react';
import { LogIn, UserPlus, Shield, Eye, EyeOff } from 'lucide-react';
import { api } from '../utils/api';
import type { AuthResponse } from '../types';

interface AuthProps {
  onAuthSuccess: (authData: AuthResponse) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<'CUSTOMER' | 'SELLER' | 'DEALER' | 'ADMIN'>('CUSTOMER');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        const data = await api.post<AuthResponse>('/auth/login', { email, password });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        onAuthSuccess(data);
      } else {
        const data = await api.post<AuthResponse>('/auth/register', {
          name,
          email,
          phone,
          password,
          role,
        });
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data));
        onAuthSuccess(data);
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const autofillUser = (type: 'customer' | 'seller' | 'admin' | 'dealer') => {
    setEmail(`${type}@carbazaar.com`);
    setPassword('password123');
    setIsLogin(true);
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px 20px', minHeight: 'calc(100vh - 200px)' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '480px', padding: '40px' }}>
        
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <div style={{ 
            display: 'inline-flex', 
            background: 'rgba(99, 102, 241, 0.1)', 
            padding: '16px', 
            borderRadius: '50%', 
            marginBottom: '16px', 
            color: 'var(--accent-primary)' 
          }}>
            <Shield size={32} />
          </div>
          <h2 style={{ fontSize: '2rem', marginBottom: '8px' }}>
            {isLogin ? 'Welcome Back' : 'Join CarBazaar'}
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            {isLogin ? 'Sign in to access your portal' : 'Create an account to start browsing & selling'}
          </p>
        </div>

        {error && (
          <div className="badge badge-danger" style={{ width: '100%', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '20px', display: 'block', textAlign: 'center', fontSize: '0.85rem' }}>
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {!isLogin && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name</label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Enter name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input 
                  type="tel" 
                  className="form-input" 
                  placeholder="Enter phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Role</label>
                <select 
                  className="form-select"
                  value={role}
                  onChange={(e: any) => setRole(e.target.value)}
                >
                  <option value="CUSTOMER">Customer (Buy / Bid / Schedule Test Drive)</option>
                  <option value="SELLER">Individual Seller (List & Manage Cars)</option>
                  <option value="DEALER">Car Dealer (Bulk Listing & Test Drive Hubs)</option>
                  <option value="ADMIN">Platform Admin (Approve & Block Listings)</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input 
              type="email" 
              className="form-input" 
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input 
                type={showPassword ? 'text' : 'password'} 
                className="form-input" 
                placeholder="••••••••"
                style={{ width: '100%', paddingRight: '45px' }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                style={{ 
                  position: 'absolute', 
                  right: '15px', 
                  top: '50%', 
                  transform: 'translateY(-50%)', 
                  background: 'none', 
                  border: 'none', 
                  color: 'var(--text-secondary)',
                  cursor: 'pointer'
                }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ marginTop: '10px' }} disabled={loading}>
            {loading ? 'Authenticating...' : isLogin ? 'Sign In' : 'Sign Up'}
            {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
          </button>
        </form>

        {/* Toggle */}
        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem' }}>
          <span style={{ color: 'var(--text-secondary)' }}>
            {isLogin ? "Don't have an account? " : 'Already have an account? '}
          </span>
          <button 
            type="button" 
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
            }}
            style={{ background: 'none', border: 'none', color: 'var(--accent-primary)', fontWeight: 700, cursor: 'pointer', outline: 'none' }}
          >
            {isLogin ? 'Create one here' : 'Sign in here'}
          </button>
        </div>

        {/* Demo Fast Login */}
        <div style={{ marginTop: '30px', paddingTop: '20px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '10px', textAlign: 'center' }}>
            Fast Demo Login (Pre-seeded Roles)
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <button type="button" onClick={() => autofillUser('customer')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.75rem' }}>
              Customer Portal
            </button>
            <button type="button" onClick={() => autofillUser('seller')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.75rem' }}>
              Seller Portal
            </button>
            <button type="button" onClick={() => autofillUser('dealer')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.75rem' }}>
              Dealer Portal
            </button>
            <button type="button" onClick={() => autofillUser('admin')} className="btn btn-secondary btn-sm" style={{ fontSize: '0.75rem' }}>
              Platform Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
