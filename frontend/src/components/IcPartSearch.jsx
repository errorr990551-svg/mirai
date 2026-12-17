import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, ArrowRight, BookOpen } from 'lucide-react';
import { icFamilies } from '../data/icFamilies';
import { updatePageSEO } from '../utils/seo';
import { icSearchDescription } from '../data/pageMeta';

const norm = (s) => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const core = (n) => { const m = n.match(/^[A-Z]+(\d[A-Z0-9]{2,})$/); return m ? m[1] : null; };
const MAX_SHARDS = 24;
const SHOW = 200;
const cache = new Map();
const getJson = (url) => {
  if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }));
  return cache.get(url);
};
const familyMatchers = icFamilies.filter(f => f.partRegex).map(f => ({ ...f, re: new RegExp(f.partRegex, 'i') }));

export default function IcPartSearch() {
  const [params, setParams] = useSearchParams();
  const [input, setInput] = useState(params.get('q') || '');
  const [manifest, setManifest] = useState(null);
  const [state, setState] = useState({ status: 'idle', rows: [], total: 0, note: '' });
  const [maker, setMaker] = useState('');
  const timer = useRef(null);

  useEffect(() => {
    getJson('/parts-data/index.json').then(setManifest).catch(() => setState(s => ({ ...s, status: 'error', note: 'The part list could not be loaded. Please try again or send us your part numbers.' })));
  }, []);

  // Same title and description as the pre-rendered page once the part counts are known.
  useEffect(() => {
    updatePageSEO('IC Part Number Search | Mirai Technologies',
      icSearchDescription(manifest?.total, manifest?.makers?.length),
      'https://miraitechnologies.net/ic-part-search', 'index, follow', null, null,
      ['IC part number search', 'integrated circuit search', 'IC distributor India', 'request IC quote']);
  }, [manifest]);

  const q = norm(params.get('q') || '');

  useEffect(() => {
    if (!manifest) return;
    if (q.length < 3) { setState({ status: 'idle', rows: [], total: 0, note: q ? 'Type at least 3 characters of the part number.' : '' }); return; }
    let alive = true;
    const pick = (keys) => keys.filter(k => { const b = k.replace('~', ''); return q.startsWith(b) || b.startsWith(q); });
    const dKeys = pick(manifest.d), cKeys = pick(manifest.c);
    if (dKeys.length + cKeys.length > MAX_SHARDS) {
      setState({ status: 'idle', rows: [], total: 0, note: 'Too many matches. Please type a few more characters.' });
      return;
    }
    setState(s => ({ ...s, status: 'loading' }));
    const file = (p, k) => `/parts-data/${p}-${k.replace('~', '_')}.json`;
    Promise.all([...dKeys.map(k => getJson(file('d', k)).then(r => ['d', r])), ...cKeys.map(k => getJson(file('c', k)).then(r => ['c', r]))])
      .then(parts => {
        if (!alive) return;
        const seen = new Set(); const out = [];
        for (const [kind, rows] of parts) {
          for (const r of rows) {
            const n = norm(r[0]);
            const ok = kind === 'd' ? n.startsWith(q) : (core(n) || '').startsWith(q);
            if (!ok) continue;
            const key = r[0] + '|' + r[1];
            if (seen.has(key)) continue;
            seen.add(key); out.push({ pn: r[0], n, maker: manifest.makers[r[1]], cat: manifest.cats[r[2]] });
          }
        }
        out.sort((a, b) => (a.n === q ? -1 : 0) - (b.n === q ? -1 : 0) || a.n.length - b.n.length || a.n.localeCompare(b.n));
        setState({ status: 'done', rows: out, total: out.length, note: '' });
      })
      .catch(() => alive && setState({ status: 'error', rows: [], total: 0, note: 'Search failed. Please try again.' }));
    return () => { alive = false; };
  }, [manifest, q]);

  const onChange = (v) => {
    setInput(v); setMaker('');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setParams(v ? { q: v } : {}, { replace: true }), 250);
  };

  const makersInResults = useMemo(() => [...new Set(state.rows.map(r => r.maker))].sort(), [state.rows]);
  const shown = (maker ? state.rows.filter(r => r.maker === maker) : state.rows).slice(0, SHOW);
  const fam = (pn) => familyMatchers.find(f => f.re.test(pn));
  const fmt = (n) => Number(n).toLocaleString('en-IN');

  return (
    <main className="bg-white pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-3xl md:text-4xl font-black text-slate-900 mb-3">IC Part Number Search</h1>
        <p className="text-slate-600 max-w-3xl mb-6">
          Search {manifest ? fmt(manifest.total) : 'lakhs of'} integrated-circuit part numbers from {manifest ? fmt(manifest.makers.length) : 'hundreds of'} manufacturers.
          Type the start of a part number (for example <button type="button" className="underline" onClick={() => onChange('LM358')}>LM358</button> or <button type="button" className="underline" onClick={() => onChange('7805')}>7805</button>). Each result links to a quote request; we reply with price, availability and delivery time.
        </p>
        <label htmlFor="pn" className="sr-only">Part number</label>
        <div className="flex items-center gap-2 border-2 border-slate-200 focus-within:border-mirai-primary rounded-xl px-4 py-3 mb-4">
          <Search className="w-5 h-5 text-slate-400" />
          <input id="pn" type="search" autoComplete="off" spellCheck="false" value={input} onChange={e => onChange(e.target.value)}
            placeholder="Part number, e.g. TL431 or ATMEGA328" className="flex-1 outline-none text-lg bg-transparent" />
        </div>

        {state.note && <p className="text-sm text-slate-600 mb-4">{state.note}</p>}
        {state.status === 'loading' && <p className="text-sm text-slate-500 mb-4">Searching…</p>}

        {state.status === 'done' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
              <p className="text-sm text-slate-700"><strong>{fmt(state.total)}</strong> part number{state.total === 1 ? '' : 's'} found{state.total > SHOW ? `, showing the first ${SHOW}` : ''}.</p>
              {makersInResults.length > 1 && (
                <select value={maker} onChange={e => setMaker(e.target.value)} className="border border-slate-300 rounded-lg px-2 py-1 text-sm" aria-label="Filter by manufacturer">
                  <option value="">All manufacturers ({makersInResults.length})</option>
                  {makersInResults.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              )}
            </div>
            {state.total === 0 ? (
              <div className="border border-slate-200 rounded-xl p-5 text-slate-700">
                No match in our list. We can still source it: <Link className="font-semibold text-mirai-primary underline" to={`/contact?part=${encodeURIComponent(input)}`}>send us the part number</Link>.
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="min-w-full text-sm">
                  <thead className="bg-slate-50"><tr>
                    {['Part number', 'Manufacturer', 'Category', ''].map(c => <th key={c} scope="col" className="text-left font-bold text-slate-700 px-3 py-2 border-b border-slate-200">{c}</th>)}
                  </tr></thead>
                  <tbody>
                    {shown.map(r => {
                      const f = fam(r.pn);
                      return (
                        <tr key={r.pn + r.maker} className="odd:bg-white even:bg-slate-50/50">
                          <td className="px-3 py-2 border-b border-slate-100 font-semibold text-slate-900 whitespace-nowrap">{r.pn}
                            {f && <Link to={f.url} className="ml-2 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"><BookOpen className="w-3 h-3" />{f.name} guide</Link>}</td>
                          <td className="px-3 py-2 border-b border-slate-100 text-slate-700">{r.maker}</td>
                          <td className="px-3 py-2 border-b border-slate-100 text-slate-600">{r.cat}</td>
                          <td className="px-3 py-2 border-b border-slate-100 text-right whitespace-nowrap">
                            <Link to={`/contact?part=${encodeURIComponent(r.pn)}&mfr=${encodeURIComponent(r.maker)}`} className="inline-flex items-center gap-1 text-mirai-primary font-semibold hover:underline">Request quote <ArrowRight className="w-3 h-3" /></Link>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}

        {icFamilies.length > 0 && (
          <section className="mt-12" aria-labelledby="guides">
            <h2 id="guides" className="text-2xl font-black text-slate-900 mb-4">Chip family guides</h2>
            <p className="text-slate-600 mb-4">Detailed pages for the most-used chips, written from the manufacturers' datasheets: ordering codes, key specifications, pinouts and alternatives.</p>
            <ul className="grid sm:grid-cols-2 gap-3">
              {icFamilies.map(f => (
                <li key={f.id}><Link to={f.url} className="block border border-slate-200 hover:border-mirai-primary rounded-xl p-4">
                  <span className="font-bold text-slate-900">{f.name}</span>
                  <span className="block text-sm text-slate-600 mt-1">{f.subcategory || f.categoryLabel}</span>
                </Link></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </main>
  );
}
