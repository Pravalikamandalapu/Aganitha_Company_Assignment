export default function handler(req, res) {
  // Rendered page version for GET /healthz
  return (
    <main style={{fontFamily:'system-ui',padding:20}}>
      <h1>ok</h1>
      <pre>{JSON.stringify({ ok: true, version: process.env.APP_VERSION || '1.0' }, null, 2)}</pre>
    </main>
  )
}
// Also support API-style JSON when requested via fetch on serverless platforms:
export async function getServerSideProps({ res }) {
  // On server-side GET /healthz should return 200 with json when fetched, but pages render a page.
  res.setHeader('Content-Type', 'application/json');
  res.statusCode = 200;
  res.end(JSON.stringify({ ok: true, version: process.env.APP_VERSION || '1.0' }));
  return { props: {} };
}
