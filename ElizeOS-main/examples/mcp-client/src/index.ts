/**
 * Read-only MCP client for Elize Bot.
 *
 * Usage:
 *   export ELIZE_MCP_KEY=elz_ro_your_key_here
 *   npx --yes tsx src/index.ts
 *   npx --yes tsx src/index.ts tools
 *   npx --yes tsx src/index.ts get_tier
 *   npx --yes tsx src/index.ts get_tier 0xYourElysiumAddress
 *   npx --yes tsx src/index.ts get_markets
 *
 * This client only calls tools/list and tools/call. The Elize MCP server
 * has no tool that places, cancels, or signs an order.
 */

const DEFAULT_URL = "https://elizebot.xyz/api/mcp";

const TOOLS = [
  "get_tier",
  "get_positions",
  "get_agent_reads",
  "get_points",
  "get_markets",
  "get_hl_badge",
] as const;

type ToolName = (typeof TOOLS)[number];

type JsonRpcRequest = {
  jsonrpc: "2.0";
  id: number;
  method: string;
  params?: Record<string, unknown>;
};

type JsonRpcError = { code: number; message: string; data?: unknown };
type JsonRpcResponse = {
  jsonrpc: "2.0";
  id: number | string | null;
  result?: unknown;
  error?: JsonRpcError;
};

function usage(): never {
  console.error(`Elize read-only MCP example

Usage:
  npx --yes tsx src/index.ts [tools|TOOL] [address]

  tools                         List tools on the server
  get_tier [0x…]                Your tier, or the tier for an Elysium address
  get_positions                 Open positions and the desk's stop / take-profit plan
  get_agent_reads               Model reads used today, daily limit, agent slots
  get_points                    Points total and trade count (no cash value)
  get_markets                   Public Hyperliquid marks and Elysium listings
  get_hl_badge                  Declared Hyperliquid badge, if you added one

Set ELIZE_MCP_KEY to a key created in the desk (Settings → Connections).
Optional: ELIZE_MCP_URL (defaults to ${DEFAULT_URL}).
`);
  process.exit(1);
}

function isTool(value: string): value is ToolName {
  return (TOOLS as readonly string[]).includes(value);
}

function isElysiumAddress(value: string): boolean {
  return /^0x[0-9a-fA-F]{40}$/.test(value);
}

async function readBody(response: Response): Promise<string> {
  const text = await response.text();
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/event-stream") && !text.startsWith("event:") && !text.startsWith("data:")) {
    return text;
  }
  // Streamable HTTP may wrap each JSON-RPC message as an SSE `data:` line.
  const chunks: string[] = [];
  for (const line of text.split(/\r?\n/)) {
    if (line.startsWith("data:")) chunks.push(line.slice(5).trim());
  }
  return chunks.at(-1) ?? text;
}

async function mcpRequest(method: string, params?: Record<string, unknown>): Promise<unknown> {
  const key = process.env.ELIZE_MCP_KEY?.trim();
  if (!key) {
    throw new Error("Set ELIZE_MCP_KEY to a read-only desk key (it starts with elz_ro_).");
  }
  if (key === "elz_ro_your_key_here" || key === "elz_ro_…") {
    throw new Error("Replace the placeholder with a real key from the desk. Do not commit it.");
  }

  const url = (process.env.ELIZE_MCP_URL?.trim() || DEFAULT_URL);
  const payload: JsonRpcRequest = { jsonrpc: "2.0", id: 1, method };
  if (params) payload.params = params;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
    },
    body: JSON.stringify(payload),
  });

  const raw = await readBody(response);
  if (response.status === 401) {
    throw new Error("401 from the MCP server: the key is missing, wrong, or revoked.");
  }
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${raw.slice(0, 400)}`);
  }

  let parsed: JsonRpcResponse;
  try {
    parsed = JSON.parse(raw) as JsonRpcResponse;
  } catch {
    throw new Error(`The server did not return JSON: ${raw.slice(0, 400)}`);
  }
  if (parsed.error) {
    throw new Error(`MCP error ${parsed.error.code}: ${parsed.error.message}`);
  }
  return parsed.result;
}

async function main() {
  const argv = process.argv.slice(2);
  if (argv[0] === "-h" || argv[0] === "--help") usage();

  const command = argv[0] ?? "get_tier";

  if (command === "tools") {
    const result = await mcpRequest("tools/list");
    console.log(JSON.stringify(result, null, 2));
    return;
  }

  if (!isTool(command)) {
    console.error(`Unknown tool: ${command}\n`);
    usage();
  }

  const args: Record<string, string> = {};
  if (command === "get_tier" && argv[1]) {
    if (!isElysiumAddress(argv[1])) {
      throw new Error("get_tier expects an optional Elysium address: 0x followed by 40 hex characters.");
    }
    args.address = argv[1];
  } else if (argv[1]) {
    throw new Error(`${command} does not take an argument.`);
  }

  const result = await mcpRequest("tools/call", { name: command, arguments: args });
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(message);
  process.exit(1);
});
