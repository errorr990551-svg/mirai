import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { DISTRIBUTOR_LEAD, distributorTail, listSeparator } from '../utils/distributorLinks';

// "Buying for production? Our <distributor page> page lists ..." line shown on product, IC family
// and category pages. The prerender prints the same sentence with distributorNoteHtml().
export default function DistributorNote({ pages, className = '', linkClassName = '' }) {
  const list = (pages || []).filter(Boolean);
  if (!list.length) return null;
  return (
    <p className={className}>
      {DISTRIBUTOR_LEAD}
      {list.map((p, i) => (
        <Fragment key={p.href}>
          {listSeparator(i, list.length)}
          <Link to={p.href} className={linkClassName}>{p.label}</Link>
        </Fragment>
      ))}
      {distributorTail(list.length)}
    </p>
  );
}
