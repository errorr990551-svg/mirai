import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useContact } from '../context/ContactContext';

// The quote popup and the contact-details form load only when someone asks for them (or when the
// popup opens by itself), so their code and the animation library they use stay out of the first
// download of every page.

// The popup opens by itself as soon as a visitor lands on the site. On the pages they open after that,
// it opens again after this many seconds.
const OPEN_AFTER = 10;
// These addresses show the contact page, which already has the same form.
const HAS_OWN_FORM = ['/contact', '/rfq', '/bom-upload', '/quote'];

// Has this visitor already sent a request that went through (sendEnquiry.js)? Kept per browser tab; a
// browser that blocks site storage throws, which counts as "no".
const SENT_KEY = 'mirai_enquiry_sent';
const requestSent = () => {
  try { return sessionStorage.getItem(SENT_KEY) === '1'; } catch { return false; }
};
const rememberSent = () => {
  try { sessionStorage.setItem(SENT_KEY, '1'); } catch { /* storage blocked */ }
};

// If a form's file cannot be loaded (e.g. a tab left open across a deploy), go to the contact page,
// which has the same form. If the popup was only opening by itself, wait until the visitor asks.
function ContactPageFallback() {
  useEffect(() => {
    const goToContact = (e) => { if (!e?.detail?.auto) window.location.assign('/contact'); };
    if (!window.miraiPendingRFQ?.auto) goToContact();
    window.addEventListener('open-rfq', goToContact);
    return () => window.removeEventListener('open-rfq', goToContact);
  }, []);
  return null;
}
const toContactPage = () => ({ default: ContactPageFallback });
const PopupForm = lazy(() => import('./PopupForm').catch(toContactPage));
const ContactUnlockModal = lazy(() => import('./ContactUnlockModal').catch(toContactPage));

export default function DeferredModals() {
  const { isModalOpen } = useContact();
  const { pathname } = useLocation();
  const [popupWanted, setPopupWanted] = useState(false);
  const [unlockWanted, setUnlockWanted] = useState(false);
  const doneOn = useRef(new Set()); // pages where the popup has been open or a form is in use
  const waited = useRef(0); // seconds counted towards the next automatic opening
  const lastTyped = useRef(0);
  const landed = useRef(false); // has the first page of this visit been shown?

  // Contact-details form: load it the first time it is opened, then keep it mounted.
  if (isModalOpen && !unlockWanted) setUnlockWanted(true);

  useEffect(() => {
    const doneHere = () => doneOn.current.add(window.location.pathname);
    // Every quote button sends "open-rfq". Until the popup has loaded, remember the latest request
    // (PopupForm.jsx opens it once mounted) and load the popup. After that it listens for itself.
    const onRequest = (e) => {
      doneHere();
      if (window.miraiPopupReady) return;
      window.miraiPendingRFQ = e.detail || {};
      setPopupWanted(true);
    };
    const onFocus = (e) => { if (e.target.closest?.('form')) doneHere(); };
    const onInput = () => { lastTyped.current = Date.now(); };
    const listeners = [
      ['open-rfq', onRequest],
      ['rfq-closed', doneHere],
      ['focusin', onFocus],
      ['input', onInput],
      ['enquiry-sent', rememberSent],
    ];
    listeners.forEach(([type, fn]) => window.addEventListener(type, fn));
    window.openMiraiRFQ = (product) => window.dispatchEvent(
      new CustomEvent('open-rfq', { detail: product ? { product } : {} }),
    );
    return () => listeners.forEach(([type, fn]) => window.removeEventListener(type, fn));
  }, []);

  // Open the popup by itself: at once on the page the visitor lands on, later on the others, once per
  // page, and not after the visitor has sent a request. Until it has been open once, the count runs on
  // from page to page, so someone who keeps browsing sees it too. It waits while the tab is in the
  // background or the visitor is typing.
  useEffect(() => {
    const landing = !landed.current;
    landed.current = true;
    if (isModalOpen || HAS_OWN_FORM.includes(pathname.replace(/\/+$/, ''))) return undefined;
    if (doneOn.current.size) waited.current = 0;
    let onPage = 0;
    let timer;
    const check = () => {
      if (document.hidden) return;
      waited.current += 1;
      onPage += 1;
      if (!landing && (waited.current < OPEN_AFTER || onPage < 3)) return;
      if (Date.now() - lastTyped.current < 5000) return;
      clearInterval(timer);
      if (doneOn.current.has(window.location.pathname) || requestSent()) return;
      window.dispatchEvent(new CustomEvent('open-rfq', { detail: { auto: true } }));
    };
    timer = setInterval(check, 1000);
    if (landing) check();
    return () => clearInterval(timer);
  }, [pathname, isModalOpen]);

  return (
    <>
      {popupWanted && <Suspense fallback={null}><PopupForm /></Suspense>}
      {unlockWanted && <Suspense fallback={null}><ContactUnlockModal /></Suspense>}
    </>
  );
}
