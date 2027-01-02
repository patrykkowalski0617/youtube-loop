interface SingleRun {
  start: () => void;
  restart: () => void;
}

export function singleRun(run: () => Promise<void>): SingleRun {
  let running = false;
  let again = false;

  const start = (): void => {
    if (running) return;
    running = true;
    const finish = (): void => {
      running = false;
      if (!again) return;
      again = false;
      start();
    };
    run().then(finish, finish);
  };

  return {
    start,
    restart: () => {
      again = running;
      start();
    },
  };
}
