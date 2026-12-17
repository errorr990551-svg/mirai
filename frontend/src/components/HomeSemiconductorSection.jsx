import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import data from '../data/homeSemiconductor';

// Home page: who we distribute for, automotive-grade ordering and second sourcing.
// The pre-rendered home page (scripts/prerender.mjs) prints the same data as static HTML.
const Table = ({ head, rows, caption }) => (
  <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
    <table className="w-full text-sm text-left">
      {caption && <caption className="text-left text-xs font-semibold text-slate-500 px-4 pt-3 pb-1">{caption}</caption>}
      <thead className="bg-slate-50 text-slate-700">
        <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-2 font-bold">{h}</th>)}</tr>
      </thead>
      <tbody className="divide-y divide-slate-100 text-slate-600">
        {rows.map((r) => (
          <tr key={r[0]}>
            {r.map((c, i) => (i === 0
              ? <th key={i} scope="row" className="px-4 py-2 font-semibold text-slate-800 whitespace-nowrap">{c}</th>
              : <td key={i} className="px-4 py-2">{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const HomeSemiconductorSection = () => {
  const { reliability: rel, secondSource: ss } = data;
  return (
    <section className="py-20 bg-slate-50/50 border-t border-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mb-10 text-left">
          <span className="text-mirai-primary font-bold text-xs uppercase tracking-widest block mb-2">{data.eyebrow}</span>
          <h2 className="text-3xl sm:text-4xl font-heading font-black text-slate-900 mb-4">{data.heading}</h2>
          {data.intro.map((p) => <p key={p.slice(0, 24)} className="text-slate-600 text-base sm:text-lg leading-relaxed mb-3">{p}</p>)}
        </div>

        <h3 className="text-xl font-heading font-black text-slate-900 mb-4">{data.makersHeading}</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {data.makers.map((m) => (
            <div key={m.name} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
              <h4 className="text-base font-bold text-slate-900 mb-1">{m.name}</h4>
              <p className="text-slate-600 text-sm leading-relaxed">{m.families}</p>
            </div>
          ))}
        </div>

        <h3 className="text-xl font-heading font-black text-slate-900 mb-3">{data.categoriesHeading}</h3>
        <ul className="flex flex-wrap gap-2 mb-12">
          {data.categories.map((c) => (
            <li key={c.href}>
              <Link to={c.href} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-sm font-semibold text-mirai-primary hover:border-mirai-primary/50">
                {c.label} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <h3 className="text-xl font-heading font-black text-slate-900 mb-3">{rel.heading}</h3>
            {rel.paras.map((p) => <p key={p.slice(0, 24)} className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">{p}</p>)}
            <Table head={rel.example.head} rows={rel.example.rows} caption={rel.example.caption} />
            <p className="text-slate-600 text-sm leading-relaxed mt-3">{rel.example.note}</p>
          </div>
          <div>
            <h3 className="text-xl font-heading font-black text-slate-900 mb-3">{ss.heading}</h3>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed mb-3">{ss.intro}</p>
            <Table head={ss.head} rows={ss.rows} />
            <p className="text-slate-700 text-sm font-semibold leading-relaxed mt-4 mb-2">{ss.checksHeading}</p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600 text-sm leading-relaxed mb-3">
              {ss.checks.map((c) => <li key={c}>{c}</li>)}
            </ul>
            <p className="text-slate-600 text-sm leading-relaxed">
              {ss.outro}{' '}
              <Link to="/contact" className="font-semibold text-mirai-primary hover:text-blue-800">Send a part list</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeSemiconductorSection;
