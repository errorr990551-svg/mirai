import { lazy, Suspense, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useContact } from '../context/ContactContext';

// The quote popup and the contact-details form load only when someone asks for them (or when the
// popup's 30-second timer fires), so their code and the animation library they use stay out of the
// first download of every page.

// If a form's file cannot be loaded (e.g. a tab left open across a deploy), go to the contact page,
// which has the same form.
function ContactPageFallback() {
  useEffect(() => { window.location.assign('/contact'); }, []);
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

  // Contact-details form: load it the first time it is opened, then keep it mounted.
  if (isModalOpen && !unlockWanted) setUnlockWanted(true);

  // Quote requests made before the popup has loaded: remember the latest one (PopupForm.jsx opens it
  // once mounted) and load the popup. Once loaded, the popup listens for requests itself.
  useEffect(() => {
    const request = (detail) => {
      if (window.miraiPopupReady) return;
      window.miraiPopupShown = true;
      window.miraiPendingRFQ = detail || {};
      setPopupWanted(true);
    };
    const onRequest = (e) => request(e.detail);
    window.addEventListener('open-rfq', onRequest);
    if (!window.openMiraiRFQ) window.openMiraiRFQ = (product) => request(product ? { product } : {});
    return () => window.removeEventListener('open-rfq', onRequest);
  }, []);

  // The popup opens by itself after 30 seconds on a page (not on /contact, and only once per visit).
  useEffect(() => {
    if (popupWanted || pathname === '/contact' || window.miraiPopupShown) return undefined;
    const timer = setTimeout(() => {
      if (window.miraiPopupReady || window.miraiPopupShown) return;
      window.miraiPopupShown = true;
      window.miraiPendingRFQ = {};
      setPopupWanted(true);
    }, 30000);
    return () => clearTimeout(timer);
  }, [pathname, popupWanted]);

  return (
    <>
      {popupWanted && <Suspense fallback={null}><PopupForm /></Suspense>}
      {unlockWanted && <Suspense fallback={null}><ContactUnlockModal /></Suspense>}
    </>
  );
}
