import pool from '../../../lib/db';

const CODE_REGEX = /^[A-Za-z0-9]{6,8}$/;

function isValidUrl(s) {
  try {
    const u = new URL(s);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch (e) { return false; }
}

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const client = await pool.connect();
    try {
      const r = await client.query('SELECT code, url, clicks, last_clicked, created_at FROM links ORDER BY created_at DESC');
      res.status(200).json(r.rows);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'db' });
    } finally { client.release(); }
  } else if (req.method === 'POST') {
    const { url, code } = req.body || {};
    if (!url || !isValidUrl(url)) return res.status(400).json({ error: 'Invalid URL' });

    let finalCode = code;
    if (finalCode) {
      if (!CODE_REGEX.test(finalCode)) return res.status(400).json({ error: 'Invalid code format' });
    } else {
      // generate a random 7-char alphanumeric code
      finalCode = Math.random().toString(36).replace(/[^a-z0-9]+/g,'').slice(2,9);
      // ensure length 6-8
      if (finalCode.length < 6) finalCode = finalCode + Math.random().toString(36).slice(2, 8 - finalCode.length + 2);
      finalCode = finalCode.slice(0,7);
    }

    const client = await pool.connect();
    try {
      const insertText = 'INSERT INTO links(code, url) VALUES($1, $2) ON CONFLICT (code) DO NOTHING RETURNING code, url, clicks, last_clicked, created_at';
      const r = await client.query(insertText, [finalCode, url]);
      if (r.rowCount === 0) {
        return res.status(409).json({ error: 'Code already exists' });
      }
      res.status(201).json(r.rows[0]);
    } catch (e) {
      console.error(e);
      res.status(500).json({ error: 'db' });
    } finally { client.release(); }
  } else {
    res.setHeader('Allow', ['GET','POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
