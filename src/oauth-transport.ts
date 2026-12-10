/**
 * Anthropic Claude Pro/Max OAuth request shaping, as a `streamSimple` wrapper.
 *
 * This module is the package's public `@gotgenes/pi-anthropic-auth/oauth-transport`
 * entry, so its exports are covered by semver.  Hosts other than Pi's coding
 * agent (pi-durable, any pi-ai `Models` host) import it without installing
 * `@earendil-works/pi-coding-agent`, which is only an optional peer: nothing
 * this module imports may reach the coding agent at runtime
 * (`test/package-exports.test.ts` pins that, Issue #93).
 */
import type {
  Api,
  AssistantMessageEventStream,
  Model,
  Provider,
  SimpleStreamOptions,
  TranscriptContext,
} from "@earendil-works/pi-ai";
import { DEFAULT_CLAUDE_CODE_ENTRYPOINT } from "./billing-header";
import { createBillingVersionSync } from "./billing-version-sync";
import { createLearnedClaudeCodeFloor } from "./claude-code-version";
import type { AnthropicStreamSimpleDelegate } from "./host-transport";
import { shapeAnthropicOAuthPayload } from "./request-shaping";

/**
 * Anthropic OAuth access tokens are issued with an `sk-ant-oat` prefix.
 *
 * This is the same signal Pi's built-in Anthropic provider uses internally to
 * decide whether to emit Claude Code identity headers, so gating on it keeps
 * our shaping aligned with Pi's own OAuth detection.
 */
const ANTHROPIC_OAUTH_TOKEN_MARKER = "sk-ant-oat";

/**
 * The `streamSimple` function shape the wrapper returns.
 *
 * It matches `ApiStreamSimpleFunction` from `@earendil-works/pi-ai`, the shape
 * Pi's `ProviderConfig` accepts, and is intentionally wider than a single
 * concrete model type because Pi registers it per `Api`, not per model.
 *
 * `context` is pi-ai's branded `TranscriptContext`, which only
 * `normalizeContext()` produces.  We never read it — the wrapper forwards it
 * to the delegate untouched — but naming the type keeps this signature in step
 * with `provider-composer`'s own declaration, so a future upstream narrowing
 * surfaces as a type error rather than passing silently.
 */
export type AnthropicStreamSimple = (
  model: Model<Api>,
  context: TranscriptContext,
  options?: SimpleStreamOptions,
) => AssistantMessageEventStream;

/** Optional collaborators for {@link createAnthropicOAuthStreamSimple}. */
export interface AnthropicOAuthStreamOptions {
  /**
   * Returns the billing header's `cc_entrypoint` label.  Called once per OAuth
   * request, so shaping and the billing-version sync build that request's
   * headers with one label; defaults to `DEFAULT_CLAUDE_CODE_ENTRYPOINT`.
   *
   * The label is sent verbatim in a header, so it must match
   * `/^[a-z0-9][a-z0-9._-]*$/i`; Pi's config file is checked against that
   * pattern, and a host supplying its own label owns the check.
   */
  readEntrypoint?: () => string;
}

/**
 * Returns true when the resolved API key is an Anthropic OAuth access token.
 *
 * API-key requests (and OAuth tokens for other providers) return false, so the
 * caller leaves their payloads untouched.
 */
export function isAnthropicOAuthToken(
  apiKey: string | undefined,
): apiKey is string {
  return (
    typeof apiKey === "string" && apiKey.includes(ANTHROPIC_OAUTH_TOKEN_MARKER)
  );
}

/**
 * Returns a copy of a pi-ai Anthropic `Provider` whose `streamSimple` applies
 * Claude Pro/Max OAuth request shaping; every other member is the original's.
 *
 * This is the one-line setup for a pi-ai `Models` host such as pi-durable,
 * which installs providers rather than registering a transport:
 *
 * ```ts
 * models.setProvider(withAnthropicOAuthShaping(anthropicProvider()));
 * ```
 *
 * `Models` resolves the OAuth token into the request's `apiKey` before it
 * calls `streamSimple`, which is what the wrapper gates on.  One learned
 * Claude Code floor is shared by every request through the returned provider.
 * Only `streamSimple` is wrapped: requests through `Provider.stream` pass
 * through unshaped.
 *
 * @param provider an `anthropic-messages` provider, such as pi-ai's
 *   `anthropicProvider()`.
 * @param options See {@link AnthropicOAuthStreamOptions}.
 */
export function withAnthropicOAuthShaping(
  provider: Provider<"anthropic-messages">,
  options?: AnthropicOAuthStreamOptions,
): Provider<"anthropic-messages"> {
  // An arrow rather than the bare method, so a provider whose members use
  // `this` keeps working.
  const streamSimple = createAnthropicOAuthStreamSimple(
    (model, context, streamOptions) =>
      provider.streamSimple(model, context, streamOptions),
    options,
  );
  return { ...provider, streamSimple };
}

/**
 * Wraps pi-ai's Anthropic `streamSimple` transport with Claude Pro/Max OAuth
 * request shaping.
 *
 * Shaping is gated on the request's `apiKey`: an Anthropic OAuth access token
 * (`sk-ant-oat`) gets the billing header, the system prompt sanitizer, and a
 * `fetch` wrapper that raises the header's Claude Code version, recovers from
 * `claude_code_version_too_old` rejections, and carries the billing header on
 * message-thread continuations.  Any other request reaches the delegate
 * untouched.  A caller's own `onPayload` and `fetch` are composed, not
 * replaced: the caller's `onPayload` runs first, and our shaping last.
 * The wrapper throws nothing of its own; the delegate's stream carries every
 * error.
 *
 * Pi extension host: the wrapper exists so OAuth request shaping runs on
 * **every** Anthropic call path, not only the main agent loop.  Pi only
 * threads its `before_provider_request` hook into the interactive agent loop.
 * Built-in compaction/summarization reuses `agent.streamFunction`, so it
 * reaches this wrapper through `modelRuntime` but carries no hook-supplied
 * `onPayload`.  Without our shaping those OAuth requests reach Anthropic with
 * no Claude Code billing header and are classified as third-party app usage,
 * producing the misleading "extra usage" HTTP 400.
 *
 * By injecting our shaping as an `onPayload` on the underlying transport, every
 * Anthropic OAuth request that reaches `provider-composer` is shaped regardless
 * of which Pi code path issued it.
 * The wrapper composes (does not replace) any caller-provided `onPayload`, so
 * other extensions' `before_provider_request` handlers continue to run on the
 * main loop, and our shaping is applied last — closest to the wire.
 *
 * Extension model calls through `ctx.modelRegistry.streamSimple()` (pi
 * >=0.86.0) also route through `modelRuntime`, so background agents that pass
 * it as their stream function are shaped.  Requests that dispatch through
 * pi-ai's own `compat.streamSimple` — passed explicitly, or reached through
 * the `setDefaultStreamFn` fallback when a caller omits `streamFn` — never
 * reach this wrapper on pi >=0.80.8 and remain unshaped (Issue #46,
 * Issue #53).  `docs/architecture.md` records why that gap is not closed here
 * and the supported path for extension authors.
 *
 * Gating is strictly OAuth-only: when the request is not an Anthropic OAuth
 * token, the payload passes through untouched, preserving Pi's normal
 * API-key and non-Anthropic transport behavior.
 *
 * @param delegate pi-ai's Anthropic `streamSimple` transport.  In Pi it is the
 *   built-in transport, resolved at runtime by
 *   `resolveBuiltinAnthropicStreamSimple` (see `src/host-transport.ts`).  It
 *   is resolved directly rather than read out of
 *   the api registry: `anthropicMessagesApi()` is the non-deprecated handle
 *   pi's own `custom-provider-gitlab-duo` example uses, and reading from a
 *   registry this extension does not participate in would bind the delegate to
 *   whatever another extension registered there last.  On pi <=0.80.7 it would
 *   also have recursed, because `registerProvider` bridged this wrapper into
 *   that slot.  The related 0.79.x lazy-registration clobber is precluded by
 *   the >=0.86.0 peer floor (Issue #28, Issue #40).
 * @param options See {@link AnthropicOAuthStreamOptions}.
 */
export function createAnthropicOAuthStreamSimple(
  delegate: AnthropicStreamSimpleDelegate,
  {
    readEntrypoint = () => DEFAULT_CLAUDE_CODE_ENTRYPOINT,
  }: AnthropicOAuthStreamOptions = {},
): AnthropicStreamSimple {
  // The Claude Code floor learned from Anthropic's
  // `claude_code_version_too_old` rejections is owned once per wrapper,
  // outside the per-request closure, because it must outlive each request's
  // billing version sync (Issue #75).
  const learnedFloor = createLearnedClaudeCodeFloor();

  return (model, context, options) => {
    // Resolved once per request rather than per payload: the token decides
    // both whether shaping runs and — as of the billing-version sync — which
    // transport-level collaborators are attached at all, and those decisions
    // must agree.
    const isOAuthRequest = isAnthropicOAuthToken(options?.apiKey);
    const callerOnPayload = options?.onPayload;

    // Pi's own Claude Code version is only observable at the fetch boundary:
    // pi-ai's `createClient` adds `user-agent: claude-cli/<version>`
    // downstream of every other seam we can reach.  The same boundary is the
    // only place a message-thread continuation is visible: pi-ai >=1.5.0
    // builds it after `onPayload` without `system`, and the sync puts the
    // billing block back (Issue #90).  The sync object is constructed only
    // for OAuth requests, so an API-key request keeps the caller's `fetch`
    // (or none) untouched.
    //
    // The sync rebuilds the header shaping emitted by exact string, so both
    // must use one label: it is read once here (Issue #91).
    const entrypoint = isOAuthRequest ? readEntrypoint() : undefined;
    const versionSync = isOAuthRequest
      ? createBillingVersionSync(learnedFloor, options.fetch, entrypoint)
      : undefined;

    const composeCallerOnPayload = async (
      payload: unknown,
      payloadModel: Model<Api>,
    ): Promise<unknown> =>
      callerOnPayload
        ? ((await callerOnPayload(payload, payloadModel)) ?? payload)
        : payload;

    const onPayload: SimpleStreamOptions["onPayload"] = async (
      payload,
      payloadModel,
    ) => {
      const upstream = await composeCallerOnPayload(payload, payloadModel);

      if (!isOAuthRequest) {
        return upstream;
      }

      versionSync?.recordRequest(upstream);
      return shapeAnthropicOAuthPayload(upstream, entrypoint);
    };

    // `provider-composer` only invokes this transport when
    // `model.api === extension.api`, so the wide `Model<Api>` is guaranteed to
    // be `Model<"anthropic-messages">` at runtime — safe to narrow for the
    // delegate call.
    return delegate(model as Model<"anthropic-messages">, context, {
      ...options,
      onPayload,
      ...(versionSync ? { fetch: versionSync.fetch } : {}),
    });
  };
}
