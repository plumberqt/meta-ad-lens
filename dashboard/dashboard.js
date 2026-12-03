// AdSorted / MetaAdLens - CRM-Style Advanced Analytics & Intelligence Dashboard
// Features: Dynamic Brand/Advertiser Segmentation, Instagram & Facebook Account Filtering,
// True Active-Date Interval Overlap Engine, Precise Duration Math (Days/Months/Years),
// Creative Dimensions & Aspect Ratio Filters, Delivery Platforms, Grouping, and Complete Reset.

(function () {
  'use strict';

  let allAds = [];
  let filteredAds = [];
  let currentInspectedAd = null;
  let orbitalInstance = null;
  let currentViewMode = 'grid'; // 'grid' | 'orbit'

  // CRM Active Filter State
  const activeFilters = {
    search: '',
    source: '',
    brand: '',
    ig: '',
    fb: '',
    platform: '',
    format: '',
    category: '',
    dimensions: '',
    duration: '',
    datePreset: 'all',
    dateFrom: '',
    dateTo: '',
    groupBy: 'none',
    sortOrder: 'duration-desc'
  };

  // DOM Elements
  const elTotalAds = document.getElementById('metric-total-ads');
  const elWinningAds = document.getElementById('metric-winning-ads');
  const elVideoRatio = document.getElementById('metric-video-ratio');
  const elUniqueBrands = document.getElementById('metric-unique-brands');
  const elEvergreenAds = document.getElementById('metric-evergreen-ads');

  // Filter Elements
  const elSearchInput = document.getElementById('search-input');
  const elFilterSource = document.getElementById('filter-source');
  const elFilterBrand = document.getElementById('filter-brand');
  const elFilterIg = document.getElementById('filter-ig');
  const elFilterFb = document.getElementById('filter-fb');
  const elFilterPlatform = document.getElementById('filter-platform');
  const elFilterFormat = document.getElementById('filter-format');
  const elFilterCategory = document.getElementById('filter-category');
  const elFilterDimensions = document.getElementById('filter-dimensions');
  const elFilterDuration = document.getElementById('filter-duration');
  const elFilterDatePreset = document.getElementById('filter-date-preset');
  const elCustomDateBox = document.getElementById('custom-date-box');
  const elDateFrom = document.getElementById('date-from');
  const elDateTo = document.getElementById('date-to');
  const elGroupBy = document.getElementById('group-by');
  const elSortOrder = document.getElementById('sort-order');
  const elBtnClearFilters = document.getElementById('btn-clear-filters');
  const elActivePillsBar = document.getElementById('active-pills-bar');
  const elPillsList = document.getElementById('pills-list');

  // View & Grid Elements
  const elViewGrid = document.getElementById('view-mode-grid');
  const elViewOrbit = document.getElementById('view-mode-orbit');
  const elEmptyState = document.getElementById('empty-state');
  const elAdsGridContainer = document.getElementById('ads-grid-container');
  const elAdsGrid = document.getElementById('ads-grid');
  const elOrbitContainer = document.getElementById('orbit-view-container');
  const elBtnFinishSort = document.getElementById('btn-finish-and-sort');

  // Reset Modal Elements
  const elBtnResetLibrary = document.getElementById('btn-reset-library');
  const elResetModal = document.getElementById('reset-modal');
  const elBtnCancelReset = document.getElementById('btn-cancel-reset');
  const elBtnConfirmReset = document.getElementById('btn-confirm-reset');

  // Drawer Elements
  const elDrawerBackdrop = document.getElementById('drawer-backdrop');
  const elDrawerPanel = document.getElementById('drawer-panel');
  const elDrawerClose = document.getElementById('drawer-close');
  const elDrawerAvatar = document.getElementById('drawer-brand-avatar');
  const elDrawerBrand = document.getElementById('drawer-brand-name');
  const elDrawerAdId = document.getElementById('drawer-ad-id');
  const elBtnCopyId = document.getElementById('btn-copy-id');
  const elDrawerMediaBox = document.getElementById('drawer-media-box');
  const elDrawerDimensions = document.getElementById('drawer-dimensions');
  const elDrawerAspectRatio = document.getElementById('drawer-aspect-ratio');
  const elDrawerDuration = document.getElementById('drawer-duration');
  const elDrawerFormat = document.getElementById('drawer-format');
  const elDrawerPlatforms = document.getElementById('drawer-platforms');
  const elDrawerIgAccount = document.getElementById('drawer-ig-account');
  const elDrawerFbPage = document.getElementById('drawer-fb-page');
  const elDrawerActiveDates = document.getElementById('drawer-active-dates');
  const elDrawerVersionRow = document.getElementById('drawer-version-row');
  const elDrawerVersionText = document.getElementById('drawer-version-text');
  const elDrawerHeadline = document.getElementById('drawer-headline-text');
  const elDrawerCopyText = document.getElementById('drawer-copy-text');
  const elDrawerCta = document.getElementById('drawer-cta');
  const elDrawerLanding = document.getElementById('drawer-landing-page');
  const elDrawerDownload = document.getElementById('drawer-download-media');
  const elDrawerLive = document.getElementById('drawer-live-meta');

  // Export Buttons
  const elBtnExportExcel = document.getElementById('btn-export-excel');
  const elBtnExportCSV = document.getElementById('btn-export-csv');
  const elBtnBulkZip = document.getElementById('btn-bulk-zip');
  const elBtnVisualReport = document.getElementById('btn-visual-report');
  const elBtnSyncStorage = document.getElementById('btn-sync-storage');
  const elBtnLoadSample = document.getElementById('btn-load-sample');
  const elBtnEmptySample = document.getElementById('btn-empty-sample');

  // Google Drive Modal
  const elModalGDrive = document.getElementById('modal-gdrive');
  const elBtnGDriveSettings = document.getElementById('btn-gdrive-settings');
  const elModalGDriveClose = document.getElementById('modal-gdrive-close');
  const elModalGDriveSave = document.getElementById('modal-gdrive-save');
  const elModalGDriveCancel = document.getElementById('modal-gdrive-cancel');
  const elInputWebhook = document.getElementById('gdrive-webhook-input');
  const elInputRootFolder = document.getElementById('gdrive-root-folder');

  // Realistic Multi-Brand Dataset for instant demo testing
  const SAMPLE_BRAND_DATASET = [
    {
      ad_archive_id: '100101', id: '100101',
      page_name: 'Nike', page_id: 'nike',
      instagram_actor: '@nike', facebook_page_url: 'https://facebook.com/nike',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1080, height: 1920 }, dimension_str: '1080x1920',
      aspect_ratio: '9:16', aspect_label: '9:16 Vertical (Story / Reel)',
      platforms: ['instagram', 'facebook', 'audience_network'],
      has_multiple_versions: true, version_count: 3,
      thumbnailUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-running-on-a-running-track-41584-large.mp4',
      headline: 'Engineered for Unstoppable Speed — Nike Air Zoom',
      body: 'Break through your limits. The all-new Nike Air Zoom Pegasus delivers responsive cushioning and lightweight energy return on every stride. Free shipping & 60-day trial for Nike Members.',
      caption: 'Break through your limits. The all-new Nike Air Zoom Pegasus delivers responsive cushioning.',
      hook: 'Break through your limits with Nike Air Zoom Pegasus',
      cta_text: 'Shop Now', link_url: 'https://nike.com/running', destinationUrl: 'https://nike.com/running',
      start_date: '2025-11-01T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 114, duration_formatted: '114 days (3 mos, 23 days)', duration_short: '114d'
    },
    {
      ad_archive_id: '100102', id: '100102',
      page_name: 'Nike', page_id: 'nike',
      instagram_actor: '@nikerunning', facebook_page_url: 'https://facebook.com/nike',
      format: 'Carousel', mediaType: 'carousel',
      dimensions: { width: 1080, height: 1080 }, dimension_str: '1080x1080',
      aspect_ratio: '1:1', aspect_label: '1:1 Square (Feed)',
      platforms: ['instagram', 'facebook'],
      has_multiple_versions: false, version_count: 1,
      thumbnailUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=600&auto=format&fit=crop&q=80',
      videoUrl: '',
      headline: 'Find Your Perfect Fit — Pegasus, Invincible & Vaporfly',
      body: 'Whether you are training for a 5K or a marathon, discover the footwear innovation trusted by world champions. Swipe to explore all models.',
      caption: 'Whether you are training for a 5K or a marathon, discover the footwear innovation trusted by world champions.',
      hook: 'Find Your Perfect Fit — Pegasus, Invincible & Vaporfly',
      cta_text: 'Explore Models', link_url: 'https://nike.com/marathon', destinationUrl: 'https://nike.com/marathon',
      start_date: '2026-01-05T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 49, duration_formatted: '49 days (1 mo, 18 days)', duration_short: '49d'
    },
    {
      ad_archive_id: '100201', id: '100201',
      page_name: 'Adidas', page_id: 'adidas',
      instagram_actor: '@adidas', facebook_page_url: 'https://facebook.com/adidas',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1080, height: 1920 }, dimension_str: '1080x1920',
      aspect_ratio: '9:16', aspect_label: '9:16 Vertical (Story / Reel)',
      platforms: ['instagram', 'facebook', 'whatsapp'],
      has_multiple_versions: true, version_count: 2,
      thumbnailUrl: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=600&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-close-up-of-sneakers-of-a-man-tying-his-laces-41585-large.mp4',
      headline: 'Ultraboost Light — Epic Energy Return',
      body: 'Experience epic energy return with the lightest Ultraboost ever made. Designed with 30% lighter Boost material. Order now with free 30-day returns.',
      caption: 'Experience epic energy return with the lightest Ultraboost ever made. Designed with 30% lighter Boost material.',
      hook: 'Experience epic energy with the lightest Ultraboost ever made',
      cta_text: 'Shop Now', link_url: 'https://adidas.com/ultraboost', destinationUrl: 'https://adidas.com/ultraboost',
      start_date: '2025-12-15T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 70, duration_formatted: '70 days (2 mos, 9 days)', duration_short: '70d'
    },
    {
      ad_archive_id: '100202', id: '100202',
      page_name: 'Adidas', page_id: 'adidas',
      instagram_actor: '@adidasoriginals', facebook_page_url: 'https://facebook.com/adidas',
      format: 'Image', mediaType: 'single_post',
      dimensions: { width: 1080, height: 1080 }, dimension_str: '1080x1080',
      aspect_ratio: '1:1', aspect_label: '1:1 Square (Feed)',
      platforms: ['instagram', 'facebook'],
      has_multiple_versions: false, version_count: 1,
      thumbnailUrl: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1587563871167-1ee9c731aefb?w=600&auto=format&fit=crop&q=80',
      videoUrl: '',
      headline: 'Samba Classic — The Original Street Icon',
      body: 'From pitch heritage to everyday streetwear. Grab the authentic Samba OG in black and white leather before it sells out.',
      caption: 'From pitch heritage to everyday streetwear. Grab the authentic Samba OG in black and white leather.',
      hook: 'From pitch heritage to everyday streetwear — Samba OG',
      cta_text: 'Buy Now', link_url: 'https://adidas.com/samba', destinationUrl: 'https://adidas.com/samba',
      start_date: '2026-02-01T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 23, duration_formatted: '23 days', duration_short: '23d'
    },
    {
      ad_archive_id: '100301', id: '100301',
      page_name: 'ASICS', page_id: 'asics',
      instagram_actor: '@asics', facebook_page_url: 'https://facebook.com/asics',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1080, height: 1920 }, dimension_str: '1080x1920',
      aspect_ratio: '9:16', aspect_label: '9:16 Vertical (Story / Reel)',
      platforms: ['instagram', 'facebook', 'audience_network'],
      has_multiple_versions: true, version_count: 4,
      thumbnailUrl: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=600&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-athlete-putting-on-running-shoes-41586-large.mp4',
      headline: 'Sound Mind, Sound Body — GEL-Nimbus 26 Max Cushion',
      body: 'Soft landings like you are floating on a cloud. PureGEL technology gives you supreme impact absorption on your longest runs. Tested and approved by podiatrists.',
      caption: 'Soft landings like you are floating on a cloud. PureGEL technology gives you supreme impact absorption.',
      hook: 'Soft landings like floating on a cloud with GEL-Nimbus 26',
      cta_text: 'Learn More', link_url: 'https://asics.com/nimbus', destinationUrl: 'https://asics.com/nimbus',
      start_date: '2025-10-15T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 131, duration_formatted: '131 days (4 mos, 9 days)', duration_short: '131d'
    },
    {
      ad_archive_id: '100302', id: '100302',
      page_name: 'ASICS', page_id: 'asics',
      instagram_actor: '@asicsrunning', facebook_page_url: 'https://facebook.com/asics',
      format: 'Image', mediaType: 'single_post',
      dimensions: { width: 1200, height: 628 }, dimension_str: '1200x628',
      aspect_ratio: '16:9', aspect_label: '16:9 Landscape (Video)',
      platforms: ['facebook', 'audience_network'],
      has_multiple_versions: false, version_count: 1,
      thumbnailUrl: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=600&auto=format&fit=crop&q=80',
      videoUrl: '',
      headline: 'Novablast 4 — Explosive Bounce for Daily Training',
      body: 'Feel the trampoline effect underfoot. FF BLAST PLUS ECO cushioning delivers unmatched spring and responsive toe-off.',
      caption: 'Feel the trampoline effect underfoot. FF BLAST PLUS ECO cushioning delivers unmatched spring.',
      hook: 'Feel the trampoline bounce underfoot with Novablast 4',
      cta_text: 'Shop Now', link_url: 'https://asics.com/novablast', destinationUrl: 'https://asics.com/novablast',
      start_date: '2026-01-18T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 36, duration_formatted: '36 days (1 mo, 5 days)', duration_short: '36d'
    },
    {
      ad_archive_id: '100401', id: '100401',
      page_name: 'Gymshark', page_id: 'gymshark',
      instagram_actor: '@gymshark', facebook_page_url: 'https://facebook.com/gymshark',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1080, height: 1920 }, dimension_str: '1080x1920',
      aspect_ratio: '9:16', aspect_label: '9:16 Vertical (Story / Reel)',
      platforms: ['instagram', 'facebook'],
      has_multiple_versions: true, version_count: 2,
      thumbnailUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-young-woman-working-out-with-dumbbells-41587-large.mp4',
      headline: 'Adaptive Seamless — Zero Distraction Lifting',
      body: 'Squat-proof, sweat-wicking, and engineered for high-intensity gym sessions. Discover our bestselling seamless leggings and crop tops.',
      caption: 'Squat-proof, sweat-wicking, and engineered for high-intensity gym sessions. Discover our bestselling seamless.',
      hook: 'Squat-proof seamless engineered for pure gym performance',
      cta_text: 'Shop Leggings', link_url: 'https://gymshark.com/seamless', destinationUrl: 'https://gymshark.com/seamless',
      start_date: '2026-02-10T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 14, duration_formatted: '14 days', duration_short: '14d'
    },
    {
      ad_archive_id: '100501', id: '100501',
      page_name: 'Athletic Greens (AG1)', page_id: 'athleticgreens',
      instagram_actor: '@drinkag1', facebook_page_url: 'https://facebook.com/drinkag1',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1080, height: 1920 }, dimension_str: '1080x1920',
      aspect_ratio: '9:16', aspect_label: '9:16 Vertical (Story / Reel)',
      platforms: ['instagram', 'facebook', 'audience_network'],
      has_multiple_versions: true, version_count: 5,
      thumbnailUrl: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=600&auto=format&fit=crop&q=80',
      videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-woman-drinking-a-green-smoothie-at-home-41588-large.mp4',
      headline: 'Why I Replaced 8 Different Bottles with 1 Daily Scoop',
      body: '75 vitamins, minerals, and whole-food sourced nutrients to support gut health, focus, and sustained daily energy. Risk-free 90-day money-back guarantee.',
      caption: '75 vitamins, minerals, and whole-food sourced nutrients to support gut health, focus, and sustained energy.',
      hook: 'Why I replaced 8 different bottles with 1 daily scoop of AG1',
      cta_text: 'Get 5 Free Travel Packs', link_url: 'https://drinkag1.com/starter', destinationUrl: 'https://drinkag1.com/starter',
      start_date: '2025-08-01T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 206, duration_formatted: '206 days (6 mos, 23 days)', duration_short: '206d'
    },
    {
      source: 'google', channel: 'Google Ads',
      ad_archive_id: 'CR990011223344', id: 'CR990011223344',
      page_name: 'Shopify', page_id: 'AR1122334455',
      domain: 'shopify.com', instagram_actor: 'shopify.com',
      facebook_page_url: 'https://adstransparency.google.com/advertiser/AR1122334455',
      format: 'Video', mediaType: 'video',
      dimensions: { width: 1280, height: 720 }, dimension_str: '1280x720',
      aspect_ratio: '16:9', aspect_label: '16:9 YouTube / Video',
      platforms: ['google', 'youtube'],
      thumbnailUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&auto=format&fit=crop&q=80',
      preview_url: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&auto=format&fit=crop&q=80',
      videoUrl: '',
      headline: 'Start Selling Worldwide with Shopify — Free Trial',
      body: 'Launch your online store in minutes with built-in checkout, POS, and marketing automation.',
      caption: 'shopify.com',
      hook: 'Launch your online store in minutes with built-in checkout',
      cta_text: 'Start Free Trial', link_url: 'https://shopify.com', destinationUrl: 'https://shopify.com',
      canonicalUrl: 'https://adstransparency.google.com/advertiser/AR1122334455/creative/CR990011223344',
      start_date: '2025-12-01T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 92, duration_formatted: '92 days (3 mos)', duration_short: '92d'
    },
    {
      source: 'google', channel: 'Google Ads',
      ad_archive_id: 'CR990011223345', id: 'CR990011223345',
      page_name: 'HubSpot', page_id: 'AR5566778899',
      domain: 'hubspot.com', instagram_actor: 'hubspot.com',
      facebook_page_url: 'https://adstransparency.google.com/advertiser/AR5566778899',
      format: 'Text', mediaType: 'text',
      dimensions: { width: 1080, height: 1080 }, dimension_str: 'Text Search',
      aspect_ratio: '1:1', aspect_label: 'Search Text Ad',
      platforms: ['google'],
      thumbnailUrl: '', preview_url: '', videoUrl: '',
      headline: 'HubSpot CRM Platform — Grow Better with AI',
      body: 'Free CRM, marketing automation, and sales pipeline tracking built for scaling teams.',
      caption: 'hubspot.com',
      hook: 'HubSpot CRM Platform — Grow Better with AI',
      cta_text: 'Get Started Free', link_url: 'https://hubspot.com', destinationUrl: 'https://hubspot.com',
      canonicalUrl: 'https://adstransparency.google.com/advertiser/AR5566778899/creative/CR990011223345',
      start_date: '2026-01-10T00:00:00.000Z', end_date: null, is_active: true,
      active_days: 52, duration_formatted: '52 days', duration_short: '52d'
    }
  ];

  // Initialize
  async function init() {
    await AdDB.init();
    await syncFromBackground();
    await reloadData();
    attachListeners();
  }

  async function syncFromBackground() {
    return new Promise(resolve => {
      chrome.runtime.sendMessage({ type: 'GET_STORED_ADS' }, async (res) => {
        if (res && res.ads && res.ads.length > 0) {
          await AdDB.putBatch(res.ads);
        }
        resolve();
      });
    });
  }

  async function reloadData() {
    allAds = await AdDB.getAllAds();
    if (allAds.length === 0) {
      // If DB empty, load sample brand dataset for immediate exploration
      allAds = [...SAMPLE_BRAND_DATASET];
    }
    populateFilterDropdowns();
    applyFilters();
  }

  // Populate CRM Filter Dropdowns dynamically with counts
  function populateFilterDropdowns() {
    // 1. Brand / Advertiser Dropdown
    const brandCounts = new Map();
    allAds.forEach(a => {
      const b = a.page_name || 'Unknown Brand';
      brandCounts.set(b, (brandCounts.get(b) || 0) + 1);
    });

    const sortedBrands = Array.from(brandCounts.keys()).sort();
    elFilterBrand.innerHTML = `<option value="">All Brands / Advertisers (${allAds.length})</option>`;
    sortedBrands.forEach(b => {
      const opt = document.createElement('option');
      opt.value = b;
      opt.textContent = `${b} (${brandCounts.get(b)})`;
      if (b === activeFilters.brand) opt.selected = true;
      elFilterBrand.appendChild(opt);
    });

    // 2. Instagram Accounts Dropdown
    const igCounts = new Map();
    allAds.forEach(a => {
      if (a.instagram_actor) {
        igCounts.set(a.instagram_actor, (igCounts.get(a.instagram_actor) || 0) + 1);
      }
    });
    const sortedIgs = Array.from(igCounts.keys()).sort();
    elFilterIg.innerHTML = '<option value="">All Instagram Accounts</option>';
    sortedIgs.forEach(ig => {
      const opt = document.createElement('option');
      opt.value = ig;
      opt.textContent = `${ig} (${igCounts.get(ig)})`;
      if (ig === activeFilters.ig) opt.selected = true;
      elFilterIg.appendChild(opt);
    });

    // 3. Facebook Pages Dropdown
    const fbPages = new Set(allAds.map(a => a.page_name).filter(Boolean));
    elFilterFb.innerHTML = '<option value="">All Facebook Pages</option>';
    Array.from(fbPages).sort().forEach(p => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      if (p === activeFilters.fb) opt.selected = true;
      elFilterFb.appendChild(opt);
    });
  }

  // True Interval Overlap Logic (Fixes Date Filtering Bug)
  function isAdActiveInDateRange(ad, rangeStart, rangeEnd) {
    if (!rangeStart && !rangeEnd) return true;

    let startMs = Date.parse(ad.start_date || ad.captured_at);
    if (!startMs || isNaN(startMs)) return true;

    let endMs = ad.end_date ? Date.parse(ad.end_date) : null;
    if (!endMs || isNaN(endMs) || ad.is_active) {
      endMs = Date.now();
    }

    const fStartMs = rangeStart ? Date.parse(rangeStart) : 0;
    const fEndMs = rangeEnd ? (Date.parse(rangeEnd) + 86400000 - 1) : Infinity;

    // Active Interval Overlap: max(start, fStart) <= min(end, fEnd)
    const overlapStart = Math.max(startMs, fStartMs);
    const overlapEnd = Math.min(endMs, fEndMs);

    return overlapStart <= overlapEnd;
  }

  // Resolve Date Preset to actual Start & End strings
  function resolveDatePreset(preset) {
    const now = new Date();
    const currentYear = now.getFullYear();

    if (preset === 'last_7d') {
      const d = new Date(now.getTime() - (7 * 86400000));
      return { start: d.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    if (preset === 'last_30d') {
      const d = new Date(now.getTime() - (30 * 86400000));
      return { start: d.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    if (preset === 'last_60d') {
      const d = new Date(now.getTime() - (60 * 86400000));
      return { start: d.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }
    if (preset === 'last_90d') {
      const d = new Date(now.getTime() - (90 * 86400000));
      return { start: d.toISOString().slice(0, 10), end: now.toISOString().slice(0, 10) };
    }

    // Specific Months
    const months = {
      month_jan: 0, month_feb: 1, month_mar: 2, month_apr: 3,
      month_may: 4, month_jun: 5, month_jul: 6, month_aug: 7,
      month_sep: 8, month_oct: 9, month_nov: 10, month_dec: 11
    };

    if (months[preset] !== undefined) {
      const mIdx = months[preset];
      // Target current year month (or previous year if current month hasn't arrived)
      const year = (mIdx > now.getMonth()) ? currentYear - 1 : currentYear;
      const s = new Date(year, mIdx, 1);
      const e = new Date(year, mIdx + 1, 0);
      return { start: s.toISOString().slice(0, 10), end: e.toISOString().slice(0, 10) };
    }

    if (preset === 'year_2026') {
      return { start: '2026-01-01', end: '2026-12-31' };
    }
    if (preset === 'year_2025') {
      return { start: '2025-01-01', end: '2025-12-31' };
    }

    return { start: '', end: '' };
  }

  // Master Filter & Grouping Engine
  function applyFilters() {
    activeFilters.search = elSearchInput.value.trim().toLowerCase();
    activeFilters.source = elFilterSource ? elFilterSource.value : '';
    activeFilters.brand = elFilterBrand.value;
    activeFilters.ig = elFilterIg.value;
    activeFilters.fb = elFilterFb.value;
    activeFilters.platform = elFilterPlatform.value;
    activeFilters.format = elFilterFormat.value;
    activeFilters.category = elFilterCategory ? elFilterCategory.value : '';
    activeFilters.dimensions = elFilterDimensions.value;
    activeFilters.duration = elFilterDuration.value;
    activeFilters.datePreset = elFilterDatePreset.value;
    activeFilters.dateFrom = elDateFrom.value;
    activeFilters.dateTo = elDateTo.value;
    activeFilters.groupBy = elGroupBy.value;
    activeFilters.sortOrder = elSortOrder.value;

    // Resolve date boundary
    let fStart = '';
    let fEnd = '';
    if (activeFilters.datePreset === 'custom') {
      fStart = activeFilters.dateFrom;
      fEnd = activeFilters.dateTo;
    } else if (activeFilters.datePreset !== 'all') {
      const resolved = resolveDatePreset(activeFilters.datePreset);
      fStart = resolved.start;
      fEnd = resolved.end;
    }

    filteredAds = allAds.filter(ad => {
      // 0. Channel / Source Filter (Meta vs Google)
      const adSource = ad.source || 'meta';
      if (activeFilters.source && adSource !== activeFilters.source) {
        return false;
      }

      // 1. Text Search
      if (activeFilters.search) {
        const text = `${ad.page_name} ${ad.headline} ${ad.body} ${ad.hook} ${ad.cta_text} ${ad.id} ${ad.instagram_actor} ${ad.domain || ''}`.toLowerCase();
        if (!text.includes(activeFilters.search)) return false;
      }

      // 2. Brand / Advertiser Segmentation
      if (activeFilters.brand && ad.page_name !== activeFilters.brand) {
        return false;
      }

      // 3. Instagram Account
      if (activeFilters.ig && ad.instagram_actor !== activeFilters.ig) {
        return false;
      }

      // 4. Facebook Page
      if (activeFilters.fb && ad.page_name !== activeFilters.fb) {
        return false;
      }

      // 5. Platform Filter
      if (activeFilters.platform) {
        const plats = ad.platforms || [];
        if (activeFilters.platform === 'multi') {
          if (plats.length < 2) return false;
        } else {
          if (!plats.includes(activeFilters.platform)) return false;
        }
      }

      // 6. Format Filter
      if (activeFilters.format) {
        if (activeFilters.format === 'DCO') {
          if (!ad.has_multiple_versions && ad.format !== 'DCO') return false;
        } else if (ad.format !== activeFilters.format) {
          return false;
        }
      }

      // 6.5 Category / Angle Filter
      if (activeFilters.category && ad.primaryCategory !== activeFilters.category) {
        return false;
      }

      // 7. Dimensions & Aspect Ratio Filter
      if (activeFilters.dimensions) {
        if (ad.aspect_ratio !== activeFilters.dimensions) {
          return false;
        }
      }

      // 8. Running Duration Filter
      const days = ad.active_days || 1;
      if (activeFilters.duration === 'testing' && days > 7) return false;
      if (activeFilters.duration === 'validating' && (days <= 7 || days > 30)) return false;
      if (activeFilters.duration === 'winning' && days < 30) return false;
      if (activeFilters.duration === 'scaled' && days < 60) return false;
      if (activeFilters.duration === 'evergreen' && days < 90) return false;
      if (activeFilters.duration === '6months' && days < 180) return false;
      if (activeFilters.duration === '1year' && days < 365) return false;

      // 9. True Interval Date Range Overlap
      if (fStart || fEnd) {
        if (!isAdActiveInDateRange(ad, fStart, fEnd)) {
          return false;
        }
      }

      return true;
    });

    // Sorting
    filteredAds.sort((a, b) => {
      const daysA = a.active_days || 1;
      const daysB = b.active_days || 1;
      const dateA = Date.parse(a.start_date || a.captured_at) || 0;
      const dateB = Date.parse(b.start_date || b.captured_at) || 0;

      if (activeFilters.sortOrder === 'duration-desc') return daysB - daysA;
      if (activeFilters.sortOrder === 'duration-asc') return daysA - daysB;
      if (activeFilters.sortOrder === 'date-desc') return dateB - dateA;
      if (activeFilters.sortOrder === 'brand-asc') return (a.page_name || '').localeCompare(b.page_name || '');
      return 0;
    });

    updateMetrics();
    renderActivePills();
    renderView();
  }

  // Update Metric Strip
  function updateMetrics() {
    const total = filteredAds.length;
    elTotalAds.textContent = total.toLocaleString();

    if (total === 0) {
      elWinningAds.textContent = '0';
      elVideoRatio.textContent = '0%';
      elUniqueBrands.textContent = '0';
      elEvergreenAds.textContent = '0';
      return;
    }

    const winning = filteredAds.filter(a => (a.active_days || 1) >= 30).length;
    const evergreen = filteredAds.filter(a => (a.active_days || 1) >= 90).length;
    const videos = filteredAds.filter(a => a.format === 'Video').length;
    const uniquePages = new Set(filteredAds.map(a => a.page_name || 'Unknown')).size;

    elWinningAds.textContent = winning.toLocaleString();
    elVideoRatio.textContent = `${Math.round((videos / total) * 100)}%`;
    elUniqueBrands.textContent = uniquePages.toLocaleString();
    elEvergreenAds.textContent = evergreen.toLocaleString();
  }

  // Render Interactive Filter Chips / Pills
  function renderActivePills() {
    const pills = [];

    if (activeFilters.source) pills.push({ key: 'source', label: `Channel: ${activeFilters.source === 'google' ? 'Google Ads' : 'Meta Ads'}` });
    if (activeFilters.brand) pills.push({ key: 'brand', label: `Brand: ${activeFilters.brand}` });
    if (activeFilters.ig) pills.push({ key: 'ig', label: `IG: ${activeFilters.ig}` });
    if (activeFilters.fb) pills.push({ key: 'fb', label: `FB: ${activeFilters.fb}` });
    if (activeFilters.platform) pills.push({ key: 'platform', label: `Platform: ${activeFilters.platform}` });
    if (activeFilters.format) pills.push({ key: 'format', label: `Format: ${activeFilters.format}` });
    if (activeFilters.dimensions) pills.push({ key: 'dimensions', label: `Ratio: ${activeFilters.dimensions}` });
    if (activeFilters.duration) pills.push({ key: 'duration', label: `Duration: ${activeFilters.duration}` });
    if (activeFilters.datePreset !== 'all') {
      const txt = elFilterDatePreset.options[elFilterDatePreset.selectedIndex]?.textContent || activeFilters.datePreset;
      pills.push({ key: 'datePreset', label: txt });
    }
    if (activeFilters.search) pills.push({ key: 'search', label: `Search: "${activeFilters.search}"` });

    if (pills.length === 0) {
      elActivePillsBar.style.display = 'none';
      elPillsList.innerHTML = '';
      return;
    }

    elActivePillsBar.style.display = 'flex';
    elPillsList.innerHTML = pills.map(p => `
      <span class="pill-chip">
        <span>${p.label}</span>
        <span class="pill-chip-remove" data-remove="${p.key}">✕</span>
      </span>
    `).join('');

    elPillsList.querySelectorAll('[data-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.remove;
        if (key === 'source' && elFilterSource) elFilterSource.value = '';
        if (key === 'brand') elFilterBrand.value = '';
        if (key === 'ig') elFilterIg.value = '';
        if (key === 'fb') elFilterFb.value = '';
        if (key === 'platform') elFilterPlatform.value = '';
        if (key === 'format') elFilterFormat.value = '';
        if (key === 'dimensions') elFilterDimensions.value = '';
        if (key === 'duration') elFilterDuration.value = '';
        if (key === 'datePreset') {
          elFilterDatePreset.value = 'all';
          elCustomDateBox.style.display = 'none';
        }
        if (key === 'search') elSearchInput.value = '';
        applyFilters();
      });
    });
  }

  // Render Content View (Flat Grid, Grouped Grid, or 3D Orbit)
  function renderView() {
    if (currentViewMode === 'orbit') {
      elAdsGridContainer.style.display = 'none';
      elEmptyState.style.display = 'none';
      elOrbitContainer.style.display = 'block';
      if (!orbitalInstance) {
        orbitalInstance = new OrbitalSphere(elOrbitContainer, {
          coreTheme: 'cobalt',
          accentColor: '#3B82F6',
          onTileClick: (ad) => openDrawer(ad),
          onCoreClick: () => elBtnFinishSort.click()
        });
      }
      orbitalInstance.measure();
      orbitalInstance.setAds(filteredAds);
      return;
    }

    elOrbitContainer.style.display = 'none';

    if (filteredAds.length === 0) {
      elAdsGridContainer.style.display = 'none';
      elEmptyState.style.display = 'block';
      return;
    }

    elEmptyState.style.display = 'none';
    elAdsGridContainer.style.display = 'block';
    elAdsGrid.innerHTML = '';

    // Check if grouping is active
    if (activeFilters.groupBy === 'none') {
      filteredAds.forEach(ad => {
        elAdsGrid.appendChild(createAdCardElement(ad));
      });
    } else {
      // Grouping logic
      const groups = new Map();
      filteredAds.forEach(ad => {
        let key = 'Other';
        if (activeFilters.groupBy === 'channel') key = ad.source === 'google' ? '🔵 Google Ads Transparency' : '🟦 Meta Ads Library';
        if (activeFilters.groupBy === 'brand') key = ad.page_name || 'Unknown Brand';
        if (activeFilters.groupBy === 'format') key = ad.format || 'Unknown Format';
        if (activeFilters.groupBy === 'platform') key = (ad.platforms && ad.platforms[0]) ? ad.platforms[0].toUpperCase() : 'General';
        if (activeFilters.groupBy === 'duration') {
          const d = ad.active_days || 1;
          if (d >= 90) key = '💎 Evergreen (> 90 Days)';
          else if (d >= 30) key = '🔥 Winning (30 - 90 Days)';
          else if (d >= 8) key = 'Validating (8 - 30 Days)';
          else key = 'Testing (< 7 Days)';
        }

        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(ad);
      });

      // Render grouped sections
      groups.forEach((adsInGroup, groupTitle) => {
        const sec = document.createElement('div');
        sec.className = 'group-section';

        sec.innerHTML = `
          <div class="group-header">
            <span class="group-title">${groupTitle} <span class="group-count">${adsInGroup.length}</span></span>
          </div>
          <div class="ads-grid" style="display: grid;"></div>
        `;

        const gridEl = sec.querySelector('.ads-grid');
        adsInGroup.forEach(ad => {
          gridEl.appendChild(createAdCardElement(ad));
        });

        elAdsGrid.appendChild(sec);
      });
    }
  }

  // Create Individual Card DOM element
  function createAdCardElement(ad) {
    const card = document.createElement('div');
    card.className = 'ad-card-item';

    const days = ad.active_days || 1;
    const isWinning = days >= 30;

    let thumbUrl = ad.thumbnailUrl || ad.preview_url || '';
    if (!thumbUrl && ad.images && ad.images.length > 0) thumbUrl = ad.images[0];
    if (!thumbUrl && ad.videos && ad.videos[0]) thumbUrl = ad.videos[0].preview_url;
    if (thumbUrl === ad.page_avatar) thumbUrl = '';

    const isVideo = ad.format === 'Video';
    const isCarousel = ad.format === 'Carousel';
    const isText = ad.format === 'Text';
    const isGoogle = ad.source === 'google';

    const thumbHtml = thumbUrl ? `
      <div style="position: relative; width: 100%; height: 100%;">
        <img src="${thumbUrl}" alt="Creative Preview" loading="lazy" style="width: 100%; height: 100%; object-fit: cover;">
        ${isVideo ? `<span style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.8); color: #fff; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; backdrop-filter: blur(4px);">▶ Video</span>` : ''}
        ${isCarousel ? `<span style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.8); color: #fff; font-size: 11px; font-weight: 600; padding: 3px 8px; border-radius: 6px; backdrop-filter: blur(4px);">❐ Carousel</span>` : ''}
      </div>
    ` : `<div style="color: #E2E8F0; font-size: 12.5px; display: flex; flex-direction: column; justify-content: center; padding: 16px; height: 100%; background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); box-sizing: border-box;">
          <span style="font-size: 10px; text-transform: uppercase; letter-spacing: 0.04em; color: #38bdf8; font-weight: 700; margin-bottom: 6px;">${isGoogle ? (isText ? 'Google Search Text Ad' : 'Google Display / Video') : 'Creative Preview'}</span>
          <strong style="font-size: 13px; color: #fff; margin-bottom: 6px;">${ad.headline || ad.hook || ad.page_name || ''}</strong>
          <span style="font-size: 11.5px; color: #94a3b8; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical;">${ad.body || ad.domain || ''}</span>
        </div>`;

    card.innerHTML = `
      <div class="ad-thumb-box">
        ${thumbHtml}
        <div class="card-duration-badge ${isWinning ? 'winning' : ''}">
          ${isWinning ? '🔥 ' : '⏱ '}${ad.duration_short || `${days}d`} Active
        </div>
        <div class="card-format-tag">${isGoogle ? 'Google' : 'Meta'} • ${ad.format} • ${ad.aspect_ratio || '1:1'}</div>
      </div>
      <div class="ad-info-box">
        <div class="ad-brand-row" style="display: flex; align-items: center; gap: 8px;">
          <img src="${ad.page_avatar || '../icons/icon-32.png'}" alt="${ad.page_name}" style="width: 26px; height: 26px; border-radius: 50%; object-fit: cover; flex-shrink: 0;">
          <div style="min-width: 0; flex: 1;">
            <span class="ad-brand-title" title="${ad.page_name}" style="display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600;">${ad.page_name || 'Advertiser'}</span>
            <span style="font-size: 11px; color: var(--text-muted); display: block;">${ad.instagram_actor || ''}</span>
          </div>
        </div>
        <div class="ad-headline-text">${ad.headline || ad.hook || 'No Headline Extracted'}</div>
        <div class="ad-copy-snippet">${ad.body || ad.caption || ''}</div>
        <div class="ad-cta-row">
          <span class="ad-cta-tag">${ad.cta_text || 'Learn More'}</span>
          <div class="ad-card-actions">
            <button class="icon-btn" title="Inspect Full Ad Details">🔍</button>
            <a href="${ad.canonicalUrl || `https://www.facebook.com/ads/library/?id=${ad.id}`}" target="_blank" class="icon-btn" title="Open in Meta Ad Library">↗</a>
          </div>
        </div>
      </div>
    `;

    card.querySelectorAll('img').forEach(img => {
      img.addEventListener('error', () => {
        img.src = '../icons/icon-48.png';
      }, { once: true });
    });

    card.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') return;
      openDrawer(ad);
    });

    return card;
  }

  // Open Detailed Inspection Drawer
  function openDrawer(ad) {
    currentInspectedAd = ad;
    document.body.classList.add('drawer-open');

    elDrawerBrand.textContent = ad.page_name || 'Advertiser';
    elDrawerAdId.textContent = `Library ID: ${ad.id || ad.ad_archive_id}`;
    elDrawerAvatar.src = ad.page_avatar || '../icons/icon-48.png';

    // Creative Media Showcase (Video / Carousel / Image)
    const hasCards = ad.cards && ad.cards.length > 1;
    if (ad.format === 'Video' && (ad.videoUrl || (ad.videos && ad.videos[0]))) {
      const vUrl = ad.videoUrl || ad.videos[0].url;
      elDrawerMediaBox.innerHTML = `
        <video src="${vUrl}" poster="${ad.thumbnailUrl || ''}" controls autoplay muted playsinline style="max-width:100%; max-height:360px; border-radius:10px;"></video>
      `;
    } else if (hasCards) {
      let currentCardIdx = 0;
      const renderCarousel = () => {
        const cardItem = ad.cards[currentCardIdx];
        const cardImg = cardItem.image_url || cardItem.original_image_url || ad.thumbnailUrl;
        elDrawerMediaBox.innerHTML = `
          <div style="position: relative; width: 100%; display: flex; flex-direction: column; align-items: center;">
            <div style="position: relative; max-width: 100%; max-height: 360px; border-radius: 10px; overflow: hidden;">
              <img src="${cardImg}" style="max-width: 100%; max-height: 360px; object-fit: contain; border-radius: 10px;">
              <span style="position: absolute; bottom: 8px; right: 8px; background: rgba(0,0,0,0.75); color: #fff; font-size: 11px; padding: 2px 7px; border-radius: 4px;">
                Card ${currentCardIdx + 1} of ${ad.cards.length}
              </span>
            </div>
            ${cardItem.title ? `<div style="font-size: 13px; font-weight: 600; margin-top: 8px; color: var(--text);">${cardItem.title}</div>` : ''}
            <div style="display: flex; gap: 8px; margin-top: 8px;">
              <button class="btn btn-sm" id="btn-prev-carousel" ${currentCardIdx === 0 ? 'disabled' : ''}>◀ Prev Card</button>
              <button class="btn btn-sm" id="btn-next-carousel" ${currentCardIdx >= ad.cards.length - 1 ? 'disabled' : ''}>Next Card ▶</button>
            </div>
          </div>
        `;

        const cImg = elDrawerMediaBox.querySelector('img');
        if (cImg) cImg.addEventListener('error', () => { cImg.src = '../icons/icon-48.png'; }, { once: true });

        const prevBtn = document.getElementById('btn-prev-carousel');
        const nextBtn = document.getElementById('btn-next-carousel');
        if (prevBtn) prevBtn.onclick = () => { if (currentCardIdx > 0) { currentCardIdx--; renderCarousel(); } };
        if (nextBtn) nextBtn.onclick = () => { if (currentCardIdx < ad.cards.length - 1) { currentCardIdx++; renderCarousel(); } };
      };
      renderCarousel();
    } else if (ad.thumbnailUrl || ad.preview_url) {
      elDrawerMediaBox.innerHTML = `
        <img src="${ad.thumbnailUrl || ad.preview_url}" style="max-width:100%; max-height:360px; border-radius:10px; object-fit:contain;">
      `;
      const mImg = elDrawerMediaBox.querySelector('img');
      if (mImg) mImg.addEventListener('error', () => { mImg.src = '../icons/icon-48.png'; }, { once: true });
    } else {
      elDrawerMediaBox.innerHTML = `<div style="padding: 40px; color: var(--text-muted);">No Media Asset Available</div>`;
    }

    // Specs
    elDrawerDimensions.textContent = ad.dimension_str || (ad.dimensions ? `${ad.dimensions.width} x ${ad.dimensions.height}` : '1080 x 1080');
    elDrawerAspectRatio.textContent = ad.aspect_label || ad.aspect_ratio || '1:1 Square';
    elDrawerDuration.textContent = ad.duration_formatted || `${ad.active_days || 1} Days Active`;
    elDrawerFormat.textContent = `${ad.format}${ad.has_multiple_versions ? ` (${ad.version_count} Variations)` : ''}`;

    // Platforms
    elDrawerPlatforms.innerHTML = (ad.platforms || ['facebook', 'instagram']).map(p => `
      <span class="platform-tag">${p.toUpperCase()}</span>
    `).join('');

    // Accounts
    elDrawerIgAccount.textContent = ad.instagram_actor || ad.domain || 'Not Linked';
    if (ad.facebook_page_url) {
      elDrawerFbPage.href = ad.facebook_page_url;
      elDrawerFbPage.textContent = ad.source === 'google' ? `${ad.page_name} (Google Advertiser)` : ad.page_name;
    } else {
      elDrawerFbPage.textContent = ad.page_name;
      elDrawerFbPage.href = ad.advertiser_url || `https://facebook.com/${ad.page_id || ''}`;
    }

    // Dates
    const sDate = ad.start_date ? new Date(ad.start_date).toLocaleDateString() : 'Active Recently';
    const eDate = ad.is_active ? 'Currently Active' : (ad.end_date ? new Date(ad.end_date).toLocaleDateString() : 'Inactive');
    elDrawerActiveDates.textContent = `${sDate} → ${eDate}`;

    // Multiple versions
    if (ad.has_multiple_versions) {
      elDrawerVersionRow.style.display = 'flex';
      elDrawerVersionText.textContent = `${ad.version_count || 2} Creative & Copy Variations Running`;
    } else {
      elDrawerVersionRow.style.display = 'none';
    }

    // Copy
    elDrawerHeadline.textContent = ad.headline || ad.hook || 'No Headline Extracted';
    elDrawerCopyText.textContent = ad.body || ad.caption || 'No copy extracted';
    elDrawerCta.textContent = ad.cta_text || 'Learn More';

    // Copy Buttons Wiring
    const btnCopyHeadline = document.getElementById('btn-copy-headline');
    if (btnCopyHeadline) {
      btnCopyHeadline.onclick = () => {
        navigator.clipboard.writeText(elDrawerHeadline.textContent).then(() => {
          btnCopyHeadline.textContent = '✓ Copied!';
          setTimeout(() => { btnCopyHeadline.textContent = '📋 Copy'; }, 2000);
        });
      };
    }

    const btnCopyCopy = document.getElementById('btn-copy-copy');
    if (btnCopyCopy) {
      btnCopyCopy.onclick = () => {
        navigator.clipboard.writeText(elDrawerCopyText.textContent).then(() => {
          btnCopyCopy.textContent = '✓ Copied!';
          setTimeout(() => { btnCopyCopy.textContent = '📋 Copy'; }, 2000);
        });
      };
    }

    if (elBtnCopyId) {
      elBtnCopyId.onclick = () => {
        navigator.clipboard.writeText(ad.id || ad.ad_archive_id).then(() => {
          elBtnCopyId.textContent = '✓ Copied!';
          setTimeout(() => { elBtnCopyId.textContent = '📋 Copy'; }, 2000);
        });
      };
    }

    // Links
    if (ad.link_url || ad.destinationUrl) {
      elDrawerLanding.href = ad.link_url || ad.destinationUrl;
      elDrawerLanding.style.display = 'inline-block';
    } else {
      elDrawerLanding.style.display = 'none';
    }

    elDrawerLive.href = ad.canonicalUrl || `https://www.facebook.com/ads/library/?id=${ad.id}`;
    elDrawerLive.textContent = ad.source === 'google' ? '↗ View in Google Ads Transparency' : '↗ View in Meta Ad Library';
  }

  function closeDrawer() {
    document.body.classList.remove('drawer-open');
    currentInspectedAd = null;
    elDrawerMediaBox.innerHTML = '';
  }

  // Attach Event Listeners
  function attachListeners() {
    // Search
    elSearchInput.addEventListener('input', applyFilters);

    // Filters
    if (elFilterSource) elFilterSource.addEventListener('change', applyFilters);
    elFilterBrand.addEventListener('change', applyFilters);
    elFilterIg.addEventListener('change', applyFilters);
    elFilterFb.addEventListener('change', applyFilters);
    elFilterPlatform.addEventListener('change', applyFilters);
    elFilterFormat.addEventListener('change', applyFilters);
    if (elFilterCategory) elFilterCategory.addEventListener('change', applyFilters);
    elFilterDimensions.addEventListener('change', applyFilters);
    elFilterDuration.addEventListener('change', applyFilters);
    elGroupBy.addEventListener('change', applyFilters);
    elSortOrder.addEventListener('change', applyFilters);

    // Date Presets
    elFilterDatePreset.addEventListener('change', () => {
      if (elFilterDatePreset.value === 'custom') {
        elCustomDateBox.style.display = 'flex';
      } else {
        elCustomDateBox.style.display = 'none';
      }
      applyFilters();
    });
    elDateFrom.addEventListener('change', applyFilters);
    elDateTo.addEventListener('change', applyFilters);

    // Clear Filters Button
    elBtnClearFilters.addEventListener('click', () => {
      elSearchInput.value = '';
      if (elFilterSource) elFilterSource.value = '';
      elFilterBrand.value = '';
      elFilterIg.value = '';
      elFilterFb.value = '';
      elFilterPlatform.value = '';
      elFilterFormat.value = '';
      if (elFilterCategory) elFilterCategory.value = '';
      elFilterDimensions.value = '';
      elFilterDuration.value = '';
      elFilterDatePreset.value = 'all';
      elCustomDateBox.style.display = 'none';
      elDateFrom.value = '';
      elDateTo.value = '';
      elGroupBy.value = 'none';
      elSortOrder.value = 'duration-desc';
      applyFilters();
    });

    // View Mode Toggle (Grid vs 3D Orbit)
    elViewGrid.addEventListener('click', () => {
      currentViewMode = 'grid';
      elViewGrid.classList.add('active');
      elViewOrbit.classList.remove('active');
      if (orbitalInstance) orbitalInstance.stopSpin();
      renderView();
    });

    elViewOrbit.addEventListener('click', () => {
      if (filteredAds.length === 0) {
        alert('Please collect or load ads first to view 3D Earth orbit.');
        return;
      }
      currentViewMode = 'orbit';
      elViewOrbit.classList.add('active');
      elViewGrid.classList.remove('active');
      renderView();
    });

    // 3D Orbit Finish & Sort Button
    elBtnFinishSort.addEventListener('click', () => {
      if (!orbitalInstance) return;
      elBtnFinishSort.disabled = true;
      elBtnFinishSort.textContent = '✨ Sorting into Shelves…';
      orbitalInstance.flyToSort(() => {
        elBtnFinishSort.disabled = false;
        elBtnFinishSort.textContent = '✨ Finish & Sort Piles';
        if (elGroupBy.value === 'none') {
          elGroupBy.value = 'brand';
          activeFilters.groupBy = 'brand';
        }
        elViewGrid.click(); // switch back to organized shelves
      });
    });

    // Refresh Sync
    elBtnSyncStorage.addEventListener('click', async () => {
      await syncFromBackground();
      await reloadData();
    });

    // Sample Data Buttons
    elBtnLoadSample.addEventListener('click', () => {
      allAds = [...SAMPLE_BRAND_DATASET];
      populateFilterDropdowns();
      applyFilters();
    });
    elBtnEmptySample.addEventListener('click', () => {
      allAds = [...SAMPLE_BRAND_DATASET];
      populateFilterDropdowns();
      applyFilters();
    });

    // Complete Reset Library Modal
    elBtnResetLibrary.addEventListener('click', () => {
      elResetModal.showModal();
    });
    elBtnCancelReset.addEventListener('click', () => {
      elResetModal.close();
    });
    elBtnConfirmReset.addEventListener('click', async () => {
      elResetModal.close();
      await AdDB.clearAll();
      chrome.storage.local.remove(['ad_library_items']);
      chrome.runtime.sendMessage({ type: 'ss:clear' });
      allAds = [];
      filteredAds = [];
      populateFilterDropdowns();
      applyFilters();
    });

    // Drawer Close
    elDrawerClose.addEventListener('click', closeDrawer);
    elDrawerBackdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeDrawer();
    });

    // Copy ID Button
    elBtnCopyId.addEventListener('click', () => {
      if (currentInspectedAd) {
        navigator.clipboard.writeText(currentInspectedAd.id || currentInspectedAd.ad_archive_id);
        elBtnCopyId.textContent = '✓ Copied';
        setTimeout(() => { elBtnCopyId.textContent = '📋 Copy'; }, 2000);
      }
    });

    // Media Download inside Drawer
    elDrawerDownload.addEventListener('click', () => {
      if (!currentInspectedAd) return;
      const mediaUrl = currentInspectedAd.videoUrl || currentInspectedAd.thumbnailUrl;
      if (mediaUrl) {
        chrome.runtime.sendMessage({
          type: 'DOWNLOAD_MEDIA',
          url: mediaUrl,
          filename: `Ad_${currentInspectedAd.id}_creative.${currentInspectedAd.format === 'Video' ? 'mp4' : 'jpg'}`
        });
      }
    });

    // Exporters
    elBtnExportExcel.addEventListener('click', () => {
      const brand = activeFilters.brand || 'All_Brands';
      AdExporters.exportToExcel(filteredAds, `AdSorted_${brand}_Intelligence_Report.xlsx`);
    });

    elBtnExportCSV.addEventListener('click', () => {
      const brand = activeFilters.brand || 'All_Brands';
      AdExporters.exportToCSV(filteredAds, `AdSorted_${brand}_Ads.csv`);
    });

    elBtnBulkZip.addEventListener('click', () => {
      AdExporters.downloadBulkMediaZIP(filteredAds, 'AdSorted_Creative_Assets.zip');
    });

    elBtnVisualReport.addEventListener('click', () => {
      AdExporters.generateVisualReport(filteredAds);
    });

    // Google Drive Modal
    elBtnGDriveSettings.addEventListener('click', () => {
      elModalGDrive.style.display = 'flex';
    });
    elModalGDriveClose.addEventListener('click', () => {
      elModalGDrive.style.display = 'none';
    });
    elModalGDriveCancel.addEventListener('click', () => {
      elModalGDrive.style.display = 'none';
    });
    elModalGDriveSave.addEventListener('click', () => {
      const rootFolder = elInputRootFolder.value.trim() || 'Meta_Ads_Intelligence_Hub';
      const webhook = elInputWebhook.value.trim();
      localStorage.setItem('gdrive_root_folder', rootFolder);
      localStorage.setItem('gdrive_webhook_url', webhook);
      elModalGDrive.style.display = 'none';
      alert(`Google Drive destination set to: ${rootFolder}`);
    });

    // Runtime Listener for background broadcasts
    chrome.runtime.onMessage.addListener(async (msg) => {
      if (msg.type === 'ss:library-updated' || msg.type === 'ADSORTED_DATA_UPDATED') {
        if (msg.total === 0) {
          await AdDB.clearAll();
          allAds = [];
          filteredAds = [];
          populateFilterDropdowns();
          applyFilters();
        } else {
          reloadData();
        }
      }
      if (msg.type === 'ss:reset-session') {
        await AdDB.clearAll();
        allAds = [];
        filteredAds = [];
        populateFilterDropdowns();
        applyFilters();
      }
    });
  }

  // Start on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
