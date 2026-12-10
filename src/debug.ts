import { processEnvironment } from "./process-environment";

type DebugMode = "off" | "all" | "tool-use";

const DEBUG_ENV = "PI_ANTHROPIC_AUTH_DEBUG";

function getDebugMode(value: string | undefined): DebugMode {
  if (!value) return "off";

  switch (value.trim().toLowerCase()) {
    case "1":
    case "true":
    case "yes":
    case "on":
    case "debug":
    case "all":
      return "all";
    case "tool":
    case "tools":
    case "tool-use":
    case "tool_use":
      return "tool-use";
    default:
      return "off";
  }
}

function currentDebugMode(): DebugMode {
  return getDebugMode(processEnvironment()[DEBUG_ENV]);
}

export function isDebugEnabled(): boolean {
  return currentDebugMode() !== "off";
}

export function isToolUseOnlyDebugEnabled(): boolean {
  return currentDebugMode() === "tool-use";
}

export function debugLog(scope: string, data: unknown): void {
  if (!isDebugEnabled()) {
    return;
  }

  console.error(`[pi-anthropic-auth][debug] ${scope} ${JSON.stringify(data)}`);
}
