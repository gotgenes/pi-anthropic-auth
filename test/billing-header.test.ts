import assert from "node:assert/strict";
import { describe, test } from "vitest";

import { buildBillingHeaderValue } from "#src/billing-header";
import { CLAUDE_CODE_VERSION } from "#src/claude-code-version";
import { buildExpectedBillingHeader } from "#test/billing-header-fixtures";

describe("buildBillingHeaderValue", () => {
  describe("hashes the text's UTF-8 bytes, matching the node:crypto oracle", () => {
    const cases: Array<[label: string, text: string]> = [
      ["ASCII", "hello world, a test of the billing header"],
      ["accented Latin", "héllo wörld, ça va très bien aujourd'hui"],
      ["CJK", "日本語のテキストです。請求ヘッダーのテストをします"],
      // The sampled positions are 4, 7, and 20.  An emoji is two UTF-16 code
      // units, so a sample can take half of one: a lone surrogate.
      ["a lone low surrogate at position 4", "abc😀 sampled, then more text"],
      ["a lone high surrogate at position 4", "abcd😀 split, then more text"],
      ["a lone surrogate at position 20", "nineteen characters😀 and the rest"],
    ];

    for (const [label, text] of cases) {
      test(label, async () => {
        assert.equal(
          await buildBillingHeaderValue(text, CLAUDE_CODE_VERSION, "sdk-cli"),
          buildExpectedBillingHeader(text, CLAUDE_CODE_VERSION, "sdk-cli"),
        );
      });
    }
  });

  test("returns undefined when there is no text to hash", async () => {
    assert.equal(
      await buildBillingHeaderValue("", CLAUDE_CODE_VERSION, "sdk-cli"),
      undefined,
    );
  });
});
