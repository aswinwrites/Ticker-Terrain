// Install the current Google Tag Manager web-container bootstrap only after
// consent. The container ID is public; never put API secrets in this file.
(() => {
  const id = document.currentScript?.dataset.container;
  if (!/^GTM-[A-Z0-9]+$/.test(id || '')) return;
  const key = 'ticker-terrain-analytics-consent-v1';
  const read = () => { try { return localStorage.getItem(key); } catch { return null; } };
  const save = value => { try { localStorage.setItem(key, value); } catch {} };
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const denied = { analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied' };
  window.gtag('consent', 'default', denied);
  let loaded = false;
  function start() {
    if (loaded) return;
    loaded = true;
    window.gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    window.gtag('js', new Date());
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(id);
    document.head.append(script);
  }
  if (read() === 'accepted') start();
  document.addEventListener('DOMContentLoaded', () => {
    const panel = document.querySelector('[data-analytics-consent]');
    if (!panel) return;
    panel.hidden = read() === 'accepted' || read() === 'declined';
    panel.querySelector('[data-analytics-accept]').addEventListener('click', () => {
      save('accepted'); start(); panel.hidden = true;
    });
    panel.querySelector('[data-analytics-decline]').addEventListener('click', () => {
      save('declined'); window.gtag('consent', 'update', denied); panel.hidden = true;
      // Remove the loaded container and its tags on the next page load.
      if (loaded) window.location.reload();
    });
    document.querySelector('[data-analytics-preferences]')?.addEventListener('click', () => {
      panel.hidden = false;
      panel.querySelector('[data-analytics-decline]').focus();
    });
  }, { once: true });
})();
