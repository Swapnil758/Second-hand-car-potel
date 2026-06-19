import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, ChevronDown, ChevronUp, Database, Cpu, Trash2 } from 'lucide-react';
import { api } from '../utils/api';
import type { KafkaEvent, CacheStats } from '../types';

export const LiveLogPanel: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [events, setEvents] = useState<KafkaEvent[]>([]);
  const [cacheStats, setCacheStats] = useState<CacheStats | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const fetchLogs = async () => {
    try {
      const fetchedEvents = await api.get<KafkaEvent[]>('/events/history');
      // Sort events by timestamp descending or keep chronological
      setEvents(fetchedEvents);

      const fetchedCache = await api.get<CacheStats>('/cache/stats');
      setCacheStats(fetchedCache);
    } catch (error) {
      // Ignore initial connection errors prior to server start
    }
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(fetchLogs, 1500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (bodyRef.current && isOpen) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [events, isOpen]);

  const handleClearCache = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await api.post('/cache/clear');
      const fetchedCache = await api.get<CacheStats>('/cache/stats');
      setCacheStats(fetchedCache);
    } catch (error) {
      alert('Failed to clear cache');
    }
  };

  // Compile a chronological stream of events and mock cache hits/misses
  // For display, we want to combine them or display them in split screens.
  // Let's do a beautiful split view: Left side is Redis Cache keys and stats, Right side is Kafka events terminal!
  // This looks extremely premium and organized.
  
  return (
    <div className={`live-terminal ${isOpen ? '' : 'minimized'}`}>
      <div className="terminal-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="terminal-title">
          <TerminalIcon size={16} className="log-kafka" />
          <span>LIVE BACKEND SERVICE CONSOLE (REDIS CACHE & KAFKA EVENT BROKER)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
          {isOpen && (
            <button 
              onClick={handleClearCache} 
              className="btn btn-secondary btn-sm"
              style={{ padding: '2px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '4px' }}
              title="Flush all keys from Redis Cache"
            >
              <Trash2 size={12} />
              Flush Cache
            </button>
          )}
          {isOpen ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </div>
      </div>
      
      {isOpen && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', height: 'calc(100% - 40px)', background: '#070a13' }}>
          {/* Redis Cache Section */}
          <div style={{ borderRight: '1px solid var(--border-color)', padding: '15px', overflowY: 'auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#22d3ee', fontWeight: 700, fontSize: '0.8rem', marginBottom: '10px' }}>
              <Database size={14} />
              <span>REDIS MOCK CACHE STATS</span>
            </div>
            {cacheStats ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Hits:</span>{' '}
                    <span className="log-redis-hit">{cacheStats.hits}</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.03)', padding: '6px', borderRadius: '4px' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Misses:</span>{' '}
                    <span className="log-redis-miss">{cacheStats.misses}</span>
                  </div>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Active Cache Keys ({cacheStats.size}):</span>
                  {cacheStats.keys.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', fontStyle: 'italic', marginTop: '4px' }}>Cache Empty</div>
                  ) : (
                    <ul style={{ listStyle: 'none', marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {cacheStats.keys.map((k, i) => (
                        <li key={i} style={{ background: 'rgba(255,255,255,0.02)', padding: '4px 6px', borderRadius: '3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={k.key}>
                          <span style={{ color: '#818cf8' }}>{k.type}</span>: {k.key}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            ) : (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Loading cache metadata...</div>
            )}
          </div>

          {/* Kafka Events Terminal Section */}
          <div className="terminal-body" ref={bodyRef}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f59e0b', fontWeight: 700, fontSize: '0.8rem', marginBottom: '4px' }}>
              <Cpu size={14} />
              <span>KAFKA BROKER EVENT STREAM</span>
            </div>
            {events.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>Listening for events on topics [booking-events, car-listings, negotiation-events, payment-events, user-registrations]...</div>
            ) : (
              events.map((e, idx) => {
                const date = new Date(e.timestamp);
                const timeStr = date.toTimeString().split(' ')[0];
                return (
                  <div key={e.eventId || idx} style={{ fontSize: '0.75rem', fontFamily: 'monospace', borderBottom: '1px solid rgba(255,255,255,0.02)', paddingBottom: '4px' }}>
                    <span className="log-time">[{timeStr}]</span>{' '}
                    <span className="log-kafka">[KAFKA]</span>{' '}
                    <span>TOPIC:</span> <span className="log-topic">{e.topic}</span> |{' '}
                    <span style={{ color: '#f1f5f9' }}>{e.payload}</span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
