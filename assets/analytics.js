/*
  Consent-first Google Analytics 4 loader.
  - Nothing from Google loads until the visitor presses Accept.
  - Pass the GA4 ID on the script tag: <script src="/assets/analytics.js" data-ga="G-XXXXXXXXXX" defer></script>
  - Call window.cookieChoiceReset() (the privacy page button does) to ask again.
*/
(function () {
  var tag = document.currentScript;
  var id = tag && tag.getAttribute('data-ga');
  if (!id) return;

  var KEY = 'analytics-consent-v1';
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  gtag('consent', 'default', {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied'
  });

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', id, { anonymize_ip: true, allow_google_signals: false });
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(s);
  }

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function removeBanner() {
    var b = document.getElementById('cookie-choice');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  }

  function showBanner() {
    if (document.getElementById('cookie-choice')) return;
    var box = document.createElement('div');
    box.id = 'cookie-choice';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Cookie choice');
    box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:99999;max-width:560px;margin:0 auto;' +
      'background:#111;color:#fff;padding:16px 18px;border-radius:10px;box-shadow:0 8px 30px rgba(0,0,0,.35);' +
      'font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
    box.innerHTML =
      '<p style="margin:0 0 12px">We use Google Analytics cookies to see which pages get visited so we can improve the site. ' +
      'Nothing is used for advertising. <a href="/privacy" style="color:#fff;text-decoration:underline">Privacy</a></p>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button type="button" id="cookie-accept" style="flex:1;min-width:120px;padding:10px 14px;border-radius:8px;border:2px solid #fff;background:#fff;color:#111;font:inherit;font-weight:600;cursor:pointer">Accept</button>' +
      '<button type="button" id="cookie-decline" style="flex:1;min-width:120px;padding:10px 14px;border-radius:8px;border:2px solid #fff;background:transparent;color:#fff;font:inherit;font-weight:600;cursor:pointer">Decline</button>' +
      '</div>';
    document.body.appendChild(box);
    document.getElementById('cookie-accept').addEventListener('click', function () {
      write('granted'); removeBanner(); load();
    });
    document.getElementById('cookie-decline').addEventListener('click', function () {
      write('denied'); removeBanner();
    });
  }

  window.cookieChoiceReset = function () {
    try { localStorage.removeItem(KEY); } catch (e) {}
    showBanner();
  };

  function start() {
    var saved = read();
    if (saved === 'granted') load();
    else if (saved !== 'denied') showBanner();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
