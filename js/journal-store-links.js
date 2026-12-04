(() => {
  const selector = 'a[data-placement][href^="https://drinksunpowder.com"]';
  const links = Array.from(document.querySelectorAll(selector));
  const params = new URLSearchParams(window.location.search);

  // Preserve campaign attribution without forwarding unrelated query parameters.
  for (const link of links) {
    const url = new URL(link.href);
    if (url.hostname !== 'drinksunpowder.com') continue;
    for (const [key, value] of params) {
      if (/^(utm_.+|fbclid|gclid|gbraid|wbraid|msclkid|ttclid)$/i.test(key)) {
        url.searchParams.set(key, value);
      }
    }
    if (url.href !== link.href) link.href = url.href;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest?.(selector);
    const index = links.indexOf(link);
    if (index < 0 || typeof window.fbq !== 'function') return;
    window.fbq('trackCustom', 'AdvertorialCTAClick', {
      page: window.location.pathname,
      placement: link.dataset.placement,
      cta_text: link.textContent.trim().replace(/\s+/g, ' ').slice(0, 60),
      cta_position: index + 1,
      cta_count: links.length
    });
  }, true);
})();
