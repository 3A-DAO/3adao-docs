---
title: Connect your agent
nav: Connect your agent
description: Add the 3A DAO MCP server, https://3adao.org/mcp, to Claude, Claude Code, ChatGPT, Cursor or VS Code in three steps. Read-only, no key, no sign-up.
section: For agents
order: 30
---

3A DAO runs a read-only MCP server with the same data as 3adao.org: the early-warning indicators and their history, macro and attention data, token cards, vault audit cards, real-world-asset and strategy tokens, agent-tool cards and every quote with its check status.

- **Address:** `https://3adao.org/mcp`
- **Transport:** MCP Streamable HTTP (JSON-RPC 2.0, answered as JSON).
- **No key, no sign-up, no account.** Choose "no sign-in" or "no authentication" wherever your client asks.
- **Read-only.** No tool writes, signs, sends or relays anything. Every tool carries the `readOnlyHint` annotation.
- **Registry:** listed in the official MCP registry as `org.3adao/data`.

## 1. Copy the address

```text
https://3adao.org/mcp
```

## 2. Add it to your client

Each set of steps below was checked against the client's own documentation on 16 December 2026; the page is linked under each. Clients change their menus often: if a step no longer matches, the linked page is the authority.

### Claude (claude.ai, Claude Desktop)

1. Go to the connectors page.
2. Click "+ Add", then "Add custom connector".
3. Enter `https://3adao.org/mcp` and click "Continue".
4. Check the name Claude filled in, for example "3A DAO".
5. Under "Sign-in method", choose "No sign-in".
6. Click "Add".

On Team and Enterprise plans an owner adds the connector under Organization settings › Connectors, and each user then connects to it. The page says Free users are limited to one custom connector.

Source: [Get started with custom connectors using remote MCP](https://support.claude.com/en/articles/11175166-get-started-with-custom-connectors-using-remote-mcp) (Claude Help Center).

### Claude Code

```bash
claude mcp add --transport http 3adao https://3adao.org/mcp
```

Source: [Connect Claude Code to tools via MCP](https://code.claude.com/docs/en/mcp), "Add a remote HTTP server".

### ChatGPT

In ChatGPT on the web:

1. Go to ChatGPT Plugins.
2. Select the plus button, then "Add custom MCP server".
3. Enter a name, for example `3adao`. Under "Connection", enter the Server URL `https://3adao.org/mcp`.
4. For authentication, choose "No authentication".
5. Review the risk warning and select "I understand and want to continue".
6. Select "Create as a plugin", then install the plugin before using it in a conversation.

In a conversation, type `@` and pick the plugin. OpenAI's help page says custom MCP server connections are available for ChatGPT Business and Enterprise/Edu customers, on ChatGPT on the web; workspace permissions apply.

Sources: [Connect a custom MCP server](https://developers.openai.com/api/docs/guides/custom-mcp-server) (OpenAI developer docs) and [Connecting custom MCP servers in ChatGPT](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt) (OpenAI Help Center).

### Cursor

Add the server to `.cursor/mcp.json` in your project, or to `~/.cursor/mcp.json` for every project:

```json
{
  "mcpServers": {
    "3adao": {
      "url": "https://3adao.org/mcp"
    }
  }
}
```

No `headers` entry is needed: the server takes no key.

Source: Cursor's MCP page, [cursor.com/docs/context/mcp](https://cursor.com/docs/context/mcp). On 16 December 2026 that address forwarded to [docs.grok.com/build/agents-window/mcp](https://docs.grok.com/build/agents-window/mcp), the page quoted above ("Model context protocol (MCP)").

### VS Code (GitHub Copilot)

Add the server to `.mcp.json` at the root of your workspace:

```json
{
  "mcpServers": {
    "3adao": {
      "type": "http",
      "url": "https://3adao.org/mcp"
    }
  }
}
```

Or run "MCP: Add Server" from the Command Palette, choose HTTP, and enter `https://3adao.org/mcp`.

The older locations, `.vscode/mcp.json` and the user-profile `mcp.json` (with a `"servers"` key), belong to the editor's Local harness, which VS Code's page says is deprecated and will be removed in February 2027.

Sources: [MCP configuration reference](https://code.visualstudio.com/docs/agents/reference/mcp-configuration) and [Add and use MCP servers in VS Code](https://code.visualstudio.com/docs/agent-customization/mcp-servers) (VS Code docs).

### Any other client, or a quick test

The server answers plain JSON-RPC over HTTP POST:

```bash
curl -s -X POST https://3adao.org/mcp \
  -H "content-type: application/json" \
  -H "accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

The server identifies itself as `3adao-data`, "3A DAO data (read-only)". Its server card is at [/mcp/server-card](https://3adao.org/mcp/server-card) and is listed in [/.well-known/ai-catalog.json](https://3adao.org/.well-known/ai-catalog.json).

## 3. Ask

Two prompts to start with:

- "Use the 3A DAO tools: how many early-warning indicators are on WATCH or WARNING today, and what does each one's rule say?"
- "Use the 3A DAO tools: for stETH, where does the value come from, and how does a holder get out? Quote the issuer and give each source with its check date."

The [MCP tools reference](/agents/tools) lists every tool with its inputs. [How to cite](/agents/cite) says which fields to keep with a number.

## What the server will not do

It never signs, sends or relays a transaction, never holds a key, and never acts on a wallet. It publishes data, quotes and rules. Its answers are data, not financial advice: past signals do not predict future results.
