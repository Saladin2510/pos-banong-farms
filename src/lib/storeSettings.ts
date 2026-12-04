"use client";

import { useEffect, useState } from "react";
import { STORE_INFO } from "@/data/initialData";

export interface StoreSettings {
  name: string;
  address: string;
  phone: string;
  bankName: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  rekeningText: string;
  dept: string;
  defaultCustomer: string;
  defaultAddress: string;
  footerNote: string;
  copyLabel: string;
  thermalGreeting: string;
  thermalFooterNote: string;
  instagram: string;
}

export const STORE_SETTINGS_STORAGE_KEY = "cb_banong_store_settings_v1";
const STORE_SETTINGS_EVENT = "banong-store-settings-updated";

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  name: STORE_INFO.name,
  address: STORE_INFO.address,
  phone: STORE_INFO.phone,
  bankName: STORE_INFO.bankName,
  bankAccountNumber: STORE_INFO.bankBri,
  bankAccountHolder: STORE_INFO.bankAccountHolder,
  rekeningText: STORE_INFO.rekeningText,
  dept: STORE_INFO.dept,
  defaultCustomer: STORE_INFO.defaultCustomer,
  defaultAddress: STORE_INFO.defaultAddress,
  footerNote: STORE_INFO.footerNote,
  copyLabel: STORE_INFO.copyLabel,
  thermalGreeting: STORE_INFO.thermalGreeting,
  thermalFooterNote: STORE_INFO.thermalFooterNote,
  instagram: STORE_INFO.instagram,
};

export function getStoreSettings(): StoreSettings {
  if (typeof window === "undefined") {
    return DEFAULT_STORE_SETTINGS;
  }

  try {
    const raw = localStorage.getItem(STORE_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_STORE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<StoreSettings>;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...parsed,
    };
  } catch {
    return DEFAULT_STORE_SETTINGS;
  }
}

export function saveStoreSettings(settings: StoreSettings): StoreSettings {
  const normalized: StoreSettings = {
    ...DEFAULT_STORE_SETTINGS,
    ...settings,
  };

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(
        STORE_SETTINGS_STORAGE_KEY,
        JSON.stringify(normalized)
      );
      window.dispatchEvent(
        new CustomEvent<StoreSettings>(STORE_SETTINGS_EVENT, {
          detail: normalized,
        })
      );
    } catch {
      // Ignore storage quota errors
    }

    // Also persist to local server API in background (best effort)
    fetch("/api/pos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeSettings: normalized }),
    }).catch(() => {
      // Ignore if running in read-only serverless environment
    });
  }

  return normalized;
}

export function resetStoreSettings(): StoreSettings {
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem(STORE_SETTINGS_STORAGE_KEY);
      window.dispatchEvent(
        new CustomEvent<StoreSettings>(STORE_SETTINGS_EVENT, {
          detail: DEFAULT_STORE_SETTINGS,
        })
      );
    } catch {
      // Ignore
    }

    fetch("/api/pos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ storeSettings: DEFAULT_STORE_SETTINGS }),
    }).catch(() => {
      // Ignore
    });
  }

  return DEFAULT_STORE_SETTINGS;
}

export function useStoreSettings(): StoreSettings {
  const [settings, setSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );

  useEffect(() => {
    setSettings(getStoreSettings());

    // Hydrate from server API if localStorage has no custom settings yet
    if (
      typeof window !== "undefined" &&
      !localStorage.getItem(STORE_SETTINGS_STORAGE_KEY)
    ) {
      fetch("/api/pos")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data?.storeSettings) {
            const merged = {
              ...DEFAULT_STORE_SETTINGS,
              ...data.storeSettings,
            };
            setSettings(merged);
            try {
              localStorage.setItem(
                STORE_SETTINGS_STORAGE_KEY,
                JSON.stringify(merged)
              );
            } catch {
              // Ignore
            }
          }
        })
        .catch(() => {
          // Ignore network error
        });
    }

    const handleCustomUpdate = (e: Event) => {
      const detail = (e as CustomEvent<StoreSettings>).detail;
      if (detail) {
        setSettings(detail);
      } else {
        setSettings(getStoreSettings());
      }
    };

    const handleStorageUpdate = (e: StorageEvent) => {
      if (e.key === STORE_SETTINGS_STORAGE_KEY) {
        setSettings(getStoreSettings());
      }
    };

    window.addEventListener(STORE_SETTINGS_EVENT, handleCustomUpdate);
    window.addEventListener("storage", handleStorageUpdate);

    return () => {
      window.removeEventListener(STORE_SETTINGS_EVENT, handleCustomUpdate);
      window.removeEventListener("storage", handleStorageUpdate);
    };
  }, []);

  return settings;
}
