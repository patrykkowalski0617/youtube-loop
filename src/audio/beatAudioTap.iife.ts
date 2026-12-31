import { TAP_REPLY, TAP_REQUEST, type TapReply } from "./protocol";

const AUDIO_PREFIX = "audio";
const KEPT_SOURCES = 3;
const BYTE_LIMIT = 200 * 1024 * 1024;
const VIDEO_SELECTOR = "#movie_player video";

const tracks = new Map<MediaSource, Uint8Array[]>();
const sourceUrls = new Map<string, MediaSource>();

function copyOf(data: BufferSource): Uint8Array {
  return ArrayBuffer.isView(data)
    ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength).slice()
    : new Uint8Array(data).slice();
}

function keep(source: MediaSource, data: BufferSource): void {
  const chunks = tracks.get(source) ?? [];
  tracks.delete(source);
  tracks.set(source, chunks);
  for (const stale of [...tracks.keys()].slice(0, -KEPT_SOURCES)) tracks.delete(stale);
  const held = chunks.reduce((sum, chunk) => sum + chunk.length, 0);
  if (held + data.byteLength <= BYTE_LIMIT) chunks.push(copyOf(data));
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
    if (value instanceof MediaSource) sourceUrls.set(url, value);
    return url;
  };
}

function playingAudio(): ArrayBuffer {
  const video = document.querySelector<HTMLVideoElement>(VIDEO_SELECTOR);
  const source = video ? sourceUrls.get(video.src) : undefined;
  const chunks = (source && tracks.get(source)) ?? [];
  const joined = new Uint8Array(chunks.reduce((sum, chunk) => sum + chunk.length, 0));
  let offset = 0;
  for (const chunk of chunks) {
    joined.set(chunk, offset);
    offset += chunk.length;
  }
  return joined.buffer;
}

function answerRequests(): void {
  window.addEventListener("message", (event) => {
    if (event.source !== window) return;
    if ((event.data as { type?: unknown } | null)?.type !== TAP_REQUEST) return;
    const reply: TapReply = { type: TAP_REPLY, bytes: playingAudio() };
    window.postMessage(reply, window.location.origin, [reply.bytes]);
  });
}

if ("MediaSource" in window) {
  hookMediaSource();
  answerRequests();
}
