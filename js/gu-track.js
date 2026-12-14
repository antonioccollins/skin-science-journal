/* GiddyUp pages: Everflow tracking.
   Used only by the -gu copies (/home-gu/ and /dr-sol-letter-gu/).
   1. Records the visit as a click with GiddyUp, once per browser session.
      Refreshing or coming back to the page in the same tab does not record another click.
   2. Sends GiddyUp's "advertorial page" event on each page view.
   3. Hands the click's ID to /js/gu-links.js, which adds it to the store links. */
(function () {
  'use strict';

  /* ── Settings: change these if GiddyUp sends different IDs ── */
  var SETTINGS = {
    sdkUrl: 'https://www.gu-ecom.com/scripts/sdk/everflow.js',
    advertiserId: 514,
    // Event ID for the advertorial pages (from GiddyUp, 2026-12-14).
    pageEventId: 22588,
    sourceId: 'DL'
  };

  // The click made in this browser session is remembered here, with the address it came in on.
  var STORAGE_KEY = 'gu_click';
  var visitKey = window.location.pathname + window.location.search;

  function savedClickId() {
    try {
      var saved = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) || 'null');
      return saved && saved.key === visitKey && typeof saved.id === 'string' ? saved.id : '';
    } catch (e) {
      return '';
    }
  }

  function saveClickId(id) {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ key: visitKey, id: id }));
    } catch (e) { /* storage blocked: the next load records a click again */ }
  }

  // gu-links.js picks the ID up from either of these, whichever script runs first.
  function announce(id) {
    window.guTransactionId = id;
    document.dispatchEvent(new CustomEvent('gu:click', { detail: id }));
  }

  function sendPageEvent(EF, id) {
    EF.conversion({
      aid: SETTINGS.advertiserId,
      adv_event_id: SETTINGS.pageEventId,
      transaction_id: id
    });
  }

  function track() {
    var EF = window.EF;
    if (!EF) return;

    var existing = savedClickId();
    if (existing) {
      // Same session, same link: reuse the click instead of recording a new one.
      announce(existing);
      sendPageEvent(EF, existing);
      return;
    }

    EF.click({
      offer_id: EF.urlParameter('oid'),
      affiliate_id: EF.urlParameter('affid'),
      creative_id: EF.urlParameter('lpid'),
      sub1: EF.urlParameter('sub1'), sub2: EF.urlParameter('sub2'),
      sub3: EF.urlParameter('sub3'), sub4: EF.urlParameter('sub4'),
      sub5: EF.urlParameter('sub5'), sub6: EF.urlParameter('sub6'),
      sub7: EF.urlParameter('sub7'), sub8: EF.urlParameter('sub8'),
      sub9: EF.urlParameter('sub9'), sub10: EF.urlParameter('sub10'),
      uid: EF.urlParameter('uid'),
      source_id: SETTINGS.sourceId,
      transaction_id: EF.urlParameter('_ef_transaction_id')
    }).then(function (id) {
      if (!id || typeof id !== 'string') return;
      saveClickId(id);
      announce(id);
      sendPageEvent(EF, id);
    });
  }

  var sdk = document.createElement('script');
  sdk.src = SETTINGS.sdkUrl;
  sdk.async = true;
  sdk.onload = track;
  document.head.appendChild(sdk);
})();
