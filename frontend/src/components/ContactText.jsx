import { useContact } from '../context/ContactContext';
import { CONTACT_LABELS, CONTACT_MARK, getEmails, getPhones } from '../utils/contactDetails';
import { PhoneLink } from './DirectContact';

// A text that names our phone number or email address as {{phone}} or {{email}}. Each one shows as a
// button that opens the contact form, and as the real number or address once the visitor has sent a form.
const ContactText = ({ text, source, linkClass = '' }) => {
  const { isUnlocked, openModal } = useContact();
  const style = `font-semibold underline underline-offset-2 ${linkClass}`;
  // split() with a capture group returns: text, 'phone' or 'email', text, …
  return (text || '').split(CONTACT_MARK).map((part, i) => {
    if (i % 2 === 0) return part;
    if (!isUnlocked) return <button key={i} type="button" onClick={openModal} className={style}>{CONTACT_LABELS[part]}</button>;
    if (part === 'phone') return <PhoneLink key={i} phone={getPhones()[0]} source={source} className={`${style} whitespace-nowrap`} />;
    const [email] = getEmails();
    return <a key={i} href={`mailto:${email}`} className={style}>{email}</a>;
  });
};

export default ContactText;
