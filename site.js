const navigation = document.querySelector('#site-nav');
const menu = document.querySelector('.menu');
const header = menu.closest('.header');
const compactHeader = window.matchMedia('(max-width: 70rem)');

function setMenu(open) {
  menu.hidden = !compactHeader.matches;
  menu.setAttribute('aria-expanded', String(open));
  navigation.dataset.collapsed = String(compactHeader.matches && !open);
}

function menuIsOpen() {
  return menu.getAttribute('aria-expanded') === 'true';
}

header.dataset.menuReady = '';
setMenu(false);
compactHeader.addEventListener('change', () => setMenu(false));
menu.addEventListener('click', () => setMenu(!menuIsOpen()));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('click', event => {
  if (menuIsOpen() && !header.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuIsOpen()) {
    setMenu(false);
    menu.focus();
  }
});

function openLinkedDetail() {
  const detail = document.getElementById(window.location.hash.slice(1));
  if (detail instanceof HTMLDetailsElement) detail.open = true;
}

openLinkedDetail();
window.addEventListener('hashchange', openLinkedDetail);

function enhanceAppointmentForm(form) {
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('.form-status');
  const emailFallback = form.querySelector('.email-fallback');

  const review = document.body.hasAttribute('data-review');
  if (review || window.location.protocol === 'file:') {
    const search = new URLSearchParams(window.location.search);
    for (const name of ['location', 'session']) {
      const select = form.elements.namedItem(name);
      const option = Array.from(select.options).find(choice => choice.dataset.key === search.get(name));
      if (option) select.value = option.value;
    }
  }

  function setStatus(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
    status.hidden = !message;
    emailFallback.hidden = true;
  }

  function showEmailDraft(request) {
    const body = [
      'Hi Oak City Massage, I’d like to request an appointment.',
      '',
      'Name: ' + request.get('name'),
      'Phone: ' + (request.get('phone') || '—'),
      'Email: ' + (request.get('email') || '—'),
      'Preferred office: ' + request.get('location'),
      'Preferred days and times: ' + request.get('availability'),
      'Session: ' + (request.get('session') || 'Help me choose'),
    ].join('\n');

    emailFallback.href = 'mailto:' + form.dataset.inbox + '?subject=' +
      encodeURIComponent('Appointment request') + '&body=' + encodeURIComponent(body);
    emailFallback.hidden = false;
  }

  form.addEventListener('input', () => setStatus(''));
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const request = new URLSearchParams(new FormData(form));

    if (!request.get('email').trim() && !request.get('phone').trim()) {
      setStatus('Enter a phone number or email so we can get back to you.', true);
      form.elements.phone.focus();
      return;
    }

    if (review) {
      setStatus('Review complete. Appointment requests are disabled on this preview.');
      return;
    }

    if (window.location.protocol === 'file:') {
      setStatus('This local preview can prepare an email draft. Run the site server to test online delivery.');
      showEmailDraft(request);
      return;
    }

    submit.disabled = true;
    setStatus('Sending your request…');

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: request,
      });
      const result = await response.json();

      if (response.ok) {
        form.reset();
        setStatus(result.message);
        return;
      }

      setStatus(result.message, true);
      if (response.status === 503) showEmailDraft(request);
    } catch {
      setStatus('We couldn’t confirm delivery. Please call or text us to check on your request.', true);
    } finally {
      submit.disabled = false;
    }
  });
}

const form = document.querySelector('.request-form');
if (form) enhanceAppointmentForm(form);
