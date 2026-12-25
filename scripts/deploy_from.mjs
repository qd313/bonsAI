// Title: Deploy from another copy of the repo
//
// Purpose: Call one of the Deck tool's own commands (deck_deploy unless you name another) with its workspace set
// to the copy of the repo you give, and print the end of what it answers.
//
// Used for: putting a build on the Deck from a copy that is not the shared checkout, for the one running a
// session:  node scripts/deploy_from.mjs <absolute copy folder> [tool] [json args]
//
// Solves: the Deck tool that a chat has loaded always deploys from the folder it was started in.
//
// Does not: build or check the copy first, or make sure that no other session is driving the Deck. It needs
// decky-plugin-studio, built, in your home folder, or where DECKY_STUDIO_REPO says.
import { homedir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const STUDIO = process.env.DECKY_STUDIO_REPO || join(homedir(), "decky-plugin-studio");
const S = join(STUDIO, "mcp-server");
const sdk = (f) => import(pathToFileURL(`${S}/node_modules/@modelcontextprotocol/sdk/dist/esm/client/${f}.js`).href);
const [, , copy, tool = "deck_deploy", args = "{}"] = process.argv;
const { Client } = await sdk("index");
const { StdioClientTransport } = await sdk("stdio");
const transport = new StdioClientTransport({
  command: "node", args: [`${S}/dist/index.js`], cwd: copy,
  env: { ...process.env, DECKY_STUDIO_WORKSPACE: copy, DECKY_STUDIO_REPO: STUDIO, DEBUG_INGEST_PORT: "7694" },
});
const client = new Client({ name: "deploy-from", version: "1" });
await client.connect(transport);
const r = await client.callTool({ name: tool, arguments: JSON.parse(args) }, undefined, { timeout: 600000 });
console.log((r.content ?? []).map((c) => c.text ?? `[${c.type}]`).join("\n").slice(-3500));
await client.close();
process.exit(r.isError ? 1 : 0);
