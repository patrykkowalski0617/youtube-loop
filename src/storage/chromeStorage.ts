type StorageArea = chrome.storage.StorageArea;
type SaveListener = (saved: boolean) => void;

interface MaybeExtensionGlobal {
  chrome?: {
    storage?: { local?: StorageArea };
    runtime?: { lastError?: { message?: string } };
  };
}

const UNKNOWN_FAILURE = "The browser refused to use the storage";
const EXTENSION_GONE = "The extension is no longer connected to this page";

const saveListeners = new Set<SaveListener>();

const extension = (): MaybeExtensionGlobal["chrome"] => (globalThis as MaybeExtensionGlobal).chrome;

const area = (): StorageArea | null => extension()?.storage?.local ?? null;

export function onSaveOutcome(listener: SaveListener): () => void {
  saveListeners.add(listener);
  return () => saveListeners.delete(listener);
}

function tellSaved(saved: boolean): void {
  for (const listener of saveListeners) listener(saved);
}

function settled<T>(call: (done: (value: T) => void) => void): Promise<T> {
  return new Promise((resolve, reject) => {
    call((value) => {
      const failure = extension()?.runtime?.lastError;
      if (failure) reject(new Error(failure.message ?? UNKNOWN_FAILURE));
      else resolve(value);
    });
  });
}

async function saving(call: (area: StorageArea, done: () => void) => void): Promise<void> {
  const a = area();
  try {
    if (!a) throw new Error(EXTENSION_GONE);
    await settled<undefined>((done) => {
      call(a, () => {
        done(undefined);
      });
    });
  } catch (error) {
    tellSaved(false);
    throw error;
  }
  tellSaved(true);
}

export async function readKeys(keys: string[]): Promise<Record<string, unknown>> {
  const a = area();
  if (!a || keys.length === 0) return {};
  return settled((done) => {
    a.get(keys, done);
  });
}

export async function readKey<T>(key: string): Promise<T | undefined> {
  const res = await readKeys([key]);
  return res[key] as T | undefined;
}

export async function writeKeys(items: Record<string, unknown>): Promise<void> {
  await saving((a, done) => {
    a.set(items, done);
  });
}

export async function removeKeys(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  await saving((a, done) => {
    a.remove(keys, done);
  });
}

export async function readAll(): Promise<Record<string, unknown>> {
  const a = area();
  if (!a) return {};
  return settled((done) => {
    a.get(null, done);
  });
}

export function saveInBackground(save: Promise<unknown>): void {
  save.catch(() => undefined);
}
