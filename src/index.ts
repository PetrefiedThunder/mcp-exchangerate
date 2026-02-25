#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Uses exchangerate.host (free, no key) and frankfurter.app (free, no key)
const FRANK = "https://api.frankfurter.app";
const RATE_LIMIT_MS = 200;
let last = 0;

async function fxFetch(url: string): Promise<any> {
  const now = Date.now(); if (now - last < RATE_LIMIT_MS) await new Promise((r) => setTimeout(r, RATE_LIMIT_MS - (now - last)));
  last = Date.now();
  const res = await fetch(url);
  if (!res.ok) throw new Error(`FX API ${res.status}`);
  return res.json();
}

const server = new McpServer({ name: "mcp-exchangerate", version: "1.0.0" });

server.tool("get_rates", "Get latest exchange rates for a base currency.", {
  base: z.string().default("USD").describe("Base currency (e.g. USD, EUR, GBP)"),
  symbols: z.string().optional().describe("Comma-separated target currencies (e.g. 'EUR,GBP,JPY')"),
}, async ({ base, symbols }) => {
  let url = `${FRANK}/latest?from=${base}`;
  if (symbols) url += `&to=${symbols}`;
  const d = await fxFetch(url);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("convert", "Convert an amount between currencies.", {
  amount: z.number().describe("Amount to convert"),
  from: z.string().describe("Source currency"),
  to: z.string().describe("Target currency"),
}, async ({ amount, from, to }) => {
  const d = await fxFetch(`${FRANK}/latest?amount=${amount}&from=${from}&to=${to}`);
  return { content: [{ type: "text" as const, text: JSON.stringify({
    amount, from, to, rate: d.rates?.[to] ? d.rates[to] / amount : null,
    converted: d.rates?.[to], date: d.date,
  }, null, 2) }] };
});

server.tool("get_historical", "Get historical exchange rates for a date.", {
  date: z.string().describe("Date (YYYY-MM-DD)"),
  base: z.string().default("USD"),
  symbols: z.string().optional(),
}, async ({ date, base, symbols }) => {
  let url = `${FRANK}/${date}?from=${base}`;
  if (symbols) url += `&to=${symbols}`;
  const d = await fxFetch(url);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("get_timeseries", "Get exchange rates over a date range.", {
  startDate: z.string().describe("Start date (YYYY-MM-DD)"),
  endDate: z.string().describe("End date (YYYY-MM-DD)"),
  base: z.string().default("USD"),
  symbols: z.string().describe("Target currency (e.g. 'EUR')"),
}, async ({ startDate, endDate, base, symbols }) => {
  const d = await fxFetch(`${FRANK}/${startDate}..${endDate}?from=${base}&to=${symbols}`);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

server.tool("list_currencies", "List all available currencies.", {}, async () => {
  const d = await fxFetch(`${FRANK}/currencies`);
  return { content: [{ type: "text" as const, text: JSON.stringify(d, null, 2) }] };
});

async function main() { const t = new StdioServerTransport(); await server.connect(t); }
main().catch((e) => { console.error("Fatal:", e); process.exit(1); });
