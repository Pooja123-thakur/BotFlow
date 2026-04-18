/**
 * data.js — Data & Configuration Layer
 * All static content: FAQs, intent patterns, response templates, app config.
 * No DOM access. No flow logic. Pure data.
 */

/* ─── App Configuration ─────────────────────────────────────── */
const CONFIG = {
  brandName:       'Schengen Visa Itinerary',
  expertPhone:     '+1 516-835-7843',
  expertWhatsApp:  '+1 718-412-8918',
  expertEmail:     'help@schengenvisaitinerary.com',
  expertHours:     'Mon–Sat, 9am – 7pm EST',
  appUrl:          'https://app.schengenvisaitinerary.com',
};

/* ─── Intent Patterns ───────────────────────────────────────── */
const INTENTS = {
  greeting:
    /^\s*(hi+|hey+|hello+|howdy|greetings|sup|good\s*(morning|afternoon|evening|day|evening))\s*[!?,.]?\s*$/i,

  howAreYou:
    /how\s*(are\s*(you|r\s*u)|you\s*doing|'?s\s*it\s*going|have\s*you\s*been)|you\s*okay|you\s*good/i,

  whoAreYou:
    /who\s*(are\s*(you|r\s*u)|made\s*you|created\s*you)|what\s*(are\s*(you|this)|is\s*this\s*(bot|service|tool)|do\s*you\s*do)|tell\s*me\s*about\s*(your|you|itself)/i,

  yes:
    /^\s*(yes|yeah|yep|sure|ok(ay)?|definitely|of\s*course|absolutely|correct|right|please|go\s*ahead|sounds?\s*good|yup|affirmative|y|👍)\s*[!.?]?\s*$/i,

  no:
    /^\s*(no+|nope|nah|not\s*really|no\s*thanks?|not\s*now|i('m|\s*am)\s*(good|fine|ok(ay)?|all\s*good)|skip|don'?t|later|not\s*interested|👎)\s*[!.?]?\s*$/i,

  thanks:
    /thank\s*(you|u|s)?|thanks|thx|ty\b|cheers|appreciate|much\s*appreciated|great\s*help/i,

  bye:
    /^\s*(bye+|goodbye|good\s*bye|see\s*ya|see\s*you|good\s*night|later|take\s*care|ciao|au\s*revoir|farewell|✌️)\s*[!.?]?\s*$/i,

  /* Break out of a data-collection step when user types a nav / topic keyword */
  navigation:
    /\b(refund|cancel|policy|modif|amend)\b|\b(flight|hotel|visa|insuran|holiday|vacation|package|expert|agent|whatsapp|contact|document|itinerar|pnr)\b|\b(discount|coupon|promo|offer|code|services?|pricing|cost|fee|fees)\b|^\s*(menu|back|start|help|faq)\s*$/i,
};

/* ─── Conversational Responses ──────────────────────────────── */
const RESPONSES = {
  greetings: [
    `Hello! 👋 Great to have you here. How can I assist you today?`,
    `Hi there! 😊 Welcome to <strong>${CONFIG.brandName}</strong>. What can I help you with?`,
    `Hey! 👋 Happy to help with your visa and travel needs. What do you need today?`,
  ],

  howAreYou: [
    `I'm doing great, thank you for asking! 😊 Always ready to help travellers like you. What can I do for you?`,
    `All good here! 😄 Ready to make your travel journey smooth. What do you need today?`,
    `Fantastic, thanks! ✨ Let's get your travel sorted — what can I help you with?`,
  ],

  whoAreYou:
    `I'm the <strong>${CONFIG.brandName} AI assistant</strong> 🤖✈️<br><br>` +
    `🕒 <strong>7+ Years</strong> of visa documentation &amp; travel planning<br>` +
    `⭐ <strong>4.9/5</strong> rating from <strong>10,000+</strong> happy customers<br>` +
    `⚡ Most documents delivered <strong>within 24 hours</strong><br>` +
    `🔍 <strong>Fully verifiable</strong> documents (airline, hotel, insurance)<br><br>` +
    `I can help you with:<br>` +
    `🛂 <strong>Visa services</strong> — Schengen, UK, US &amp; more<br>` +
    `📄 <strong>Travel documents</strong> — flight itinerary, hotel confirmation, insurance<br>` +
    `🌴 <strong>Holiday packages</strong> — curated European getaways<br>` +
    `👤 <strong>Expert support</strong> — connect you with our human agents<br><br>` +
    `What would you like help with today?`,

  thanks: [
    `You're most welcome! 😊 Happy to help anytime.`,
    `My pleasure! 🙏 Let me know if there's anything else I can do for you.`,
    `Glad I could help! 😄 Safe travels!`,
  ],

  bye:
    `Thank you for visiting <strong>${CONFIG.brandName}</strong>! 👋<br>` +
    `Wishing you a wonderful and hassle-free trip. See you next time! ✈️🌍`,

  fallback:
    `Thank you for your message! ✅ Our team has noted your query and will get back to you shortly.<br>` +
    `Would you like to speak to an expert directly?`,
};

/* ─── Search Options (popup search bar) ─────────────────────── */
const SEARCH_OPTIONS = [
  { k: ['flight', 'itinerary', 'dummy', 'ticket', 'pnr'], l: '✈️ Flight itinerary for visa', flow: 'docs'    },
  { k: ['hotel', 'accommodation', 'booking'],              l: '🏨 Hotel confirmation',        flow: 'docs'    },
  { k: ['insurance', 'medical'],                           l: '🛡️ Travel insurance',          flow: 'docs'    },
  { k: ['visa', 'schengen', 'embassy'],                    l: '🛂 Visa services',             flow: 'visa'    },
  { k: ['holiday', 'vacation', 'tour'],                    l: '🌴 Holiday packages',          flow: 'holiday' },
  { k: ['expert', 'agent', 'call', 'whatsapp'],            l: '👤 Talk to an expert',         flow: 'expert'  },
];

/* ─── FAQs ──────────────────────────────────────────────────── */
const FAQS = {
  visa: [],
  docs: [],
  insurance: [],
  policy: [],
  company: [],
};

/* ─── Structured Knowledge Base (service-wise modules) ──────── */
const KNOWLEDGE_BASE = window.KB || { services: {}, domains: {}, docs: {}, shared: {} };
const CORE_FAQ = KNOWLEDGE_BASE.domains.coreFaq || {};

function _faqPairs(entries) {
  return (entries || [])
    .filter(e => e && e.q && e.a)
    .map(e => [e.q, e.a]);
}

FAQS.visa = [
  ..._faqPairs(CORE_FAQ.visa),
  ..._faqPairs(KNOWLEDGE_BASE.services.visa && KNOWLEDGE_BASE.services.visa.faq),
];
FAQS.docs = [
  ..._faqPairs(CORE_FAQ.docs),
  ..._faqPairs(KNOWLEDGE_BASE.services.flight && KNOWLEDGE_BASE.services.flight.faq),
  ..._faqPairs(KNOWLEDGE_BASE.services.hotel && KNOWLEDGE_BASE.services.hotel.faq),
];
FAQS.insurance = [
  ..._faqPairs(CORE_FAQ.insurance),
  ..._faqPairs(KNOWLEDGE_BASE.services.insurance && KNOWLEDGE_BASE.services.insurance.faq),
];
FAQS.policy = _faqPairs(CORE_FAQ.policy);
FAQS.company = _faqPairs(CORE_FAQ.company);

FAQS.payment = _faqPairs(KNOWLEDGE_BASE.domains.payment && KNOWLEDGE_BASE.domains.payment.faq);
FAQS.communication = _faqPairs(KNOWLEDGE_BASE.domains.communication && KNOWLEDGE_BASE.domains.communication.faq);
FAQS.privacy = _faqPairs(KNOWLEDGE_BASE.domains.privacy && KNOWLEDGE_BASE.domains.privacy.faq);
FAQS.discounts = _faqPairs(KNOWLEDGE_BASE.domains.discounts && KNOWLEDGE_BASE.domains.discounts.faq);
FAQS.travelGuide = _faqPairs(KNOWLEDGE_BASE.domains.travelGuide && KNOWLEDGE_BASE.domains.travelGuide.faq);
FAQS.checklists = _faqPairs(KNOWLEDGE_BASE.docs.checklists && KNOWLEDGE_BASE.docs.checklists.faq);
FAQS.templates = _faqPairs(KNOWLEDGE_BASE.docs.templates && KNOWLEDGE_BASE.docs.templates.faq);

/* ─── Pricing Data ──────────────────────────────────────────── */
const PRICING = {
  flightItinerary: [
    { plan: 'Up to 8 Sectors',            cost: '$50',        delivery: '12–24 hrs',  note: 'Standard processing (return trip = 2 sectors)',  highlight: false },
    { plan: '9+ Sectors',                 cost: '$60',        delivery: '12–24 hrs',  note: '+$10 per extra sector above 8',                 highlight: false },
    { plan: '2 Adults / 1 Adult+1 Child', cost: '$60',        delivery: '12–24 hrs',  note: 'Per group; infants always free',                highlight: false },
    { plan: 'Urgent – 8 Hours',         cost: 'Base + $15', delivery: '8 hours',    note: 'Fast-track processing ⚡',                       highlight: true  },
    { plan: 'Urgent – 6 Hours',         cost: 'Base + $30', delivery: '6 hours',    note: 'Express processing ⚡',                          highlight: true  },
  ],
  hotelConfirmation: [
    { plan: '1–2 Adults · 1 Room',      cost: '$20',        delivery: '12–24 hrs',  note: 'Max 7 days per hotel; infants free',            highlight: false },
    { plan: '3–4 Adults · 2 Rooms',     cost: '$40',        delivery: '12–24 hrs',  note: 'Kids charged as adults; stays >7 days split',   highlight: false },
    { plan: 'Apartment / 7+ Day Stay',  cost: '$20',        delivery: '12–24 hrs',  note: 'For longer stays; auto-adjusted',               highlight: false },
    { plan: 'Urgent – 8 Hours',         cost: 'Base + $15', delivery: '8 hours',    note: 'Fast-track processing ⚡',                       highlight: true  },
    { plan: 'Urgent – 6 Hours',         cost: 'Base + $30', delivery: '6 hours',    note: 'Express processing ⚡',                          highlight: true  },
  ],
};

/* ─── Holiday Package Info ──────────────────────────────────── */
const HOLIDAY_INFO = {
  France: {
    flag: '🇫🇷', price: 'From ₹85,000', duration: '6 Days · 5 Nights',
    includes: [
      'Return flights from India',
      '5-star hotel accommodation in Paris',
      'Guided Paris city tour with local expert',
      'Eiffel Tower skip-the-line entry',
      'Day trip to Palace of Versailles',
      'Schengen visa assistance included',
      'Travel insurance (min €30,000)',
      '24/7 dedicated travel support',
    ],
  },
  Italy: {
    flag: '🇮🇹', price: 'From ₹79,000', duration: '7 Days · 6 Nights',
    includes: [
      'Return flights from India',
      '6-night 4-star hotel stay',
      'Rome Colosseum guided tour',
      'Vatican Museums & Sistine Chapel entry',
      'Venice gondola & Grand Canal experience',
      'Schengen visa assistance included',
      'Travel insurance (min €30,000)',
      '24/7 dedicated travel support',
    ],
  },
  Spain: {
    flag: '🇪🇸', price: 'From ₹72,000', duration: '6 Days · 5 Nights',
    includes: [
      'Return flights from India',
      '5-night hotel in Barcelona & Madrid',
      'Sagrada Família priority entry',
      'Park Güell guided tour',
      'Traditional flamenco evening show',
      'Schengen visa assistance included',
      'Travel insurance (min €30,000)',
      '24/7 dedicated travel support',
    ],
  },
  Greece: {
    flag: '🇬🇷', price: 'From ₹68,000', duration: '7 Days · 6 Nights',
    includes: [
      'Return flights from India',
      '6-night stay (Athens + Santorini)',
      'Santorini sunset caldera cruise',
      'Athens Acropolis & Parthenon tour',
      'Traditional Greek cooking class',
      'Schengen visa assistance included',
      'Travel insurance (min €30,000)',
      '24/7 dedicated travel support',
    ],
  },
  Switzerland: {
    flag: '🇨🇭', price: 'From ₹95,000', duration: '6 Days · 5 Nights',
    includes: [
      'Return flights from India',
      '5-night luxury hotel stay',
      'Jungfraujoch "Top of Europe" excursion',
      'Lucerne old town guided walk',
      'Glacier Express scenic train ride',
      'Schengen visa assistance included',
      'Travel insurance (min €30,000)',
      '24/7 dedicated travel support',
    ],
  },
  Other: {
    flag: '🌍', price: 'Custom Quote', duration: 'Flexible',
    includes: [
      'Customised flights as per preference',
      'Hotel selection tailored to your budget',
      'Personalised sightseeing itinerary',
      'Visa assistance where required',
      'Comprehensive travel insurance',
      'Dedicated personal travel manager',
      '24/7 round-the-clock support',
    ],
  },
};

/* ─── Booking Form Configs (for modal tabs) ─────────────────── */
const BOOKING_FORMS = {
  flight: {
    title:    'Flight Booking',
    icon:     'flight',
    subtitle: 'Fill in your travel details',
    tabs: [
      {
        id: 'passenger', label: 'Passenger', icon: '',
        fields: [
          { type: 'text',   name: 'fullName',     label: 'Full Name (as per passport / ID)', placeholder: 'Enter your full name',   required: true  },
          { type: 'radio',  name: 'gender',        label: 'Gender',                           options: ['Male', 'Female', 'Other'],   required: true  },
          { type: 'date',   name: 'dob',           label: 'Date of Birth',                    required: true  },
          { type: 'text',   name: 'nationality',   label: 'Nationality',                      placeholder: 'e.g. Indian',             required: true  },
        ],
      },
      {
        id: 'document', label: 'Documents', icon: '',
        fields: [
          { type: 'radio',  name: 'tripType',       label: 'Trip Type',                        options: ['Domestic', 'International'],                                   required: true  },
          { type: 'text',   name: 'passportNumber', label: 'Passport Number',                  placeholder: 'e.g. A1234567',              showIf: { field: 'tripType', value: 'International' }, required: false },
          { type: 'date',   name: 'passportExpiry', label: 'Passport Expiry Date',                                                        showIf: { field: 'tripType', value: 'International' }, required: false },
          { type: 'text',   name: 'visaDetails',    label: 'Visa Details (type, number, expiry)', placeholder: 'Optional',                                                  required: false },
          { type: 'text',   name: 'docNumber',      label: 'Aadhaar / PAN / DL Number',        placeholder: 'Document number',            showIf: { field: 'tripType', value: 'Domestic' },      required: false },
        ],
      },
      {
        id: 'travel', label: 'Travel Info', icon: '',
        fields: [
          { type: 'text',   name: 'fromCity',     label: 'From (Departure City)',        placeholder: 'e.g. New Delhi',          required: true  },
          { type: 'text',   name: 'toCity',       label: 'To (Destination City)',        placeholder: 'e.g. Paris, France',      required: true  },
          { type: 'date',   name: 'travelDate',   label: 'Travel / Departure Date',                                              required: true  },
          { type: 'date',   name: 'returnDate',   label: 'Return Date',                  placeholder: 'Leave blank for one-way', required: false },
          { type: 'number', name: 'adultsCount',  label: 'Adult Passengers',             placeholder: '1', min: 1, max: 9,       required: true  },
          { type: 'number', name: 'childCount',   label: 'Child Passengers (2–11 yrs)', placeholder: '0', min: 0, max: 9,       required: false },
          { type: 'number', name: 'infantCount',  label: 'Infant Passengers (under 2)', placeholder: '0', min: 0, max: 9,       required: false },
          { type: 'select', name: 'travelClass',  label: 'Travel Class',                 options: ['Economy', 'Premium Economy', 'Business', 'First Class'], required: true },
        ],
      },
      {
        id: 'contact', label: 'Contact', icon: '',
        fields: [
          { type: 'tel',   name: 'mobile', label: 'Mobile Number', placeholder: '+91 98765 43210',  required: true },
          { type: 'email', name: 'email',  label: 'Email ID',       placeholder: 'you@example.com', required: true },
        ],
      },
      {
        id: 'preferences', label: 'Preferences', icon: '',
        fields: [
          { type: 'select', name: 'seatPref',    label: 'Seat Preference',    options: ['No preference', 'Window', 'Aisle', 'Middle'],                             required: false },
          { type: 'select', name: 'mealPref',    label: 'Meal Preference',    options: ['Standard', 'Vegetarian', 'Vegan', 'Halal', 'Kosher', 'Gluten-free'],     required: false },
          { type: 'select', name: 'baggage',     label: 'Extra Baggage',      options: ['None', '5 kg', '10 kg', '15 kg', '20 kg'],                               required: false },
          { type: 'select', name: 'assistance',  label: 'Special Assistance', options: ['None', 'Wheelchair', 'Hearing impaired', 'Vision impaired', 'Other'],    required: false },
        ],
      },
      {
        id: 'notes', label: 'Notes', icon: '',
        fields: [
          { type: 'textarea', name: 'specialNotes', label: 'Special Requirements / Notes',
            placeholder: 'Mention any special requirements — multiple flights, specific airlines, multi-city trips, group travel details, hotel preferences, or anything else our team should know.', required: false },
        ],
      },
    ],
  },

  hotel: {
    title:    'Hotel Booking',
    icon:     'hotel',
    subtitle: 'Tell us your stay preferences',
    tabs: [
      {
        id: 'guest', label: 'Guest Info', icon: '',
        fields: [
          { type: 'text',  name: 'fullName', label: 'Full Name',      placeholder: 'Enter your full name',    required: true },
          { type: 'tel',   name: 'mobile',   label: 'Mobile Number',  placeholder: '+91 98765 43210',         required: true },
          { type: 'email', name: 'email',    label: 'Email ID',       placeholder: 'you@example.com',        required: true },
        ],
      },
      {
        id: 'stay', label: 'Stay Details', icon: '',
        fields: [
          { type: 'text',   name: 'city',     label: 'Destination City / Country', placeholder: 'e.g. Paris, France',  required: true },
          { type: 'date',   name: 'checkin',  label: 'Check-in Date',                                                   required: true },
          { type: 'date',   name: 'checkout', label: 'Check-out Date',                                                  required: true },
          { type: 'number', name: 'guests',   label: 'Number of Guests',           placeholder: '1', min: 1,           required: true },
          { type: 'number', name: 'rooms',    label: 'Number of Rooms',            placeholder: '1', min: 1,           required: true },
        ],
      },
      {
        id: 'prefs', label: 'Preferences', icon: '',
        fields: [
          { type: 'select', name: 'hotelType',  label: 'Hotel Category',        options: ['Any / No preference', 'Budget (1–2 star)', '3-Star', '4-Star', '5-Star', 'Boutique'], required: false },
          { type: 'select', name: 'boardBasis', label: 'Board Basis',           options: ['Room Only', 'Bed & Breakfast', 'Half Board', 'Full Board', 'All Inclusive'],          required: false },
          { type: 'radio',  name: 'location',   label: 'Location Preference',   options: ['City Centre', 'Near Airport', 'Beach / Seafront', 'Countryside'],                     required: false },
        ],
      },
      {
        id: 'notes', label: 'Notes', icon: '',
        fields: [
          { type: 'textarea', name: 'specialNotes', label: 'Special Requirements / Notes',
            placeholder: 'Any accessibility needs, specific amenities, room type preference, nearby attractions, group travel requirements, or anything else our team should know.', required: false },
        ],
      },
    ],
  },
};
