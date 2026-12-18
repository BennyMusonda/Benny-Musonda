document.documentElement.classList.replace('no-js', 'js-enabled');

// Lightweight page loading indicator.
const preloader = document.getElementById('preloader');
const preloaderFill = document.querySelector('.preloader-fill');
const preloaderPercent = document.getElementById('preloaderPercent');

if (preloader) {
  document.body.classList.add('is-loading');
  const startTime = performance.now();
  const minimumDisplayTime = 3000;
  let progress = 0;

  const progressTimer = window.setInterval(() => {
    progress = Math.min(90, progress + Math.max(1, (90 - progress) * 0.12));
    if (preloaderFill) preloaderFill.style.width = `${progress}%`;
    if (preloaderPercent) preloaderPercent.textContent = `${Math.round(progress)}%`;
  }, 90);

  const hidePreloader = () => {
    const wait = Math.max(0, minimumDisplayTime - (performance.now() - startTime));

    window.setTimeout(() => {
      window.clearInterval(progressTimer);
      if (preloaderFill) preloaderFill.style.width = '100%';
      if (preloaderPercent) preloaderPercent.textContent = '100%';

      window.setTimeout(() => {
        preloader.classList.add('is-hidden');
        document.body.classList.remove('is-loading');
        window.setTimeout(() => preloader.remove(), 750);
      }, 140);
    }, wait);
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hidePreloader, { once: true });
  } else {
    hidePreloader();
  }
}

// Header navigation and scroll progress.
const header = document.querySelector('.site-header');
const menuToggle = document.getElementById('menuToggle');
const nav = document.getElementById('nav');
const progressBar = document.getElementById('pageProgress');

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;

  if (progressBar) progressBar.style.width = `${progress}%`;
  if (header) header.classList.toggle('scrolled', window.scrollY > 20);
}

window.addEventListener('scroll', updateScrollUI, { passive: true });
updateScrollUI();

if (menuToggle && nav) {
  const menuIcon = menuToggle.querySelector('i');

  const setMenuState = isOpen => {
    nav.classList.toggle('open', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    if (menuIcon) menuIcon.className = isOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars';
  };

  menuToggle.addEventListener('click', () => {
    setMenuState(!nav.classList.contains('open'));
  });

  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => setMenuState(false));
  });
}

// Reveal content as it enters the viewport and keep section navigation in sync.
const revealItems = document.querySelectorAll('.reveal');

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });

  revealItems.forEach(item => revealObserver.observe(item));
} else {
  revealItems.forEach(item => item.classList.add('visible'));
}

if (nav && 'IntersectionObserver' in window) {
  const sections = document.querySelectorAll('main section[id]');
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      nav.querySelectorAll('.nav-link').forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
      });
    });
  }, { rootMargin: '-35% 0px -55% 0px' });

  sections.forEach(section => sectionObserver.observe(section));
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// Shared Formspree submission and status handling for both enquiry forms.
function attachFormspreeSubmission(form, status, submitButton, successMessage) {
  if (!form || !status || !submitButton) return;

  const submitLabel = submitButton.querySelector('.submit-label');
  const submitIcon = submitButton.querySelector('i');
  if (!submitLabel || !submitIcon) return;

  form.addEventListener('submit', async event => {
    event.preventDefault();

    if (!form.reportValidity()) return;

    const originalLabel = submitLabel.textContent;
    const originalIconClass = submitIcon.className;
    submitButton.disabled = true;
    submitLabel.textContent = 'Sending…';
    submitIcon.className = 'fa-solid fa-spinner fa-spin';
    submitButton.setAttribute('aria-busy', 'true');
    status.hidden = true;
    status.className = 'form-status';
    status.querySelector('i').className = 'fa-solid';
    status.querySelector('span').textContent = '';

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { Accept: 'application/json' }
      });

      if (!response.ok) throw new Error('Formspree rejected the submission.');

      form.reset();
      status.classList.add('is-success');
      status.querySelector('i').classList.add('fa-circle-check');
      status.querySelector('span').textContent = successMessage;
      status.hidden = false;
    } catch (error) {
      status.classList.add('is-error');
      status.querySelector('i').classList.add('fa-circle-xmark');
      status.querySelector('span').textContent =
        'Message not delivered. Please try again or email bennymusonda92@gmail.com.';
      status.hidden = false;
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute('aria-busy');
      submitLabel.textContent = originalLabel;
      submitIcon.className = originalIconClass;
    }
  });
}

attachFormspreeSubmission(
  document.getElementById('contactForm'),
  document.getElementById('formStatus'),
  document.getElementById('submitButton'),
  'Message delivered. Thanks for reaching out — I’ll be in touch.'
);

attachFormspreeSubmission(
  document.getElementById('projectInquiryForm'),
  document.getElementById('projectFormStatus'),
  document.getElementById('projectSubmitButton'),
  'Project inquiry delivered. I’ll be in touch to discuss the scope and next steps.'
);

// Native dialog handles focus containment and Escape-to-close behavior.
const projectInquiryDialog = document.getElementById('projectInquiryDialog');
const openProjectInquiry = document.getElementById('openProjectInquiry');
const closeProjectInquiry = document.getElementById('closeProjectInquiry');
if (projectInquiryDialog && openProjectInquiry && closeProjectInquiry) {
  openProjectInquiry.addEventListener(
    'click',
    () => projectInquiryDialog.showModal()
  );
  closeProjectInquiry.addEventListener(
    'click',
    () => projectInquiryDialog.close()
  );
  projectInquiryDialog.addEventListener('click', event => {
    if (event.target === projectInquiryDialog) projectInquiryDialog.close();
  });
}

// Lipila mobile money collection and status lookup.
const supportPaymentDialog = document.getElementById('supportPaymentDialog');
const openSupportPayments = document.getElementById('openSupportPayments');
const closeSupportPayments = document.getElementById('closeSupportPayments');
const supportPaymentForm = document.getElementById('supportPaymentForm');

// Automatic Zambian mobile money network detection.

const supportPhone = document.getElementById('supportPhone');
const networkIndicator = document.getElementById('networkIndicator');

if (supportPhone && networkIndicator) {

  supportPhone.addEventListener('input', () => {

    const phone = supportPhone.value.replace(/\D/g, '');

    // Clear previous network colours.
    supportPhone.classList.remove(
      'airtel-network',
      'mtn-network',
      'zamtel-network'
    );

    networkIndicator.className = 'network-indicator';

    const networkName = networkIndicator.querySelector('.network-name');

    // Support both local numbers and +260 international format.
    let localNumber = phone;

    if (localNumber.startsWith('260')) {
      localNumber = localNumber.slice(3);
    }

    const prefix = localNumber.substring(0, 3);

    const airtelPrefixes = ['097', '077', '057'];
    const mtnPrefixes = ['096', '076', '056'];
    const zamtelPrefixes = ['095', '075', '055'];

    if (airtelPrefixes.includes(prefix)) {

      supportPhone.classList.add('airtel-network');
      networkIndicator.classList.add('airtel-network');

      networkName.textContent = 'Airtel Money detected';

    } else if (mtnPrefixes.includes(prefix)) {

      supportPhone.classList.add('mtn-network');
      networkIndicator.classList.add('mtn-network');

      networkName.textContent = 'MTN MoMo detected';

    } else if (zamtelPrefixes.includes(prefix)) {

      supportPhone.classList.add('zamtel-network');
      networkIndicator.classList.add('zamtel-network');

      networkName.textContent = 'Zamtel Kwacha detected';

    } else if (phone.length >= 3) {

      networkIndicator.classList.add('invalid-network');

      networkName.textContent = 'Unrecognised network prefix';

    } else {

      networkName.textContent = 'Enter your mobile number';

    }

  });

}
const supportPaymentStatus = document.getElementById('supportPaymentStatus');
const supportPaymentSubmit = document.getElementById('supportPaymentSubmit');
const checkSupportPaymentStatus = document.getElementById('checkSupportPaymentStatus');
const paymentApiBase = document.querySelector('meta[name="api-base-url"]')?.content || window.location.origin;
let activePaymentReference = sessionStorage.getItem('pendingLipilaPayment') || '';

function showSupportPaymentStatus(message, kind) {
  const icon = supportPaymentStatus?.querySelector('i');
  const text = supportPaymentStatus?.querySelector('span');
  if (!supportPaymentStatus || !icon || !text) return;
  supportPaymentStatus.className = `form-status is-${kind}`;
  icon.className = `fa-solid ${kind === 'success' ? 'fa-circle-check' : kind === 'error' ? 'fa-circle-xmark' : 'fa-circle-info'}`;
  text.textContent = message;
  supportPaymentStatus.hidden = false;
}

async function checkCurrentSupportPayment() {
  if (!activePaymentReference || !checkSupportPaymentStatus) return;
  checkSupportPaymentStatus.disabled = true;
  checkSupportPaymentStatus.textContent = 'Checking…';
  try {
    const response = await fetch(
      `${paymentApiBase}/api/payments/mobile-money/${encodeURIComponent(activePaymentReference)}/status`,
      { headers: { Accept: 'application/json' } }
    );
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Payment status is unavailable.');

    const status = String(data.status || 'Pending').toLowerCase();
    if (status === 'successful' || status === 'success' || status === 'completed') {
      showSupportPaymentStatus('Payment received. Thank you for supporting my work.', 'success');
      checkSupportPaymentStatus.hidden = true;
      supportPaymentSubmit.disabled = false;
      activePaymentReference = '';
      sessionStorage.removeItem('pendingLipilaPayment');
    } else if (status === 'failed' || status === 'cancelled') {
      showSupportPaymentStatus(data.message || 'The payment was not completed. You can try again.', 'error');
      checkSupportPaymentStatus.hidden = true;
      supportPaymentSubmit.disabled = false;
      activePaymentReference = '';
      sessionStorage.removeItem('pendingLipilaPayment');
    } else {
      showSupportPaymentStatus('Still waiting for approval on your phone. Approve the prompt, then check again.', 'info');
    }
  } catch (error) {
    showSupportPaymentStatus(error.message || 'Could not check payment status. Try again shortly.', 'error');
  } finally {
    checkSupportPaymentStatus.disabled = false;
    checkSupportPaymentStatus.textContent = 'Check payment status';
  }
}

if (supportPaymentForm && supportPaymentStatus && supportPaymentSubmit) {
  if (activePaymentReference) {
    supportPaymentSubmit.disabled = true;
    checkSupportPaymentStatus.hidden = false;
    showSupportPaymentStatus('A payment request is awaiting confirmation. Check its status before starting another payment.', 'info');
  }

  supportPaymentForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!supportPaymentForm.reportValidity()) return;

    const submitLabel = supportPaymentSubmit.querySelector('.submit-label');
    const originalLabel = submitLabel?.textContent || 'Send payment request';
    supportPaymentSubmit.disabled = true;
    if (submitLabel) submitLabel.textContent = 'Sending…';
    supportPaymentStatus.hidden = true;
    checkSupportPaymentStatus.hidden = true;

    try {
      const formData = new FormData(supportPaymentForm);
      const response = await fetch(`${paymentApiBase}/api/payments/mobile-money`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          phone: formData.get('phone'),
          amount: formData.get('amount'),
          narration: formData.get('narration'),
          email: formData.get('email') || undefined
        })
      });
      const data = await response.json();
      if (!response.ok && response.status !== 202) throw new Error(data.error || 'Could not start the payment.');

      activePaymentReference = data.referenceId;
      sessionStorage.setItem('pendingLipilaPayment', activePaymentReference);
      supportPaymentForm.reset();
      if (String(data.status).toLowerCase() === 'successful') {
        showSupportPaymentStatus('Payment received. Thank you for supporting my work.', 'success');
        supportPaymentSubmit.disabled = false;
        activePaymentReference = '';
        sessionStorage.removeItem('pendingLipilaPayment');
      } else if (String(data.status).toLowerCase() === 'failed') {
        showSupportPaymentStatus(data.message || 'The payment was not completed. You can try again.', 'error');
        supportPaymentSubmit.disabled = false;
        activePaymentReference = '';
        sessionStorage.removeItem('pendingLipilaPayment');
      } else {
        showSupportPaymentStatus(data.message || 'Payment request sent. Check your phone for the approval prompt.', 'info');
        checkSupportPaymentStatus.hidden = false;
      }
    } catch (error) {
      showSupportPaymentStatus(error.message || 'Payment service is unavailable. Please try again.', 'error');
      supportPaymentSubmit.disabled = false;
    } finally {
      if (submitLabel) submitLabel.textContent = originalLabel;
    }
  });
}

checkSupportPaymentStatus?.addEventListener('click', checkCurrentSupportPayment);

if (supportPaymentDialog && openSupportPayments && closeSupportPayments) {
  openSupportPayments.addEventListener(
    'click',
    () => supportPaymentDialog.showModal()
  );
  closeSupportPayments.addEventListener(
    'click',
    () => supportPaymentDialog.close()
  );
  supportPaymentDialog.addEventListener('click', event => {
    if (event.target === supportPaymentDialog) supportPaymentDialog.close();
  });
}

// Accessible project category filtering.
const projectFilters = document.querySelectorAll('.project-filter');
const projectCards = document.querySelectorAll('.project-card[data-category]');

projectFilters.forEach(filter => {
  filter.addEventListener('click', () => {
    const category = filter.dataset.filter;

    projectFilters.forEach(button => {
      const selected = button === filter;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });

    projectCards.forEach(card => {
      const visible = category === 'all' || card.dataset.category === category;
      card.hidden = !visible;
      if (visible) card.classList.add('visible');
    });
  });
});
