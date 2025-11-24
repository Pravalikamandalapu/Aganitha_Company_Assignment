import pool from '../lib/db';

export async function getServerSideProps({ params, res }) {
  const { code } = params;
  const client = await pool.connect();
  try {
    const r = await client.query('SELECT url FROM links WHERE code=$1', [code]);
    if (r.rowCount === 0) {
      res.statusCode = 404;
      return { notFound: true };
    }
    const url = r.rows[0].url;
    // update metrics (best-effort)
    await client.query('UPDATE links SET clicks = clicks + 1, last_clicked = now() WHERE code=$1', [code]);
    res.writeHead(302, { Location: url });
    res.end();
    return { props: {} };
  } catch (e) {
    console.error(e);
    res.statusCode = 500;
    return { notFound: true };
  } finally { client.release(); }
}

export default function RedirectPage() {
  return null;
}
