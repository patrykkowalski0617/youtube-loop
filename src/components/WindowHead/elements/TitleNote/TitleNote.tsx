import { type ReactNode } from "react";

interface TitleNoteProps {
  id?: string;
  children: ReactNode;
}

export function TitleNote({ id, children }: TitleNoteProps) {
  return (
    <span id={id} className="ytloop-title-note">
      {children}
    </span>
  );
}
