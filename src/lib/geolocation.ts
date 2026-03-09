import { LocationData } from './types';

export async function getCurrentLocation(): Promise<LocationData> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const address = await reverseGeocode(latitude, longitude);
          resolve({ latitude, longitude, ...address });
        } catch {
          resolve({
            latitude,
            longitude,
            address: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          });
        }
      },
      (error) => {
        reject(error);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  });
}

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<{ address: string; ward?: string; district?: string }> {
  try {
    // Using OpenStreetMap Nominatim (free, no API key needed)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`,
      {
        headers: {
          'Accept-Language': 'en',
          'User-Agent': 'PSCRM/1.0',
        },
      }
    );
    
    if (!response.ok) throw new Error('Geocoding failed');
    
    const data = await response.json();
    const addr = data.address ?? {};
    
    const parts = [
      addr.road ?? addr.pedestrian ?? addr.street,
      addr.suburb ?? addr.neighbourhood ?? addr.village,
      addr.city ?? addr.town ?? addr.county,
      addr.state,
    ].filter(Boolean);

    return {
      address: parts.join(', ') || data.display_name || `${lat}, ${lng}`,
      ward: addr.suburb ?? addr.neighbourhood,
      district: addr.city ?? addr.town ?? addr.county,
    };
  } catch {
    return { address: `${lat.toFixed(6)}, ${lng.toFixed(6)}` };
  }
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
}
