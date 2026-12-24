#!/usr/bin/env node
// Sheba AI MCP server (stdio). Lets any MCP host, such as an assistant at a digital service centre or a
// consulate help desk, use the same verified sources and document comparison rules as the Sheba AI web app.
//
//   node mcp/server.mjs                        started by the MCP host, talks JSON-RPC over stdin/stdout
//   npx @modelcontextprotocol/inspector node mcp/server.mjs    try the tools by hand in a browser
//
// All three tools are read-only: no AI calls, no network, no photos, no files written, nothing logged.
// stdout belongs to the protocol, so this file never prints anything.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { SERVICES, searchSources, getServiceGuide, compareDocuments } from "./tools.mjs";

const server = new McpServer(
  { name: "sheba-ai", version: "1.0.0" },
  { instructions:
      "Sheba AI: verified information on Bangladesh government services (NID correction, lost NID, e-passport, lost passport, income tax: TIN and the 2026-27 return) " +
      "and rule-based checking of NID against an SSC certificate or birth certificate. Answer only from what the tools return, " +
      "cite the source links, prefer official sources, and never ask the user for their NID number." },
);

const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const json = data => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const service = z.enum(SERVICES);
const location = z.enum(["bd", "abroad"]);

server.registerTool("search_sources", {
  title: "Search verified sources",
  description: "Search Sheba AI's verified knowledge base about Bangladesh NID and e-passport services. Accepts Bangla, " +
    "Banglish or English. Returns matching passages, each with its source link, whether the source is official or news, " +
    "and the date it was last verified.",
  inputSchema: {
    question: z.string().min(2).describe("The citizen's question, e.g. \"NID te jonmo tarikh bhul, ki korbo?\""),
    service: service.optional().describe("Limit to one service if known"),
    location: location.optional().describe("\"bd\" if the citizen is in Bangladesh, \"abroad\" if outside"),
    limit: z.number().int().min(1).max(8).optional().describe("How many passages to return (default 5)"),
  },
  annotations: READ_ONLY,
}, async args => json(searchSources(args)));

server.registerTool("get_service_guide", {
  title: "Get service guide",
  description: "Get every verified fact Sheba AI has for one service: rules, required papers, fees, time, helpline and " +
    "the official portal to apply on, each with its source. For passports it also returns the official fee table; for income_tax it returns the tax-free limits, slabs, minimum tax and the filing windows with today's status.",
  inputSchema: {
    service: service.describe("nid_correction, nid_lost, passport, passport_lost, income_tax or edu_correction"),
    location: location.optional().describe("\"bd\" (default) or \"abroad\""),
  },
  annotations: READ_ONLY,
}, async args => json(getServiceGuide(args)));

const value = z.union([
  z.string().max(80),
  z.object({ value: z.string().max(80), confidence: z.enum(["high", "medium", "low"]) }),
]);
const fields = {
  name_en: value.optional().describe("Name in English, as printed"),
  name_bn: value.optional().describe("Name in Bangla, as printed"),
  father: value.optional().describe("Father's name, as printed"),
  mother: value.optional().describe("Mother's name, as printed"),
  dob: value.optional().describe("Date of birth in any common format, Bangla digits allowed"),
};

server.registerTool("compare_documents", {
  title: "Compare NID with proof document",
  description: "Compare the details printed on a citizen's NID with their SSC certificate or birth certificate, using " +
    "Sheba AI's deterministic rules (Bangla and English names, MD/MOHAMMAD style abbreviations, date formats). Takes text, " +
    "not photos, and never an ID number. Values count as confirmed unless you pass a lower confidence; a difference counts as a mismatch only when both values are high confidence. Returns each field " +
    "as match, variant, mismatch, uncertain, missing or conflict, a review level, and what to correct.",
  inputSchema: {
    nid: z.object(fields).describe("Details as printed on the NID"),
    proof: z.object({
      type: z.enum(["ssc_certificate", "hsc_certificate", "registration_card", "birth_certificate"]),
      fields: z.object(fields),
    }).describe("Details as printed on the proof document"),
  },
  annotations: READ_ONLY,
}, async args => json(compareDocuments(args)));

await server.connect(new StdioServerTransport());
