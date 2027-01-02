import { beatActivations } from "./beatModel";
import { type BeatNews, type BeatWork } from "./beatProtocol";

const tell = (news: BeatNews): void => {
  self.postMessage(news);
};

self.onmessage = ({ data }: MessageEvent<BeatWork>) => {
  beatActivations(data, (fraction) => {
    tell({ fraction });
  }).then(
    (activations) => {
      tell({ activations });
    },
    (error: unknown) => {
      tell({ failure: String(error) });
    },
  );
};
