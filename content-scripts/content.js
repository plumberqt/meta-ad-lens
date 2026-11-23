// AdSorted - Isolated Content Script
// Injects floating pill widget, controls auto-scrolling, and communicates with background service worker.

(function () {
  'use strict';

  let totalCaptured = 0;
  let isAutoScrolling = false;
  let autoScrollTimer = null;
  const inMemoryAds = new Map();

  // Create & mount floating pill widget
  function createFloatingPill() {
    if (document.getElementById('adsorted-floating-capsule')) return;

    const capsule = document.createElement('div');
    capsule.id = 'adsorted-floating-capsule';

    capsule.innerHTML = `
      <div class="adsorted-brand-badge">
        <span class="adsorted-logo-dot"></span>
        <span>AdSorted</span>
      </div>
      <div class="adsorted-counter" id="adsorted-count-display">0 Ads</div>
      <div class="adsorted-sep"></div>
      <button class="adsorted-btn" id="adsorted-autoscroll-btn">
        <span id="adsorted-scroll-icon">▶</span>
        <span id="adsorted-scroll-text">Auto-Scroll</span>
      </button>
      <button class="adsorted-btn primary" id="adsorted-open-dash-btn">
        <span>⚡ Open Dashboard</span>
      </button>
    `;

    document.body.appendChild(capsule);

    // Event listeners
    document.getElementById('adsorted-autoscroll-btn').addEventListener('click', toggleAutoScroll);
    document.getElementById('adsorted-open-dash-btn').addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_DASHBOARD' });
    });
  }

  function updatePillCount(count) {
    totalCaptured = count;
    const countEl = document.getElementById('adsorted-count-display');
    if (countEl) {
      countEl.textContent = `${count} Ad${count === 1 ? '' : 's'}`;
    }
  }

  // Auto-scroll controller
  function toggleAutoScroll() {
    isAutoScrolling = !isAutoScrolling;
    const btn = document.getElementById('adsorted-autoscroll-btn');
    const icon = document.getElementById('adsorted-scroll-icon');
    const text = document.getElementById('adsorted-scroll-text');

    if (isAutoScrolling) {
      btn.classList.add('active');
      icon.textContent = '⏸';
      text.textContent = 'Pause';
      runAutoScrollStep();
    } else {
      btn.classList.remove('active');
      icon.textContent = '▶';
      text.textContent = 'Auto-Scroll';
      if (autoScrollTimer) clearTimeout(autoScrollTimer);
    }
  }

  function runAutoScrollStep() {
    if (!isAutoScrolling) return;

    // Scroll down by 500-800px
    const scrollStep = Math.floor(Math.random() * 300) + 550;
    window.scrollBy({ top: scrollStep, behavior: 'smooth' });

    // Schedule next scroll after 1.2 to 1.8 seconds to avoid rate limiting
    const delay = Math.floor(Math.random() * 600) + 1200;
    autoScrollTimer = setTimeout(() => {
      if (isAutoScrolling) {
        // Check if reached bottom
        if ((window.innerHeight + window.scrollY) >= (document.body.offsetHeight - 200)) {
          // Reached end or waiting for more items
          window.scrollBy({ top: 300, behavior: 'smooth' });
        }
        runAutoScrollStep();
      }
    }, delay);
  }

  // Listen to ads captured from inject.js
  window.addEventListener('ADSORTED_ADS_CAPTURED', (event) => {
    const { newAds, totalCount } = event.detail || {};
    if (newAds && newAds.length > 0) {
      newAds.forEach(ad => inMemoryAds.set(ad.ad_archive_id, ad));
      updatePillCount(totalCount || inMemoryAds.size);

      // Save batch to Chrome extension background worker
      chrome.runtime.sendMessage({
        type: 'SAVE_ADS_BATCH',
        ads: newAds
      });

      // Annotate cards in DOM with active days badges
      annotateLiveCards();
    }
  });

  // Annotate live cards in DOM
  function annotateLiveCards() {
    // Find containers with Library ID text
    const textNodes = document.querySelectorAll('span, div');
    textNodes.forEach(node => {
      if (node.children.length === 0 && node.textContent.includes('Library ID:')) {
        const idMatch = node.textContent.match(/Library ID:\s*(\d+)/);
        if (idMatch && idMatch[1]) {
          const adId = idMatch[1];
          const adData = inMemoryAds.get(adId);
          if (adData) {
            // Find parent card container
            let card = node.closest('div[class*="x1dr75xp"], div[class*="xh8yej3"], div[role="article"]');
            if (card && !card.querySelector('.adsorted-card-badge')) {
              card.style.position = 'relative';
              const badge = document.createElement('div');
              badge.className = 'adsorted-card-badge';
              const days = adData.active_days || 1;
              const flame = days >= 30 ? '🔥 ' : '⏱ ';
              badge.textContent = `${flame}${days}d Active • ${adData.format}`;
              card.appendChild(badge);
            }
          }
        }
      }
    });
  }

  // Periodically annotate new cards on scroll
  setInterval(annotateLiveCards, 2000);

  // Initialize pill
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createFloatingPill);
  } else {
    createFloatingPill();
  }

})();
