import { useEffect, useState } from "react";

import { barAt, type ChordBar, MS_PER_SECOND } from "@/core";
import { usePlayerStore } from "@/hooks";
import { chordTime } from "@/player";
import { getVideoElement } from "@/youtube";

const FOLLOWED_EVENTS = ["timeupdate", "seeked", "play", "pause"] as const;

export function useCurrentBar(bars: ChordBar[], shown: boolean): number {
  const [current, setCurrent] = useState(-1);
  const latency = usePlayerStore((s) => s.global.chordLatency);
  useEffect(() => {
    const video = getVideoElement();
    if (!shown || !video) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const follow = (): void => {
      clearTimeout(timer);
      const time = chordTime(video.currentTime);
      const index = barAt(bars, time);
      setCurrent(index);
      const next = bars[index + 1];
      if (!next || video.paused || video.playbackRate <= 0) return;
      const wait = ((next.start - time) / video.playbackRate) * MS_PER_SECOND;
      timer = setTimeout(follow, wait);
    };
    follow();
    for (const name of FOLLOWED_EVENTS) video.addEventListener(name, follow);
    return () => {
      clearTimeout(timer);
      for (const name of FOLLOWED_EVENTS) video.removeEventListener(name, follow);
    };
  }, [bars, shown, latency]);
  return current;
}
