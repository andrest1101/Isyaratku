/**
 * Pembungkus penyimpanan lokal yang tidak pernah melempar error ke UI.
 * Mengembalikan null/false saat storage kosong, diblokir, atau penuh.
 */
export interface SafeStorage {
  getItem: (name: string) => string | null;
  setItem: (name: string, value: string) => boolean;
  removeItem: (name: string) => boolean;
}

function getStorage(): Storage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const safeLocalStorage: SafeStorage = {
  getItem(name) {
    try {
      return getStorage()?.getItem(name) ?? null;
    } catch {
      return null;
    }
  },
  setItem(name, value) {
    try {
      const storage = getStorage();
      if (!storage) {
        return false;
      }
      storage.setItem(name, value);
      return true;
    } catch {
      return false;
    }
  },
  removeItem(name) {
    try {
      const storage = getStorage();
      if (!storage) {
        return false;
      }
      storage.removeItem(name);
      return true;
    } catch {
      return false;
    }
  },
};
