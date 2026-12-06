#!/usr/bin/env node
/**
 * Refresh the MCP tool catalog from the public Cuekoo docs.
 *
 * The docs are the published view of the Go Tool catalog, so following them
 * keeps this repository in step with every Tool release without importing the
 * private monorepo. The script writes tools.json and the README section between
 * the TOOLS markers; the weekly workflow runs the same command.
 */
import { readFile, writeFile } from "node:fs/promises";

const SITE = "https://cuekoo.com";
const INDEX = `${SITE}/docs/tools`;
const USER_AGENT = "cuekoo-mcp-catalog/1.0 (+https://github.com/cuekooapp/cuekoo-mcp)";
const CONCURRENCY = 6;

function decode(value) {
  return value
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/<[^>]+>/g, "")
    .trim();
}

async function get(url) {
  let lastError;
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    try {
      const response = await fetch(url, {
        headers: { "user-agent": USER_AGENT, accept: "text/html" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      return await response.text();
    } catch (error) {
      lastError = error;
      if (attempt < 3) await new Promise((resolve) => setTimeout(resolve, attempt * 1_000));
    }
  }
  throw new Error(`GET ${url} failed: ${lastError?.message ?? "unknown error"}`);
}

async function mapLimit(items, limit, mapper) {
  const results = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

const indexHtml = await get(INDEX);
const blocks = [
  ...indexHtml.matchAll(
    /<div class="docs-nav-group"><p class="docs-nav-title">([\s\S]*?)<\/p><ul>([\s\S]*?)<\/ul>/g,
  ),
];

const groups = [];
const seenGroups = new Set();
for (const [, rawTitle, body] of blocks) {
  const title = decode(rawTitle);
  if (seenGroups.has(title)) continue; // the docs render the nav twice (desktop + mobile)
  seenGroups.add(title);
  const names = [...body.matchAll(/href="\/docs\/tools\/([a-z0-9_-]+)"/g)].map((match) => match[1]);
  if (names.length === 0) continue;
  groups.push({ title, tools: [...new Set(names)].map((name) => ({ name })) });
}

if (groups.length === 0) throw new Error("No tool groups found; the docs markup may have changed");

await mapLimit(groups, 2, async (group) => {
  await mapLimit(group.tools, CONCURRENCY, async (tool) => {
    const page = await get(`${SITE}/docs/tools/${tool.name}`);
    const title = decode(page.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? tool.name).replace(
      /\s*·\s*Cuekoo docs\s*$/,
      "",
    );
    tool.title = title || tool.name;
    tool.url = `${SITE}/docs/tools/${tool.name}`;
  });
});

const tools = groups.flatMap((group) => group.tools);
const catalog = {
  generatedAt: new Date().toISOString(),
  server: {
    name: "cuekoo",
    website: "https://cuekoo.com",
    url: "https://api.cuekoo.com/mcp",
    transport: "streamable-http",
    authentication: "Authorization: Bearer ck_... (organization API key)",
  },
  toolCount: tools.length,
  groupCount: groups.length,
  groups,
};

await writeFile("tools.json", `${JSON.stringify(catalog, null, 2)}\n`);

const lines = [
  `The server exposes **${tools.length} tools** in **${groups.length} groups**. MCP clients see them prefixed with \`cuekoo_\`; each link goes to the full input schema and credit price.`,
  "",
  ...groups.flatMap((group) => [
    `### ${group.title}`,
    "",
    ...group.tools.map((tool) => `- [\`${tool.name}\`](${tool.url}) — ${tool.title}`),
    "",
  ]),
];

const readme = await readFile("README.md", "utf8");
const start = "<!-- TOOLS:START -->";
const end = "<!-- TOOLS:END -->";
if (!readme.includes(start) || !readme.includes(end)) throw new Error("README is missing the TOOLS markers");
const nextReadme = readme.replace(
  /<!-- TOOLS:START -->[\s\S]*?<!-- TOOLS:END -->/,
  `${start}\n${lines.join("\n").trim()}\n${end}`,
);
await writeFile("README.md", nextReadme);

console.log(`Synced ${tools.length} tools in ${groups.length} groups.`);
