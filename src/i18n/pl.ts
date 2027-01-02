import { type Dictionary } from "./types";

const REP_FEW_MIN = 2;
const REP_FEW_MAX = 4;
const REP_TEEN_MIN = 12;
const REP_TEEN_MAX = 14;
const DECIMAL_BASE = 10;
const HUNDRED = 100;

function repetitions(count: number): string {
  const last = count % DECIMAL_BASE;
  const teen = count % HUNDRED;
  if (count === 1) return "powtórzenie";
  if (last >= REP_FEW_MIN && last <= REP_FEW_MAX && (teen < REP_TEEN_MIN || teen > REP_TEEN_MAX))
    return "powtórzenia";
  return "powtórzeń";
}

export const pl: Dictionary = {
  panel: {
    tempo: "Tempo",
    title: "Loop Fragments",
    enable: "Zapętl fragment",
    loopCount: (count: string) => `Powtórzenia: ${count}. Przeciągnij w górę lub w dół`,
    start: "Początek",
    end: "Koniec",
    advanceTitle:
      "Zaznacz kolejne 5 sekund, a gdy nic nie jest zaznaczone, 5 sekund od tego miejsca",
    setToCurrentTime: (mark: string) => `Ustaw ${mark.toLowerCase()} na bieżący czas`,
    timePlaceholder: "0:00.00",
    gap: "Przerwa (s)",
    speedMode: {
      off: "Pełna prędkość",
      fixed: "Stała",
      ramp: "Narastająca",
    },
    speed: "Tempo",
    startSpeed: "Od",
    targetSpeed: "Do",
    step: "Krok",
    play: "Odtwarzaj",
    playFromBeginning: "Odtwarzaj od początku",
    pause: "Wstrzymaj",
    version: (v: string) => `v${v}`,
  },
  status: {
    noPractice: "Nic jeszcze nie ćwiczone",
  },
  side: {
    close: "Zamknij",
    tabs: {
      saved: "Zapisane filmy",
      stats: "Statystyki",
      settings: "Ustawienia",
    },
  },
  settings: {
    languageGlyph: "◱",
    languageLabel: "Język",
    languageTitle: "Zmień język rozszerzenia",
    languageMenu: "Wybierz język",
    labelsHeading: "Opisy nut",
    generalTab: "Ogólne",
    instrumentsTab: "Instrumenty",
    instrumentsHeading: "Na dolnym pasku",
    instrumentsHint: "Zaznacz jeden lub więcej. Przynajmniej jeden zostaje.",
    instrumentNames: { fretboard: "Gitara", piano: "Pianino" },
    videoHeading: "Wideo",
    videoOn: "Włączone",
    videoOff: "Wyłączone",
    performanceHeading: "Szybkość na słabym komputerze",
    performanceFull: "Pełna oprawa",
    performanceLight: "Lekka",
    rangeHeading: "Zakres progów na gryfie",
    rangePerChord: "Osobny dla akordu",
    rangeShared: "Jeden wspólny",
    aheadHeading: "Ramki następnego akordu podczas grania",
    aheadOn: "Włączone",
    aheadOff: "Wyłączone",
    accountHeading: "Konto i synchronizacja",
    chevron: "›",
    check: "✓",
  },
  practice: {
    today: (time: string) => `Dzisiaj ${time}`,
    empty: "Nic jeszcze nie zmierzone. Włącz pętlę i pozwól jednemu przebiegowi dojść do końca.",
    scopeVideo: "Ten film",
    scopeAll: "Wszystkie filmy",
    range: (days: number) => `${days}d`,
    rangeTitle: (days: number) => `Pokaż ostatnie ${days} dni`,
    undoRep: "↶ Nie licz ostatniego powtórzenia",
    undoRepTitle: "Usuń przed chwilą policzone powtórzenie wraz z jego czasem i tempem",
  },
  chart: {
    heading: "Ćwiczenie dzień po dniu",
    hint: "Wysokość słupka to czas ćwiczenia. Liczba nad słupkiem to najwyższe tempo utrzymane przez całe powtórzenie tego dnia.",
    zeroTime: "0:00",
    dayTooltip: (day: string, weekday: string, time: string, reps: number) =>
      `${weekday}, ${day} - ${time} w ${reps} ${repetitions(reps)}`,
    bestTooltip: (tempo: string) => ` - najlepsze tempo ${tempo}x`,
    tempo: (tempo: string) => `${tempo}x`,
    legendTime: "Czas ćwiczenia",
    legendTempo: "Najlepsze tempo dnia",
  },
  stats: {
    sectionPractice: "Czas ćwiczenia",
    sectionReps: "Powtórzenia",
    sectionSessions: "Sesje",
    sectionTempo: "Tempo",
    sectionOther: "Pozostały czas",
    sectionTrend: "Ostatnie 7 dni wobec 7 wcześniejszych",
    sectionLibrary: "Biblioteka",
    none: "-",
    never: "Nigdy",
    total: {
      label: "Łącznie",
      hint: "Każde policzone powtórzenie od początku, bez ograniczeń czasu.",
    },
    inRange: {
      label: "W tym zakresie",
      hint: "Czas ćwiczenia w wybranej liczbie dni.",
    },
    today: {
      label: "Dzisiaj",
      hint: "Czas ćwiczenia liczony od północy.",
    },
    perActiveDay: {
      label: "Na dzień z ćwiczeniem",
      hint: "Średni czas ćwiczenia w dniach, w których naprawdę grasz.",
    },
    activeDays: {
      label: "Dni z ćwiczeniem",
      hint: "Dni w tym zakresie z co najmniej jednym ukończonym powtórzeniem.",
    },
    streak: {
      label: "Aktualna seria",
      hint: "Dni z rzędu z ćwiczeniem, licząc wstecz od dzisiaj.",
    },
    longestStreak: {
      label: "Najdłuższa seria",
      hint: "Najdłuższy ciąg kolejnych dni z ćwiczeniem w historii.",
    },
    reps: {
      label: "Powtórzenia",
      hint: "Przebiegi pętli, które doszły do końca fragmentu w tym zakresie.",
    },
    repsTotal: {
      label: "Powtórzenia łącznie",
      hint: "Ukończone przebiegi od pierwszego dnia, bez ograniczeń czasu.",
    },
    completion: {
      label: "Ukończone",
      hint: "Udział rozpoczętych przebiegów, które doszły do końca zamiast zostać przerwane.",
    },
    aborted: {
      label: "Przerwane",
      hint: "Przebiegi porzucone przed końcem - zatrzymane, przewinięte albo z nowymi znacznikami.",
    },
    perRep: {
      label: "Na powtórzenie",
      hint: "Średnia zmierzona długość jednego ukończonego przebiegu, razem ze zwolnieniem.",
    },
    segment: {
      label: "Długość fragmentu",
      hint: "Średnia odległość między znacznikiem początku i końca.",
    },
    sessions: {
      label: "Sesje",
      hint: "Bloki ćwiczenia rozdzielone przerwą dłuższą niż 10 minut.",
    },
    perSession: {
      label: "Średnia sesja",
      hint: "Czas ćwiczenia przypadający na jedną sesję w tym zakresie.",
    },
    longestSession: {
      label: "Najdłuższa sesja",
      hint: "Najwięcej czasu ćwiczenia w jednym nieprzerwanym bloku.",
    },
    bestTempoEver: {
      label: "Rekord tempa",
      hint: "Najwyższe tempo utrzymane przez całe powtórzenie. Nigdy nie wygasa.",
    },
    bestTempoRange: {
      label: "Najlepsze w zakresie",
      hint: "Najwyższe tempo utrzymane przez całe powtórzenie w wybranych dniach.",
    },
    targetTempo: {
      label: "Tempo docelowe",
      hint: "Tempo, do którego zmierza narastanie.",
    },
    toTarget: {
      label: "Do celu",
      hint: "Jak blisko celu jest twój rekord tempa.",
    },
    targetReached: {
      label: "Cel osiągnięty",
      hint: "Dzień, w którym tempo docelowe pierwszy raz utrzymało się przez całe powtórzenie.",
    },
    tempoEdges: {
      label: "Rozgrzewka do końca",
      hint: "Pierwsze i ostatnie tempo utrzymane w ostatnim dniu ćwiczeń.",
    },
    watched: {
      label: "Oglądane bez pętli",
      hint: "Czas, w którym film grał przy wyłączonej pętli.",
    },
    idle: {
      label: "Pauzy i przerwy",
      hint: "Czas w pauzie podczas zapętlenia oraz przerwa między powtórzeniami.",
    },
    abandoned: {
      label: "Porzucone",
      hint: "Czas spędzony w przebiegach, które nigdy nie doszły do końca.",
    },
    trendTime: {
      label: "Czas ćwiczenia",
      hint: "Ostatnie 7 dni wobec 7 dni wcześniejszych.",
    },
    trendReps: {
      label: "Powtórzenia",
      hint: "Ukończone powtórzenia w tym tygodniu wobec poprzedniego.",
    },
    trendTempo: {
      label: "Najlepsze tempo",
      hint: "Najlepsze tempo w tym tygodniu wobec poprzedniego.",
    },
    videos: {
      label: "Śledzone filmy",
      hint: "Filmy z jakimkolwiek zapisanym ćwiczeniem na tym urządzeniu.",
    },
    activeVideos: {
      label: "Aktywne w zakresie",
      hint: "Filmy ćwiczone w wybranych dniach.",
    },
    tempoHistogram: {
      label: "Powtórzenia według tempa",
      hint: "Ile ukończonych powtórzeń przypada na każde tempo.",
    },
    hours: {
      label: "Kiedy ćwiczysz",
      hint: "Czas ćwiczenia w podziale na godziny doby.",
    },
    fragments: {
      label: "Fragmenty",
      hint: "Czas ćwiczenia każdego zapisanego fragmentu, dopasowany po znacznikach.",
    },
    topVideos: {
      label: "Najwięcej ćwiczone",
      hint: "Filmy uszeregowane według czasu ćwiczenia w tym zakresie.",
    },
    tags: {
      label: "Czas według tagów",
      hint: "Czas ćwiczenia wszystkich filmów z danym tagiem.",
    },
    neglected: "Najdawniej ćwiczony",
    unnamedFragment: (start: string, end: string) => `${start} - ${end}`,
    repsShort: (count: number) => `×${count}`,
    repsCount: (count: number) => `${count} ${repetitions(count)}`,
    hourLabel: (hour: string) => `${hour}:00`,
    lastPlayed: (when: string) => `ostatnio ${when}`,
    trend: (current: string, previous: string) => `${current} wobec ${previous}`,
    percent: (value: string) => `${value}%`,
    times: (value: string) => `${value}x`,
    edges: (first: string, last: string) => `${first}x → ${last}x`,
  },
  fragments: {
    list: "Zapisane fragmenty",
    heading: "Fragmenty",
    empty: "Brak fragmentów. Zaznacz początek i koniec, potem zapisz.",
    draft: "Niezapisany",
    addTitle: "Zapisz film, razem z zaznaczonym fragmentem, jeśli jest",
    addNoteOnBar: "Kliknij dwukrotnie, aby dodać notatkę",
    editNoteOnBar: "Kliknij dwukrotnie, aby zmienić notatkę",
    notePlaceholder: "Twoja notatka",
    clearNote: "Wyczyść notatkę",
    selectOnBar: "Kliknij prawym, aby zaznaczyć",
    selectUpToOnBar: "Kliknij prawym, aby zaznaczyć wszystko od czerwonego fragmentu do tego",
    selectOnlyOnBar: "Kliknij prawym, aby zaznaczyć tylko ten fragment",
    merge: (count: number) => `Połącz (${count})`,
    new: (count: number) => `Nowy (${count})`,
    clear: "Wyczyść",
    clearSelectionTitle: "Wróć do pierwszego zaznaczonego fragmentu",
    newTitle: "Utwórz nowy fragment z zaznaczonego zakresu; zachowaj zaznaczone fragmenty",
    mergeTitle: "Połącz zaznaczone fragmenty w jeden; ich notatki zostaną usunięte",
    remove: "Usuń fragment",
    range: (start: string, end: string) => `${start} – ${end}`,
  },
  shortcuts: {
    heading: "Skróty klawiszowe",
    hint: "Działają na stronie filmu, gdy nie piszesz w polu tekstowym.",
    or: "lub",
    ctrl: "Ctrl",
    shift: "Shift",
    keys: {
      Space: "Spacja",
      KeyR: "R",
      KeyS: "S",
      KeyP: "P",
      BracketLeft: "[",
      BracketRight: "]",
      KeyZ: "Z",
      KeyY: "Y",
    },
    actions: {
      playFromStart: "Odtwórz od początku pętli, a w trakcie odtwarzania pauza",
      toggleLoop: "Włącz lub wyłącz pętlę",
      addFragment: "Zapisz bieżący odcinek jako fragment",
      setStart: "Ustaw początek pętli na bieżący czas",
      setEnd: "Ustaw koniec pętli na bieżący czas",
      addPoint: "Dodaj punkt gryfu w bieżącej chwili",
      undo: "Cofnij ostatnią zmianę fragmentu lub punktu",
      redo: "Ponów cofniętą zmianę",
    },
  },
  fretboard: {
    addPointTitle: "Dodaj punkt w bieżącej chwili (P)",
    removePoint: "Usuń punkt",
    noteNames: "Dźwięki",
    intervals: "Interwały",
    pickPoint: "Kliknij punkt albo odtwórz film do punktu, żeby ustawić jego akord.",
    chordFirst: "Najpierw wybierz akord dla tego punktu.",
    marker: (time: string) => `Punkt gryfu w ${time}`,
  },
  display: {
    customShape: "Własny",
    key: "tonacja",
    shape: "kształt",
    major: "dur",
    minor: "moll",
    pickShape: "Wybierz kształt",
  },
  windows: {
    minimizeAll: "Zminimalizuj wszystkie okna",
    restoreAll: "Przywróć okna",
    taskbar: "Okna",
    minimize: (name: string) => `Zminimalizuj: ${name}`,
    close: (name: string) => `Zamknij: ${name}`,
    names: {
      fragments: "Fragmenty",
      fretboard: "Gryf",
      tempo: "Tempo",
      piano: "Pianino",
      chord: "Koło",
      shape: "Kształt",
    },
  },
  history: {
    undo: "Cofnij",
    redo: "Ponów",
  },
  drawer: {
    empty: "Brak zapisanych filmów.",
    searchPlaceholder: "Szukaj w tytułach, tagach i notatkach",
    noMatches: "Nic nie pasuje.",
    played: (time: string) => `▶ ${time} ćwiczenia`,
    neverPlayed: "Nigdy nie ćwiczony",
    sortBy: "Sortuj",
    sortSaved: "Ostatnio zapisane",
    sortPlayed: "Najdłużej ćwiczone",
    sortLastPlayed: "Ostatnio ćwiczone",
    sortTitle: "Tytuł A-Z",
    moreNotes: (count: number) => `+${count}`,
    loopNote: "Zapętl ten fragment",
    remove: "Usuń",
    removeIn: (seconds: number) => `Usuwam za ${seconds}s`,
    undo: "↶ Cofnij",
    undoTitle: "Zatrzymaj ten film",
  },
  tags: {
    add: "+ Tag",
    addTitle: "Dodaj tag do tego filmu",
    placeholder: "Nazwa tagu",
    remove: (name: string) => `Usuń ${name}`,
    edit: (name: string) => `Zmień nazwę ${name}`,
    filterBy: (name: string) => `Filtruj po ${name}`,
    filterHeading: "Filtruj po tagu",
    none: "Brak tagów",
  },
  account: {
    signIn: "Zaloguj przez Google",
    signOut: "Wyloguj",
    on: "Zsynchronizowane",
    off: "Niezalogowany - dane zostają na tym urządzeniu",
    checking: "Sprawdzam konto...",
    error: "Błąd synchronizacji",
  },
  common: {
    close: "✕",
  },
};
