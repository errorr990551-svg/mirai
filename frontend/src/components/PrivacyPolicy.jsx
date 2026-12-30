import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { updateMeta } from '../utils/seo';
import { PAGE_META } from '../data/pageMeta';
import { privacyPolicy as policy } from '../data/privacyPolicy';
import { inlineParts } from '../utils/cityContent';

const Inline = ({ text }) => inlineParts(text).map((part, i) => {
  if (part.href) {
    return <Link key={i} to={part.href} className="font-semibold underline underline-offset-2 text-mirai-primary hover:text-blue-800">{part.text}</Link>;
  }
  return part.bold ? <strong key={i} className="text-slate-900">{part.text}</strong> : part.text;
});

const Block = ({ block }) => (Array.isArray(block)
  ? <ul className="list-disc pl-6 space-y-2">{block.map((item) => <li key={item}><Inline text={item} /></li>)}</ul>
  : <p><Inline text={block} /></p>);

const PrivacyPolicy = () => {
  useEffect(() => {
    updateMeta(PAGE_META['/privacy-policy'].title, PAGE_META['/privacy-policy'].description, null, 'Mirai Technologies', 'Mirai Technologies');
  }, []);

  return (
    <div className="bg-white min-h-screen pt-32 pb-20 lg:pt-40 lg:pb-28">
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-left text-slate-600 text-base leading-relaxed">
        <h1 className="text-4xl sm:text-5xl font-heading font-black tracking-tight text-slate-900 mb-4">{policy.h1}</h1>
        <p className="text-lg">{policy.intro}</p>
        <p className="mt-2 text-sm text-slate-500">Last updated: {policy.updatedText}</p>
        {policy.sections.map((section) => (
          <section key={section.h2} className="mt-10 space-y-4">
            <h2 className="text-2xl font-heading font-bold text-slate-900">{section.h2}</h2>
            {section.blocks.map((block) => <Block key={block} block={block} />)}
          </section>
        ))}
      </article>
    </div>
  );
};

export default PrivacyPolicy;
