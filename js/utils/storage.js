const SAVE_VERSION = 1;

export function createStorage(storageProvider = globalThis.localStorage, key = "tlw.save.v1") {
  return {
    load() {
      try {
        const raw = storageProvider && storageProvider.getItem(key);
        if (!raw) return { status: "EMPTY", value: null };
        const parsed = JSON.parse(raw);
        if (!parsed || parsed.version !== SAVE_VERSION || !parsed.state) return { status: "INCOMPATIBLE", value: null, raw };
        return { status: "OK", value: parsed.state };
      } catch (error) {
        return { status: "CORRUPT_OR_UNAVAILABLE", value: null, error: String(error) };
      }
    },
    save(state) {
      try {
        if (!storageProvider) return { ok: false, status: "UNAVAILABLE" };
        storageProvider.setItem(key, JSON.stringify({ version: SAVE_VERSION, state }));
        return { ok: true, status: "SAVED" };
      } catch (error) {
        return { ok: false, status: "FAILED", error: String(error) };
      }
    },
    clear() {
      try {
        if (storageProvider) storageProvider.removeItem(key);
        return { ok: true };
      } catch (error) {
        return { ok: false, error: String(error) };
      }
    }
  };
}

export function saveVersion() { return SAVE_VERSION; }
