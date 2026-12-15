'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from 'react';

interface FavoritesContextType {
  favorites: string[];
  totalFavorites: number;
  isFavorite: (kod: string) => boolean;
  toggleFavorite: (kod: string) => void;
  removeFavorite: (kod: string) => void;
  clearFavorites: () => void;
}

const STORAGE_KEY = 'elit_dekor_favorites_v1';
const CHANGE_EVENT = 'elit-favorites-change';
const EMPTY: string[] = [];

let cacheRaw = '__unset__';
let cache: string[] = EMPTY;

function parseFavorites(raw: string | null): string[] {
  if (!raw) return EMPTY;
  try {
    const data = JSON.parse(raw) as unknown;
    if (!Array.isArray(data)) return EMPTY;
    const valid = data.filter((x): x is string => typeof x === 'string' && x.length > 0);
    return valid.length ? valid : EMPTY;
  } catch {
    return EMPTY;
  }
}

function getSnapshot(): string[] {
  if (typeof window === 'undefined') return EMPTY;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cacheRaw) return cache;
    cacheRaw = raw ?? '';
    cache = parseFavorites(raw);
    return cache;
  } catch {
    return EMPTY;
  }
}

function getServerSnapshot(): string[] {
  return EMPTY;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  window.addEventListener('storage', onStorage);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

function writeFavorites(next: string[]) {
  try {
    const raw = JSON.stringify(next);
    cacheRaw = raw;
    cache = next.length ? next : EMPTY;
    localStorage.setItem(STORAGE_KEY, raw);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // ignore quota / private mode
  }
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: React.ReactNode }) {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const isFavorite = useCallback((kod: string) => favorites.includes(kod), [favorites]);

  const toggleFavorite = useCallback((kod: string) => {
    const cur = getSnapshot();
    const next = cur.includes(kod) ? cur.filter((x) => x !== kod) : [...cur, kod];
    writeFavorites(next);
  }, []);

  const removeFavorite = useCallback((kod: string) => {
    const cur = getSnapshot();
    writeFavorites(cur.filter((x) => x !== kod));
  }, []);

  const clearFavorites = useCallback(() => {
    writeFavorites([]);
  }, []);

  const value = useMemo(
    () => ({
      favorites,
      totalFavorites: favorites.length,
      isFavorite,
      toggleFavorite,
      removeFavorite,
      clearFavorites,
    }),
    [favorites, isFavorite, toggleFavorite, removeFavorite, clearFavorites]
  );

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used inside FavoritesProvider');
  return ctx;
}
