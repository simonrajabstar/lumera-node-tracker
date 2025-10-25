import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

let nodes = [
  {
    name: "Ethereum Mainnet",
    rpc: "https://eth.llamarpc.com",
  },
  {
    name: "Polygon Mainnet",
    rpc: "https://polygon-rpc.com",
  },
  {
    name: "BNB Smart Chain",
    rpc: "https://bsc-dataseed1.bnbchain.org",
  }
];


// Fetch node status
app.get('/api/nodes', async (req, res) => {
  try {
    const statusPromises = nodes.map(async (node) => {
      const start = Date.now();
      try {
        const response = await fetch(node.rpc, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', method: 'web3_clientVersion', params: [], id: 1 }) });
        const duration = Date.now() - start;
        return {
          name: node.name,
          rpc: node.rpc,
          online: response.ok,
          latency: `${duration} ms`
        };
      } catch (error) {
        return {
          name: node.name,
          rpc: node.rpc,
          online: false,
          latency: 'N/A'
        };
      }
    });

    const results = await Promise.all(statusPromises);
    res.json({ nodes: results });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch node data' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
