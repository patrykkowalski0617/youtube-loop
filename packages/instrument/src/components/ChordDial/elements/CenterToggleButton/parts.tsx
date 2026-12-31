import styled from "styled-components";
import { color, duration, ease, font, raisedRim } from "#components/ui";

import { HUB_PRESS_SCALE, LAYER, TYPE_RATIO } from "../../constants";
import { ofDial } from "../../geometry";
import { centred, disc, hubPressesIn } from "../../mixins";

const NAME_SHARE = 0.84;

export const Hub = styled.button<{ $diameter: number }>`
  ${centred}
  ${disc}
  flex-direction: column;
  z-index: ${LAYER.hub};
  padding: 0;
  cursor: pointer;
  text-align: center;
  line-height: 1.4;
  border: none;
  background: linear-gradient(
    160deg,
    color-mix(in oklab, ${color.fg} 20%, ${color.bg}),
    color-mix(in oklab, ${color.fg} 7%, ${color.bg})
  );
  color: ${color.fg};
  font-family: ${font.family};
  font-weight: ${font.light};
  ${raisedRim}
  transition:
    background ${duration.fast} ease,
    scale ${duration.fast} ${ease.inOut};
  ${hubPressesIn}

  @media (hover: hover) {
    &:hover {
      scale: ${HUB_PRESS_SCALE};
      background: linear-gradient(
        160deg,
        color-mix(in oklab, ${color.fg} 28%, ${color.bg}),
        color-mix(in oklab, ${color.fg} 10%, ${color.bg})
      );
    }
  }
`;

export const ModeName = styled.span<{ $hubDiameter: number }>`
  display: block;
  max-width: ${({ $hubDiameter }) => ofDial($hubDiameter * NAME_SHARE)};
  line-height: 1.15;
  text-wrap: balance;
  font-size: ${ofDial(TYPE_RATIO.modeName)};
`;

export const ModeAlias = styled.span`
  display: block;
  white-space: nowrap;
  font-size: ${ofDial(TYPE_RATIO.modeAlias)};
  color: ${color.fgMuted};
`;

export const ChordReadout = styled.span`
  display: block;
  font-size: ${ofDial(TYPE_RATIO.readout)};
  color: ${color.fg};
  white-space: nowrap;
`;
