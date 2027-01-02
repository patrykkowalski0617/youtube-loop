const MOCK_VERSION = "0.0.0";
const MOCK_ORIGIN = "chrome-extension://mock";

type Items = Record<string, unknown>;
type Operation = "get" | "set" | "remove";
type Changes = Record<string, chrome.storage.StorageChange>;
type ChangeListener = (changes: Changes, area: string) => void;
type Respond = (response: unknown) => void;
type MessageListener = (message: unknown, sender: unknown, respond: Respond) => unknown;

export interface ChromeMock {
  store: Items;
  sent: { type: string }[];
  respondWith: { value: unknown };
  failures: Partial<Record<Operation, string>>;
  delayMs: number;
  emit: (message: unknown, respond?: Respond) => void;
}

const asList = (keys: string | string[]): string[] => (Array.isArray(keys) ? keys : [keys]);

const isSame = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

export function installChromeMock(initial: Items = {}): ChromeMock {
  const listeners = new Set<MessageListener>();
  const changeListeners = new Set<ChangeListener>();
  const mock: ChromeMock = {
    store: { ...initial },
    sent: [],
    respondWith: { value: null },
    failures: {},
    delayMs: 0,
    emit: (message, respond = () => undefined) => {
      for (const l of listeners) l(message, null, respond);
    },
  };

  const answer = (operation: Operation, succeed: () => void, fail: () => void): void => {
    const act = (): void => {
      const message = mock.failures[operation];
      if (message === undefined) {
        succeed();
        return;
      }
      Object.assign(runtime, { lastError: { message } });
      fail();
      Reflect.deleteProperty(runtime, "lastError");
    };
    if (mock.delayMs > 0) setTimeout(act, mock.delayMs);
    else act();
  };

  const edit = (keys: string[], apply: () => void): void => {
    const before = { ...mock.store };
    apply();
    const changes = Object.fromEntries(
      keys
        .filter((key) => !isSame(before[key], mock.store[key]))
        .map((key) => [key, { oldValue: before[key], newValue: mock.store[key] }]),
    );
    if (Object.keys(changes).length) for (const l of changeListeners) l(changes, "local");
  };

  const local = {
    get(keys: string | string[] | null, cb: (items?: Items) => void): void {
      const read = (): void => {
        const wanted = keys == null ? Object.keys(mock.store) : asList(keys);
        const present = wanted.filter((key) => key in mock.store);
        cb(Object.fromEntries(present.map((key) => [key, mock.store[key]])));
      };
      answer("get", read, () => {
        cb();
      });
    },
    set(items: Items, cb: () => void = () => undefined): void {
      const write = (): void => {
        edit(Object.keys(items), () => Object.assign(mock.store, items));
        cb();
      };
      answer("set", write, cb);
    },
    remove(keys: string | string[], cb: () => void = () => undefined): void {
      const remove = (): void => {
        edit(asList(keys), () => {
          for (const key of asList(keys)) Reflect.deleteProperty(mock.store, key);
        });
        cb();
      };
      answer("remove", remove, cb);
    },
  };

  const runtime = {
    getManifest(): { version: string } {
      return { version: MOCK_VERSION };
    },
    getURL(path: string): string {
      return `${MOCK_ORIGIN}${path}`;
    },
    sendMessage(message: { type: string }): Promise<unknown> {
      mock.sent.push(message);
      return Promise.resolve(mock.respondWith.value);
    },
    onMessage: {
      addListener(listener: MessageListener): void {
        listeners.add(listener);
      },
    },
  };

  const onChanged = {
    addListener(listener: ChangeListener): void {
      changeListeners.add(listener);
    },
  };

  const tabs = {
    query: () => Promise.resolve([]),
    sendMessage: () => Promise.resolve(),
  };

  Object.assign(globalThis, { chrome: { storage: { local, onChanged }, runtime, tabs } });
  return mock;
}

export function uninstallChromeMock(): void {
  Reflect.deleteProperty(globalThis, "chrome");
}
