import { describe, expect, it } from "vitest";
import { applyCodeProposal, extractCodeBlocks, proposalError, type CodeProposal } from "./code-proposals";
import type { FsNode } from "./types";

const nodes: Record<string, FsNode> = {
  "a.ts": { id: "a.ts", name: "a.ts", type: "file", parentId: "root", content: "const a = 1;" },
  "b.ts": { id: "b.ts", name: "b.ts", type: "file", parentId: "root", content: "const b = 2;" },
};
const proposal: CodeProposal = { fileId: "a.ts", original: "const a = 1;", modified: "const a = 3;", source: "reply" };

describe("approval-first code changes", () => {
  it("leaves the file untouched while a proposal is only previewed or rejected", () => {
    expect(proposalError(nodes, proposal)).toBeNull();
    expect(nodes["a.ts"].content).toBe("const a = 1;");
  });
  it("accepts only the selected file and preserves the original snapshot", () => {
    const result = applyCodeProposal(nodes, proposal);
    expect(result["a.ts"].content).toBe("const a = 3;");
    expect(result["b.ts"]).toBe(nodes["b.ts"]);
    expect(nodes["a.ts"].content).toBe("const a = 1;");
  });
  it("never overwrites edits made after review began", () => {
    const changed = { ...nodes, "a.ts": { ...nodes["a.ts"], content: "new user work" } };
    expect(applyCodeProposal(changed, proposal)).toBe(changed);
    expect(proposalError(changed, proposal)).toContain("changed after");
  });
  it("does not recreate deleted files", () => {
    const deleted = { "b.ts": nodes["b.ts"] };
    expect(applyCodeProposal(deleted, proposal)).toBe(deleted);
  });
  it("does not accept unchanged content", () => {
    expect(proposalError(nodes, { ...proposal, modified: proposal.original })).toBe("There are no changes to accept.");
  });
  it("offers complete code blocks separately and ignores incomplete streamed blocks", () => {
    expect(extractCodeBlocks("Try this:\n```ts\nconst a = 3;\n```\n\n```ts\nconst b = 4;\n```\n```ts\nincomplete")).toEqual(["const a = 3;", "const b = 4;"]);
  });
});