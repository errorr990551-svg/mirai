import { getEmails, getPhones } from './contactDetails';

// Every enquiry form on the site sends through here. If the visitor's browser cannot get the enquiry
// to the form server, the website's own server passes it on (public/contact_submit.php).
export const API_URL = import.meta.env.VITE_API_URL || 'https://mirai.errorr990551.workers.dev/api';

const ROUTES = [`${API_URL}/contact`, '/contact_submit.php'];
const GIVE_UP_AFTER = 15000; // ms for each route

const notSent = () => `Sorry, your request could not be sent. Please call our sales desk at ${getPhones()[0]} or email ${getEmails()[0]}.`;

// Returns { sent, message }: whether the enquiry went out, and what to tell the visitor.
export async function sendEnquiry(form) {
  const body = JSON.stringify({
    ...form,
    // The form server refuses an enquiry without an email, although some forms leave it optional,
    // and writes "undefined" in the sales email when there is no company.
    email: form.email?.trim() || 'Not provided',
    company: form.company?.trim() || 'Not provided',
  });

  for (const url of ROUTES) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout?.(GIVE_UP_AFTER), // older browsers cannot do this and simply wait
      });
      const reply = await response.json();
      if (response.ok && reply.success) {
        window.dispatchEvent(new Event('enquiry-sent')); // the popup stops opening by itself
        return { sent: true, message: reply.message || 'Request received! Our sales team will reply within 24 hours.' };
      }
      console.error('Enquiry refused by', url, response.status, reply.message);
    } catch (error) {
      console.error('Enquiry could not reach', url, error);
    }
  }
  return { sent: false, message: notSent() };
}
