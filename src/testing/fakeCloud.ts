export interface FakeCloud {
  videos: Record<string, unknown>;
  pushed: string[];
  failure: Error | null;
  hold: () => () => void;
  reset: () => void;
  signIn: (uid: string | null) => void;
  firebase: Record<string, unknown>;
  firestoreVideos: Record<string, unknown>;
}

type AccountListener = (account: { uid: string } | null) => void;

export function fakeCloud(): FakeCloud {
  let uid: string | null = null;
  let held: Promise<void> | null = null;
  let onAccount: AccountListener | null = null;

  const reachCloud = async (): Promise<void> => {
    await held;
    if (cloud.failure) throw cloud.failure;
  };

  const cloud: FakeCloud = {
    videos: {},
    pushed: [],
    failure: null,
    hold: () => {
      let release = (): void => undefined;
      held = new Promise((resolve) => {
        release = resolve;
      });
      return () => {
        held = null;
        release();
      };
    },
    reset: () => {
      cloud.videos = {};
      cloud.pushed = [];
      cloud.failure = null;
      uid = null;
      held = null;
      onAccount = null;
    },
    signIn: (next) => {
      uid = next;
      onAccount?.(next === null ? null : { uid: next });
    },
    firebase: {
      firestore: () => ({}),
      currentUid: () => uid,
      observeAccount: (listener: AccountListener) => {
        onAccount = listener;
      },
      signInWithGoogleIdToken: () => Promise.resolve(),
      signOutAccount: () => Promise.resolve(),
    },
    firestoreVideos: {
      fetchRemoteVideos: async () => {
        await reachCloud();
        return { ...cloud.videos };
      },
      pushRemoteVideo: async (_db: unknown, _uid: string, videoId: string, video: unknown) => {
        await reachCloud();
        cloud.videos[videoId] = video;
        cloud.pushed.push(videoId);
      },
      deleteRemoteVideo: async (_db: unknown, _uid: string, videoId: string) => {
        await reachCloud();
        Reflect.deleteProperty(cloud.videos, videoId);
      },
    },
  };
  return cloud;
}
