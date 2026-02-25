# mcp-exchangerate

Convert currencies, get historical rates, and time series — free, no API key (Frankfurter API).

> **Free API** — No API key required.

## Tools

| Tool | Description |
|------|-------------|
| `get_rates` | Get latest exchange rates for a base currency. |
| `convert` | Convert an amount between currencies. |
| `get_historical` | Get historical exchange rates for a date. |
| `get_timeseries` | Get exchange rates over a date range. |
| `list_currencies` | List all available currencies. |

## Installation

```bash
git clone https://github.com/PetrefiedThunder/mcp-exchangerate.git
cd mcp-exchangerate
npm install
npm run build
```

## Usage with Claude Desktop

Add to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "exchangerate": {
      "command": "node",
      "args": ["/path/to/mcp-exchangerate/dist/index.js"]
    }
  }
}
```

## Usage with npx

```bash
npx mcp-exchangerate
```

## License

MIT
