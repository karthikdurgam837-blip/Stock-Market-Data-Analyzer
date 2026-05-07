import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import YahooFinance from 'yahoo-finance2';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const yahooFinance = new (YahooFinance as any)();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Route: Fetch Stock Data
  app.get('/api/stock/:symbol', async (req, res) => {
    const { symbol } = req.params;
    const { period1, period2 } = req.query;

    try {
      // Historical data
      const result = await yahooFinance.historical(symbol, {
        period1: period1 as string || '2023-01-01',
        period2: period2 as string || new Date().toISOString().split('T')[0],
        interval: '1d'
      });

      // Quote for current price and summary
      const quote = await yahooFinance.quote(symbol);

      res.json({
        symbol,
        history: result,
        quote
      });
    } catch (error) {
      console.error('Error fetching stock data:', error);
      res.status(500).json({ error: 'Failed to fetch stock data' });
    }
  });

  // API Route: Search Symbols
  app.get('/api/search', async (req, res) => {
    const { q } = req.query;
    if (!q) return res.json([]);
    try {
      const results = await yahooFinance.search(q as string) as any;
      res.json(results.quotes);
    } catch (error) {
      res.status(500).json({ error: 'Search failed' });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
