import React from 'react';
import { Link } from 'react-router-dom';

// One content section: a lead paragraph, then optional extra paragraphs, a bullet list,
// a small table and links. The prerender script (scripts/prerender.mjs) renders the same fields.
export const Section = ({ sec }) => (
  <div className="bg-slate-50/70 p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
    <h2 className="text-xl sm:text-2xl font-heading font-black text-slate-900 flex items-center gap-3">
      <span className="w-2 h-7 bg-mirai-primary rounded-full shrink-0" />
      {sec.heading}
    </h2>
    {sec.content && (
      <p className="text-slate-700 leading-relaxed text-sm sm:text-base font-normal">{sec.content}</p>
    )}
    {(sec.paragraphs || []).map((p, i) => (
      <p key={i} className="text-slate-700 leading-relaxed text-sm sm:text-base font-normal">{p}</p>
    ))}
    {sec.bullets && sec.bullets.length > 0 && (
      <ul className="list-disc pl-5 space-y-2 text-slate-700 text-sm sm:text-base leading-relaxed">
        {sec.bullets.map((b, i) => <li key={i}>{b}</li>)}
      </ul>
    )}
    {sec.table && (
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm text-slate-700 border-collapse">
          {sec.table.caption && <caption className="text-left text-xs text-slate-500 pb-2">{sec.table.caption}</caption>}
          <thead>
            <tr className="border-b border-slate-200 bg-white text-slate-900 font-bold text-xs uppercase">
              {sec.table.columns.map((c, i) => <th key={i} scope="col" className="py-3 px-3">{c}</th>)}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sec.table.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c} className={`py-3 px-3 ${c === 0 ? 'font-semibold text-slate-900' : ''}`}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
    {sec.links && sec.links.length > 0 && (
      <p className="text-sm text-slate-600">
        {sec.links.map((l, i) => (
          <React.Fragment key={l.href}>
            {i > 0 && ' · '}
            <Link to={l.href} className="text-mirai-primary font-semibold hover:underline">{l.label}</Link>
          </React.Fragment>
        ))}
      </p>
    )}
  </div>
);
