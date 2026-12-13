'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { MOCK_MUEBLES } from '@/data/mockMuebles';
import {
  DEFAULT_WORKSHOP_CONFIG,
  resolveWorkshopConfig,
} from '@/lib/whatsapp';

const FALLBACK_STORE = {
  muebles: MOCK_MUEBLES,
  config: resolveWorkshopConfig(DEFAULT_WORKSHOP_CONFIG),
};

const StoreContext = createContext({
  muebles: FALLBACK_STORE.muebles,
  config: FALLBACK_STORE.config,
  setStore: () => {},
  refreshStore: async () => {},
});

const CHANNEL_NAME = 'nyj-store-channel';

export function StoreProvider({ initialStore, children }) {
  const [store, setStoreState] = useState(() => ({
    muebles: initialStore?.muebles || FALLBACK_STORE.muebles,
    config: resolveWorkshopConfig(initialStore?.config),
  }));

  useEffect(() => {
    if (!initialStore) return;
    setStoreState({
      muebles: initialStore.muebles || FALLBACK_STORE.muebles,
      config: resolveWorkshopConfig(initialStore.config),
    });
  }, [initialStore]);

  const applyAndBroadcast = useCallback((nextStore) => {
    const normalized = {
      muebles: Array.isArray(nextStore?.muebles)
        ? nextStore.muebles
        : FALLBACK_STORE.muebles,
      config: resolveWorkshopConfig(nextStore?.config),
    };
    setStoreState(normalized);

    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        const channel = new BroadcastChannel(CHANNEL_NAME);
        channel.postMessage(normalized);
        channel.close();
      } catch {
        // Ignore BroadcastChannel errors
      }
    }
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const res = await fetch('/api/store', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setStoreState({
        muebles: Array.isArray(data?.muebles)
          ? data.muebles
          : FALLBACK_STORE.muebles,
        config: resolveWorkshopConfig(data?.config),
      });
    } catch {
      // Keep existing state on network error
    }
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('BroadcastChannel' in window)) {
      return undefined;
    }

    let channel;
    try {
      channel = new BroadcastChannel(CHANNEL_NAME);
      channel.onmessage = (event) => {
        if (event?.data) {
          setStoreState({
            muebles: Array.isArray(event.data.muebles)
              ? event.data.muebles
              : FALLBACK_STORE.muebles,
            config: resolveWorkshopConfig(event.data.config),
          });
        }
      };
    } catch {
      return undefined;
    }

    return () => {
      if (channel) channel.close();
    };
  }, []);

  const value = useMemo(
    () => ({
      muebles: store.muebles,
      config: store.config,
      setStore: applyAndBroadcast,
      refreshStore,
    }),
    [store, applyAndBroadcast, refreshStore]
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
