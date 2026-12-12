import { Download, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useUpdates } from "../updates";
import { toast } from "sonner";

export function UpdatePrompt() {
  const { state, available, promptOpen, setPromptOpen, openRelease } = useUpdates();
  if (!available || !state.release) return null;
  return (
    <Dialog open={promptOpen} onOpenChange={setPromptOpen}>
      <DialogContent className="max-w-[min(480px,calc(100vw-32px))]">
        <DialogHeader className="space-y-3 text-left">
          <Download className="h-6 w-6 text-primary" />
          <DialogTitle className="leading-snug tracking-normal">Kiln {state.release.version} is available</DialogTitle>
          <DialogDescription>You’re running v{state.currentVersion}. Download the latest version from GitHub Releases.</DialogDescription>
        </DialogHeader>
        {state.release.notes && <pre className="max-h-52 overflow-y-auto whitespace-pre-wrap break-words font-sans text-sm text-muted-foreground">{state.release.notes}</pre>}
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setPromptOpen(false)}>Later</Button>
          <Button onClick={() => { void openRelease().catch(() => toast.error("Could not open GitHub Releases.")); }}><ExternalLink />Get Update</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}