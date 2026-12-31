import { useEffect, useState } from "react";

let enteredThisPage = false;

export const useDialEntrance = () => {
  const [entering] = useState(() => !enteredThisPage);

  useEffect(() => {
    enteredThisPage = true;
  }, []);

  return entering;
};
