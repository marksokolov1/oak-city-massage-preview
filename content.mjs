export const phone = '919-322-8382';
export const phoneNumber = '+19193228382';
export const inbox = 'oakcitymassagetherapy@gmail.com';

export const customSessions = [
  { id: 'custom-30', duration: 30, price: 55, description: 'A focused visit for one area you’d like to work on.' },
  { id: 'custom-60', duration: 60, price: 110, description: 'Time for focused work on a specific concern and broader massage.' },
  { id: 'custom-90', duration: 90, price: 160, description: 'More time for several areas of focus or an unhurried full-body session.' },
];

export const sessions = [
  ...customSessions.map(({ id, duration }) => ({ id, label: `Custom massage · ${duration} minutes` })),
  { id: 'prenatal', label: 'Prenatal or postpartum massage' },
  { id: 'bamboo', label: 'Warm bamboo massage' },
];

export const offices = [
  {
    id: 'cary', name: 'Cary', hours: '9 a.m.–6:30 p.m.', street: '487 James Jackson Ave.', city: 'Cary, NC 27513',
    entrance: 'Use the Prue Physical Therapy entrance next to Mathnasium. Oak City Massage is inside.',
    photo: 'cary.webp', alt: 'Exterior of the Cary office', width: 968, height: 726, therapistIds: ['alicia', 'alanna'],
  },
  {
    id: 'raleigh', name: 'Raleigh', hours: '9 a.m.–5 p.m.', street: '920 Paverstone Dr., Suite B', city: 'Raleigh, NC 27615',
    entrance: 'The Raleigh office is inside Soma Wellness Collective.',
    photo: 'raleigh.webp', alt: 'Raleigh office at Soma Wellness Collective', width: 1000, height: 750, therapistIds: ['alicia'],
  },
];

export const appointmentOffices = [
  ...offices.map(({ id, name }) => ({ id, label: name })),
  { id: 'either', label: 'Either location' },
];

export const therapists = [
  {
    id: 'alicia', name: 'Alicia McIntyre', license: '11884', locations: 'Cary & Raleigh', width: 300, height: 356,
    summary: 'Alicia has been licensed since 2009, with advanced training in medical, orthopedic, and prenatal massage.',
    bio: 'She has worked with marathoners, Duke swimmers, and professional and Olympic-level athletes, and is continuing her training in clinical rehabilitative massage.',
  },
  {
    id: 'alanna', name: 'Alanna Harley', license: '17646', locations: 'Cary', width: 750, height: 1125,
    summary: 'Alanna trained at Wake Tech and studied Thai massage in Chiang Mai. Her interest in sports and therapeutic massage also comes from training in Muay Thai.',
    bio: 'Depending on the session, she incorporates focused pressure, compression, and assisted stretching.',
  },
];

// Catalog prices from Oak City's Earthley product sheet, stored in cents.
export const earthleyCatalog = [
  {
    id: 'available-products',
    title: 'Available products',
    items: [
      { name: 'Cough B Gone', price: 1249 },
      { name: 'Feel Better Fast', size: '1 oz', price: 1249 },
      { name: 'Good Night Lotion', size: '4 oz', price: 949 },
      { name: 'Good Night Lotion', size: '8 oz', price: 1729 },
      { name: 'Sinus Saver', size: '1 oz · alcohol free', price: 1249 },
      { name: 'Arnica Salve Stick', price: 599 },
      { name: 'Ease the Ache', size: 'Women’s Cramp Formula', price: 1249 },
      { name: 'Muscle-Ease', size: '2 oz · plain or mint', price: 929 },
      { name: 'Pest Aside', size: '0.5 oz · natural bug repellent', price: 599 },
      { name: 'Whipped Body Butter', size: '8 oz', price: 1849 },
      { name: 'Adaptogenic Immunity', price: 1319 },
      { name: 'Soothing Skin Balm', size: '4 oz', price: 1419 },
      { name: 'Electrolyte Powder', price: 2619 },
      { name: 'Nourish Her Naturally', size: '4 oz', price: 2649 },
      { name: 'Nourish Her Naturally', size: '8 oz', price: 4329 },
    ],
  },
  {
    id: 'baby-and-mama',
    title: 'Baby & Mama',
    items: [
      { name: 'Baby Balm Herbal Salve', size: '0.5 oz', price: 599 },
      { name: 'Breast Balm', price: 599 },
      { name: 'Mama’s Magic Milk Boost', size: '1 oz', price: 1249 },
      { name: 'Milk Flowin Salve', size: '0.5 oz', price: 599 },
      { name: 'Postpartum Balance', size: '1 oz', price: 1249 },
      { name: 'Teeth Tamer', size: '1 oz', price: 1249 },
    ],
  },
];
