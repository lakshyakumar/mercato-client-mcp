# mercato-client-mcp

An MCP (Model Context Protocol) server with Mercato payment integration. Agents call tools, Mercato handles the credits.

## How it works

```
Agent → POST /mcp (tools/call + token)
  → Mercato verifies token + reserves credits
  → Tool executes
  → Mercato settles credits to your balance
```

Two things happen at `/mcp`:
- **tools/list** — agents discover available tools (no token needed)
- **tools/call** — agent calls a tool, token is verified with Mercato first

## Available Tools

| Tool | Description | Cost |
|---|---|---|
| `random_number` | Random number between min and max | 1 credit |
| `loading_word` | Random thinking word — *pondering, brewing...* | 1 credit |
| `weather` | Current weather for a given city | 2 credits |
| `movies_theaters` | Movies releasing in theaters this month with dates | 2 credits |
| `movies_ott` | New OTT releases this month with platform and dates | 2 credits |
| `cricket_schedule` | Upcoming cricket matches with teams, venue, date | 2 credits |

## Setup

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

```env
MERCATO_BASE_URL=https://api.mercato.io   # Mercato base URL
PORT=3000

# FOR TESTING ONLY — bypasses Mercato verification
MASTER_TOKEN=my-secret-test-token

# External API keys (optional — stub data returned if not set)
TMDB_API_KEY=
OPENWEATHER_API_KEY=
CRICKET_API_KEY=
```

```bash
npm run dev
```

Server runs at `http://localhost:3000/mcp`

---

## Calling the API

The server speaks **MCP over JSON-RPC 2.0**. Every call is a `POST` to `/mcp` with a JSON body.

Token goes in the `x-mercato-token` header. For local testing, use your `MASTER_TOKEN`.

---

### VS Code — REST Client

Install the [REST Client](https://marketplace.visualstudio.com/items?itemName=humao.rest-client) extension, then open `request.http`. Click **Send Request** above any block.

Change the variables at the top of the file to match your setup:

```
@baseUrl = http://localhost:3000
@masterToken = my-secret-test-token
```

---

### Postman

#### 1. List all tools

```
POST http://localhost:3000/mcp
Content-Type: application/json
```

Body:
```json
{
  "jsonrpc": "2.0",
  "method": "tools/list",
  "id": 1
}
```

#### 2. Call a tool

```
POST http://localhost:3000/mcp
Content-Type: application/json
x-mercato-token: my-secret-test-token
```

Body:
```json
{
  "jsonrpc": "2.0",
  "method": "tools/call",
  "params": {
    "name": "weather",
    "arguments": { "city": "Mumbai" }
  },
  "id": 2
}
```

#### Tool arguments reference

| Tool | Arguments |
|---|---|
| `random_number` | `{ "min": 1, "max": 100 }` — both optional |
| `loading_word` | `{}` |
| `weather` | `{ "city": "London" }` — required |
| `movies_theaters` | `{}` |
| `movies_ott` | `{}` |
| `cricket_schedule` | `{}` |

#### Postman Collection setup (optional)

1. Create a new collection — **mercato-client-mcp**
2. Set a collection variable `baseUrl = http://localhost:3000`
3. Set a collection variable `masterToken = my-secret-test-token`
4. Add a header to the collection: `x-mercato-token: {{masterToken}}`
5. Each request body follows the pattern above, just swap `name` and `arguments`

---

## MCP Protocol flow

```
Client                          Server
  │                               │
  │── initialize ────────────────>│  handshake (optional for HTTP)
  │<─ capabilities ───────────────│
  │                               │
  │── tools/list ────────────────>│  discover tools
  │<─ [tool list] ────────────────│
  │                               │
  │── tools/call + token ────────>│  call a tool
  │                        verify token with Mercato
  │                        execute tool
  │                        settle with Mercato
  │<─ result ─────────────────────│
```

## Connecting to Claude Desktop or Cursor

Add this to your MCP client config:

```json
{
  "mcpServers": {
    "mercato-client-mcp": {
      "url": "http://localhost:3000/mcp",
      "headers": {
        "x-mercato-token": "your-token-here"
      }
    }
  }
}
```

## Mercato payment flow

This server integrates with Mercato to verify and settle agent credits on every `tools/call`.

```
1. Agent  ──► Mercato /payments/authorize   → receives a token
2. Agent  ──► POST /mcp  (tools/call + x-mercato-token: <token>)
3. Server ──► Mercato /payments/verify      → marks token as in-use, stops double-spend
4.            Tool executes
5. Server ──► Mercato /payments/settle      → credits the MCP operator
6. Agent  ◄── tool result
```

> **MASTER_TOKEN**: when `x-mercato-token` matches the `MASTER_TOKEN` env var, both
> `/payments/verify` and `/payments/settle` are skipped entirely. For local testing only —
> never set `MASTER_TOKEN` in production.

### Verify

```
POST {{MERCATO_BASE_URL}}/payments/verify
```

Called by this server on every `tools/call` before the tool runs. Request body:

```json
{
  "token": "<x-mercato-token value>",
  "service_name": "<tool name>"
}
```

Mercato marks the token as in-use (preventing replay) and returns the token payload:

```json
{
  "service_name": "weather",
  "amount": 2,
  "agent_id": "...",
  "exp": 1712345678
}
```

Returns `402` if the token is invalid or expired, `409` if already used.

### Settle

```
POST {{MERCATO_BASE_URL}}/payments/settle
```

Called after the tool executes successfully. Request body:

```json
{
  "service_name": "weather",
  "agent_id": "...",
  "amount": 2
}
```

Settlement failures are logged but do not fail the tool response — the service has already been rendered.

---

## Project structure

```
src/
├── config/
│   └── mercato.ts        # Mercato base URL + endpoint stubs
├── middleware/
│   └── payment.ts        # Token verification via Mercato
├── mcp/
│   └── server.ts         # MCP server — all tools registered here
├── services/
│   ├── index.ts          # Service registry
│   ├── randomNumber.ts
│   ├── loadingWord.ts
│   ├── weather.ts
│   ├── moviesTheaters.ts
│   ├── moviesOtt.ts
│   └── cricketSchedule.ts
└── index.ts              # Express + /mcp endpoint
```

## Adding a new tool

1. Create `src/services/yourService.ts` with a handler function
2. Register it in `src/mcp/server.ts` with `server.tool(...)`
3. Add it to the service registry in `src/services/index.ts`
4. That's it — it shows up in `tools/list` automatically
