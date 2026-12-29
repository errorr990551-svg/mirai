import { Link } from 'react-router-dom';
import { inlineParts } from '../utils/cityContent';

// Renders the parsed copy of a city page (utils/cityContent.js). scripts/prerender.mjs writes the same
// text to the static HTML: change the two together.

const LINK = 'font-semibold underline underline-offset-2 text-mirai-primary hover:text-blue-800';
const LINK_ON_DARK = 'font-semibold underline underline-offset-2 text-white hover:text-blue-200';
const BUTTON = 'inline-block bg-mirai-primary hover:bg-blue-700 text-white font-bold px-6 sm:px-8 py-3.5 rounded-xl shadow-lg transition-all';

const Inline = ({ text, linkClass }) => inlineParts(text).map((part, i) => {
  let node = part.text;
  if (part.href) {
    node = part.href.startsWith('/')
      ? <Link to={part.href} className={linkClass}>{part.text}</Link>
      : <a href={part.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{part.text}</a>;
  }
  return part.bold ? <strong key={i}>{node}</strong> : <span key={i}>{node}</span>;
});

export const CityBlocks = ({ blocks, label, onDark = false }) => {
  const linkClass = onDark ? LINK_ON_DARK : LINK;
  return blocks.map((block, i) => {
    if (block.type === 'h3') {
      return <h3 key={i} className="text-lg sm:text-xl font-heading font-bold text-slate-900 pt-4">{block.text}</h3>;
    }
    if (block.type === 'cta') {
      return <p key={i}><Inline text={block.text} linkClass={BUTTON} /></p>;
    }
    if (block.type === 'table') {
      return (
        <div key={i} role="region" aria-label={`Table: ${label}`} tabIndex={0} className="overflow-x-auto rounded-2xl border border-slate-200 shadow-sm bg-white">
          <table className="w-full min-w-[640px] text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-900 text-white font-heading">
                {block.head.map((cell, c) => <th key={c} scope="col" className="p-4 font-bold">{cell}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {block.rows.map((row, r) => (
                <tr key={r} className="align-top">
                  {row.map((cell, c) => (
                    <td key={c} className={`p-4 leading-relaxed ${c === 0 ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>
                      <Inline text={cell} linkClass={linkClass} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
    return (
      <p key={i} className={`text-base leading-relaxed ${onDark ? 'text-slate-200 sm:text-lg' : 'max-w-4xl text-slate-600'}`}>
        <Inline text={block.text} linkClass={linkClass} />
      </p>
    );
  });
};

const Section = ({ heading, shaded, children }) => (
  <section className={`py-14 sm:py-16 ${shaded ? 'bg-slate-50 border-y border-slate-100' : 'bg-white'}`}>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-left space-y-5">
      <h2 className="text-2xl sm:text-3xl font-heading font-black text-slate-900">{heading}</h2>
      {children}
    </div>
  </section>
);

const CityContent = ({ content }) => (
  <>
    {content.sections.map((section, i) => (
      <Section key={section.h2} heading={section.h2} shaded={i % 2 === 1}>
        <CityBlocks blocks={section.blocks} label={section.h2} />
      </Section>
    ))}
    <Section heading={content.faqHeading} shaded={content.sections.length % 2 === 1}>
      <div className="max-w-4xl divide-y divide-slate-200">
        {content.faqs.map((faq) => (
          <div key={faq.q} className="py-5">
            <h3 className="font-heading font-bold text-lg text-slate-900 mb-2">{faq.q}</h3>
            <p className="text-slate-600 text-base leading-relaxed">{faq.a}</p>
          </div>
        ))}
      </div>
      <CityBlocks blocks={content.related} />
    </Section>
  </>
);

export default CityContent;
