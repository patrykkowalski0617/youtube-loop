import { describe, expect, it, vi } from "vitest";

import { deleteRemoteVideo, fetchRemoteVideos, pushRemoteVideo } from "./firestoreVideos";

const DB = {} as Parameters<typeof fetchRemoteVideos>[0];
const documents = vi.hoisted(() => new Map<string, unknown>());
vi.mock("firebase/firestore/lite", () => ({
  collection: (_db: unknown, ...path: string[]) => path.join("/"),
  doc: (folder: string, id: string) => `${folder}/${id}`,
  setDoc: (path: string, data: unknown) => Promise.resolve(documents.set(path, data)),
  deleteDoc: (path: string) => Promise.resolve(documents.delete(path)),
  getDocs: (folder: string) =>
    Promise.resolve({
      docs: [...documents]
        .filter(([path]) => path.startsWith(`${folder}/`))
        .map(([path, data]) => ({ id: path.split("/").at(-1), data: () => data })),
    }),
}));

describe("videos in the cloud", () => {
  it("keeps each user's videos apart, by their id", async () => {
    const video = { title: "Song" } as Parameters<typeof pushRemoteVideo>[3];
    await pushRemoteVideo(DB, "me", "a", video);
    await pushRemoteVideo(DB, "other", "b", video);
    expect([...documents.keys()]).toEqual(["users/me/videos/a", "users/other/videos/b"]);
    expect(await fetchRemoteVideos(DB, "me")).toEqual({ a: video });
    await deleteRemoteVideo(DB, "me", "a");
    expect(await fetchRemoteVideos(DB, "me")).toEqual({});
  });
});
