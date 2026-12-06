# Cuekoo MCP Server

Cuekoo's hosted [Model Context Protocol](https://modelcontextprotocol.io) server exposes the same tools as the Cuekoo API to Claude, Codex, Cursor, VS Code, Gemini CLI and any other MCP client.

Cuekoo is a social media growth tool for TikTok, Instagram and YouTube: find outlier posts, analyse why they worked, track competitors, schedule posts and read your numbers. This repository documents the MCP endpoint, client setup and the current tool catalog. The server itself is hosted; this repository is not the implementation.

## Server

| | |
| --- | --- |
| Website | <https://cuekoo.com> |
| Registry | `io.github.cuekooapp/cuekoo` |
| URL | `https://api.cuekoo.com/mcp` |
| Transport | Streamable HTTP, JSON responses, stateless |
| Auth | `Authorization: Bearer ck_...` — an organization API key from [Settings → Developer](https://cuekoo.com/docs/authentication) |
| Tool names | prefixed with `cuekoo_`, e.g. `cuekoo_list_outliers` |

The endpoint accepts `POST` only. Some clients need `Accept: application/json, text/event-stream`.

## Connect a client

### Claude Code

```bash
claude mcp add --transport http cuekoo https://api.cuekoo.com/mcp --header "Authorization: Bearer YOUR_API_KEY"
```

### Cursor (`~/.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "cuekoo": {
      "url": "https://api.cuekoo.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

### VS Code (`.vscode/mcp.json`)

```json
{
  "inputs": [
    {
      "type": "promptString",
      "id": "cuekoo-api-key",
      "description": "Cuekoo API key",
      "password": true
    }
  ],
  "servers": {
    "cuekoo": {
      "type": "http",
      "url": "https://api.cuekoo.com/mcp",
      "headers": {
        "Authorization": "Bearer ${input:cuekoo-api-key}"
      }
    }
  }
}
```

### Codex (`~/.codex/config.toml`)

```toml
[mcp_servers.cuekoo]
url = "https://api.cuekoo.com/mcp"
http_headers = { "Authorization" = "Bearer YOUR_API_KEY" }
```

### Gemini CLI (`~/.gemini/settings.json`)

```json
{
  "mcpServers": {
    "cuekoo": {
      "httpUrl": "https://api.cuekoo.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

### OpenClaw

```bash
openclaw mcp set cuekoo '{"url":"https://api.cuekoo.com/mcp","transport":"streamable-http","headers":{"Authorization":"Bearer YOUR_API_KEY"}}'
```

## Tools

The catalog is generated from the public [Cuekoo docs](https://cuekoo.com/docs/tools) by `scripts/sync-tools.mjs` and refreshed every Monday. Do not edit the section between the markers by hand.

<!-- TOOLS:START -->
The server exposes **38 tools** in **7 groups**. MCP clients see them prefixed with `cuekoo_`; each link goes to the full input schema and credit price.

### Research

- [`find_creators`](https://cuekoo.com/docs/tools/find_creators) — Find creators by topic
- [`get_research`](https://cuekoo.com/docs/tools/get_research) — Get a research run
- [`list_research`](https://cuekoo.com/docs/tools/list_research) — List research
- [`propose_research`](https://cuekoo.com/docs/tools/propose_research) — Research a topic
- [`start_research`](https://cuekoo.com/docs/tools/start_research) — Start a research run

### Outliers & posts

- [`get_post_stats`](https://cuekoo.com/docs/tools/get_post_stats) — Get post stats
- [`list_outliers`](https://cuekoo.com/docs/tools/list_outliers) — Find standout posts
- [`score_posts`](https://cuekoo.com/docs/tools/score_posts) — Score posts against their creators
- [`search_videos`](https://cuekoo.com/docs/tools/search_videos) — Search videos across platforms

### Creators & competitors

- [`list_competitors`](https://cuekoo.com/docs/tools/list_competitors) — List competitors
- [`list_creator_posts`](https://cuekoo.com/docs/tools/list_creator_posts) — List creator posts
- [`list_tracked_creators`](https://cuekoo.com/docs/tools/list_tracked_creators) — List tracked creators
- [`list_watchlists`](https://cuekoo.com/docs/tools/list_watchlists) — List watchlists
- [`search_creators`](https://cuekoo.com/docs/tools/search_creators) — Search creators
- [`search_similar_creators`](https://cuekoo.com/docs/tools/search_similar_creators) — Find similar creators
- [`update_competitors`](https://cuekoo.com/docs/tools/update_competitors) — Update competitors

### Content analysis

- [`analyze_patterns`](https://cuekoo.com/docs/tools/analyze_patterns) — Analyze recurring post patterns
- [`analyze_post`](https://cuekoo.com/docs/tools/analyze_post) — Analyze a video post

### Your channels & publishing

- [`connect_my_account`](https://cuekoo.com/docs/tools/connect_my_account) — Connect my account
- [`get_my_account_insights`](https://cuekoo.com/docs/tools/get_my_account_insights) — Get my account insights
- [`list_my_accounts`](https://cuekoo.com/docs/tools/list_my_accounts) — List my connected accounts
- [`list_my_media`](https://cuekoo.com/docs/tools/list_my_media) — List my media
- [`list_my_posts`](https://cuekoo.com/docs/tools/list_my_posts) — List my posts
- [`publish_post`](https://cuekoo.com/docs/tools/publish_post) — Create a draft or publish a post

### Ideas & Inspo

- [`archive_idea`](https://cuekoo.com/docs/tools/archive_idea) — Archive an idea
- [`get_idea`](https://cuekoo.com/docs/tools/get_idea) — Get an idea
- [`list_ideas`](https://cuekoo.com/docs/tools/list_ideas) — List ideas
- [`list_inspo`](https://cuekoo.com/docs/tools/list_inspo) — List Inspo
- [`remove_inspo`](https://cuekoo.com/docs/tools/remove_inspo) — Remove a saved post
- [`save_idea`](https://cuekoo.com/docs/tools/save_idea) — Save an idea
- [`save_inspo`](https://cuekoo.com/docs/tools/save_inspo) — Save to Inspo
- [`update_idea`](https://cuekoo.com/docs/tools/update_idea) — Update an idea
- [`update_inspo`](https://cuekoo.com/docs/tools/update_inspo) — Move a saved post

### Workspace & credits

- [`get_credit_balance`](https://cuekoo.com/docs/tools/get_credit_balance) — Get credit balance
- [`get_job_status`](https://cuekoo.com/docs/tools/get_job_status) — Get job status
- [`get_subscription_status`](https://cuekoo.com/docs/tools/get_subscription_status) — Get subscription status
- [`get_workspace_context`](https://cuekoo.com/docs/tools/get_workspace_context) — Get workspace context
- [`get_workspace_entitlements`](https://cuekoo.com/docs/tools/get_workspace_entitlements) — Get workspace allowances
<!-- TOOLS:END -->

## Staying in sync

- `node scripts/sync-tools.mjs` regenerates `tools.json` and the catalog above.
- `.github/workflows/sync-tools.yml` runs the same script every Monday and commits when the public catalog changed.
- When a tool is added, renamed or removed in the Cuekoo API, the next run updates this repository automatically.

## Links

- MCP guide: <https://cuekoo.com/docs/mcp>
- REST API reference: <https://cuekoo.com/docs>
- Website: <https://cuekoo.com>
- Pricing: <https://cuekoo.com/pricing>

---

This repository contains documentation and client configuration only. The Cuekoo MCP server is a hosted service and its implementation is not open source.
