import { PLAYER_VIDEO_SELECTOR } from "../youtube";

import { TAP_REPLY, TAP_REQUEST, type TapReply } from "./protocol";

const AUDIO_PREFIX = "audio";
const KEPT_SOURCES = 3;
const BYTE_LIMIT = 200 * 1024 * 1024;

interface Track {
  chunks: Uint8Array[];
  complete: boolean;
}

const tracks = new Map<MediaSource, Track>();
const sourceUrls = new Map<string, WeakRef<MediaSource>>();

const sizeOf = (chunks: Uint8Array[]): number =>
  chunks.reduce((sum, chunk) => sum + chunk.length, 0);

function copyOf(data: BufferSource): Uint8Array {
  return ArrayBuffer.isView(data)
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice()
    : new Uint8Array(data).slice();
}

function keep(source: MediaSource, data: BufferSource): void {
  const track = tracks.get(source) ?? { chunks: [], complete: true };
  tracks.delete(source);
  tracks.set(source, track);
  for (const stale of [...tracks.keys()].slice(0, -KEPT_SOURCES)) tracks.delete(stale);
  if (sizeOf(track.chunks) + data.byteLength <= BYTE_LIMIT) track.chunks.push(copyOf(data));
  else track.complete = false;
}

function rememberUrl(url: string, source: MediaSource): void {
  for (const [known, held] of sourceUrls) if (!held.deref()) sourceUrls.delete(known);
  sourceUrls.set(url, new WeakRef(source));
}

function hookMediaSource(): void {
  // eslint-disable-next-line @typescript-eslint/unbound-method
  const addSourceBuffer = MediaSource.prototype.addSourceBuffer;
  MediaSource.prototype.addSourceBuffer = function (this: MediaSource, type: string): SourceBuffer {
    const buffer = addSourceBuffer.call(this, type);
    if (type.startsWith(AUDIO_PREFIX)) {
      const append = buffer.appendBuffer.bind(buffer);
      buffer.appendBuffer = (data: BufferSource): void => {
        keep(this, data);
        append(data);
      };
    }
    return buffer;
  };
  const createObjectUrl = URL.createObjectURL.bind(URL);
  URL.createObjectURL = (value: Blob | MediaSource): string => {
    const url = createObjectUrl(value);
    if (value instanceof MediaSource) rememberUrl(url, value);
    return url;
  };
}

function playingAudio(): TapReply {
  const video = document.querySelector<HTMLVideoElement>(PLAYER_VIDEO_SELECTOR);
  const source = video ? sourceUrls.get(video.src)?.deref() : undefined;
  const { chunks, complete } = (source && tracks.get(source)) ?? { chunks: [], complete: true };
  const joined = new Uint8Array(sizeOf(chunks));
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.length;
  }
  return { type: TAP_REPLY, bytes: joined.buffer, complete };
}

function answerRequests(): void {
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if ((event.data as { type?: unknown } | null)?.type !== TAP_REQUEST) return;
    const reply = playingAudio();
    window.postMessage(reply, window.location.origin, [reply.bytes]);
  });
}

if ("MediaSource" in window) {
  hookMediaSource();
  answerRequests();
}
