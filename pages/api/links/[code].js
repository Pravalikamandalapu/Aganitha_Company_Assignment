import pool from '../../../lib/db';

export default async function handler(req, res) {
  const { code } = req.query;
  if (!code) return res.status(400).json({ error: 'Missing code' });

  const client = await pool.connect();
  try {
    if (req.method === 'GET') {
      const r = await client.query('SELECT code, url, clicks, last_clicked, created_at FROM links WHERE code=$1', [code]);
      if (r.rowCount === 0) return res.status(404).json({ error: 'Not found' });
      return res.status(200).json(r.rows[0]);
    } else if (req.method === 'DELETE') {
      const r = await client.query('DELETE FROM links WHERE code=$1 RETURNING code', [code]);
      if (r.rowCount === 0) return res.status(404).json({ error: 'Not found' });
      return res.status(200).json({ ok: true });
    } else {
      res.setHeader('Allow', ['GET','DELETE']);
      return res.status(405).end(`Method ${req.method} Not Allowed`);
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'db' });
  } finally { client.release(); }
}
