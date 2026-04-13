import 'dotenv/config';
import express from 'express';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { createServer } from './mcp/server';
import { verifyPayment } from './middleware/payment';

const app = express();
const port = process.env.PORT ?? 3000;

app.use(express.json());

// Single MCP endpoint — handles initialize, tools/list, tools/call
app.post('/mcp', verifyPayment, async (req, res) => {
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  const server = createServer();
  await server.connect(transport);
  await transport.handleRequest(req, res, req.body);
});

app.listen(port, () => {
  console.log(`mercato-client-mcp running on port ${port}`);
  console.log(`MCP endpoint: http://localhost:${port}/mcp`);
});
