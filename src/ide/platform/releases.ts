import packageInfo from "../../../package.json";

const publish = packageInfo.build.publish[0];
export const CURRENT_VERSION = packageInfo.version;
export const RELEASES_URL = `https://github.com/${publish.owner}/${publish.repo}/releases`;
export const RELEASES_API = `https://api.github.com/repos/${publish.owner}/${publish.repo}/releases/latest`;
export const UPDATE_INTERVAL = 4 * 60 * 60 * 1000;

export type Release = { version: string; url: string; notes: string };
export type UpdateState = {
  status: "idle" | "checking" | "current" | "available" | "error";
  currentVersion: string;
  release?: Release;
  lastChecked?: string;
  error?: string;
};
export type KilnUpdates = {
  getState(): Promise<UpdateState>;
  check(): Promise<UpdateState>;
  openRelease(): Promise<void>;
  onChange(cb: (state: UpdateState) => void): () => void;
};

// Only final, three-part releases are offered by the Stable channel.
export function isNewerRelease(candidate: string, current: string): boolean {
  const parse = (value: string) => /^v?(\d+)\.(\d+)\.(\d+)$/.exec(value)?.slice(1).map(Number);
  const next = parse(candidate);
  const installed = parse(current);
  if (!next || !installed) return false;
  for (let index = 0; index < 3; index++) {
    if (next[index] !== installed[index]) return next[index] > installed[index];
  }
  return false;
}

export async function checkRelease(currentVersion = CURRENT_VERSION): Promise<UpdateState> {
  try {
    const response = await fetch(RELEASES_API, {
      headers: { Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error("Could not check GitHub releases. Try again later.");
    const data = await response.json();
    if (typeof data.tag_name !== "string" || !/^v?\d+\.\d+\.\d+$/.test(data.tag_name) || data.draft || data.prerelease) {
      throw new Error("No stable release information is available yet.");
    }
    const release: Release = {
      version: data.tag_name.replace(/^v/, ""),
      url: `${RELEASES_URL}/tag/${encodeURIComponent(data.tag_name)}`,
      notes: typeof data.body === "string" ? data.body.slice(0, 12000) : "",
    };
    return {
      status: isNewerRelease(release.version, currentVersion) ? "available" : "current",
      currentVersion, release, lastChecked: new Date().toISOString(),
    };
  } catch (error) {
    return { status: "error", currentVersion, error: error instanceof Error ? error.message : "Could not check for updates." };
  }
}