// Text of /privacy-policy, shown by PrivacyPolicy.jsx and written to the static HTML by
// scripts/prerender.mjs. It describes what the code of this site really does: when a form, a tracking
// script or an outside service changes, change this text and its date too.
// In `blocks`, a string is a paragraph and a list is a bullet list; **bold** and [links](/path) work.

export const privacyPolicy = {
  h1: 'Privacy Policy',
  updated: '2026-12-30',
  updatedText: '30 December 2026',
  intro: 'What miraitechnologies.net collects when you browse the site or send an enquiry, why, and which companies handle it.',
  sections: [
    {
      h2: 'Who we are',
      blocks: [
        'This site belongs to Mirai Technologies, 401, Aditya Residency, Chunam Lane, Lamington Road, Mumbai 400 007, India. Registered address: B-1101, Kinjal Heights Wing B, Wadia Street, Near Tardeo Bus Terminal, Mumbai 400034.',
      ],
    },
    {
      h2: 'What you send us in a form',
      blocks: [
        'You can read every page without telling us who you are. When you ask for a quote or for our contact details, the form asks for:',
        [
          'your name and phone number',
          'your email address, company and location (some of these are optional)',
          'the parts, quantities and message you write',
        ],
        'We use these details to prepare your quote, answer your question and follow up your order.',
      ],
    },
    {
      h2: 'How an enquiry reaches us',
      blocks: [
        'The form goes to our form server at Cloudflare, which turns it into an email and sends it through the email service Resend. The email arrives in our sales mailbox, with copies to the people who handle enquiries and look after this website. The website itself keeps no database of enquiries.',
        'If your browser cannot reach the form server, our web host Hostinger passes the enquiry on in the same way.',
      ],
    },
    {
      h2: 'Visitor statistics',
      blocks: [
        'Google Analytics and Microsoft Clarity show us which pages people use and where they get stuck. Both load shortly after a page has opened. They receive the pages you visit, your device and browser type, your approximate location, and how you use a page, such as clicks and scrolling. Clarity hides what you type into form fields.',
        'Both set their own cookies, for example _ga, _clck and _clsk. The site works without them, so you can block cookies in your browser or use a tracking blocker.',
      ],
    },
    {
      h2: 'What stays in your browser',
      blocks: [
        'The site also keeps small notes in your own browser: that our contact details have been shown to you (until you clear your browser data), and, until you close the tab, that you have sent a request and that a page was reloaded after an update of the site.',
      ],
    },
    {
      h2: 'Companies that handle data for us',
      blocks: [
        [
          '**Cloudflare:** delivers and protects the site, and runs the form server',
          '**Hostinger:** hosts the website',
          '**Resend:** sends the enquiry emails',
          '**Google:** visitor statistics, the map on the contact page, and mailboxes that receive copies of enquiries',
          '**Microsoft:** visitor statistics (Clarity)',
        ],
        'As on any website, the companies that deliver a page or part of a page see your IP address, your browser type and the page you asked for. Some of them process data outside India. If you use the WhatsApp button shown after an enquiry, the chat runs through WhatsApp.',
        'We do not sell your details or give them to other companies for their own advertising.',
      ],
    },
    {
      h2: 'Your choices',
      blocks: [
        'You can ask us what details we hold about you, and ask us to correct or delete them. Write to us through the [contact page](/contact) and mention the phone number or email address you used.',
      ],
    },
    {
      h2: 'Changes to this page',
      blocks: ['When the site starts to handle data in a different way, we update this page and the date at the top.'],
    },
  ],
};
