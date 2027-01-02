import { type ComponentPropsWithoutRef, type ReactNode, useState } from "react";

import * as Popover from "@radix-ui/react-popover";
import styled, { css } from "styled-components";

import { color, font, radius, space, zIndex } from "../tokens";

const Dot = styled.span<{ $interactive: boolean; $outline: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  position: relative;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: ${color.caution};
  color: ${color.cautionFg};
  font-size: 10px;
  font-weight: 900;
  line-height: 1;
  pointer-events: none;
  box-shadow: 0 1px 3px ${color.void};

  ${({ $outline }) =>
    $outline &&
    css`
      background: transparent;
      border: 1px solid color-mix(in oklab, ${color.white} 40%, transparent);
      color: color-mix(in oklab, ${color.white} 40%, transparent);
      box-shadow: none;
    `}

  ${({ $interactive }) =>
    $interactive &&
    css`
      pointer-events: auto;
      cursor: pointer;

      &::before {
        content: "";
        position: absolute;
        inset: -50%;
        border-radius: 50%;
      }
    `}
`;

const Content = styled(Popover.Content)`
  max-width: 220px;
  padding: ${space._2} ${space._3};
  background: ${color.surface};
  border: 1px solid ${color.border};
  border-radius: ${radius.sm};
  color: ${color.fg};
  font-size: ${font.sm};
  line-height: 1.4;
  z-index: ${zIndex.popover};
  box-shadow: 0 10px 28px ${color.shadow};
`;

interface WarningMarkProps extends ComponentPropsWithoutRef<"span"> {
  outline?: boolean;
  message?: ReactNode;
  withPortal?: boolean;
  portalContainer?: HTMLElement | null;
}

export function WarningMark({
  outline = false,
  message,
  children = "!",
  withPortal = true,
  portalContainer,
  ...rest
}: WarningMarkProps) {
  const [open, setOpen] = useState(false);

  if (message == null) {
    return (
      <Dot $outline={outline} $interactive={Boolean(rest.onClick)} {...rest}>
        {children}
      </Dot>
    );
  }

  const content = (
    <Content side="top" align="center" sideOffset={6} collisionPadding={8}>
      {message}
    </Content>
  );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger asChild>
        <Dot
          $interactive
          $outline={outline}
          role="button"
          tabIndex={0}
          {...rest}
          onClick={(event) => {
            event.stopPropagation();
            rest.onClick?.(event);
          }}
        >
          {children}
        </Dot>
      </Popover.Trigger>
      {withPortal ? (
        <Popover.Portal container={portalContainer}>{content}</Popover.Portal>
      ) : (
        content
      )}
    </Popover.Root>
  );
}
