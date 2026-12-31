// Phone numbers and email addresses are shown only to visitors who have sent an enquiry. They are kept
// encoded so they never appear as readable text in the public HTML or data files.
const PHONES = ['KzkxIDkzMjEzIDk4MTg4', 'KzkxIDk4MjAxIDIyNzQ0', 'KzkxIDkxMzY4IDEwMzYw'];
const EMAILS = ['c2FsZXNAbWlyYWl0ZWNobm9sb2dpZXMubmV0', 'bmVoYXNAbWlyYWl0ZWNobm9sb2dpZXMubmV0'];

export const getPhones = () => PHONES.map((p) => atob(p)); // the first is the sales line
export const getEmails = () => EMAILS.map((e) => atob(e)); // the first is the sales mailbox
export const telHref = (phone) => `tel:${phone.replace(/\s/g, '')}`;
export const whatsAppHref = (text) => `https://wa.me/${getPhones()[0].replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;

// Page texts name them as {{phone}} and {{email}}. Until the visitor has sent a form, these labels show
// in their place: buttons that open the contact form (components/ContactText.jsx), and in the static
// HTML links to the contact page (scripts/prerender.mjs).
export const CONTACT_MARK = /\{\{(phone|email)\}\}/;
export const CONTACT_LABELS = { phone: 'Show phone number', email: 'Show email address' };

// The JSON-LD of a city page may name a telephone and email. The city's public data file carries them
// encoded (scripts/build_page_data.mjs) and the page decodes them, so its JSON-LD equals the static HTML.
const MARK = 'b64:';
export const encodeSchemaContacts = (schema) => JSON.parse(JSON.stringify(schema), (key, value) => (
  (key === 'telephone' || key === 'email') && typeof value === 'string' ? MARK + btoa(value) : value
));
export const decodeSchemaContacts = (schema) => JSON.parse(JSON.stringify(schema), (key, value) => (
  typeof value === 'string' && value.startsWith(MARK) ? atob(value.slice(MARK.length)) : value
));
