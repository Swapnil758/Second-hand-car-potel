import React, { useState, useEffect } from 'react';
import { Shield, Users, Car as CarIcon, DollarSign, FileText, Check, ShieldAlert } from 'lucide-react';
import { api } from '../utils/api';
import type { User, Car, DocumentVerify } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import confetti from 'canvas-confetti';

export const AdminDashboard: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState('moderation-users');
  
  // States
  const [reportStats, setReportStats] = useState<any>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [cars, setCars] = useState<Car[]>([]);
  const [pendingDocs, setPendingDocs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    try {
      const stats = await api.get<any>('/admin/reports');
      setReportStats(stats);

      const allUsers = await api.get<User[]>('/admin/users');
      setUsers(allUsers);

      const allCars = await api.get<Car[]>('/admin/cars');
      setCars(allCars);

      // Gather all documents that are PENDING
      const docsList: any[] = [];
      for (const car of allCars) {
        const docs = await api.get<DocumentVerify[]>(`/documents/car/${car.id}`);
        docs.forEach((d) => {
          if (d.status === 'PENDING') {
            docsList.push({ ...d, car });
          }
        });
      }
      setPendingDocs(docsList);
    } catch (error) {
      console.error('Failed to load admin panel data', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleUpdateUserStatus = async (userId: string, currentStatus: string) => {
    try {
      const status = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
      await api.put(`/admin/users/${userId}/status`, { status });
      loadAdminData();
      confetti({ particleCount: 30, colors: ['#ef4444', '#f59e0b'] });
    } catch (error: any) {
      alert(error.message || 'Failed to update user status');
    }
  };

  const handleVerifyDocument = async (docId: string, status: 'VERIFIED' | 'REJECTED') => {
    try {
      await api.put(`/documents/${docId}/verify`, { status });
      loadAdminData();
      confetti({ particleCount: 30, colors: ['#10b981'] });
    } catch (error: any) {
      alert(error.message || 'Document verification failed');
    }
  };

  const handleManualCarStatus = async (carId: string, status: 'AVAILABLE' | 'SOLD') => {
    try {
      await api.put(`/admin/cars/${carId}/status`, { status });
      loadAdminData();
      confetti({ particleCount: 40 });
    } catch (error: any) {
      alert(error.message || 'Failed to approve car listing');
    }
  };

  if (loading) {
    return <div style={{ textAlign: 'center', padding: '100px 0', color: 'var(--text-secondary)' }}>Loading analytical workspace...</div>;
  }

  // Prepping Chart Data
  const chartData = reportStats ? [
    { name: 'Available', value: reportStats.carsAvailable },
    { name: 'Pending Verification', value: reportStats.carsPending },
    { name: 'Sold Listings', value: reportStats.carsSold },
  ] : [];

  return (
    <div className="dashboard-layout">
      
      {/* Sidebar navigation */}
      <div className="dashboard-sidebar">
        <div style={{ padding: '0 16px 20px 16px', borderBottom: '1px solid var(--border-color)', marginBottom: '15px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', textTransform: 'uppercase' }}>Administrator</span>
          <strong style={{ fontSize: '1.1rem', color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Shield size={16} /> SECURE SHELL
          </strong>
        </div>

        <button onClick={() => setActiveSubTab('moderation-users')} className={`dashboard-sidebar-item ${activeSubTab === 'moderation-users' ? 'active' : ''}`}>
          <Users size={18} />
          User Accounts
        </button>
        <button onClick={() => setActiveSubTab('moderation-cars')} className={`dashboard-sidebar-item ${activeSubTab === 'moderation-cars' ? 'active' : ''}`}>
          <CarIcon size={18} />
          Car Inventory
        </button>
        <button onClick={() => setActiveSubTab('moderation-docs')} className={`dashboard-sidebar-item ${activeSubTab === 'moderation-docs' ? 'active' : ''}`}>
          <FileText size={18} />
          Document Approvals ({pendingDocs.length})
        </button>
      </div>

      {/* Main dashboard content */}
      <div className="dashboard-content" style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Reports & Metrics Summary */}
        {reportStats && (
          <div>
            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px' }} className="gradient-text">Platform Reports Analytics</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '30px' }}>
              <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ color: 'var(--accent-primary)', background: 'rgba(99, 102, 241, 0.1)', padding: '12px', borderRadius: '50%' }}>
                  <Users size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Users</span>
                  <strong style={{ fontSize: '1.4rem' }}>{reportStats.totalUsers}</strong>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ color: 'var(--accent-secondary)', background: 'rgba(34, 211, 238, 0.1)', padding: '12px', borderRadius: '50%' }}>
                  <CarIcon size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Listed Vehicles</span>
                  <strong style={{ fontSize: '1.4rem' }}>{reportStats.totalCars}</strong>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ color: 'var(--success)', background: 'rgba(16, 185, 129, 0.1)', padding: '12px', borderRadius: '50%' }}>
                  <DollarSign size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Sales Transactions</span>
                  <strong style={{ fontSize: '1.4rem' }}>{reportStats.totalSales}</strong>
                </div>
              </div>

              <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                <div style={{ color: 'var(--warning)', background: 'rgba(245, 158, 11, 0.1)', padding: '12px', borderRadius: '50%' }}>
                  <DollarSign size={20} />
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block' }}>Total Sales Volume</span>
                  <strong style={{ fontSize: '1.4rem', color: 'var(--warning)' }}>₹{reportStats.revenue.toLocaleString()}</strong>
                </div>
              </div>
            </div>

            {/* Recharts Analytics Rendering */}
            <div className="glass-panel" style={{ padding: '25px', height: '260px' }}>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '15px', textTransform: 'uppercase', color: 'var(--text-secondary)' }}>Inventory Distribution By Status</h3>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }} />
                  <Bar dataKey="value" fill="var(--accent-primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* SUBTAB 1: User Accounts Moderation */}
        {activeSubTab === 'moderation-users' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '25px' }}>
            <h3 style={{ marginBottom: '20px' }}>Platform User Directory</h3>
            
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '12px' }}>Name</th>
                    <th style={{ padding: '12px' }}>Email</th>
                    <th style={{ padding: '12px' }}>Phone</th>
                    <th style={{ padding: '12px' }}>Role</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>{u.name}</td>
                      <td style={{ padding: '12px' }}>{u.email}</td>
                      <td style={{ padding: '12px' }}>{u.phone}</td>
                      <td style={{ padding: '12px' }}>
                        <span className="badge badge-info">{u.role}</span>
                      </td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${u.status === 'ACTIVE' ? 'badge-success' : 'badge-danger'}`}>{u.status}</span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right' }}>
                        {u.role !== 'ADMIN' && (
                          <button 
                            onClick={() => handleUpdateUserStatus(u.id, u.status)} 
                            className={`btn btn-sm ${u.status === 'ACTIVE' ? 'btn-danger' : 'btn-primary'}`}
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            <ShieldAlert size={12} style={{ marginRight: '4px' }} />
                            {u.status === 'ACTIVE' ? 'Block User' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB 2: Car Inventory List */}
        {activeSubTab === 'moderation-cars' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '25px' }}>
            <h3 style={{ marginBottom: '20px' }}>Listing Moderation Inventory</h3>
            
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                    <th style={{ padding: '12px' }}>Brand / Model</th>
                    <th style={{ padding: '12px' }}>Year</th>
                    <th style={{ padding: '12px' }}>Seller</th>
                    <th style={{ padding: '12px' }}>Asking Price</th>
                    <th style={{ padding: '12px' }}>Status</th>
                    <th style={{ padding: '12px', textAlign: 'right' }}>Approvals Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((c) => (
                    <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                      <td style={{ padding: '12px' }}>
                        <strong>{c.brand} {c.model}</strong>
                        <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{c.variant}</span>
                      </td>
                      <td style={{ padding: '12px' }}>{c.year}</td>
                      <td style={{ padding: '12px' }}>{c.seller.name}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold' }}>₹{c.price.toLocaleString()}</td>
                      <td style={{ padding: '12px' }}>
                        <span className={`badge ${
                          c.status === 'AVAILABLE' ? 'badge-success' :
                          c.status === 'SOLD' ? 'badge-info' : 'badge-warning'
                        }`}>{c.status}</span>
                      </td>
                      <td style={{ padding: '12px', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        {c.status === 'PENDING_VERIFICATION' && (
                          <button 
                            onClick={() => handleManualCarStatus(c.id, 'AVAILABLE')} 
                            className="btn btn-primary btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            <Check size={12} /> Auto Approve
                          </button>
                        )}
                        {c.status === 'AVAILABLE' && (
                          <button 
                            onClick={() => handleManualCarStatus(c.id, 'SOLD')} 
                            className="btn btn-secondary btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            Mark as Sold
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* SUBTAB 3: Document Verification approvals */}
        {activeSubTab === 'moderation-docs' && (
          <div className="glass-panel animate-fade-in" style={{ padding: '25px' }}>
            <h3 style={{ marginBottom: '20px' }}>AWS S3 Document Verification Queue</h3>
            
            {pendingDocs.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontSize: '0.9rem', textAlign: 'center', padding: '30px 0' }}>
                All document uploads are currently verified. Verification queue is empty!
              </p>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.9rem' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
                      <th style={{ padding: '12px' }}>Car Vehicle</th>
                      <th style={{ padding: '12px' }}>Certificate Type</th>
                      <th style={{ padding: '12px' }}>AWS S3 File URL</th>
                      <th style={{ padding: '12px' }}>Upload Date</th>
                      <th style={{ padding: '12px', textAlign: 'right' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pendingDocs.map((doc) => (
                      <tr key={doc.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                        <td style={{ padding: '12px' }}>
                          <strong>{doc.car.brand} {doc.car.model}</strong>
                          <span style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)' }}>{doc.car.rcDetails}</span>
                        </td>
                        <td style={{ padding: '12px', fontWeight: 'bold' }}>{doc.docType}</td>
                        <td style={{ padding: '12px' }}>
                          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent-secondary)', textDecoration: 'underline' }}>
                            View S3 Certificate
                          </a>
                        </td>
                        <td style={{ padding: '12px' }}>{new Date(doc.uploadedDate).toLocaleDateString()}</td>
                        <td style={{ padding: '12px', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                          <button 
                            onClick={() => handleVerifyDocument(doc.id, 'VERIFIED')} 
                            className="btn btn-primary btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            Verify
                          </button>
                          <button 
                            onClick={() => handleVerifyDocument(doc.id, 'REJECTED')} 
                            className="btn btn-danger btn-sm"
                            style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                          >
                            Reject
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
