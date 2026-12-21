import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  doesClientJobMatchLocation,
  findClientLocationBySlug,
  normalizeClientLocationBase,
} from '../config/site';
import { generateSlug } from '../utils/format';

const STORAGE_KEY = 'ckwi_user_location_v1';

interface StoredLocation {
  city: string;
  slug: string;
  updatedAt: string;
}

interface UserLocationContextValue {
  city: string | null;
  slug: string | null;
  loading: boolean;
  error: string | null;
  detectLocation: () => Promise<string | null>;
  clearLocation: () => void;
  clearError: () => void;
}

const UserLocationContext = createContext<UserLocationContextValue | null>(null);

export function cleanKabupatenKotaName(raw: string): string {
  const cleaned = String(raw || '')
    .replace(
      /\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota|regency|city\s+of|municipality)\b/gi,
      ' '
    )
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((part) => (part.length > 0 ? part[0].toUpperCase() + part.slice(1) : part))
    .join(' ');
}

function resolveCitySlug(cityName: string): string {
  const direct = findClientLocationBySlug(generateSlug(cityName));
  if (direct) return direct.slug;
  const base = normalizeClientLocationBase(cityName);
  const byBase = findClientLocationBySlug(generateSlug(base));
  if (byBase) return byBase.slug;
  return generateSlug(cityName);
}

export function doesJobMatchUserCity(
  job: { city?: string; province?: string },
  cityName: string
): boolean {
  const cleanTarget = String(cityName || '').trim();
  if (!cleanTarget) return false;
  const matched =
    findClientLocationBySlug(generateSlug(cleanTarget)) ||
    findClientLocationBySlug(generateSlug(normalizeClientLocationBase(cleanTarget)));
  if (matched) {
    return doesClientJobMatchLocation(job, matched);
  }
  const jobNorm = normalizeClientLocationBase(job.city || '');
  const targetNorm = normalizeClientLocationBase(cleanTarget);
  if (!jobNorm || !targetNorm) return false;
  return jobNorm === targetNorm || jobNorm.includes(targetNorm) || targetNorm.includes(jobNorm);
}

interface NominatimResponse {
  address?: {
    county?: string;
    city?: string;
    municipality?: string;
    regency?: string;
    town?: string;
    state_district?: string;
    city_district?: string;
  };
}

interface BigDataCloudResponse {
  city?: string;
  locality?: string;
  localityInfo?: {
    administrative?: Array<{
      name?: string;
      adminLevel?: number;
      description?: string;
    }>;
  };
}

async function reverseGeocodeKabKota(lat: number, lon: number): Promise<string> {
  // Primary: OpenStreetMap Nominatim (gives accurate Indonesian Kabupaten/Kota)
  try {
    const nomUrl = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      lat
    )}&lon=${encodeURIComponent(lon)}&zoom=10&addressdetails=1&accept-language=id`;
    const resp = await fetch(nomUrl, {
      headers: { Accept: 'application/json' },
    });
    if (resp.ok) {
      const data = (await resp.json()) as NominatimResponse;
      const addr = data.address;
      const candidate =
        addr?.city ||
        addr?.county ||
        addr?.regency ||
        addr?.municipality ||
        addr?.town ||
        addr?.city_district ||
        addr?.state_district ||
        '';
      const cleaned = cleanKabupatenKotaName(candidate);
      if (cleaned) return cleaned;
    }
  } catch {
    // Fall through to BigDataCloud fallback
  }

  // Fallback: BigDataCloud client-side reverse geocoder
  const bdcUrl = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(
    lat
  )}&longitude=${encodeURIComponent(lon)}&localityLanguage=id`;
  const resp = await fetch(bdcUrl, { headers: { Accept: 'application/json' } });
  if (!resp.ok) {
    throw new Error('Gagal mengenali nama kabupaten/kota dari koordinat perangkat.');
  }
  const data = (await resp.json()) as BigDataCloudResponse;

  const adminList = Array.isArray(data.localityInfo?.administrative)
    ? data.localityInfo!.administrative
    : [];
  const regencyEntry = adminList.find(
    (entry) =>
      entry?.name &&
      (entry.adminLevel === 5 ||
        /kabupaten|kota|regency|city/i.test(`${entry.name} ${entry.description || ''}`))
  );

  const rawCandidate = regencyEntry?.name || data.city || data.locality || '';
  const cleaned = cleanKabupatenKotaName(rawCandidate);
  if (!cleaned) {
    throw new Error('Nama kabupaten/kota tidak ditemukan untuk lokasi saat ini.');
  }
  return cleaned;
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [city, setCity] = useState<string | null>(null);
  const [slug, setSlug] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<StoredLocation>;
      if (parsed.city && typeof parsed.city === 'string') {
        const clean = cleanKabupatenKotaName(parsed.city);
        if (clean) {
          setCity(clean);
          setSlug(parsed.slug || resolveCitySlug(clean));
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  const clearLocation = useCallback(() => {
    setCity(null);
    setSlug(null);
    setError(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const detectLocation = useCallback(async (): Promise<string | null> => {
    if (typeof window === 'undefined' || !navigator.geolocation) {
      const msg = 'Perangkat atau browser Anda tidak mendukung deteksi lokasi.';
      setError(msg);
      return null;
    }

    setLoading(true);
    setError(null);

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: false,
          timeout: 12000,
          maximumAge: 5 * 60 * 1000,
        });
      });

      const detectedCity = await reverseGeocodeKabKota(
        position.coords.latitude,
        position.coords.longitude
      );
      const detectedSlug = resolveCitySlug(detectedCity);
      setCity(detectedCity);
      setSlug(detectedSlug);
      try {
        const payload: StoredLocation = {
          city: detectedCity,
          slug: detectedSlug,
          updatedAt: new Date().toISOString(),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage write errors
      }
      return detectedCity;
    } catch (err) {
      let msg = 'Gagal mendeteksi lokasi perangkat.';
      if (err && typeof err === 'object' && 'code' in err) {
        const geoErr = err as GeolocationPositionError;
        if (geoErr.code === 1) {
          msg = 'Izin lokasi ditolak. Aktifkan izin lokasi di browser untuk mendeteksi kota Anda.';
        } else if (geoErr.code === 2) {
          msg = 'Lokasi perangkat tidak tersedia saat ini. Coba lagi.';
        } else if (geoErr.code === 3) {
          msg = 'Waktu deteksi lokasi habis. Silakan coba kembali.';
        }
      } else if (err instanceof Error && err.message) {
        msg = err.message;
      }
      setError(msg);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <UserLocationContext.Provider
      value={{
        city,
        slug,
        loading,
        error,
        detectLocation,
        clearLocation,
        clearError,
      }}
    >
      {children}
    </UserLocationContext.Provider>
  );
}

export function useUserLocation(): UserLocationContextValue {
  const ctx = useContext(UserLocationContext);
  if (!ctx) {
    throw new Error('useUserLocation harus digunakan di dalam LocationProvider.');
  }
  return ctx;
}
