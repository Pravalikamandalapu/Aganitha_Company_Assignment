import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [url, setUrl] = useState('');
  const [code, setCode] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/links');
      const data = await r.json();
      setLinks(data);
    } catch (e) {
      setError('Failed to load links');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchLinks() }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const r = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: url.trim(), code: code.trim() || undefined })
      });
      if (!r.ok) {
        const body = await r.json().catch(()=>({error:'Bad response'}));
        throw new Error(body.error || 'Failed');
      }
      setUrl(''); setCode('');
      await fetchLinks();
    } catch (err) {
      setError(err.message);
    } finally { setSaving(false); }
  };

  const handleDelete = async (c) => {
    if (!confirm('Delete link ' + c + '?')) return;
    try {
      const r = await fetch('/api/links/' + c, { method: 'DELETE' });
      if (!r.ok) throw new Error('Delete failed');
      await fetchLinks();
    } catch (e) {
      alert('Delete failed');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold">TinyLink — Dashboard</h1>
        <p className="text-sm text-slate-600">Create, view and manage short links.</p>
      </header>

      <section className="mb-6 bg-white p-4 rounded shadow">
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div className="md:col-span-2">
            <label className="block text-sm">Target URL</label>
            <input value={url} onChange={(e)=>setUrl(e.target.value)} placeholder="https://example.com/long/path" className="w-full border px-3 py-2 rounded" />
          </div>
          <div>
            <label className="block text-sm">Custom code (optional)</label>
            <input value={code} onChange={(e)=>setCode(e.target.value)} placeholder="ABC1234" className="w-full border px-3 py-2 rounded" />
          </div>
          <div className="md:col-span-3 flex gap-2 mt-2">
            <button disabled={saving} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-60">Create</button>
            <div className="text-red-600">{error}</div>
          </div>
        </form>
      </section>

      <section className="bg-white p-4 rounded shadow">
        <h2 className="font-medium mb-2">Links</h2>
        {loading ? <div>Loading…</div> : links.length === 0 ? <div className="text-slate-500">No links yet.</div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-slate-600">
                <tr><th className="p-2">Code</th><th className="p-2">URL</th><th className="p-2">Clicks</th><th className="p-2">Last Clicked</th><th className="p-2">Actions</th></tr>
              </thead>
              <tbody>
                {links.map(l => (
                  <tr key={l.code} className="border-t">
                    <td className="p-2 font-mono">{l.code}</td>
                    <td className="p-2 truncate-ellipsis" title={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.url}</a></td>
                    <td className="p-2">{l.clicks}</td>
                    <td className="p-2">{l.last_clicked ? new Date(l.last_clicked).toLocaleString() : '-'}</td>
                    <td className="p-2 flex gap-2">
                      <button onClick={()=>{navigator.clipboard.writeText((process.env.NEXT_PUBLIC_BASE_URL || window.location.origin) + '/' + l.code)}} className="px-2 py-1 border rounded">Copy</button>
                      <a href={'/code/' + l.code} className="px-2 py-1 border rounded">Stats</a>
                      <button onClick={()=>handleDelete(l.code)} className="px-2 py-1 border rounded text-red-600">Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
