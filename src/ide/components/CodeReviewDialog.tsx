import { DiffEditor } from "@monaco-editor/react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useIde } from "../store";
import { languageFor } from "../mockFs";
import { proposalError, type CodeProposal } from "../code-proposals";
import { defineThemes } from "./EditorArea";

export function CodeReviewDialog({ proposal, onDismiss, onAccepted }: { proposal: CodeProposal; onDismiss: () => void; onAccepted: () => void }) {
  const ide = useIde();
  const error = proposalError(ide.nodes, proposal);
  const file = ide.nodes[proposal.fileId];
  const theme = ide.settings.theme === "system"
    ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    : ide.settings.theme;
  return (
    <Dialog open onOpenChange={(open) => { if (!open) onDismiss(); }}>
      <DialogContent className="flex h-[min(780px,90vh)] w-[94vw] max-w-[1100px] flex-col gap-3 p-4">
        <DialogHeader className="pr-8">
          <DialogTitle>Review code changes</DialogTitle>
          <DialogDescription>{proposal.source} · {proposal.fileId}. This replaces the entire file. Nothing changes until you accept.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 rounded-t border bg-sidebar px-3 py-2 text-xs font-medium">
          <span>Original · current file</span><span>Proposed · read-only</span>
        </div>
        <div className="min-h-0 flex-1 overflow-hidden rounded border" aria-label="Code comparison">
          <DiffEditor original={proposal.original} modified={proposal.modified} language={languageFor(file?.name ?? proposal.fileId)}
            theme={`kiln-${theme}`} beforeMount={defineThemes}
            loading={<p role="status" className="p-4 text-xs text-muted-foreground">Loading comparison…</p>}
            options={{ readOnly: true, originalEditable: false, renderSideBySide: true, useInlineViewWhenSpaceIsLimited: false, minimap: { enabled: false }, fontSize: ide.settings.fontSize, scrollBeyondLastLine: false, automaticLayout: true }} />
        </div>
        {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
        <DialogFooter className="items-center gap-2">
          <p className="mr-auto text-xs text-muted-foreground">{ide.settings.autoSave ? "Auto Save is on; accepted edits will be saved." : "Accepted edits remain unsaved until you save."}</p>
          <Button variant="outline" onClick={onDismiss}>Reject changes</Button>
          <Button disabled={!!error} onClick={() => { ide.acceptCodeProposal(proposal); ide.openFile(proposal.fileId); onAccepted(); }}>Accept changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}