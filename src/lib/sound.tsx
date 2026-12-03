import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { isSupported, resumeMusic, startMusic, stopMusic, suspendMusic } from "./audio";

const KEY = "ny2027-music";

/**
 * Заставка при входе:
 *  - "pending" — музыка запускается сама, браузер ещё не ответил;
 *  - "blocked" — браузер не дал звук без нажатия, ждём нажатия на заставке;
 *  - "open"    — заставка не нужна.
 */
export type Gate = "pending" | "blocked" | "open";

type Sound = {
  supported: boolean;
  playing: boolean;
  gate: Gate;
  /** Счётчик запусков салюта: изменился — значит, пора запускать */
  bursts: number;
  toggle: () => void;
  /** Включить музыку с нажатия — заставка открывается */
  play: () => void;
  /** Открыть открытку без музыки */
  skip: () => void;
  launch: () => void;
};

const SoundContext = createContext<Sound | null>(null);

/** Хранилище может быть недоступно (приватный режим, встроенное окно) — тогда просто не запоминаем */
const storage = {
  get() {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set(on: boolean) {
    try {
      if (on) localStorage.setItem(KEY, "1");
      else localStorage.removeItem(KEY);
    } catch {
      /* не страшно */
    }
  },
};

export function SoundProvider({ children }: { children: ReactNode }) {
  const supported = isSupported();
  const [playing, setPlaying] = useState(false);
  const [bursts, setBursts] = useState(0);
  const [gate, setGate] = useState<Gate>(() => (isSupported() ? "pending" : "open"));
  // Чего хочет человек — обновляется сразу, не дожидаясь, пока браузер запустит звук
  const wanted = useRef(false);
  // Номер последней попытки запуска: ответы предыдущих попыток не учитываем
  const attempt = useRef(0);
  const lastToggle = useRef(-Infinity);

  const play = useCallback(() => {
    const id = ++attempt.current;
    wanted.current = true;
    setGate("open");
    void startMusic().then((ok) => {
      if (id !== attempt.current) {
        // Пока ждали ответа, решение изменилось: нажали «Без музыки» или выключили
        if (ok && !wanted.current) stopMusic();
        return;
      }
      if (!ok || !wanted.current) {
        // Звук не запустился или его успели выключить, пока он запускался
        if (ok) stopMusic();
        wanted.current = false;
        return;
      }
      storage.set(true);
      setPlaying(true);
    });
  }, []);

  const toggle = useCallback(() => {
    // Двойной щелчок не должен включить и сразу выключить музыку
    const now = performance.now();
    if (now - lastToggle.current < 300) return;
    lastToggle.current = now;

    if (wanted.current) {
      wanted.current = false;
      attempt.current++;
      stopMusic();
      storage.set(false);
      setPlaying(false);
      return;
    }
    play();
  }, [play]);

  const skip = useCallback(() => {
    wanted.current = false;
    attempt.current++;
    setGate("open");
  }, []);

  useEffect(() => {
    const onVisibility = () => (document.hidden ? suspendMusic() : resumeMusic());
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Музыка сразу при входе. Браузер может разрешить звук и без нажатия — тогда играет сразу.
  // Если не разрешил — заставка дождётся нажатия.
  useEffect(() => {
    if (!supported) return;
    const id = ++attempt.current;
    wanted.current = true;
    void startMusic().then((ok) => {
      if (id !== attempt.current) {
        if (ok && !wanted.current) stopMusic();
        return;
      }
      if (ok) {
        storage.set(true);
        setPlaying(true);
        setGate("open");
      } else {
        wanted.current = false;
        setGate((current) => (current === "pending" ? "blocked" : current));
      }
    });
    return () => {
      attempt.current++;
    };
  }, [supported]);

  const launch = useCallback(() => setBursts((count) => count + 1), []);

  const value = useMemo(
    () => ({ supported, playing, gate, bursts, toggle, play, skip, launch }),
    [supported, playing, gate, bursts, toggle, play, skip, launch],
  );

  return <SoundContext.Provider value={value}>{children}</SoundContext.Provider>;
}

export function useSound() {
  const sound = useContext(SoundContext);
  if (!sound) throw new Error("useSound можно вызывать только внутри SoundProvider");
  return sound;
}
