import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';

export default function CodeStats() {
  const router = useRouter();
  const { code } = router.query;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!code) return;
    setLoading(true);
    fetch('/api/links/' + code).then(r=>r.json()).then(j=>{ setData(j); setLoading(false); }).catch(()=>setLoading(false));
  }, [code]);

  if (loading) return <div className="p-6">Loading…</div>;
  if (!data || data.error) return <div className="p-6">Not found</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-xl font-semibold mb-4">Stats — {data.code}</h1>
      <div className="bg-white p-4 rounded shadow">
        <p><strong>Target URL:</strong> <a href={data.url} target="_blank" rel="noreferrer" className="text-blue-600">{data.url}</a></p>
        <p><strong>Clicks:</strong> {data.clicks}</p>
        <p><strong>Last clicked:</strong> {data.last_clicked ? new Date(data.last_clicked).toLocaleString() : '-'}</p>
        <p><strong>Created:</strong> {data.created_at ? new Date(data.created_at).toLocaleString() : '-'}</p>
      </div>
    </div>
  )
}
