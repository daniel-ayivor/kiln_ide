import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { getPlatform } from "./platform";
import { checkRelease, CURRENT_VERSION, RELEASES_URL, UPDATE_INTERVAL, isNewerRelease, type UpdateState } from "./platform/releases";

type UpdatesContextValue = {
  state: UpdateState;
  available: boolean;
  promptOpen: boolean;
  setPromptOpen: (open: boolean) => void;
  check: () => Promise<void>;
  openRelease: () => Promise<void>;
};
const UpdatesContext = createContext<UpdatesContextValue | null>(null);

export function UpdatesProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UpdateState>({ status: "idle", currentVersion: CURRENT_VERSION });
  const [promptOpen, setPromptOpen] = useState(false);
  const prompted = useRef(new Set<string>());
  const pending = useRef(false);
  const accept = useCallback((next: UpdateState) => {
    setState((previous) => next.status === "error" ? { ...next, release: previous.release } : next);
    if (next.status === "available" && next.release && !prompted.current.has(next.release.version)) {
      prompted.current.add(next.release.version);
      setPromptOpen(true);
    }
  }, []);
  const check = useCallback(async () => {
    if (pending.current) return;
    pending.current = true;
    setState((previous) => ({ ...previous, status: "checking", error: undefined }));
    try {
      const updates = getPlatform().updates;
      accept(updates ? await updates.check() : await checkRelease());
    } catch {
      setState((previous) => ({ ...previous, status: "error", error: "Could not check for updates. Try again later." }));
    } finally {
      pending.current = false;
    }
  }, [accept]);

  useEffect(() => {
    const updates = getPlatform().updates;
    let active = true;
    const unsubscribe = updates?.onChange((next) => { if (active) accept(next); });
    if (updates) {
      void updates.getState().then((next) => { if (active) accept(next); }).catch(() => {});
    }
    void check();
    const timer = setInterval(() => { void check(); }, UPDATE_INTERVAL);
    return () => { active = false; unsubscribe?.(); clearInterval(timer); };
  }, [accept, check]);

  const openRelease = useCallback(async () => {
    const updates = getPlatform().updates;
    if (updates) await updates.openRelease();
    else window.open(state.release?.url ?? RELEASES_URL, "_blank", "noopener,noreferrer");
  }, [state.release]);
  const available = !!state.release && isNewerRelease(state.release.version, state.currentVersion);
  return <UpdatesContext.Provider value={{ state, available, promptOpen, setPromptOpen, check, openRelease }}>{children}</UpdatesContext.Provider>;
}

export function useUpdates() {
  const context = useContext(UpdatesContext);
  if (!context) throw new Error("useUpdates requires UpdatesProvider");
  return context;
}