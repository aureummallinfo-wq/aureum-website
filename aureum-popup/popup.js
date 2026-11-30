(function aureumLeadPopupBootstrap(window, document) {
  'use strict';

  if (window.__AUREUM_LEAD_POPUP_LOADED__) return;
  window.__AUREUM_LEAD_POPUP_LOADED__ = true;

  var currentScript = document.currentScript;
  var scriptData = currentScript && currentScript.dataset ? currentScript.dataset : {};
  var externalConfig = window.AureumLeadPopupConfig || {};

  var DEFAULT_TEXT = {
    eyebrow: 'Aureum Mall & Residences',
    visualTitle: 'A private route to your next investment.',
    visualSubtitle: 'Speak with an Aureum advisor for current availability, pricing and payment-plan guidance.',
    benefitPricing: 'Private pricing guidance',
    benefitPlans: 'Payment-plan consultation',
    benefitAvailability: 'Current unit availability',
    location: 'Bahria Town Ring Road Interchange, Lahore',
    title: 'Book Your Free Consultation',
    subtitle: 'Tell us what you are looking for and our investment team will guide you personally.',
    fullName: 'Full Name',
    phone: 'Phone Number',
    email: 'Email',
    city: 'City',
    interest: 'Interest',
    budget: 'Budget Range',
    message: 'Message / Remarks',
    fullNamePlaceholder: 'Enter your full name',
    phonePlaceholder: '+92 3XX XXXXXXX',
    emailPlaceholder: 'name@example.com',
    selectCity: 'Select your city',
    selectInterest: 'Select your interest',
    selectBudget: 'Select your budget',
    messagePlaceholder: 'Any specific requirement?',
    optional: 'Optional',
    submit: 'Book Your Free Consultation',
    submitting: 'Sending your request',
    trust: 'Your information is 100% secure. We respect your privacy.',
    close: 'Close consultation form',
    required: 'This field is required.',
    invalidName: 'Please enter at least 2 characters.',
    invalidPhone: 'Enter a valid Pakistani mobile number (+92 or 03XX).',
    invalidEmail: 'Please enter a valid email address.',
    messageTooLong: 'Please keep your message within 300 characters.',
    submitError: 'We could not send your request. Please try again or contact our sales team.',
    thankYouTitle: 'Thank you!',
    thankYou: 'Thank you! Our investment advisor will contact you within 2 hours.',
    thankYouNote: 'Your consultation request has been securely received.'
  };

  function positiveNumber(value, fallback) {
    var parsed = Number(value);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : fallback;
  }

  var config = {
    apiEndpoint: scriptData.apiEndpoint || externalConfig.apiEndpoint || '/api/leads',
    logoUrl: scriptData.logoUrl || externalConfig.logoUrl || '/assets/aureum/logo-1.png',
    triggerDelay: positiveNumber(scriptData.triggerDelay || externalConfig.triggerDelay, 5000),
    cooldownHours: positiveNumber(scriptData.cooldownHours || externalConfig.cooldownHours, 24),
    direction: scriptData.direction || externalConfig.direction || 'ltr',
    disableAutoOpen: scriptData.disableAutoOpen === 'true' || externalConfig.disableAutoOpen === true,
    text: Object.assign({}, DEFAULT_TEXT, externalConfig.text || {})
  };

  var STORAGE_KEY = 'aureumLeadPopupDismissedAt';
  var ROOT_ID = 'aureum-lead-popup';
  var STYLE_ID = 'aureum-lead-popup-styles';
  var cities = ['Lahore', 'Islamabad', 'Karachi', 'Faisalabad', 'Other'];
  var interests = ['Residential Unit', 'Commercial Shop', 'Investment (1 CR+)', 'Office Space', 'Food Court Space'];
  var budgets = ['50 Lac - 1 Crore', '1 - 2 Crore', '2 - 5 Crore', '5 Crore+'];
  var state = {
    isOpen: false,
    submitted: false,
    startedAt: 0,
    lastFocus: null,
    timer: null,
    successTimer: null
  };
  var elements = {};

  var STYLES = [
    '#aureum-lead-popup{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;font-family:Manrope,Inter,Segoe UI,Arial,sans-serif;font-size:16px;color:#1a1a2e;line-height:1.45;isolation:isolate}',
    '#aureum-lead-popup[hidden]{display:none!important}',
    '#aureum-lead-popup *{box-sizing:border-box}',
    '#aureum-lead-popup button,#aureum-lead-popup input,#aureum-lead-popup select,#aureum-lead-popup textarea{font:inherit}',
    '.aureum-lp-overlay{position:absolute;inset:0;background:rgba(7,8,18,.82);backdrop-filter:blur(12px) saturate(.82);-webkit-backdrop-filter:blur(12px) saturate(.82);opacity:0;transition:opacity .32s ease}',
    '.aureum-lp-dialog{position:relative;z-index:1;display:grid;grid-template-columns:minmax(300px,.84fr) minmax(540px,1.46fr);width:min(100%,1040px);max-height:calc(100dvh - 48px);overflow:hidden;border:1px solid rgba(200,169,81,.62);border-radius:16px;background:#fbfaf7;box-shadow:0 38px 110px rgba(0,0,0,.48),0 0 0 1px rgba(255,255,255,.06);opacity:0;transform:translateY(24px) scale(.985);transition:opacity .32s ease,transform .42s cubic-bezier(.16,1,.3,1)}',
    '#aureum-lead-popup.aureum-lp-open .aureum-lp-overlay{opacity:1}',
    '#aureum-lead-popup.aureum-lp-open .aureum-lp-dialog{opacity:1;transform:translateY(0) scale(1)}',
    '.aureum-lp-visual{position:relative;display:flex;min-height:100%;flex-direction:column;justify-content:space-between;overflow:hidden;padding:36px 32px;color:#fff;background:radial-gradient(circle at 78% 8%,rgba(200,169,81,.16),transparent 30%),linear-gradient(145deg,#0c1024 0%,#171a34 56%,#232643 100%)}',
    '.aureum-lp-visual:before,.aureum-lp-visual:after{position:absolute;content:"";border:1px solid rgba(200,169,81,.24);border-radius:50%;pointer-events:none}',
    '.aureum-lp-visual:before{top:-90px;right:-95px;width:250px;height:250px}',
    '.aureum-lp-visual:after{right:-42px;bottom:-54px;width:145px;height:145px}',
    '.aureum-lp-gold-line{position:absolute;top:0;left:0;width:3px;height:100%;background:linear-gradient(180deg,transparent,#c8a951 18%,#e0c878 50%,#c8a951 82%,transparent)}',
    '.aureum-lp-logo-shell{position:relative;z-index:1;width:160px;height:96px;overflow:hidden}',
    '.aureum-lp-logo{position:absolute;top:-22px;left:3px;display:block;width:148px;height:148px;object-fit:contain;filter:brightness(0) invert(1) drop-shadow(0 8px 24px rgba(0,0,0,.18));opacity:.96}',
    '.aureum-lp-visual-copy{position:relative;z-index:1;margin:50px 0 38px}',
    '.aureum-lp-eyebrow{margin:0 0 13px;color:#d9bd6d;font-size:.76rem;font-weight:800;letter-spacing:.16em;text-transform:uppercase}',
    '.aureum-lp-visual h2{max-width:11ch;margin:0;color:#fff;font-family:Georgia,Times New Roman,serif;font-size:clamp(2rem,3.1vw,3.25rem);font-weight:400;line-height:.98;letter-spacing:-.04em}',
    '.aureum-lp-visual-subtitle{max-width:30ch;margin:20px 0 0;color:rgba(255,255,255,.72);font-size:.95rem;line-height:1.65}',
    '.aureum-lp-benefits{position:relative;z-index:1;display:grid;gap:10px;margin:0;padding:0;list-style:none}',
    '.aureum-lp-benefits li{display:flex;align-items:center;gap:10px;color:rgba(255,255,255,.84);font-size:.875rem}',
    '.aureum-lp-benefits li:before{width:7px;height:7px;flex:0 0 7px;border:1px solid #c8a951;content:"";transform:rotate(45deg)}',
    '.aureum-lp-location{position:relative;z-index:1;margin:28px 0 0;padding-top:18px;border-top:1px solid rgba(255,255,255,.13);color:rgba(255,255,255,.56);font-size:.75rem;letter-spacing:.04em}',
    '.aureum-lp-form-panel{position:relative;overflow:auto;padding:36px 40px 30px;background:linear-gradient(180deg,#fff 0%,#fbfaf7 100%);overscroll-behavior:contain;scrollbar-color:rgba(200,169,81,.55) transparent;scrollbar-width:thin}',
    '.aureum-lp-form-panel::-webkit-scrollbar{width:7px}.aureum-lp-form-panel::-webkit-scrollbar-thumb{border-radius:99px;background:rgba(200,169,81,.48)}',
    '.aureum-lp-close{position:absolute;z-index:3;top:18px;right:19px;display:grid;width:42px;height:42px;place-items:center;padding:0;border:1px solid rgba(26,26,46,.14);border-radius:50%;color:#1a1a2e;background:rgba(255,255,255,.9);box-shadow:0 8px 22px rgba(22,23,43,.08);cursor:pointer;transition:border-color .18s ease,color .18s ease,transform .18s ease,box-shadow .18s ease}',
    '.aureum-lp-close:hover,.aureum-lp-close:focus-visible{border-color:#c8a951;color:#9b7c25;transform:rotate(6deg);outline:none}',
    '.aureum-lp-close svg{width:18px;height:18px}',
    '.aureum-lp-form-header{padding-right:48px}',
    '.aureum-lp-form-kicker{margin:0 0 8px;color:#9b7c25;font-size:.75rem;font-weight:800;letter-spacing:.17em;text-transform:uppercase}',
    '.aureum-lp-form-header h2{margin:0;color:#1a1a2e;font-family:Georgia,Times New Roman,serif;font-size:clamp(2rem,3vw,2.8rem);font-weight:400;line-height:1.04;letter-spacing:-.038em}',
    '.aureum-lp-form-header p:last-child{max-width:60ch;margin:11px 0 0;color:#626274;font-size:1rem;line-height:1.55}',
    '.aureum-lp-form{margin-top:24px}',
    '.aureum-lp-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px 16px}',
    '.aureum-lp-field{min-width:0}',
    '.aureum-lp-field-full{grid-column:1/-1}',
    '.aureum-lp-label{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 0 7px;color:#27273b;font-size:.875rem;font-weight:750}',
    '.aureum-lp-label small{color:#858592;font-size:.75rem;font-weight:500}',
    '.aureum-lp-required{color:#a47f18}',
    '.aureum-lp-input,.aureum-lp-select,.aureum-lp-textarea{display:block;width:100%;border:1px solid #d7d5cf;border-radius:8px;color:#1a1a2e;background:#fff;box-shadow:0 1px 0 rgba(26,26,46,.025);transition:border-color .16s ease,box-shadow .16s ease,background .16s ease}',
    '.aureum-lp-input:hover,.aureum-lp-select:hover,.aureum-lp-textarea:hover{border-color:#bbb6a7}',
    '.aureum-lp-input,.aureum-lp-select{height:49px;padding:0 14px;font-size:.9rem}',
    '.aureum-lp-select{padding-right:38px;appearance:none;-webkit-appearance:none;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'12\' height=\'8\' viewBox=\'0 0 12 8\'%3E%3Cpath fill=\'none\' stroke=\'%23656576\' stroke-width=\'1.5\' d=\'m1 1 5 5 5-5\'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center}',
    '.aureum-lp-textarea{min-height:78px;resize:vertical;padding:12px 14px;font-size:.9rem;line-height:1.45}',
    '.aureum-lp-input::placeholder,.aureum-lp-textarea::placeholder{color:#9898a4}',
    '.aureum-lp-input:focus,.aureum-lp-select:focus,.aureum-lp-textarea:focus{border-color:#b79537;box-shadow:0 0 0 3px rgba(200,169,81,.16);outline:none}',
    '.aureum-lp-input[aria-invalid="true"],.aureum-lp-select[aria-invalid="true"],.aureum-lp-textarea[aria-invalid="true"]{border-color:#b42318;box-shadow:0 0 0 2px rgba(180,35,24,.08)}',
    '.aureum-lp-error{min-height:17px;margin:4px 0 0;color:#b42318;font-size:.75rem;line-height:1.3}',
    '.aureum-lp-message-meta{display:flex;align-items:center;justify-content:space-between;gap:10px}',
    '.aureum-lp-count{margin:4px 0 0;color:#8a8a98;font-size:.7rem;text-align:right}',
    '.aureum-lp-honeypot{position:absolute!important;left:-10000px!important;width:1px!important;height:1px!important;overflow:hidden!important;opacity:0!important;pointer-events:none!important}',
    '.aureum-lp-form-error{display:none;margin:13px 0 0;padding:11px 13px;border-left:3px solid #b42318;border-radius:4px;color:#8f1d14;background:#fff2f0;font-size:.8125rem}',
    '.aureum-lp-form-error.aureum-lp-visible{display:block}',
    '.aureum-lp-submit{position:relative;display:flex;width:100%;min-height:54px;align-items:center;justify-content:center;gap:10px;margin-top:16px;overflow:hidden;padding:12px 20px;border:1px solid #c8a951;border-radius:8px;color:#fff;background:linear-gradient(135deg,#17182d 0%,#242640 100%);box-shadow:0 10px 24px rgba(26,26,46,.16);cursor:pointer;font-size:.9rem;font-weight:800;letter-spacing:.025em;transition:background .18s ease,border-color .18s ease,transform .18s ease,box-shadow .18s ease}',
    '.aureum-lp-submit:hover,.aureum-lp-submit:focus-visible{border-color:#d7ba67;background:linear-gradient(135deg,#23253f 0%,#303353 100%);box-shadow:0 13px 28px rgba(26,26,46,.22);transform:translateY(-1px);outline:none}',
    '.aureum-lp-submit:disabled{cursor:wait;opacity:.82;transform:none}',
    '.aureum-lp-spinner{display:none;width:18px;height:18px;border:2px solid rgba(255,255,255,.35);border-top-color:#fff;border-radius:50%;animation:aureum-lp-spin .7s linear infinite}',
    '.aureum-lp-submit.aureum-lp-loading .aureum-lp-spinner{display:block}',
    '.aureum-lp-trust{display:flex;align-items:center;justify-content:center;gap:7px;margin:11px 0 0;color:#747482;font-size:.75rem;text-align:center}',
    '.aureum-lp-trust svg{width:13px;height:13px;flex:0 0 13px;color:#9b7c25}',
    '.aureum-lp-success{display:grid;min-height:540px;place-items:center;padding:34px;text-align:center}',
    '.aureum-lp-success[hidden]{display:none}',
    '.aureum-lp-success-icon{display:grid;width:70px;height:70px;margin:0 auto 23px;place-items:center;border:1px solid #c8a951;border-radius:50%;color:#1a1a2e;background:#faf7ed}',
    '.aureum-lp-success-icon svg{width:31px;height:31px}',
    '.aureum-lp-success h2{margin:0;color:#1a1a2e;font-family:Georgia,Times New Roman,serif;font-size:2.5rem;font-weight:400}',
    '.aureum-lp-success p{max-width:38ch;margin:13px auto 0;color:#555566;font-size:1rem;line-height:1.65}',
    '.aureum-lp-success p:last-child{color:#858591;font-size:.78rem}',
    'body.aureum-lp-body-locked{overflow:hidden!important}',
    '[dir="rtl"] .aureum-lp-close{right:auto;left:18px}',
    '[dir="rtl"] .aureum-lp-form-header{padding-right:0;padding-left:48px}',
    '[dir="rtl"] .aureum-lp-select{padding-right:13px;padding-left:38px;background-position:left 14px center}',
    '[dir="rtl"] .aureum-lp-error,[dir="rtl"] .aureum-lp-count{text-align:right}',
    '@keyframes aureum-lp-spin{to{transform:rotate(360deg)}}',
    '@media(max-width:760px){#aureum-lead-popup{display:block;padding:0}.aureum-lp-dialog{grid-template-columns:1fr;grid-template-rows:auto 1fr;width:100%;height:100dvh;max-height:none;border:0;border-radius:0;background:#fbfaf7}.aureum-lp-visual{min-height:164px;padding:17px 22px 18px}.aureum-lp-logo-shell{width:135px;height:84px}.aureum-lp-logo{top:-17px;left:2px;width:126px;height:126px}.aureum-lp-visual-copy{margin:7px 0 0}.aureum-lp-eyebrow{margin-bottom:5px;font-size:.69rem}.aureum-lp-visual h2{max-width:19ch;font-size:1.42rem;line-height:1.06}.aureum-lp-visual-subtitle,.aureum-lp-benefits,.aureum-lp-location{display:none}.aureum-lp-form-panel{z-index:2;margin-top:-12px;padding:29px 20px max(92px,calc(76px + env(safe-area-inset-bottom)));border-radius:18px 18px 0 0;background:#fbfaf7;-webkit-overflow-scrolling:touch}.aureum-lp-close{top:16px;right:17px;width:44px;height:44px;color:#fff;border-color:rgba(255,255,255,.32);background:rgba(19,21,42,.76);box-shadow:0 8px 24px rgba(0,0,0,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}[dir="rtl"] .aureum-lp-close{right:auto;left:17px}.aureum-lp-form-header{padding-right:0}.aureum-lp-form-header h2{font-size:1.95rem;line-height:1.08}.aureum-lp-form-header p:last-child{font-size:.94rem}.aureum-lp-grid{grid-template-columns:1fr;gap:10px}.aureum-lp-field-full{grid-column:auto}.aureum-lp-form{margin-top:21px}.aureum-lp-input,.aureum-lp-select{height:50px;font-size:1rem}.aureum-lp-textarea{min-height:86px;font-size:1rem}.aureum-lp-submit{min-height:56px;font-size:.94rem}.aureum-lp-success{min-height:calc(100dvh - 152px);padding:28px 18px}}',
    '@media(max-width:380px){.aureum-lp-form-panel{padding-right:16px;padding-left:16px}.aureum-lp-visual{padding-right:18px;padding-left:18px}.aureum-lp-form-header h2{font-size:1.8rem}}',
    '@media(prefers-reduced-motion:reduce){.aureum-lp-overlay,.aureum-lp-dialog,.aureum-lp-close,.aureum-lp-submit{transition:none}.aureum-lp-spinner{animation-duration:1.4s}}'
  ].join('');

  function escapeHtml(value) {
    return String(value).replace(/[&<>'"]/g, function replaceCharacter(character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character];
    });
  }

  function optionMarkup(items) {
    return items.map(function renderOption(item) {
      return '<option value="' + escapeHtml(item) + '">' + escapeHtml(item) + '</option>';
    }).join('');
  }

  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = STYLES;
    document.head.appendChild(style);
  }

  function render() {
    if (!document.body || document.getElementById(ROOT_ID)) return;
    injectStyles();
    var text = config.text;
    var root = document.createElement('div');
    root.id = ROOT_ID;
    root.hidden = true;
    root.dir = config.direction;
    root.innerHTML =
      '<div class="aureum-lp-overlay" data-aureum-close="overlay" aria-hidden="true"></div>' +
      '<section class="aureum-lp-dialog" role="dialog" aria-modal="true" aria-labelledby="aureum-lp-title" aria-describedby="aureum-lp-subtitle" tabindex="-1">' +
        '<aside class="aureum-lp-visual" aria-label="Aureum consultation benefits">' +
          '<span class="aureum-lp-gold-line" aria-hidden="true"></span>' +
          '<div class="aureum-lp-logo-shell"><img class="aureum-lp-logo" src="' + escapeHtml(config.logoUrl) + '" alt="Aureum Mall & Residences" width="158" height="158"></div>' +
          '<div class="aureum-lp-visual-copy"><p class="aureum-lp-eyebrow">' + escapeHtml(text.eyebrow) + '</p><h2>' + escapeHtml(text.visualTitle) + '</h2><p class="aureum-lp-visual-subtitle">' + escapeHtml(text.visualSubtitle) + '</p></div>' +
          '<div><ul class="aureum-lp-benefits"><li>' + escapeHtml(text.benefitPricing) + '</li><li>' + escapeHtml(text.benefitPlans) + '</li><li>' + escapeHtml(text.benefitAvailability) + '</li></ul><p class="aureum-lp-location">' + escapeHtml(text.location) + '</p></div>' +
        '</aside>' +
        '<div class="aureum-lp-form-panel">' +
          '<button class="aureum-lp-close" type="button" data-aureum-close="button" aria-label="' + escapeHtml(text.close) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>' +
          '<div class="aureum-lp-form-view">' +
            '<header class="aureum-lp-form-header"><p class="aureum-lp-form-kicker">Private consultation</p><h2 id="aureum-lp-title">' + escapeHtml(text.title) + '</h2><p id="aureum-lp-subtitle">' + escapeHtml(text.subtitle) + '</p></header>' +
            '<form class="aureum-lp-form" novalidate>' +
              '<div class="aureum-lp-grid">' +
                fieldMarkup('name', text.fullName, text.fullNamePlaceholder, 'text', true, 'name') +
                fieldMarkup('phone', text.phone, text.phonePlaceholder, 'tel', true, 'tel') +
                fieldMarkup('email', text.email, text.emailPlaceholder, 'email', false, 'email') +
                selectMarkup('city', text.city, text.selectCity, cities, true) +
                selectMarkup('interest', text.interest, text.selectInterest, interests, true) +
                selectMarkup('budget', text.budget, text.selectBudget, budgets, false) +
                '<div class="aureum-lp-field aureum-lp-field-full"><label class="aureum-lp-label" for="aureum-lp-message"><span>' + escapeHtml(text.message) + '</span><small>' + escapeHtml(text.optional) + '</small></label><textarea class="aureum-lp-textarea" id="aureum-lp-message" name="message" maxlength="300" placeholder="' + escapeHtml(text.messagePlaceholder) + '" aria-describedby="aureum-lp-message-error aureum-lp-message-count"></textarea><div class="aureum-lp-message-meta"><p class="aureum-lp-error" id="aureum-lp-message-error" data-error-for="message" aria-live="polite"></p><p class="aureum-lp-count" id="aureum-lp-message-count">0 / 300</p></div></div>' +
              '</div>' +
              '<div class="aureum-lp-honeypot" aria-hidden="true"><label for="aureum-lp-company">Company website</label><input id="aureum-lp-company" name="company" type="text" tabindex="-1" autocomplete="off"></div>' +
              '<p class="aureum-lp-form-error" role="alert"></p>' +
              '<button class="aureum-lp-submit" type="submit"><span class="aureum-lp-spinner" aria-hidden="true"></span><span class="aureum-lp-submit-label">' + escapeHtml(text.submit) + '</span></button>' +
              '<p class="aureum-lp-trust"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 6v5c0 4.4 2.8 8.4 7 10 4.2-1.6 7-5.6 7-10V6l-7-3Zm-3 9 2 2 4-5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg><span>' + escapeHtml(text.trust) + '</span></p>' +
            '</form>' +
          '</div>' +
          '<div class="aureum-lp-success" role="status" aria-live="polite" tabindex="-1" hidden><div><div class="aureum-lp-success-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2>' + escapeHtml(text.thankYouTitle) + '</h2><p>' + escapeHtml(text.thankYou) + '</p><p>' + escapeHtml(text.thankYouNote) + '</p></div></div>' +
        '</div>' +
      '</section>';
    document.body.appendChild(root);

    elements.root = root;
    elements.dialog = root.querySelector('.aureum-lp-dialog');
    elements.form = root.querySelector('.aureum-lp-form');
    elements.formView = root.querySelector('.aureum-lp-form-view');
    elements.success = root.querySelector('.aureum-lp-success');
    elements.submit = root.querySelector('.aureum-lp-submit');
    elements.submitLabel = root.querySelector('.aureum-lp-submit-label');
    elements.formError = root.querySelector('.aureum-lp-form-error');
    elements.message = root.querySelector('[name="message"]');
    elements.messageCount = root.querySelector('.aureum-lp-count');

    root.addEventListener('click', handleRootClick);
    root.addEventListener('keydown', handleDialogKeydown);
    elements.form.addEventListener('submit', handleSubmit);
    elements.form.addEventListener('blur', handleFieldBlur, true);
    elements.form.addEventListener('input', handleFieldInput);
    elements.form.addEventListener('change', handleFieldInput);
  }

  function fieldMarkup(name, label, placeholder, type, required, autocomplete) {
    var marker = required ? ' <span class="aureum-lp-required" aria-hidden="true">*</span>' : '';
    var optional = required ? '' : '<small>' + escapeHtml(config.text.optional) + '</small>';
    return '<div class="aureum-lp-field"><label class="aureum-lp-label" for="aureum-lp-' + name + '"><span>' + escapeHtml(label) + marker + '</span>' + optional + '</label><input class="aureum-lp-input" id="aureum-lp-' + name + '" name="' + name + '" type="' + type + '" placeholder="' + escapeHtml(placeholder) + '" autocomplete="' + autocomplete + '"' + (required ? ' required' : '') + ' aria-describedby="aureum-lp-' + name + '-error"><p class="aureum-lp-error" id="aureum-lp-' + name + '-error" data-error-for="' + name + '" aria-live="polite"></p></div>';
  }

  function selectMarkup(name, label, placeholder, items, required) {
    var marker = required ? ' <span class="aureum-lp-required" aria-hidden="true">*</span>' : '';
    var optional = required ? '' : '<small>' + escapeHtml(config.text.optional) + '</small>';
    return '<div class="aureum-lp-field"><label class="aureum-lp-label" for="aureum-lp-' + name + '"><span>' + escapeHtml(label) + marker + '</span>' + optional + '</label><select class="aureum-lp-select" id="aureum-lp-' + name + '" name="' + name + '"' + (required ? ' required' : '') + ' aria-describedby="aureum-lp-' + name + '-error"><option value="">' + escapeHtml(placeholder) + '</option>' + optionMarkup(items) + '</select><p class="aureum-lp-error" id="aureum-lp-' + name + '-error" data-error-for="' + name + '" aria-live="polite"></p></div>';
  }

  function getStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return null;
    }
  }

  function isInCooldown() {
    var storage = getStorage();
    if (!storage) return false;
    var dismissedAt = Number(storage.getItem(STORAGE_KEY) || 0);
    if (!dismissedAt) return false;
    return Date.now() - dismissedAt < config.cooldownHours * 60 * 60 * 1000;
  }

  function setCooldown() {
    var storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, String(Date.now()));
    } catch (error) {
      // Storage can be unavailable in strict privacy modes; the form still works.
    }
  }

  function track(eventName, properties) {
    var payload = Object.assign({ event: eventName, component: 'aureum_lead_popup' }, properties || {});
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(payload);
    } else if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, properties || {});
    }
  }

  function trackMetaLead() {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Lead', { content_name: 'Aureum consultation popup' });
    }
  }

  function clearTriggers() {
    if (state.timer) window.clearTimeout(state.timer);
    state.timer = null;
    window.removeEventListener('scroll', handleScrollTrigger);
    document.removeEventListener('mouseout', handleExitIntent);
  }

  function scheduleTriggers() {
    if (config.disableAutoOpen || isInCooldown() || state.submitted) return;
    state.timer = window.setTimeout(function delayedOpen() {
      openPopup('delay');
    }, config.triggerDelay);
    window.addEventListener('scroll', handleScrollTrigger, { passive: true });
    document.addEventListener('mouseout', handleExitIntent);
  }

  function handleScrollTrigger() {
    var pageHeight = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, 1);
    var viewed = window.scrollY + window.innerHeight;
    if (viewed / pageHeight >= 0.5) openPopup('scroll_50');
  }

  function handleExitIntent(event) {
    var finePointer = !window.matchMedia || window.matchMedia('(pointer: fine)').matches;
    if (!finePointer || window.innerWidth < 900) return;
    if (event.relatedTarget === null && event.clientY <= 0) openPopup('exit_intent');
  }

  function openPopup(reason, force) {
    if (!elements.root) render();
    if (!elements.root || state.isOpen || state.submitted) return false;
    if (!force && isInCooldown()) return false;

    clearTriggers();
    state.isOpen = true;
    state.startedAt = Date.now();
    state.lastFocus = document.activeElement;
    elements.root.hidden = false;
    document.body.classList.add('aureum-lp-body-locked');
    window.requestAnimationFrame(function animateOpen() {
      elements.root.classList.add('aureum-lp-open');
    });
    window.setTimeout(function focusFirstField() {
      var firstField = elements.form && elements.form.querySelector('[name="name"]');
      if (firstField) firstField.focus();
    }, 360);
    track('popup_shown', { trigger: reason || 'manual', page_location: window.location.href });
    return true;
  }

  function closePopup(reason, markDismissed) {
    if (!state.isOpen || !elements.root) return;
    state.isOpen = false;
    if (state.successTimer) window.clearTimeout(state.successTimer);
    state.successTimer = null;
    elements.root.classList.remove('aureum-lp-open');
    document.body.classList.remove('aureum-lp-body-locked');
    if (markDismissed !== false) setCooldown();
    if (reason === 'dismissed' && !state.submitted) {
      track('popup_dismissed', { page_location: window.location.href });
    }
    window.setTimeout(function finishClose() {
      elements.root.hidden = true;
      if (state.lastFocus && typeof state.lastFocus.focus === 'function') state.lastFocus.focus();
    }, 330);
  }

  function handleRootClick(event) {
    var closeTarget = event.target.closest('[data-aureum-close]');
    if (!closeTarget) return;
    if (closeTarget.dataset.aureumClose === 'overlay' && event.target !== closeTarget) return;
    closePopup('dismissed', true);
  }

  function handleDialogKeydown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      closePopup('dismissed', true);
      return;
    }
    if (event.key !== 'Tab') return;
    var focusable = Array.prototype.slice.call(elements.dialog.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')).filter(function visible(element) {
      return element.offsetParent !== null;
    });
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function normalizePakistaniPhone(value) {
    var cleaned = String(value || '').trim().replace(/[\s\-().]/g, '');
    if (cleaned.indexOf('0092') === 0) cleaned = '+' + cleaned.slice(2);
    if (cleaned.indexOf('92') === 0) cleaned = '+' + cleaned;
    if (cleaned.indexOf('03') === 0) cleaned = '+92' + cleaned.slice(1);
    if (cleaned.indexOf('3') === 0) cleaned = '+92' + cleaned;
    return cleaned;
  }

  function validateField(field) {
    if (!field || !field.name || field.name === 'company') return true;
    var value = field.value.trim();
    var error = '';

    if (field.required && !value) error = config.text.required;
    if (!error && field.name === 'name' && value.length < 2) error = config.text.invalidName;
    if (!error && field.name === 'phone' && !/^\+923\d{9}$/.test(normalizePakistaniPhone(value))) error = config.text.invalidPhone;
    if (!error && field.name === 'email' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) error = config.text.invalidEmail;
    if (!error && field.name === 'message' && value.length > 300) error = config.text.messageTooLong;
    setFieldError(field.name, error);
    return !error;
  }

  function setFieldError(name, message) {
    var field = elements.form && elements.form.elements[name];
    var error = elements.form && elements.form.querySelector('[data-error-for="' + name + '"]');
    if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (error) error.textContent = message || '';
  }

  function validateForm() {
    var fields = Array.prototype.slice.call(elements.form.querySelectorAll('input:not([name="company"]),select,textarea'));
    var valid = true;
    fields.forEach(function validate(field) {
      if (!validateField(field)) valid = false;
    });
    if (!valid) {
      var firstInvalid = elements.form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
    }
    return valid;
  }

  function handleFieldBlur(event) {
    if (event.target.matches('input,select,textarea')) validateField(event.target);
  }

  function handleFieldInput(event) {
    var field = event.target;
    if (!field.matches('input,select,textarea')) return;
    if (field.name === 'message') elements.messageCount.textContent = String(field.value.length) + ' / 300';
    if (field.getAttribute('aria-invalid') === 'true') validateField(field);
    hideFormError();
  }

  function showFormError(message) {
    elements.formError.textContent = message || config.text.submitError;
    elements.formError.classList.add('aureum-lp-visible');
  }

  function hideFormError() {
    elements.formError.textContent = '';
    elements.formError.classList.remove('aureum-lp-visible');
  }

  function setLoading(loading) {
    elements.submit.disabled = loading;
    elements.submit.classList.toggle('aureum-lp-loading', loading);
    elements.submitLabel.textContent = loading ? config.text.submitting : config.text.submit;
  }

  function captureAttribution() {
    var params = new URLSearchParams(window.location.search);
    return {
      utm_source: params.get('utm_source') || '',
      utm_medium: params.get('utm_medium') || '',
      utm_campaign: params.get('utm_campaign') || '',
      utm_content: params.get('utm_content') || '',
      utm_term: params.get('utm_term') || '',
      gclid: params.get('gclid') || '',
      fbclid: params.get('fbclid') || ''
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    hideFormError();
    if (!validateForm()) return;

    var formData = new FormData(elements.form);
    var payload = Object.assign({
      name: String(formData.get('name') || '').trim(),
      phone: normalizePakistaniPhone(formData.get('phone')),
      email: String(formData.get('email') || '').trim(),
      city: String(formData.get('city') || ''),
      interest: String(formData.get('interest') || ''),
      budget: String(formData.get('budget') || ''),
      message: String(formData.get('message') || '').trim(),
      source: window.location.href,
      timestamp: new Date().toISOString(),
      company: String(formData.get('company') || ''),
      startedAt: state.startedAt
    }, captureAttribution());

    setLoading(true);
    try {
      var response = await window.fetch(config.apiEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin'
      });
      var result = {};
      try {
        result = await response.json();
      } catch (error) {
        result = {};
      }

      if (!response.ok || !(result.success === true || result.ok === true)) {
        if (result.fieldErrors) {
          Object.keys(result.fieldErrors).forEach(function applyServerError(name) {
            setFieldError(name, result.fieldErrors[name]);
          });
        }
        throw new Error(result.message || config.text.submitError);
      }

      state.submitted = true;
      setCooldown();
      track('form_submitted', {
        lead_id: result.leadId || '',
        interest: payload.interest,
        city: payload.city,
        page_location: payload.source
      });
      trackMetaLead();
      elements.formView.hidden = true;
      elements.success.hidden = false;
      elements.success.focus && elements.success.focus();
      state.successTimer = window.setTimeout(function closeAfterSuccess() {
        closePopup('success', false);
      }, 3000);
    } catch (error) {
      showFormError(error && error.message ? error.message : config.text.submitError);
    } finally {
      setLoading(false);
    }
  }

  function destroy() {
    clearTriggers();
    if (state.successTimer) window.clearTimeout(state.successTimer);
    document.body.classList.remove('aureum-lp-body-locked');
    if (elements.root) elements.root.remove();
    var style = document.getElementById(STYLE_ID);
    if (style) style.remove();
    delete window.__AUREUM_LEAD_POPUP_LOADED__;
    delete window.AureumLeadPopup;
  }

  function initialize() {
    render();
    scheduleTriggers();
  }

  window.AureumLeadPopup = {
    open: function manualOpen() { return openPopup('manual', true); },
    close: function manualClose() { return closePopup('dismissed', true); },
    destroy: destroy,
    config: config
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize, { once: true });
  } else {
    initialize();
  }
})(window, document);
