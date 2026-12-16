import { describe, expect, test } from "bun:test";

import { getProjectEnrichment } from "./project-enrichment";

describe("getProjectEnrichment", () => {
  test("returns stack and roles for known projects", () => {
    const dumpFun = getProjectEnrichment("dump-fun");
    expect(dumpFun.roles).toContain("Frontend");
    expect(dumpFun.stack.map((item) => item.key)).toContain("nextjs2");
    expect(dumpFun.tech).toContain("Solana");

    const taxprofin = getProjectEnrichment("taxprofin-client-portal");
    expect(taxprofin.roles).toContain("Full-stack");
    expect(taxprofin.stack.map((item) => item.key)).toContain("prisma");
  });

  test("returns empty enrichment for unknown slugs", () => {
    expect(getProjectEnrichment("missing")).toEqual({
      roles: [],
      stack: [],
      tech: [],
    });
  });
});
