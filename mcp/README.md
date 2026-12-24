# Sheba AI MCP server

Gives any MCP host (an AI assistant that supports the Model Context Protocol) the same verified knowledge base and NID comparison rules that the Sheba AI web app uses. One codebase, three uses: the web app, the evaluation and this server all import `lib/kb.js` and `lib/doccheck.js`.

## Tools

| Tool | What it does |
| --- | --- |
| `search_sources` | BM25 search over the 42 verified passages (Bangla, Banglish or English). Every result carries its source link, official or news, and verification date. Out-of-scope questions return nothing and say so. |
| `get_service_guide` | Every verified fact for one service (`nid_correction`, `nid_lost`, `passport`, `passport_lost`, `income_tax`), in Bangladesh or abroad, plus the official portal and, for passports, the official fee table; for `income_tax`, the tax-free limits, slabs, minimum tax and the filing window that applies today. |
| `compare_documents` | Compares NID details with an SSC/HSC certificate, board registration card or birth certificate using the deterministic rules in `lib/names.js` and `lib/doccheck.js`: Bangla vs English script, MD./MOHAMMAD, date formats, confidence gates. Takes text, not photos. Values count as confirmed unless the caller passes `confidence: "medium"` or `"low"`; a difference is only reported as a mismatch when both values are high confidence, otherwise it is "uncertain" and goes to review. |

## Permissions

- **Read-only.** Every tool is annotated `readOnlyHint: true`, `openWorldHint: false`.
- **No AI calls, no network, no API key.** The server only runs local code over the knowledge base.
- **No storage, no logs.** Nothing is written to disk; stdout carries only the protocol.
- **No ID numbers.** The input schema has no field for one, unknown fields are dropped, and any ID-like number is removed from the output.

## Setup

Requires Node 20+.

```
cd mcp
npm ci
node test.mjs      # 25 checks: starts the server over stdio and calls every tool through the protocol
```

Then add the server to your MCP host. Most hosts take a JSON entry like this (use the full path to your copy of the repo):

```json
{
  "mcpServers": {
    "sheba-ai": {
      "command": "node",
      "args": ["C:/path/to/Sheba-AI/mcp/server.mjs"]
    }
  }
}
```

VS Code (`.vscode/mcp.json` in the repo):

```json
{
  "servers": {
    "sheba-ai": { "type": "stdio", "command": "node", "args": ["${workspaceFolder}/mcp/server.mjs"] }
  }
}
```

To try the tools by hand in a browser: `npm run inspect` (opens the MCP Inspector).

## Example

Asked "NID te jonmo tarikh bhul, Bangladesh e achi, ki korbo?", a connected assistant calls `get_service_guide` with `{ "service": "nid_correction", "location": "bd" }` and answers from the returned facts with their source links. If the citizen types the dates from both documents, it calls `compare_documents`:

```json
{
  "nid":   { "father": "আব্দুল করিম", "dob": "12 March 1998" },
  "proof": { "type": "ssc_certificate", "fields": { "father": "ABDUL KARIM", "dob": "21/03/1998" } }
}
```

and gets back `father: match`, `dob: mismatch`, `nid_field_to_correct: "dob"`, a Bangla recommendation and the official portal to apply on.

## Transport

stdio only: the host starts the server on the same machine. A hosted (HTTP) version would need authentication and rate limits first, and is not built.
