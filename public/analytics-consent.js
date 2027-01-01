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
      '.prs-consent,.prs-consent-settings{--prs-edge:color-mix(in srgb,var(--text-accent,#e8c670) 35%,var(--bg-main,#10100f));--prs-fill:color-mix(in srgb,var(--text-accent,#e8c670) 6%,var(--bg-main,#10100f));box-sizing:border-box;border:1px solid var(--prs-edge);background:var(--bg-main,#10100f);color:var(--text-primary,#eae4d9);box-shadow:0 12px 40px rgb(25 17 9 / .18)}',
      '.prs-consent{position:fixed;z-index:2147483000;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(664px,calc(100% - 28px));max-height:calc(100dvh - max(14px,env(safe-area-inset-bottom)) - 12px);overflow-y:auto;overscroll-behavior:contain;padding:22px 26px;border-radius:20px;font:400 15px/1.5 system-ui,sans-serif;overflow-wrap:anywhere}',
      '.prs-consent[hidden]{display:none!important}.prs-consent h2{display:flex;align-items:center;gap:10px;margin:0 0 8px;color:inherit;font:600 28px/1.12 var(--font-serif,Georgia,serif);letter-spacing:-.01em}',
      '.prs-consent h2 svg,.prs-consent-settings svg{flex:none;color:var(--text-accent,#e8c670)}.prs-consent p{margin:0;text-wrap:pretty;color:var(--text-primary,#eae4d9)}.prs-consent a{color:var(--text-accent,#e8c670);text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-skip-ink:auto}',
      '.prs-consent__actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:18px}',
      '.prs-consent__actions button,.prs-consent-settings{min-height:44px;padding:10px 14px;cursor:pointer;font:500 14px/1.35 system-ui,sans-serif;text-transform:none;transition:background-color .16s ease,border-color .16s ease}',
      '.prs-consent__actions button{border-radius:11px;border:1px solid color-mix(in srgb,var(--text-accent,#e8c670) 65%,var(--bg-main,#10100f));background:var(--prs-fill);color:inherit;overflow-wrap:anywhere}',
      '.prs-consent-settings{display:flex;align-items:center;gap:8px;position:fixed;z-index:2147482000;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));border-radius:999px;font-size:13px;padding-inline:16px}',
      'body:has(.prs-consent:not([hidden])) .prs-consent-settings{visibility:hidden}',
      '.prs-consent__actions button:focus-visible,.prs-consent-settings:focus-visible{outline:2px solid var(--text-accent,#e8c670);outline-offset:-2px;box-shadow:none}',
      '.prs-consent__actions button:active,.prs-consent-settings:active{border-color:var(--text-accent,#e8c670)}',
      '@media(hover:hover) and (pointer:fine){.prs-consent__actions button:hover,.prs-consent-settings:hover{background-color:color-mix(in srgb,var(--text-accent,#e8c670) 14%,var(--bg-main,#10100f));border-color:var(--text-accent,#e8c670)}}',
      '@media(prefers-reduced-motion:reduce){.prs-consent__actions button,.prs-consent-settings{transition:none}}@media(forced-colors:active){.prs-consent__actions button:focus-visible,.prs-consent-settings:focus-visible{outline-color:Highlight}}',
      /* Mobile settings are available through Menu > Privacy. */
      '@media(max-width:1023px){.prs-consent-settings{display:none}}',
      '@media(max-width:560px){.prs-consent{padding:16px;font-size:14px;line-height:1.45;border-radius:16px}.prs-consent h2{font-size:24px;gap:8px}.prs-consent__actions{gap:10px;margin-top:14px}.prs-consent__actions button{padding:9px 5px}}',
      '@media(max-width:350px){.prs-consent__actions{grid-template-columns:minmax(0,1fr)}}'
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

  function lockIcon(size) {
    return '<svg aria-hidden="true" focusable="false" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">' +
      '<rect x="4.5" y="10" width="15" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2.25"/></svg>';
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
        '<h2 id="prs-consent-title">' + lockIcon(21) + 'Настройки аналитики</h2>' +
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
    settingsButton.innerHTML = lockIcon(16) + 'Конфиденциальность';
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
