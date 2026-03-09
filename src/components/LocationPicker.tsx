'use client';

import { useState } from 'react';
import { MapPin, Loader2, Navigation, AlertCircle, RefreshCw, CheckCircle } from 'lucide-react';
import { getCurrentLocation, formatCoordinates } from '@/lib/geolocation';
import { LocationData } from '@/lib/types';

interface LocationPickerProps {
  onLocationChange: (loc: LocationData) => void;
  location: LocationData | null;
}

export default function LocationPicker({ onLocationChange, location }: LocationPickerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState('');

  const autoDetect = async () => {
    setLoading(true); setError(null);
    try {
      const loc = await getCurrentLocation();
      onLocationChange(loc);
    } catch (err) {
      const ge = err as GeolocationPositionError;
      setError(ge.code === 1
        ? 'Location permission denied. Please allow access in your browser settings.'
        : 'Could not detect location. Try entering manually below.');
    } finally {
      setLoading(false);
    }
  };

  const useManual = () => {
    if (!manual.trim()) return;
    onLocationChange({ latitude: 18.5204, longitude: 73.8567, address: manual.trim() });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {/* GPS Button */}
      <button type="button" onClick={autoDetect} disabled={loading} style={{
        width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        padding: '14px', borderRadius: 12, border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
        background: loading ? 'linear-gradient(135deg,#93c5fd,#60a5fa)' : 'linear-gradient(135deg,#2563eb,#1d4ed8)',
        color: '#fff', fontWeight: 700, fontSize: 14.5, fontFamily: 'inherit',
        boxShadow: loading ? 'none' : '0 4px 16px rgba(37,99,235,0.3)',
        transition: 'all 0.2s',
      }}>
        {loading ? (
          <><Loader2 size={18} className="animate-spin" />Detecting your location…</>
        ) : (
          <><Navigation size={18} />📡 Auto-Detect GPS Location</>
        )}
      </button>

      {/* Location result */}
      {location && (
        <div className="animate-scale-in" style={{ background: '#ecfdf5', border: '1.5px solid #6ee7b7', borderRadius: 14, padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 10, background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <MapPin size={18} color="#059669" />
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#059669', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <CheckCircle size={13} /> Location Captured
                </p>
                <button type="button" onClick={autoDetect} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#059669', padding: 0 }}>
                  <RefreshCw size={13} />
                </button>
              </div>
              <p style={{ fontSize: 13.5, fontWeight: 600, color: '#0f172a', lineHeight: 1.5 }}>{location.address}</p>
              {location.ward && <p style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>Ward: {location.ward}{location.district ? ` · ${location.district}` : ''}</p>}
              <p style={{ fontSize: 11, color: '#059669', fontFamily: 'monospace', marginTop: 5 }}>
                📍 {formatCoordinates(location.latitude, location.longitude)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '12px 14px', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: 10 }}>
          <AlertCircle size={15} color="#d97706" style={{ flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 12.5, color: '#92400e', lineHeight: 1.5 }}>{error}</p>
        </div>
      )}

      {/* Divider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
        <span style={{ fontSize: 11, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Or enter manually</span>
        <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
      </div>

      {/* Manual Input */}
      <div style={{ display: 'flex', gap: 10 }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <MapPin size={16} color="#94a3b8" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
          <input type="text" value={manual} onChange={e => setManual(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && useManual()}
            placeholder="Street, landmark, ward, city…"
            className="form-input" style={{ paddingLeft: 36 }} />
        </div>
        {manual.trim() && !location && (
          <button type="button" onClick={useManual} className="btn-secondary" style={{ flexShrink: 0, whiteSpace: 'nowrap' }}>
            Use this
          </button>
        )}
      </div>
    </div>
  );
}
