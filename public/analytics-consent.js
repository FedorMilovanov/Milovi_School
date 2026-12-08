/* Patisserie Russe / Milovi School — privacy-first analytics loader. */
(function () {
  'use strict';

  var config = window.__MILOVI_SCHOOL_ANALYTICS__ || {};
  var gaId = typeof config.gaId === 'string' ? config.gaId.trim() : '';
  var yandexId = Number.isSafeInteger(config.yandexId) && config.yandexId > 0 ? config.yandexId : null;
  if (!gaId && !yandexId) return;

  var STORAGE_KEY = 'milovi_school_analytics_consent_v1';
  var choice = readChoice();
  var loaded = false;
  var dialog = null;
  var settingsButton = null;
  var dialogOpener = null;
  var consentResizeObserver = null;

  // Measure each privacy surface independently. The banner controls its
  // own clearance; gallery positioning also needs the persistent settings
  // button after the visitor has made a choice.
  function syncConsentClearance() {
    var clearance = 0;
    if (dialog && !dialog.hidden) {
      var rect = dialog.getBoundingClientRect();
      clearance = Math.max(0, Math.ceil(window.innerHeight - rect.top + 12));
    }
    document.documentElement.style.setProperty('--prs-consent-clearance', clearance + 'px');
    var settingsClearance = 0;
    if (settingsButton) {
      var settingsRect = settingsButton.getBoundingClientRect();
      if (settingsRect.width > 0 && settingsRect.height > 0) {
        settingsClearance = Math.max(0, Math.ceil(window.innerHeight - settingsRect.top));
      }
    }
    document.documentElement.style.setProperty('--prs-settings-clearance', settingsClearance + 'px');
  }

  function readChoice() {
    try {
      var value = localStorage.getItem(STORAGE_KEY);
      return value === 'granted' || value === 'denied' ? value : null;
    } catch {
      return null;
    }
  }

  function saveChoice(value) {
    try {
      localStorage.setItem(STORAGE_KEY, value);
    } catch {
      // Storage can be unavailable in strict private browsing; the in-page choice still applies.
    }
    choice = value;
  }

  function ensureStyles() {
    if (document.getElementById('prs-consent-style')) return;
    var style = document.createElement('style');
    style.id = 'prs-consent-style';
    style.textContent = [
      '.prs-consent{position:fixed;z-index:2147483000;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);box-sizing:border-box;width:min(760px,calc(100% - 28px));max-height:calc(100dvh - max(18px,env(safe-area-inset-bottom)) - 12px);overflow-y:auto;overscroll-behavior:contain;padding:16px;border:1px solid rgba(180,125,45,.42);border-radius:20px;background:rgba(16,16,15,.97);color:#f5efe5;box-shadow:0 24px 72px rgba(0,0,0,.45);font:400 15px/1.55 system-ui,sans-serif;backdrop-filter:blur(16px)}',
      '.prs-consent[hidden]{display:none!important}.prs-consent h2{margin:0 0 8px;font:600 24px/1.18 Georgia,serif}.prs-consent p{margin:0;color:#d6cec2}.prs-consent a{color:#e5b85f}.prs-consent__actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;margin-top:16px}',
      '.prs-consent__actions button{min-height:44px;padding:10px 18px;border-radius:10px;border:1px solid #786449;background:linear-gradient(180deg,#30291f,#241f19);color:#f5ead8;font:500 14px/1.3 system-ui,sans-serif;letter-spacing:.015em;text-transform:none;cursor:pointer;transition:background .2s ease,border-color .2s ease,color .2s ease}.prs-consent__actions button:focus-visible{border-color:transparent;outline:2px solid #e5b85f;outline-offset:-2px;box-shadow:none}.prs-consent__actions button:active{background:#3a3023;color:#fff4df}',
      '@media(hover:hover) and (pointer:fine){.prs-consent__actions button:hover{background:#3a3023;border-color:#b99a65;color:#fff4df}}@media(prefers-reduced-motion:reduce){.prs-consent__actions button{transition:none}}@media(forced-colors:active){.prs-consent__actions button:focus-visible{outline-color:Highlight}}',
      '.prs-consent-settings{position:fixed;z-index:2147482000;right:14px;bottom:max(14px,env(safe-area-inset-bottom));min-height:38px;padding:8px 13px;border-radius:999px;border:1px solid rgba(180,125,45,.42);background:rgba(16,16,15,.92);color:#f5efe5;font:500 12px/1.2 system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 26px rgba(0,0,0,.25)}',
      /* Mobile visitors can reopen settings via Menu > Privacy, then the privacy-page button.
         Hiding the floating control prevents covering bottom navigation or page CTAs. */
      '@media(max-width:1023px){.prs-consent-settings{display:none}}',
      '@media(max-width:560px){.prs-consent{padding:12px;font-size:14px;line-height:1.45;border-radius:16px}.prs-consent h2{font-size:20px;margin-bottom:6px}.prs-consent__actions{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:12px} .prs-consent__actions button{width:100%;padding:8px 6px;line-height:1.3}.prs-consent-settings{right:10px}}'
    ].join('');
    document.head.appendChild(style);
  }

  function loadGoogle() {
    if (!gaId || document.querySelector('script[data-prs-ga]')) return;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      transport_type: 'beacon',
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var script = document.createElement('script');
    script.async = true;
    script.dataset.prsGa = '1';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(gaId);
    document.head.appendChild(script);
  }

  function loadYandex() {
    if (!yandexId || document.querySelector('script[data-prs-ym]')) return;
    window.ym = window.ym || function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.l = Date.now();
    window.ym(yandexId, 'init', {
      clickmap: true,
      trackLinks: true,
      accurateTrackBounce: true,
      webvisor: false
    });
    var script = document.createElement('script');
    script.async = true;
    script.dataset.prsYm = '1';
    script.src = 'https://mc.yandex.ru/metrika/tag.js';
    document.head.appendChild(script);
  }

  function loadAnalytics() {
    if (loaded || choice !== 'granted') return;
    loaded = true;
    loadGoogle();
    loadYandex();
  }

  function setChoice(value) {
    saveChoice(value);
    var restoreFocus = Boolean(dialog && !dialog.hidden && dialog.contains(document.activeElement));
    if (dialog) dialog.hidden = true;
    syncConsentClearance();
    renderSettingsButton();
    if (restoreFocus) {
      var focusTarget = dialogOpener && dialogOpener.isConnected ? dialogOpener : settingsButton;
      if (focusTarget) focusTarget.focus({ preventScroll: true });
    }
    dialogOpener = null;
    if (value === 'granted') {
      // Google Analytics keeps this global opt-out flag for the lifetime of the
      // document. A same-page deny → grant transition must clear it before the
      // library initializes, or the loaded tag remains effectively disabled.
      if (gaId) window['ga-disable-' + gaId] = false;
      loadAnalytics();
      return;
    }
    if (gaId) window['ga-disable-' + gaId] = true;
    if (loaded) location.reload();
  }

  function open() {
    ensureStyles();
    if (!dialog || dialog.hidden) dialogOpener = document.activeElement;
    if (!dialog) {
      dialog = document.createElement('section');
      dialog.className = 'prs-consent';
      dialog.setAttribute('role', 'dialog');
      dialog.setAttribute('aria-modal', 'false');
      dialog.setAttribute('aria-labelledby', 'prs-consent-title');
      dialog.setAttribute('aria-describedby', 'prs-consent-description');
      dialog.innerHTML = '' +
        '<h2 id="prs-consent-title">Настройки аналитики</h2>' +
        '<p id="prs-consent-description">Необязательная аналитика Google и Яндекса — только с согласия. Чтение, поиск и сохранение доступны и без неё. <a href="/privacy/">Политика конфиденциальности</a>.</p>' +
        '<div class="prs-consent__actions">' +
          '<button class="prs-consent__deny" type="button" data-choice="denied">Без аналитики</button>' +
          '<button class="prs-consent__allow" type="button" data-choice="granted">Разрешить</button>' +
        '</div>';
      dialog.addEventListener('click', function (event) {
        var target = event.target.closest('[data-choice]');
        if (target) setChoice(target.getAttribute('data-choice'));
      });
      document.body.appendChild(dialog);
      if (consentResizeObserver) consentResizeObserver.observe(dialog);
    }
    dialog.hidden = false;
    syncConsentClearance();
    var first = dialog.querySelector('[data-choice="denied"]');
    if (first) first.focus({ preventScroll: true });
  }

  function renderSettingsButton() {
    ensureStyles();
    if (settingsButton) return;
    settingsButton = document.createElement('button');
    settingsButton.type = 'button';
    settingsButton.className = 'prs-consent-settings';
    settingsButton.textContent = 'Конфиденциальность';
    settingsButton.setAttribute('aria-label', 'Изменить настройки аналитики');
    settingsButton.addEventListener('click', open);
    document.body.appendChild(settingsButton);
    if (consentResizeObserver) consentResizeObserver.observe(settingsButton);
    syncConsentClearance();
  }

  function init() {
    ensureStyles();
    if (typeof window.ResizeObserver !== 'undefined') {
      consentResizeObserver = new window.ResizeObserver(syncConsentClearance);
    }
    window.addEventListener('resize', syncConsentClearance, { passive: true });
    if (choice === 'granted') loadAnalytics();
    if (choice) renderSettingsButton();
    else open();
  }

  window.MiloviSchoolConsent = {
    open: open,
    getChoice: function () { return choice; },
    grant: function () { setChoice('granted'); },
    deny: function () { setChoice('denied'); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
  else init();
})();
