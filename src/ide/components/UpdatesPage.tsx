import { CheckCircle2, ExternalLink, RefreshCw, Download, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUpdates } from "../updates";
import { toast } from "sonner";

export function UpdatesPage() {
  const { state, available, check, openRelease } = useUpdates();
  const checking = state.status === "checking";
  return (
    <div className="h-full overflow-y-auto bg-background">
      <div className="mx-auto max-w-2xl space-y-6 px-6 py-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4">
          <div>
            <h1 className="text-lg font-semibold">Software Updates</h1>
            <p className="text-[13px] text-muted-foreground">Kiln v{state.currentVersion} · Stable</p>
          </div>
          <Button onClick={() => { void check(); }} disabled={checking} className="gap-1.5">
            <RefreshCw className={checking ? "animate-spin" : ""} />{checking ? "Checking…" : "Check for Updates"}
          </Button>
        </div>
        <section aria-live="polite" className="space-y-3 border-b pb-6">
          <div className="flex items-start gap-3">
            {available ? <Download className="h-5 w-5 shrink-0 text-primary" /> : state.status === "error" ? <TriangleAlert className="h-5 w-5 shrink-0 text-destructive" /> : <CheckCircle2 className="h-5 w-5 shrink-0 text-muted-foreground" />}
            <div className="space-y-1">
              <h2 className="text-sm font-semibold">{checking ? "Checking GitHub releases…" : available ? `Kiln ${state.release?.version} is available` : state.status === "current" ? "Kiln is up to date" : state.status === "error" ? "Unable to check for updates" : "Waiting to check for updates"}</h2>
              {state.error && <p className="text-sm text-destructive">{state.error}</p>}
              {state.lastChecked && <p className="text-xs text-muted-foreground">Last checked: {new Date(state.lastChecked).toLocaleString()}</p>}
            </div>
          </div>
          <Button variant={available ? "default" : "outline"} onClick={() => { void openRelease().catch(() => toast.error("Could not open GitHub Releases.")); }}><ExternalLink />{available ? "Get Update on GitHub" : "View GitHub Releases"}</Button>
        </section>
        {state.release && <section className="space-y-3">
          <h2 className="text-sm font-semibold">Release notes · v{state.release.version}</h2>
          <pre className="whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed text-muted-foreground">{state.release.notes || "No release notes were provided."}</pre>
        </section>}
      </div>
    </div>
  );
}