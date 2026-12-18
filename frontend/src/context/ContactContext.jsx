import React, { createContext, useContext, useState } from 'react';

const ContactContext = createContext();

export const ContactProvider = ({ children }) => {
  // Browsers that block site storage throw on any localStorage access: treat that as "not unlocked"
  // rather than letting it stop the whole site from rendering.
  const [isUnlocked, setIsUnlocked] = useState(() => {
    try {
      return localStorage.getItem('contact_details_unlocked') === 'true';
    } catch {
      return false;
    }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);

  const unlockDetails = () => {
    try {
      localStorage.setItem('contact_details_unlocked', 'true');
    } catch {
      // storage blocked: the details stay unlocked for this visit only
    }
    setIsUnlocked(true);
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <ContactContext.Provider value={{ isUnlocked, unlockDetails, isModalOpen, openModal, closeModal }}>
      {children}
    </ContactContext.Provider>
  );
};

export const useContact = () => {
  const context = useContext(ContactContext);
  if (context === undefined) {
    throw new Error('useContact must be used within a ContactProvider');
  }
  return context;
};
