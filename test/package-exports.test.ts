import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { describe, test, vi } from "vitest";

// Hosts other than Pi's coding agent (pi-durable in a Cloudflare Worker,
// Issue #93) import the transport entry without installing
// `@earendil-works/pi-coding-agent`, which is only an optional peer.  Any
// module in the entry's import closure that reaches the coding agent at
// runtime makes this factory throw.
const CODING_AGENT_PROBE = "pi-coding-agent reached from a public entry";

vi.mock("@earendil-works/pi-coding-agent", () => {
  throw new Error(CODING_AGENT_PROBE);
});

describe("package exports", () => {
  describe("./oauth-transport", () => {
    test("resolves to the transport source", () => {
      const resolved = createRequire(import.meta.url).resolve(
        "@gotgenes/pi-anthropic-auth/oauth-transport",
      );

      assert.equal(
        resolved,
        fileURLToPath(new URL("../src/oauth-transport.ts", import.meta.url)),
      );
    });

    test("loads without the coding agent", async () => {
      const transport = await import(
        "@gotgenes/pi-anthropic-auth/oauth-transport"
      );

      assert.equal(
        typeof transport.createAnthropicOAuthStreamSimple,
        "function",
      );
    });
  });

  // The control: the extension entry does import the coding agent, so this
  // proves the probe above is live rather than never consulted.
  describe(".", () => {
    test("reaches the coding agent", async () => {
      await assert.rejects(
        import("@gotgenes/pi-anthropic-auth"),
        (error: Error) => {
          assert.match(String(error.cause), new RegExp(CODING_AGENT_PROBE));
          return true;
        },
      );
    });
  });
});
