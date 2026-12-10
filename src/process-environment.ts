/** A read-only view of environment variables, as `process.env` holds them. */
export type Environment = Readonly<Record<string, string | undefined>>;

/**
 * The host's process environment, or an empty one on a runtime without
 * `process`, such as a Cloudflare Worker without Node compat (Issue #94).
 *
 * Every `PI_ANTHROPIC_AUTH_*` read in the public `./oauth-transport` entry
 * goes through here, so a Node-free host gets the defaults instead of a
 * `ReferenceError`.
 */
export function processEnvironment(): Environment {
  return typeof process === "undefined" ? {} : process.env;
}
