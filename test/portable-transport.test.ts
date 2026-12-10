import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import type {
  Api,
  AssistantMessageEventStream,
  Model,
  SimpleStreamOptions,
  TranscriptContext,
} from "@earendil-works/pi-ai";
import { normalizeContext } from "@earendil-works/pi-ai";
import { build } from "esbuild";
import { beforeAll, describe, test } from "vitest";
import { CLAUDE_CODE_VERSION } from "#src/claude-code-version";
import { buildExpectedBillingHeader } from "#test/billing-header-fixtures";
import {
  claudeCodeVersionTooOldResponse,
  okResponse,
} from "#test/version-rejection-fixtures";

// The public `./oauth-transport` entry must run on a runtime without Node
// APIs, such as a Cloudflare Worker without Node compat (Issue #94).  The
// entry is bundled the way a host's bundler would, with no Node builtin
// resolvable, and evaluated in a realm holding only web-standard globals:
// a `node:*` import fails the build, and an unguarded `process` read fails
// the request with a `ReferenceError`.

type TransportModule = typeof import("#src/oauth-transport");

const ENTRY = fileURLToPath(
  new URL("../src/oauth-transport.ts", import.meta.url),
);

/** Web-standard globals a Worker provides without Node compat. */
const WEB_GLOBALS = {
  crypto,
  TextEncoder,
  TextDecoder,
  Request,
  Response,
  Headers,
  URL,
  AbortController,
  console,
};

const OAUTH_TOKEN = "sk-ant-oat01-example-access-token";
const USER_TEXT = "Summarize the repository status, please.";
const RAISED_FLOOR = "2.1.900";

const MODEL = {
  id: "claude-haiku-4-5",
  api: "anthropic-messages",
  provider: "anthropic",
} as unknown as Model<Api>;

const CONTEXT = normalizeContext({ messages: [] });

const STREAM_STUB = {
  __stub: true,
} as unknown as AssistantMessageEventStream;

function createPayload() {
  return {
    model: "claude-haiku-4-5",
    stream: true,
    messages: [{ role: "user", content: [{ type: "text", text: USER_TEXT }] }],
    system: [{ type: "text", text: "You are a helpful assistant." }],
  };
}

/** What pi-ai >=1.5.0 sends on a message-thread continuation: no `system`. */
function continuationBody(): string {
  return JSON.stringify({
    model: "claude-haiku-4-5",
    stream: true,
    messages: [{ role: "user", content: "And the open issues?" }],
    thread: { type: "continue", previous_message_id: "msg_01" },
  });
}

async function bundleEntry(): Promise<string> {
  const result = await build({
    entryPoints: [ENTRY],
    bundle: true,
    platform: "neutral",
    format: "iife",
    globalName: "oauthTransport",
    write: false,
    logLevel: "silent",
  });
  return result.outputFiles[0].text;
}

/**
 * Sends one OAuth request through the sandboxed wrapper, the way pi-ai's
 * transport does: `onPayload` on the built payload, then the injected
 * `fetch` on `bodyFor(shapedPayload)`.  Returns every body `fetch` sent.
 */
async function sendOAuthRequest(
  transport: TransportModule,
  responses: Response[],
  bodyFor: (shaped: unknown) => string,
): Promise<{ sentBodies: string[]; status: number }> {
  const sentBodies: string[] = [];
  const callerFetch = (async (_input: unknown, init?: RequestInit) => {
    sentBodies.push(typeof init?.body === "string" ? init.body : "");
    const response = responses.shift();
    if (!response) throw new Error("no response left");
    return response;
  }) as typeof fetch;

  let finished: Promise<number> | undefined;
  const delegate = (
    model: Model<Api>,
    _context: TranscriptContext,
    options?: SimpleStreamOptions,
  ): AssistantMessageEventStream => {
    finished = (async () => {
      const shaped = await options?.onPayload?.(createPayload(), model);
      const response = await options?.fetch?.(
        "https://api.anthropic.com/v1/messages",
        {
          method: "POST",
          headers: { "user-agent": "claude-cli/2.1.100" },
          body: bodyFor(shaped),
        },
      );
      return response?.status ?? 0;
    })();
    return STREAM_STUB;
  };

  transport.createAnthropicOAuthStreamSimple(delegate)(MODEL, CONTEXT, {
    apiKey: OAUTH_TOKEN,
    fetch: callerFetch,
  });
  assert.ok(finished, "the delegate was not called");
  return { sentBodies, status: await finished };
}

function systemTexts(body: string | undefined): string[] {
  const parsed = JSON.parse(body ?? "{}") as {
    system?: Array<{ text: string }>;
  };
  return (parsed.system ?? []).map((block) => block.text);
}

describe("./oauth-transport in a realm without Node APIs", () => {
  let context: vm.Context;
  let transport: TransportModule;

  beforeAll(async () => {
    const code = await bundleEntry();
    context = vm.createContext({ ...WEB_GLOBALS });
    transport = vm.runInContext(
      `${code};oauthTransport`,
      context,
    ) as TransportModule;
  });

  test("the realm has no process or require", () => {
    assert.equal(vm.runInContext("typeof process", context), "undefined");
    assert.equal(vm.runInContext("typeof require", context), "undefined");
  });

  test("shapes a request and retries a version rejection at the named floor", async () => {
    const { sentBodies, status } = await sendOAuthRequest(
      transport,
      [
        claudeCodeVersionTooOldResponse(RAISED_FLOOR, CLAUDE_CODE_VERSION),
        okResponse(),
      ],
      (shaped) => JSON.stringify(shaped),
    );

    assert.equal(status, 200);
    assert.deepEqual(
      sentBodies.map((body) => systemTexts(body)[0]),
      [
        buildExpectedBillingHeader(USER_TEXT, CLAUDE_CODE_VERSION),
        buildExpectedBillingHeader(USER_TEXT, RAISED_FLOOR),
      ],
    );
  });

  test("carries the billing header on a message-thread continuation", async () => {
    const { sentBodies, status } = await sendOAuthRequest(
      transport,
      [okResponse()],
      () => continuationBody(),
    );

    assert.equal(status, 200);
    assert.deepEqual(systemTexts(sentBodies[0]), [
      buildExpectedBillingHeader(USER_TEXT, CLAUDE_CODE_VERSION),
    ]);
  });
});
