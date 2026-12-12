import { app, BrowserWindow, ipcMain, shell } from "electron";
import { checkRelease, RELEASES_URL, UPDATE_INTERVAL, type UpdateState } from "../ide/platform/releases";

let state: UpdateState = { status: "idle", currentVersion: app.getVersion() };
let pending: Promise<UpdateState> | undefined;
let started = false;

function broadcast(next: UpdateState) {
  state = next;
  for (const window of BrowserWindow.getAllWindows()) {
    if (!window.isDestroyed()) window.webContents.send("kiln:updateChanged", state);
  }
}

async function check(): Promise<UpdateState> {
  if (pending) return pending;
  broadcast({ ...state, status: "checking", error: undefined });
  pending = checkRelease(app.getVersion()).then((next) => {
    broadcast(next.status === "error" ? { ...state, ...next, release: state.release } : next);
    return state;
  }).finally(() => { pending = undefined; });
  return pending;
}

ipcMain.handle("kiln:getUpdateState", () => state);
ipcMain.handle("kiln:checkUpdates", () => check());
// The renderer cannot supply an arbitrary URL to shell.openExternal.
ipcMain.handle("kiln:openRelease", () => shell.openExternal(state.release?.url ?? RELEASES_URL));

export function initAutoUpdater() {
  if (started || !app.isPackaged) return;
  started = true;
  void check();
  const timer = setInterval(() => { void check(); }, UPDATE_INTERVAL);
  timer.unref();
  app.once("before-quit", () => clearInterval(timer));
}