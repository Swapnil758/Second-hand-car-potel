import React, { useState, useEffect } from 'react';
import { Car as CarIcon, LogOut, User as UserIcon, Compass, Shield, Bell, CheckCircle } from 'lucide-react';
import { Home } from './pages/Home';
import { Search } from './pages/Search';
import { CarDetails } from './pages/CarDetails';
import { Dashboard } from './pages/Dashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { Auth } from './pages/Auth';
import { LiveLogPanel } from './components/LiveLogPanel';
import { api } from './utils/api';
import type { AuthResponse, Notification as UserNotification } from './types';
import confetti from 'canvas-confetti';

export default function App() {
  const [currentView, setCurrentView] = useState<'home' | 'search' | 'details' | 'dashboard' | 'admin-dashboard' | 'auth'>('home');
  const [currentUser, setCurrentUser] = useState<AuthResponse | null>(null);
  const [selectedCarId, setSelectedCarId] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useState<Record<string, string>>({});
  
  // Notification states
  const [notifications, setNotifications] = useState<UserNotification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Check login on load
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

  const fetchNotifications = async () => {
    if (!currentUser) return;
    try {
      const list = await api.get<UserNotification[]>('/notifications');
      setNotifications(list);
      setUnreadCount(list.filter((n) => !n.read).length);
    } catch (error) {
      // Ignore initial logs errors
    }
  };

  useEffect(() => {
    if (currentUser) {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 2500);
      return () => clearInterval(interval);
    } else {
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [currentUser]);

  const handleAuthSuccess = (authData: AuthResponse) => {
    setCurrentUser(authData);
    setCurrentView('home');
    confetti({ particleCount: 80, spread: 80, origin: { y: 0.8 } });
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setCurrentUser(null);
    setCurrentView('home');
  };

  const handleNavigateSearch = (params: Record<string, string>) => {
    setSearchParams(params);
    setCurrentView('search');
  };

  const handleCarSelect = (carId: string) => {
    setSelectedCarId(carId);
    setCurrentView('details');
  };

  const handleMarkNotificationRead = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.put(`/notifications/${id}/read`, {});
      fetchNotifications();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="app-container">
      <div className="bg-glow-top"></div>
      
      {/* 1. Header Navbar */}
      <header className="navbar">
        <a 
          href="#" 
          onClick={(e) => {
            e.preventDefault();
            setCurrentView('home');
          }} 
          className="logo gradient-accent-text"
        >
          <CarIcon size={26} style={{ color: 'var(--accent-primary)' }} />
          CarBazaar
        </a>

        {/* Center navigation */}
        <div style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
          <a 
            href="#" 
            onClick={(e) => {
              e.preventDefault();
              handleNavigateSearch({});
            }}
            style={{ 
              color: currentView === 'search' ? 'var(--accent-primary)' : 'var(--text-secondary)',
              textDecoration: 'none',
              fontWeight: 600,
              fontSize: '0.95rem',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Compass size={18} />
            Browse Cars
          </a>

          {currentUser && currentUser.role !== 'ADMIN' && (
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                setCurrentView('dashboard');
              }}
              style={{ 
                color: currentView === 'dashboard' ? 'var(--accent-primary)' : 'var(--text-secondary)',
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <UserIcon size={18} />
              User Dashboard
            </a>
          )}

          {currentUser && currentUser.role === 'ADMIN' && (
            <a 
              href="#" 
              onClick={(e) => {
                e.preventDefault();
                setCurrentView('admin-dashboard');
              }}
              style={{ 
                textDecoration: 'none',
                fontWeight: 600,
                fontSize: '0.95rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                color: currentView === 'admin-dashboard' ? 'var(--accent-primary)' : 'var(--danger)'
              }}
            >
              <Shield size={18} />
              Admin Panel
            </a>
          )}
        </div>

        {/* Right side auth & notifications */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          {currentUser && (
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                style={{ background: 'none', border: 'none', color: 'var(--text-primary)', cursor: 'pointer', position: 'relative', padding: '4px' }}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{ 
                    position: 'absolute', 
                    top: 0, 
                    right: 0, 
                    background: 'var(--danger)', 
                    color: 'white', 
                    fontSize: '0.65rem', 
                    fontWeight: 'bold',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="glass-panel animate-fade-in" style={{ 
                  position: 'absolute', 
                  right: 0, 
                  top: '40px', 
                  width: '320px', 
                  maxHeight: '400px', 
                  overflowY: 'auto', 
                  zIndex: 200, 
                  padding: '15px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  <h4 style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', fontSize: '0.9rem' }}>Recent System Events</h4>
                  {notifications.length === 0 ? (
                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.8rem', textAlign: 'center', padding: '15px 0' }}>
                      No notifications yet
                    </p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {notifications.map((n) => (
                        <div 
                          key={n.id} 
                          style={{ 
                            background: n.read ? 'rgba(255,255,255,0.01)' : 'rgba(99, 102, 241, 0.05)', 
                            padding: '10px', 
                            borderRadius: 'var(--radius-sm)', 
                            fontSize: '0.75rem',
                            border: n.read ? '1px solid transparent' : '1px solid rgba(99, 102, 241, 0.2)'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px' }}>
                            <span>{n.message}</span>
                            {!n.read && (
                              <button 
                                onClick={(e) => handleMarkNotificationRead(n.id, e)} 
                                style={{ background: 'none', border: 'none', color: 'var(--accent-secondary)', cursor: 'pointer' }}
                                title="Mark as Read"
                              >
                                <CheckCircle size={12} />
                              </button>
                            )}
                          </div>
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.65rem', display: 'block', marginTop: '4px' }}>
                            {new Date(n.createdDate).toLocaleTimeString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {currentUser ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                Hi, <strong>{currentUser.name}</strong>
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <LogOut size={14} /> Log Out
              </button>
            </div>
          ) : (
            <button onClick={() => setCurrentView('auth')} className="btn btn-primary btn-sm">
              Log In
            </button>
          )}
        </div>
      </header>

      {/* 2. Main Body Content Switch */}
      <main style={{ flexGrow: 1 }}>
        {currentView === 'home' && <Home onSearch={handleNavigateSearch} onCarSelect={handleCarSelect} />}
        {currentView === 'search' && <Search initialParams={searchParams} onCarSelect={handleCarSelect} />}
        {currentView === 'details' && selectedCarId && (
          <CarDetails 
            carId={selectedCarId} 
            currentUser={currentUser} 
            onBack={() => setCurrentView('search')} 
            onNavigateToDashboard={() => setCurrentView('dashboard')}
          />
        )}
        {currentView === 'dashboard' && currentUser && (
          <Dashboard 
            role={currentUser.role} 
            onCarSelect={handleCarSelect} 
          />
        )}
        {currentView === 'admin-dashboard' && currentUser && <AdminDashboard />}
        {currentView === 'auth' && <Auth onAuthSuccess={handleAuthSuccess} />}
      </main>

      {/* 3. Live Log Console Drawer at Bottom */}
      <LiveLogPanel />
      
      <div className="bg-glow-bottom"></div>
    </div>
  );
}
