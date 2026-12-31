import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, FileText, ShieldCheck, Search, ArrowRight, Info } from 'lucide-react';
import { icFamilies, AUTHORIZED_MAKERS } from '../data/icFamilies';
import familyStock from '../data/icFamilyStock.json';
import { updatePageSEO } from '../utils/seo';
import { distributorForFamily } from '../utils/distributorLinks';
import DistributorNote from './DistributorNote';

// One small JSON chunk per family, loaded on demand (files starting with "_" are data, not pages).
const loaders = import.meta.glob('../../content/ic/[!_]*.json');

const AUTH_ALIASES = { 'Texas Instruments': 'Texas Instruments', 'STMicroelectronics': 'STMicroelectronics', 'Microchip Technology': 'Microchip Technology', 'Microchip': 'Microchip Technology', 'Atmel': 'Microchip Technology', 'onsemi': 'onsemi', 'Fairchild': 'onsemi' };
const isAuthorized = (m) => AUTHORIZED_MAKERS.includes(AUTH_ALIASES[m]);
const listJoin = (xs) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);

function SourceRefs({ ids, sources }) {
  if (!ids || !ids.length) return null;
  const list = ids.map(id => sources.find(s => s.id === id)).filter(Boolean);
  return (
    <p className="mt-2 text-xs text-slate-500">
      Source: {list.map((s, i) => (
        <span key={s.id}>{i > 0 && '; '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-mirai-primary">{s.maker} {s.docNumber || s.kind || 'datasheet'}</a></span>
      ))}
    </p>
  );
}

function Table({ columns, rows }) {
  return (
    <div className="overflow-x-auto border border-slate-200 rounded-xl">
      <table className={`w-full text-sm ${columns.length > 3 ? 'min-w-[44rem]' : ''}`}>
        <thead className="bg-slate-50">
          <tr>{columns.map(c => <th key={c} scope="col" className="text-left font-bold text-slate-700 px-3 py-2 border-b border-slate-200 whitespace-nowrap">{c}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="odd:bg-white even:bg-slate-50/50">
              {r.map((cell, j) => <td key={j} className={`px-3 py-2 border-b border-slate-100 align-top ${j === 0 ? 'font-semibold text-slate-800' : 'text-slate-600'}`}>{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function IcFamilyPage({ id }) {
  const meta = icFamilies.find(f => f.id === id);
  const [fam, setFam] = useState(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    let alive = true;
    const load = loaders[`../../content/ic/${id}.json`];
    if (load) load().then(m => { if (alive) setFam(m.default || m); });
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    if (!meta) return;
    updatePageSEO(meta.metaTitle, meta.metaDescription, `https://miraitechnologies.net${meta.url}`, 'index, follow', meta.metaTitle, meta.metaDescription, fam?.keywords);
  }, [meta, fam]);

  if (!meta) return null;
  const sources = fam?.sources || [];
  const makers = meta.makers;
  const authorized = makers.filter(isAuthorized);
  const related = (fam?.related || []).map(r => icFamilies.find(f => f.id === r)).filter(Boolean);
  const quoteHref = `/contact?part=${encodeURIComponent(meta.name)}`;
  const datasheets = sources.filter(s => (s.kind || 'datasheet') === 'datasheet');

  return (
    <main className="bg-white pt-24 pb-16">
      <div className="max-w-5xl mx-auto px-4">
        <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex flex-wrap items-center gap-1 mb-4">
          <Link to="/" className="hover:text-mirai-primary">Home</Link><ChevronRight className="w-3 h-3" />
          <Link to="/products" className="hover:text-mirai-primary">Products</Link><ChevronRight className="w-3 h-3" />
          <Link to={`/products/${meta.category}`} className="hover:text-mirai-primary">{meta.categoryLabel}</Link><ChevronRight className="w-3 h-3" />
          <span className="text-slate-700 font-semibold">{meta.name}</span>
        </nav>

        <header className="border-b border-slate-200 pb-6 mb-8">
          <p className="text-xs font-bold tracking-wider uppercase text-mirai-primary mb-2">{meta.subcategory || meta.categoryLabel}</p>
          <h1 className="text-3xl md:text-4xl font-black text-slate-900 leading-tight mb-4">{meta.h1}</h1>
          <p className="text-base md:text-lg text-slate-600 leading-relaxed max-w-3xl">{meta.summary}</p>
          <div className="mt-5 flex flex-wrap gap-2">
            {makers.map(m => (
              <span key={m} className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${isAuthorized(m) ? 'border-emerald-300 bg-emerald-50 text-emerald-800' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                {m}{isAuthorized(m) ? ' · authorized' : ''}
              </span>
            ))}
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link to={quoteHref} className="inline-flex items-center gap-2 bg-mirai-primary hover:bg-mirai-accent text-white font-bold px-5 py-2.5 rounded-xl transition-colors">
              Request a quote <ArrowRight className="w-4 h-4" />
            </Link>
            {meta.partCount !== 0 && (
              <Link to={`/ic-part-search?q=${encodeURIComponent(meta.searchQuery || id.toUpperCase())}`} className="inline-flex items-center gap-2 border border-slate-300 hover:border-mirai-primary text-slate-700 font-semibold px-4 py-2.5 rounded-xl transition-colors">
                <Search className="w-4 h-4" /> Find an exact part number
              </Link>
            )}
          </div>
          {authorized.length > 0 && (
            <p className="mt-4 text-sm text-slate-600 flex items-start gap-2"><ShieldCheck className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
              Mirai Technologies is an authorized distributor for {listJoin(authorized)}. Send the exact part number and quantity for price and delivery.</p>
          )}
        </header>

        {!fam && <div className="h-96 rounded-xl bg-slate-50 animate-pulse" aria-hidden="true" />}

        {(familyStock[id] || []).length > 0 && (
          <section className="mb-10" aria-labelledby="in-stock">
            <h2 id="in-stock" className="text-2xl font-black text-slate-900 mb-4">In stock at Mirai</h2>
            <Table
              columns={['Part number', 'Package', 'Price (1–9 pcs)']}
              rows={familyStock[id].map(i => [i.pn, i.package || 'Ask', `₹${Number.isInteger(i.price) ? i.price : Number(i.price).toFixed(2)} + ${i.gst ? `${i.gst}% ` : ''}GST`])}
            />
            <p className="mt-3 text-sm text-slate-500">Price per piece, excluding GST. The maker of stocked parts is confirmed with your quote; larger quantities are quoted on request.</p>
          </section>
        )}

        {fam && (
          <>
            {datasheets.length > 0 && (
              <div className="mb-8 flex flex-wrap items-center gap-2 text-sm">
                <span className="font-bold text-slate-900">{datasheets.length > 1 ? 'Datasheets:' : 'Datasheet:'}</span>
                {datasheets.map(s => (
                  <a key={s.id} href={s.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 border border-slate-300 hover:border-mirai-primary text-slate-700 font-semibold px-3 py-1.5 rounded-lg transition-colors">
                    <FileText className="w-4 h-4 text-red-600" /> {s.maker}{s.docNumber ? ` ${s.docNumber}` : ''}{/\.pdf/i.test(s.url) ? ' (PDF)' : ''}
                  </a>
                ))}
              </div>
            )}

            {fam.keyFacts?.length > 0 && (
              <section className="mb-10" aria-labelledby="key-facts">
                <h2 id="key-facts" className="text-2xl font-black text-slate-900 mb-4">Key facts</h2>
                <Table columns={['Parameter', 'Value']} rows={fam.keyFacts.map(k => [k.label, k.value])} />
                <SourceRefs ids={[...new Set(fam.keyFacts.flatMap(k => k.sources))]} sources={sources} />
              </section>
            )}

            {fam.blocks.map((b, i) => (
              <section key={i} className="mb-10" aria-labelledby={`b-${i}`}>
                <h2 id={`b-${i}`} className="text-2xl font-black text-slate-900 mb-4">{b.title}</h2>
                {b.intro && <p className="text-slate-600 leading-relaxed mb-4">{b.intro}</p>}
                {b.type === 'text' && b.paragraphs.map((p, j) => <p key={j} className="text-slate-700 leading-relaxed mb-3">{p}</p>)}
                {b.type === 'text' && b.bullets && <ul className="list-disc pl-5 space-y-1 text-slate-700 mb-3">{b.bullets.map((x, j) => <li key={j}>{x}</li>)}</ul>}
                {b.type === 'table' && <Table columns={b.columns} rows={b.rows} />}
                {b.note && <p className="mt-3 text-sm text-slate-500 flex gap-2"><Info className="w-4 h-4 mt-0.5 shrink-0" />{b.note}</p>}
                {b.links?.map(l => <p key={l.href} className="mt-3"><Link to={l.href} className="font-semibold text-mirai-primary underline">{l.label}</Link></p>)}
                <SourceRefs ids={b.sources} sources={sources} />
              </section>
            ))}

            {fam.faqs?.length > 0 && (
              <section className="mb-10" aria-labelledby="faqs">
                <h2 id="faqs" className="text-2xl font-black text-slate-900 mb-4">Frequently asked questions</h2>
                <div className="space-y-5">
                  {fam.faqs.map((q, i) => (
                    <div key={i}>
                      <h3 className="font-bold text-slate-900 mb-1">{q.q}</h3>
                      <p className="text-slate-700 leading-relaxed">{q.a}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {related.length > 0 && (
              <section className="mb-10" aria-labelledby="related">
                <h2 id="related" className="text-2xl font-black text-slate-900 mb-4">Related chip families</h2>
                <ul className="grid sm:grid-cols-2 gap-3">
                  {related.map(r => (
                    <li key={r.id}><Link to={r.url} className="block border border-slate-200 hover:border-mirai-primary rounded-xl p-4">
                      <span className="font-bold text-slate-900">{r.name}</span>
                      <span className="block text-sm text-slate-600 mt-1">{r.subcategory}</span>
                    </Link></li>
                  ))}
                </ul>
              </section>
            )}

            <DistributorNote
              pages={[distributorForFamily(meta)]}
              className="mb-10 text-slate-700 leading-relaxed"
              linkClassName="font-semibold text-mirai-primary underline"
            />

            <section className="mb-10 bg-slate-50 border border-slate-200 rounded-xl p-5" aria-labelledby="sources">
              <h2 id="sources" className="text-xl font-black text-slate-900 mb-3 flex items-center gap-2"><FileText className="w-5 h-5" /> Sources</h2>
              <p className="text-sm text-slate-600 mb-3">Every specification on this page is taken from the manufacturers' documents listed below. Check the latest datasheet before you finalise a design. Last reviewed: {fam.lastReviewed}.</p>
              <ul className="space-y-2 text-sm">
                {sources.map(s => (
                  <li key={s.id}><a href={s.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-mirai-primary underline">{s.maker}: {s.title}</a>
                    <span className="text-slate-500"> — {s.docNumber || s.kind ? `${s.docNumber || s.kind}, ` : ''}{s.revision}</span></li>
                ))}
              </ul>
            </section>

            <section className="rounded-xl bg-slate-900 text-white p-6 flex flex-col md:flex-row md:items-center gap-4 justify-between">
              <div>
                <h2 className="text-xl font-black">Need {meta.name} parts?</h2>
                <p className="text-slate-300 text-sm mt-1">Send the exact part number and quantity. We reply with price, availability and delivery time.</p>
              </div>
              <Link to={quoteHref} className="inline-flex items-center gap-2 bg-white text-slate-900 font-bold px-5 py-2.5 rounded-xl">Request a quote <ArrowRight className="w-4 h-4" /></Link>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
