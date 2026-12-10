import { appointmentOffices, customSessions, earthleyCatalog, inbox, offices, phone, phoneNumber, sessions, therapists } from './content.mjs';
import { blogPosts } from './blog.mjs';

const paths = {
  home: '/',
  services: '/services',
  visit: '/first-visit',
  therapists: '/our-therapists',
  locations: '/locations',
  cary: '/locations/cary',
  raleigh: '/locations/raleigh',
  appointments: '/appointments',
  blog: '/blog',
  careers: '/careers',
  earthley: '/earthley-products',
};

function escapeHtml(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function link(href, label, className = 'text-link') {
  return `<a class="${className}" href="${escapeHtml(href)}">${label}</a>`;
}

function eyebrow(text) {
  return `<p class="kicker">${text}</p>`;
}

function directions(office) {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${office.street} ${office.city}`)}`;
}

function brand(home, asset) {
  return `<a class="brand" href="${home}" aria-label="Oak City Massage Therapy home">
    <img src="${asset('images/oak-mark.svg')}" alt="" width="46" height="46">
    <span><strong>Oak City</strong><span>Massage Therapy</span></span>
  </a>`;
}

const mainNavigation = [['services', 'Services &amp; Rates'], ['visit', 'First Visit'], ['therapists', 'Therapists'], ['locations', 'Locations']];
const additionalNavigation = [['blog', 'Blog'], ['earthley', 'Earthley Products'], ['careers', 'Careers']];

function navigationLinks(entries, page, href) {
  return entries.map(([key, label]) => {
    const state = page.key === key ? ' aria-current="page"' : '';
    const parent = page.path.startsWith(`${paths[key]}/`) ? ' data-active' : '';
    return `<a href="${href(key)}"${state}${parent}>${label}</a>`;
  }).join('');
}

function layout(page, href, asset, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta name="theme-color" content="#f8f5ed">
  <title>${escapeHtml(page.title)}</title>
  <link rel="icon" href="${asset('images/oak-mark.svg')}" type="image/svg+xml">
  <link rel="preload" href="${asset('fonts/playfair.woff2')}" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="${asset('styles.css')}">
  <script src="${asset('site.js')}" defer></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="header">
    <div class="shell header-inner">
      ${brand(href('home'), asset)}
      <button class="menu" type="button" aria-label="Menu" aria-expanded="false" aria-controls="site-nav" hidden>
        <span class="menu-icon" aria-hidden="true"></span><span class="menu-label" aria-hidden="true">Menu</span>
      </button>
      <nav class="nav" id="site-nav" aria-label="Main">
        <div class="nav-group">${navigationLinks(mainNavigation, page, href)}</div>
        <div class="nav-group nav-secondary">${navigationLinks(additionalNavigation, page, href)}</div>
        <div class="nav-contact">
          ${link(`tel:${phoneNumber}`, 'Call Oak City')}${link(`sms:${phoneNumber}`, 'Text Oak City')}
        </div>
      </nav>
      ${link(href('appointments'), 'Request a visit <span aria-hidden="true">↗</span>', 'button header-cta')}
    </div>
  </header>
  <main id="main">
    ${content}
  </main>
  <footer class="footer">
    <div class="shell footer-inner">
      ${brand(href('home'), asset)}
      <div class="footer-license">${therapists.map(therapist => `${therapist.name} · NC LMBT #${therapist.license}`).join('<br>')}</div>
      <nav class="footer-contact" aria-label="More from Oak City">
        <a href="${href('blog')}">Massage &amp; wellness blog</a>
        <a href="${href('careers')}">Careers</a>
        <a href="${href('earthley')}">Earthley Products</a>
      </nav>
      <div class="footer-contact">
        <a href="tel:${phoneNumber}">${phone}</a>
        <a href="mailto:${inbox}">${inbox}</a>
      </div>
    </div>
  </footer>
</body>
</html>\n`;
}

function intro(label, title, description) {
  return `<header class="page-intro"><div class="shell page-intro-inner">
    ${eyebrow(label)}<h1>${title}</h1><p>${description}</p>
  </div></header>`;
}

function bookingPanel(href) {
  return `<section class="booking-panel" id="appointment"><div class="shell booking-panel-inner">
    <div><h2>Request a visit.</h2><p>Choose your office and tell us when you’re available.</p></div>
    <div class="actions">${link(href('appointments'), 'Request an appointment', 'button button-light')}
    ${link(`tel:${phoneNumber}`, `Call ${phone}`)}</div>
  </div></section>`;
}

function rateCards(book) {
  return `<div class="rates">${customSessions.map(session => `
    <article class="rate">
      <h3>${session.duration} minutes</h3><p class="price">$${session.price}</p>
      <p>${session.description}</p>${link(book({ session: session.id }), `Request ${session.duration} minutes`)}
    </article>`).join('')}
  </div>`;
}

function specialties(book) {
  return `<div class="specialties"><h2>Specialty treatments &amp; packages</h2><div class="accordion">
    <details id="prenatal"><summary>Prenatal &amp; postpartum massage</summary><div>
      <p>Massage adapted to your comfort and goals during pregnancy and after birth.</p>
      <p><strong>60 min $105 · 75 min $130 · 90 min $155</strong></p>
      <p>For packages of six or more, ask about discounts on 60- and 90-minute sessions.</p>
      ${link(book({ session: 'prenatal' }), 'Request a prenatal or postpartum session')}
    </div></details>
    <details id="bamboo"><summary>Warm bamboo massage</summary><div>
      <p>Your therapist uses warmed bamboo tools to apply pressure with broad, smooth strokes.</p>
      <p><strong>60 min $120 · 90 min $170</strong></p>
      ${link(book({ session: 'bamboo' }), 'Request bamboo massage')}
    </div></details>
    <details id="chair-massage"><summary>Chair massage for events</summary><div>
      <p>On-site chair massage for office gatherings, health fairs, and other events.</p>
      <p><strong>$110 per hour, per therapist</strong></p>
      ${link(`tel:${phoneNumber}`, 'Call about an event')}
    </div></details>
    <details id="couples-class"><summary>Private couples massage class</summary><div>
      <p>Learn techniques to use with your partner, with hands-on practice for both of you. The class covers the back and your choice of hands, feet, or scalp.</p>
      <p><strong>$165 per couple</strong></p>
      ${link(`tel:${phoneNumber}`, 'Call about a couples class')}
    </div></details>
    <details id="packages"><summary>Packages, discounts &amp; gift cards</summary><div>
      <p>Custom massage packages include three 60-minute sessions for $315 or six for $600. Ask us about 90-minute packages.</p>
      <p>Military, first responders, and clients age 65+ receive $15 off a 60-minute massage.</p>
      <p>Call to buy a gift card. We can email or mail it, or arrange in-person pickup.</p>
      ${link(`tel:${phoneNumber}`, 'Call about packages or gift cards')}
    </div></details>
  </div></div>`;
}

const firstVisitOffer = '<p class="rate-callout"><strong>$15 off your first 60-minute custom massage.</strong></p>';

function therapistCards(asset, full = false) {
  const heading = full ? 'h2' : 'h3';
  return `<div class="team">${therapists.map(therapist => `<article class="therapist" id="${therapist.id}">
    <img class="portrait portrait-${therapist.id}" src="${asset(`images/${therapist.id}.webp`)}" alt="" width="${therapist.width}" height="${therapist.height}" loading="lazy">
    <div><${heading}>${therapist.name}</${heading}><p class="license">NC LMBT #${therapist.license} · ${escapeHtml(therapist.locations)}</p>
    <p>${therapist.summary}</p>${full ? `<p>${therapist.bio}</p>` : ''}</div>
  </article>`).join('')}</div>`;
}

function officePhoto(office, asset, className, priority = '') {
  return `<img class="${className}" src="${asset(`images/${office.photo}`)}" alt="${office.alt}" width="${office.width}" height="${office.height}" ${priority || 'loading="lazy"'}>`;
}

function officeCards(href, asset, book, heading = 'h3') {
  return `<div class="location-grid">${offices.map(office => `<article class="location-card" id="${office.id}">
    ${officePhoto(office, asset, 'location-photo')}
    <div class="location-body">
      <div class="location-heading"><${heading}>${office.name}</${heading}><p>${office.hours}</p></div>
      <address>${office.street}<br>${office.city}</address>
      <div class="actions">${link(href(office.id), `${office.name} office details`)}${link(book({ location: office.id }), `Request ${office.name}`)}</div>
    </div>
  </article>`).join('')}</div>`;
}

function visitPhoto(asset, priority = 'loading="lazy"') {
  return `<figure class="visit-figure">
    <img src="${asset('images/treatment-room.webp')}" alt="Massage table in Oak City’s Raleigh treatment room" width="1500" height="1125" ${priority}>
    <figcaption>Our Raleigh treatment room</figcaption>
  </figure>`;
}

function home({ href, asset, book }) {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="hero-copy">
      ${eyebrow('Therapeutic massage in Cary &amp; Raleigh')}
      <h1 id="hero-title">Bodywork that <em>listens.</em></h1>
      <p class="hero-deck">Focused care for recurring tension, recovery between workouts, or time to unwind. We tailor each session to what your body needs that day.</p>
      <div class="actions">${link(href('appointments'), 'Request an appointment <span aria-hidden="true">↗</span>', 'button button-light')}
      ${link('#services', 'Explore treatments <span aria-hidden="true">↓</span>')}</div>
    </div>
    <figure class="hero-figure"><img src="${asset('images/hero-editorial.webp')}" alt="" width="1536" height="1024" fetchpriority="high"></figure>
  </section>
  <div class="practice-bar"><div class="shell practice-inner">
    <a href="#locations">Cary &amp; Raleigh, NC</a><a href="#therapists">Licensed massage therapists</a><a href="tel:${phoneNumber}">Call ${phone}</a>
  </div></div>
  <section class="section shell" id="services">
    <div class="section-intro"><div>${eyebrow('Services &amp; rates')}<h2>Find your session.</h2></div>
      <p>Choose a session length and tell us what you’d like to focus on. We’ll adapt the massage to your goals.</p></div>
    ${rateCards(book)}
    <div class="section-actions">${firstVisitOffer}${link(href('services'), 'See all treatments &amp; rates')}</div>
  </section>
  <section class="first-visit" id="first-visit">
    ${visitPhoto(asset)}
    <div class="visit-inner">${eyebrow('Your first visit')}<h2>Know what <em>to expect.</em></h2>
      <p>We’ll discuss your priorities, review your health history, and agree on where to focus. You can ask us to adjust pressure throughout the session.</p>
      ${link(href('visit'), 'Plan your first visit')}</div>
  </section>
  <section class="section shell" id="therapists">
    <div class="section-intro"><div>${eyebrow('Our therapists')}<h2>Meet Alicia &amp; Alanna</h2></div></div>
    ${therapistCards(asset)}
    <div class="section-actions">${link(href('therapists'), 'Get to know your therapists')}</div>
  </section>
  <section class="locations section" id="locations"><div class="shell">
    <div class="section-intro"><div>${eyebrow('Find your office')}<h2>Two Triangle offices.</h2></div><p>Both offices see clients by appointment.</p></div>
    ${officeCards(href, asset, book)}
  </div></section>
  ${bookingPanel(href)}`;
}

function servicesPage({ href, book }) {
  return `${intro('Services &amp; rates', 'Massage tailored to you.', 'Choose a session length. Your therapist can focus on orthopedic work, sports recovery, recurring tension, or a gentler pace.')}
  <section class="section shell">
    <h2 class="subheading" id="custom">Custom massage</h2>${rateCards(book)}${firstVisitOffer}
    ${specialties(book)}
  </section>${bookingPanel(href)}`;
}

function firstVisitPage({ href, asset }) {
  return `<section class="first-visit first-visit-detail">
    ${visitPhoto(asset, 'fetchpriority="high"')}
    <div class="visit-inner">${eyebrow('Your first visit')}<h1>Know what <em>to expect.</em></h1>
      <p>We’ll talk through what brought you in, where you’d like us to focus, and what would make the session comfortable for you.</p>
      ${link(href('appointments'), 'Request your first visit', 'button')}
    </div>
  </section>
  <section class="section shell visit-steps">
    <article><h2>Before you arrive</h2><p>Request a time and choose Cary or Raleigh. We’ll confirm your appointment and office. If this is your first 60-minute custom massage, you’ll receive $15 off.</p>${link(href('locations'), 'Find your office')}</article>
    <article><h2>During your session</h2><p>We’ll review your health history and agree on the areas to focus on. Tell your therapist how the pressure feels so they can adjust as you go.</p>${link(href('services'), 'Explore treatments')}</article>
    <article><h2>If plans change</h2><p>Please give at least 24 hours’ notice if you need to cancel. A fee applies to late cancellations.</p>${link(`tel:${phoneNumber}`, `Call ${phone}`)}</article>
  </section>${bookingPanel(href)}`;
}

function therapistsPage({ href, asset }) {
  return `${intro('Our therapists', 'Meet Alicia &amp; Alanna.', 'Get to know the licensed massage therapists behind Oak City and the experience each brings to your care.')}
  <section class="section shell" aria-label="Therapist profiles">${therapistCards(asset, true)}</section>${bookingPanel(href)}`;
}

function locationsPage({ href, asset, book }) {
  return `${intro('Our locations', 'Find your office.', 'Oak City Massage sees clients by appointment in Cary and Raleigh.')}
  <section class="section shell" aria-label="Office locations">${officeCards(href, asset, book, 'h2')}</section>${bookingPanel(href)}`;
}

function officePage({ href, asset, book }, office) {
  const officeTherapists = therapists.filter(therapist => office.therapistIds.includes(therapist.id));
  return `<section class="shell section office-detail">
    <div>${link(href('locations'), '‹ Both locations')}${eyebrow('Oak City Massage Therapy')}
      <h1>Massage in ${office.name}.</h1>
      <address>${office.street}<br>${office.city}</address>
      <p><strong>${office.hours}</strong> by appointment</p>
      <p class="directions-note">${office.entrance}</p>
      <div class="actions">${link(book({ location: office.id }), `Request ${office.name}`, 'button')}${link(directions(office), 'Get directions')}</div>
    </div>
    ${officePhoto(office, asset, 'office-detail-photo', 'fetchpriority="high"')}
  </section>
  <section class="locations section"><div class="shell office-team">
    <h2>Your ${office.name} ${officeTherapists.length === 1 ? 'therapist' : 'therapists'}</h2>
    <ul>${officeTherapists.map(therapist => `<li>${link(`${href('therapists')}#${therapist.id}`, therapist.name)}</li>`).join('')}</ul>
  </div></section>${bookingPanel(href)}`;
}

function options(entries, selected) {
  return entries.map(({ id, label }) => `<option value="${escapeHtml(label)}" data-key="${id}"${id === selected ? ' selected' : ''}>${escapeHtml(label)}</option>`).join('\n                ');
}

function appointmentsPage({ search }) {
  return `<section class="appointment section" id="appointment"><div class="shell appointment-inner">
    <div class="appointment-copy">
      ${eyebrow('Appointments')}<h1>Request an appointment.</h1>
      <p>Tell us which office you prefer and what times work for you. We’ll reach out to confirm your appointment.</p>
      <p class="booking-phone"><a href="tel:${phoneNumber}">${phone}</a></p>
      <div class="actions">${link(`tel:${phoneNumber}`, 'Call us', 'button button-light')}${link(`sms:${phoneNumber}`, 'Text us', 'button button-ghost')}</div>
    </div>
    <form class="request-form" data-inbox="${inbox}" action="/api/appointment" method="post" aria-label="Appointment request">
      <div class="form-grid">
        <label class="full">Name <input name="name" autocomplete="name" required maxlength="100"></label>
        <label>Phone <input name="phone" type="tel" autocomplete="tel" maxlength="35"></label>
        <label>Email <input name="email" type="email" autocomplete="email" maxlength="254"></label>
        <p class="form-hint full">Enter a phone number or email so we can get back to you.</p>
        <label>Preferred location
          <select name="location" required><option value="">Choose a location</option>${options(appointmentOffices, search.get('location'))}</select>
        </label>
        <label>Session <span class="optional">(optional)</span>
          <select name="session"><option value="">Help me choose</option>${options(sessions, search.get('session'))}</select>
        </label>
        <label class="full">Preferred days &amp; times
          <input name="availability" required maxlength="200" placeholder="e.g. Tuesday after 2 p.m. or Friday morning">
        </label>
      </div>
      <div class="trap" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <p class="form-hint">Please share scheduling details only. You’ll discuss your health history with your therapist.</p>
      <button class="button" type="submit">Send appointment request</button>
      <p class="form-status" role="status" aria-live="polite" hidden></p>
      <a class="text-link email-fallback" hidden>Email your request</a>
    </form>
  </div></section>`;
}

const blogDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const productPrice = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

function postDate(date) {
  return `<time datetime="${date}">${blogDate.format(new Date(date))}</time>`;
}

function postImage(asset, image, className, loading) {
  return `<img class="${className}" src="${asset(`images/${image.name}`)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}" ${loading}>`;
}

function blogPage({ href, asset }) {
  const featured = blogPosts.find(post => post.featured);
  const archive = blogPosts.filter(post => post !== featured);
  return `<header class="editorial-masthead"><div class="shell editorial-masthead-inner">
    <h1>Massage &amp; <em>wellness.</em></h1>
    <p>Practice updates, therapist spotlights, and articles from Oak City Massage.</p>
  </div></header>
  <section class="shell featured-story" aria-labelledby="featured-title">
    ${postImage(asset, featured.image, 'featured-story-image', 'fetchpriority="high"')}
    <div class="featured-story-copy">
      ${eyebrow('Featured article')}
      <h2 id="featured-title">${escapeHtml(featured.title)}</h2>
      <p>${escapeHtml(featured.summary)}</p>
      ${link(href(featured.path), 'Read the summary <span aria-hidden="true">↗</span>', 'button')}
    </div>
  </section>
  <section class="shell section blog-archive" aria-labelledby="blog-archive-title">
    <div class="section-intro"><h2 id="blog-archive-title">From the archive.</h2></div>
    <div class="blog-grid">${archive.map(post => `<article class="blog-card">
      <p class="post-meta">${escapeHtml(post.topic)} · ${postDate(post.date)}</p>
      <h3>${link(href(post.path), escapeHtml(post.title), 'post-title')}</h3>
      <p>${escapeHtml(post.summary)}</p>
    </article>`).join('')}</div>
  </section>`;
}

function blogArticle({ href, asset, preview }, post) {
  const [relatedPage, relatedLabel, fragment = ''] = post.related;
  return `<article>
    <header class="article-heading"><div class="shell article-heading-inner">
      ${link(href('blog'), '<span aria-hidden="true">‹</span> All blog posts')}
      <p class="post-meta">${escapeHtml(post.topic)} · ${postDate(post.date)}</p>
      <h1>${escapeHtml(post.title)}</h1><p>${escapeHtml(post.summary)}</p>
    </div></header>
    <div class="shell article-content${post.image ? ' article-content-with-image' : ''}">
      ${post.image ? postImage(asset, post.image, 'post-photo', 'fetchpriority="high"') : ''}
      <div class="post-body">
        ${eyebrow('Archive summary')}
        ${post.paragraphs.map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('')}
        <div class="post-links actions">${link(href(relatedPage) + fragment, escapeHtml(relatedLabel))}
        ${preview ? link(`https://www.oakcitymassagetherapy.com${post.path}`, 'Read the original Squarespace post') : ''}</div>
      </div>
    </div>
  </article>`;
}

function careersPage({ href, asset }) {
  const application = `mailto:${inbox}?subject=${encodeURIComponent('Massage therapist résumé')}`;
  return `<section class="editorial-hero careers-hero" aria-labelledby="careers-title">
    <div class="editorial-hero-copy">
      ${eyebrow('Careers at Oak City')}
      <h1 id="careers-title">Practice with <em>Oak City.</em></h1>
      <p>We welcome résumés from massage therapists interested in joining our Cary and Raleigh practice.</p>
      <div class="actions">${link(application, 'Email your résumé <span aria-hidden="true">↗</span>', 'button')}${link(href('therapists'), 'Meet our therapists')}</div>
    </div>
    <figure class="editorial-hero-image">
      <img src="${asset('images/treatment-room.webp')}" alt="Oak City Massage’s Raleigh treatment room" width="1500" height="1125" fetchpriority="high">
    </figure>
  </section>
  <section class="section shell careers-details" aria-labelledby="apply-title">
    <div>${eyebrow('How to apply')}<h2 id="apply-title">Introduce yourself.</h2>
      <p>Send a résumé and a brief note about your massage experience, the techniques you use, and the kind of work you’d like to do next.</p>
    </div>
    <aside class="careers-contact" aria-labelledby="careers-contact-title">
      <h3 id="careers-contact-title">Get in touch</h3>
      <p>Call if you have questions about working with us.</p>
      ${link(`tel:${phoneNumber}`, phone)}
      ${link(`mailto:${inbox}`, inbox)}
    </aside>
  </section>`;
}

function productList({ id, title, items }) {
  return `<section class="catalog-group" aria-labelledby="${id}">
    <h3 id="${id}">${escapeHtml(title)}</h3>
    <table class="catalog-table" aria-labelledby="${id}" aria-describedby="tax-note">
      <thead><tr><th scope="col">Product</th><th scope="col">Price</th></tr></thead>
      <tbody>${items.map(item => `<tr>
        <th scope="row">${escapeHtml(item.name)}${item.size ? `<span>${escapeHtml(item.size)}</span>` : ''}</th>
        <td>${productPrice.format(item.price / 100)}</td>
      </tr>`).join('')}</tbody>
    </table>
  </section>`;
}

function earthleyPage({ href, asset }) {
  return `<section class="editorial-hero editorial-hero-dark earthley-hero" aria-labelledby="earthley-title">
    <div class="editorial-hero-copy">
      ${eyebrow('In-office pickup')}
      <h1 id="earthley-title">Earthley <em>Wellness.</em></h1>
      <p>Browse the Earthley products we carry and call to confirm stock and schedule pickup at Oak City Massage.</p>
      <div class="actions">${link('#catalog', 'Browse products <span aria-hidden="true">↓</span>', 'button button-light')}${link(`tel:${phoneNumber}`, `Call ${phone}`)}</div>
    </div>
    <figure class="editorial-hero-image">
      <img src="${asset('images/earthley-editorial.webp')}" alt="" width="1536" height="1024" fetchpriority="high">
    </figure>
  </section>
  <section class="shell section product-catalog" id="catalog" aria-labelledby="catalog-title">
    <div class="section-intro"><h2 id="catalog-title">Product catalog.</h2><p id="tax-note">Prices are before tax. Call to confirm current pricing and availability.</p></div>
    <nav class="catalog-nav" aria-label="Product categories">
      ${earthleyCatalog.map(group => link(`#${group.id}`, escapeHtml(group.title))).join('')}
    </nav>
    <div class="catalog-grid">${earthleyCatalog.map(productList).join('')}</div>
  </section>
  <section class="booking-panel" aria-labelledby="pickup-title"><div class="shell booking-panel-inner">
    <div><h2 id="pickup-title">Arrange pickup.</h2><p>Call before you stop by. We’ll set your items aside and confirm which office to visit.</p></div>
    <div class="actions">${link(`tel:${phoneNumber}`, `Call ${phone}`, 'button button-light')}${link(href('locations'), 'Find an office')}</div>
  </div></section>`;
}

export const pages = [
  { key: 'home', title: 'Oak City Massage Therapy | Cary & Raleigh, NC', description: 'Custom therapeutic, sports, relaxation, and prenatal massage by appointment in Cary and Raleigh, North Carolina.', render: home },
  { key: 'services', title: 'Massage Services & Rates | Oak City Massage Therapy', description: 'Explore 30-, 60-, and 90-minute custom massage, prenatal massage, warm bamboo massage, packages, and gift cards in Cary and Raleigh.', render: servicesPage },
  { key: 'visit', title: 'Your First Visit | Oak City Massage Therapy', description: 'Learn what to expect at your first massage appointment and how to prepare for your visit in Cary or Raleigh.', render: firstVisitPage },
  { key: 'therapists', title: 'Meet Alicia & Alanna | Oak City Massage Therapy', description: 'Meet licensed massage therapists Alicia McIntyre and Alanna Harley at Oak City Massage Therapy.', render: therapistsPage },
  { key: 'locations', title: 'Cary & Raleigh Office Locations | Oak City Massage Therapy', description: 'Find addresses, hours, and directions for Oak City Massage Therapy in Cary and Raleigh, NC.', render: locationsPage },
  ...offices.map(office => ({
    key: office.id,
    title: `${office.name} Massage Therapy | Oak City Massage`,
    description: `Request a massage in ${office.city} at ${office.street} See office hours, directions, and therapists at this location.`,
    render: context => officePage(context, office),
  })),
  { key: 'appointments', title: 'Request an Appointment | Oak City Massage Therapy', description: 'Request a massage in Cary or Raleigh by sharing your preferred office, availability, and contact details.', render: appointmentsPage },
  { key: 'blog', title: 'Massage & Wellness Blog | Oak City Massage Therapy', description: 'Read Oak City Massage practice updates, therapist spotlights, and notes on massage.', render: blogPage },
  { key: 'careers', title: 'Careers | Oak City Massage Therapy', description: 'Get in touch about working as a massage therapist at Oak City Massage Therapy.', render: careersPage },
  { key: 'earthley', title: 'Earthley Wellness Products | Oak City Massage Therapy', description: 'Ask about Earthley Wellness products and arrange pickup with Oak City Massage Therapy.', render: earthleyPage },
  ...blogPosts.map(post => ({
    key: post.path,
    path: post.path,
    title: `${post.title} | Oak City Massage Blog`,
    description: post.summary,
    render: context => blogArticle(context, post),
  })),
].map(page => {
  const path = page.path ?? paths[page.key];
  const file = path === '/' ? 'index.html' : `${path.slice(1).replaceAll('/', '-')}.html`;
  return { ...page, path, file };
});

const pagesByKey = new Map(pages.map(page => [page.key, page]));

export function renderPage(page, { preview = false, search = new URLSearchParams() } = {}) {
  const href = key => pagesByKey.get(key)[preview ? 'file' : 'path'];
  const asset = name => preview ? name : `/${name}`;
  const book = entries => `${href('appointments')}?${new URLSearchParams(entries)}`;
  return layout(page, href, asset, page.render({ href, asset, book, search, preview }));
}
