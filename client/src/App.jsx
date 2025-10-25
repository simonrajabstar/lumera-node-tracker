import { useEffect, useState } from 'react';
import axios from 'axios';

function App() {
  const [nodes, setNodes] = useState([]);

  useEffect(() => {
    fetchNodes();
    const interval = setInterval(fetchNodes, 10000); // auto-refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchNodes = async () => {
    try {
      const res = await axios.get('http://localhost:3001/api/nodes');
      setNodes(res.data.nodes);
    } catch (err) {
      console.error('Failed to fetch nodes:', err);
    }
  };

  return (
    <div style={{ fontFamily: 'Arial', padding: '20px' }}>
      <h1>🌐 Lumera Node Tracker</h1>
      <table border="1" cellPadding="10" style={{ width: '100%', marginTop: '20px' }}>
        <thead>
          <tr>
            <th>Network</th>
            <th>RPC URL</th>
            <th>Status</th>
            <th>Latency</th>
          </tr>
        </thead>
        <tbody>
          {nodes.map((node, index) => (
            <tr key={index}>
              <td>{node.name}</td>
              <td>{node.rpc}</td>
              <td style={{ color: node.online ? 'green' : 'red' }}>
                {node.online ? 'Online' : 'Offline'}
              </td>
              <td>{node.latency}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default App;
