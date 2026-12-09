/* GiddyUp pages: link handling.
   Used only by the -gu copies (/home-gu/ and /dr-sol-letter-gu/).
   The main pages keep using /js/main.js and /js/journal-store-links.js. */
(function () {
  'use strict';

  /* ── Settings: change these if GiddyUp asks for different parameters ── */
  var SETTINGS = {
    // Links to this site get the tracking parameters added.
    storeHost: 'drinksunpowder.com',

    // Parameters copied from this page's address onto every store link.
    passParams: [
      // GiddyUp / Everflow
      'oid', 'affid', 'lpid', 'uid',
      'sub1', 'sub2', 'sub3', 'sub4', 'sub5',
      'sub6', 'sub7', 'sub8', 'sub9', 'sub10',
      '_ef_transaction_id',
      // Ad platforms (same as the main page passes today)
      'fbclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'ttclid'
    ],

    // Any parameter starting with one of these is copied too.
    passPrefixes: ['utm_'],

    // true = copy every parameter, like the main homepage does.
    passAllParams: false,

    // Add the ID of the Everflow click made on this page to the store links,
    // so the store can tie the visit to the same click.
    passTransactionId: true,
    transactionIdParam: '_ef_transaction_id'
  };

  function shouldPass(name) {
    if (SETTINGS.passAllParams) return true;
    var lower = name.toLowerCase();
    if (SETTINGS.passParams.indexOf(lower) !== -1) return true;
    for (var i = 0; i < SETTINGS.passPrefixes.length; i++) {
      if (lower.indexOf(SETTINGS.passPrefixes[i]) === 0) return true;
    }
    return false;
  }

  function storeLinks() {
    return Array.prototype.filter.call(document.querySelectorAll('a[href]'), function (link) {
      try {
        var host = new URL(link.href).hostname;
        return host === SETTINGS.storeHost || host === 'www.' + SETTINGS.storeHost;
      } catch (e) {
        return false;
      }
    });
  }

  // Sets the given parameters on every store link, replacing any old value.
  function addToStoreLinks(pairs) {
    if (!pairs.length) return;
    storeLinks().forEach(function (link) {
      var url = new URL(link.href);
      pairs.forEach(function (pair) { url.searchParams.set(pair[0], pair[1]); });
      link.href = url.href;
    });
  }

  function passPageParams() {
    var pairs = [];
    new URLSearchParams(window.location.search).forEach(function (value, name) {
      if (value !== '' && shouldPass(name)) pairs.push([name, value]);
    });
    addToStoreLinks(pairs);
  }

  function passTransactionId(id) {
    if (!SETTINGS.passTransactionId || !id || typeof id !== 'string') return;
    addToStoreLinks([[SETTINGS.transactionIdParam, id]]);
  }

  passPageParams();
  // The Everflow script in the <head> reports the click ID when it is ready.
  if (window.guTransactionId) passTransactionId(window.guTransactionId);
  document.addEventListener('gu:click', function (event) { passTransactionId(event.detail); });

  /* ── Smooth scroll for the links in the sticky bar ── */
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href');
      var target = id.length > 1 ? document.querySelector(id) : null;
      if (!target) return;
      e.preventDefault();
      var top = target.getBoundingClientRect().top + window.pageYOffset - 70;
      window.scrollTo({ top: top, behavior: 'smooth' });
    });
  });

  /* ── Meta Pixel: count clicks through to the store (same event as the main page) ── */
  document.addEventListener('click', function (event) {
    var link = event.target.closest ? event.target.closest('a[href]') : null;
    var links = storeLinks();
    var index = links.indexOf(link);
    if (index < 0 || typeof window.fbq !== 'function') return;
    window.fbq('trackCustom', 'AdvertorialCTAClick', {
      page: window.location.pathname,
      placement: link.getAttribute('data-placement') || (link.className || '').split(' ')[0] || 'link',
      cta_text: (link.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60),
      cta_position: index + 1,
      cta_count: links.length
    });
  }, true);
})();
