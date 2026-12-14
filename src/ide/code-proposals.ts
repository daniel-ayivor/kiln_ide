import type { FsNode } from "./types";

export type CodeProposal = { fileId: string; original: string; modified: string; source: string };

/** Only complete fenced blocks are reviewable; streamed/incomplete code is not. */
export function extractCodeBlocks(text: string): string[] {
  return Array.from(text.matchAll(/^```[^\n]*\n([\s\S]*?)^```\s*$/gm), (match) => match[1].replace(/\n$/, ""));
}

export function proposalError(nodes: Record<string, FsNode>, proposal: CodeProposal): string | null {
  const file = nodes[proposal.fileId];
  if (!file || file.type !== "file") return "The target file is no longer available.";
  if ((file.content ?? "") !== proposal.original) return "This file changed after the preview opened. Reject this proposal and review it again.";
  if (proposal.original === proposal.modified) return "There are no changes to accept.";
  return null;
}

/** Acceptance changes only the target buffer; persistence stays with the existing Save flow. */
export function applyCodeProposal(nodes: Record<string, FsNode>, proposal: CodeProposal): Record<string, FsNode> {
  if (proposalError(nodes, proposal)) return nodes;
  return { ...nodes, [proposal.fileId]: { ...nodes[proposal.fileId], content: proposal.modified } };
}

export function demoEdit(content: string): string {
  return `// Demo edit: reviewed with Kiln before applying.\n${content}`;
}