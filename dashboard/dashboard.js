// AdSorted - Dashboard Controller (SPA)
// Handles IndexedDB data loading, reactive filtering, metrics calculation, drawer inspection, and export coordination.

(function () {
  'use strict';

  let allAds = [];
  let filteredAds = [];
  let currentInspectedAd = null;
  let orbitalInstance = null;
  let currentViewMode = 'grid'; // 'grid' | 'orbit'

  // DOM Elements
  const elTotalAds = document.getElementById('metric-total-ads');
  const elWinningAds = document.getElementById('metric-winning-ads');
  const elVideoRatio = document.getElementById('metric-video-ratio');
  const elUniqueBrands = document.getElementById('metric-unique-brands');
  const elEvergreenAds = document.getElementById('metric-evergreen-ads');

  const elSearchInput = document.getElementById('search-input');
  const elFilterPage = document.getElementById('filter-page');
  const elFilterFormat = document.getElementById('filter-format');
  const elFilterDuration = document.getElementById('filter-duration');
  const elSortOrder = document.getElementById('sort-order');

  const elEmptyState = document.getElementById('empty-state');
  const elAdsGrid = document.getElementById('ads-grid');

  // Drawer Elements
  const elDrawerBackdrop = document.getElementById('drawer-backdrop');
  const elDrawerPanel = document.getElementById('drawer-panel');
  const elDrawerClose = document.getElementById('drawer-close');
  const elDrawerBrand = document.getElementById('drawer-brand-name');
  const elDrawerAdId = document.getElementById('drawer-ad-id');
  const elDrawerMediaBox = document.getElementById('drawer-media-box');
  const elDrawerCopyText = document.getElementById('drawer-copy-text');
  const elDrawerDuration = document.getElementById('drawer-duration');
  const elDrawerFormat = document.getElementById('drawer-format');
  const elDrawerCta = document.getElementById('drawer-cta');
  const elDrawerStartDate = document.getElementById('drawer-start-date');
  const elDrawerDownload = document.getElementById('drawer-download-media');
  const elDrawerLanding = document.getElementById('drawer-landing-page');
  const elDrawerLive = document.getElementById('drawer-live-meta');

  // Modal Elements
  const elModalGDrive = document.getElementById('modal-gdrive');
  const elBtnGDriveSettings = document.getElementById('btn-gdrive-settings');
  const elModalGDriveClose = document.getElementById('modal-gdrive-close');
  const elModalGDriveSave = document.getElementById('modal-gdrive-save');
  const elInputWebhook = document.getElementById('gdrive-webhook-input');
  const elInputRootFolder = document.getElementById('gdrive-root-folder');

  // Export Buttons
  const elBtnExportExcel = document.getElementById('btn-export-excel');
  const elBtnExportCSV = document.getElementById('btn-export-csv');
  const elBtnBulkZip = document.getElementById('btn-bulk-zip');
  const elBtnVisualReport = document.getElementById('btn-visual-report');
  const elBtnSyncStorage = document.getElementById('btn-sync-storage');
  const elBtnLoadSample = document.getElementById('btn-load-sample');
  const elBtnEmptySample = document.getElementById('btn-empty-sample');

  // Initialize
  async function init() {
    await AdDB.init();

    // 1. Sync from background storage if available
    await syncFromBackground();

    // 2. Load all ads from IndexedDB
    await reloadData();

    // 3. Attach event listeners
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
    updateMetrics();
    populatePageDropdown();
    applyFilters();
  }

  // Update Metric Strip
  function updateMetrics() {
    const total = allAds.length;
    elTotalAds.textContent = total.toLocaleString();

    if (total === 0) {
      elWinningAds.textContent = '0';
      elVideoRatio.textContent = '0%';
      elUniqueBrands.textContent = '0';
      elEvergreenAds.textContent = '0';
      return;
    }

    const winning = allAds.filter(a => (a.active_days || 1) >= 30).length;
    const evergreen = allAds.filter(a => (a.active_days || 1) >= 90).length;
    const videos = allAds.filter(a => a.format === 'Video').length;
    const uniquePages = new Set(allAds.map(a => a.page_name || 'Unknown')).size;

    elWinningAds.textContent = winning.toLocaleString();
    elVideoRatio.textContent = `${Math.round((videos / total) * 100)}%`;
    elUniqueBrands.textContent = uniquePages.toLocaleString();
    elEvergreenAds.textContent = evergreen.toLocaleString();
  }

  // Populate Advertisers Dropdown
  function populatePageDropdown() {
    const currentVal = elFilterPage.value;
    const pages = Array.from(new Set(allAds.map(a => a.page_name || 'Unknown Advertiser'))).sort();

    elFilterPage.innerHTML = '<option value="">All Advertisers</option>';
    pages.forEach(p => {
      const opt = document.createElement('option');
      opt.value = p;
      opt.textContent = p;
      if (p === currentVal) opt.selected = true;
      elFilterPage.appendChild(opt);
    });
  }

  // Filter & Sort Logic
  function applyFilters() {
    const query = elSearchInput.value.trim().toLowerCase();
    const selPage = elFilterPage.value;
    const selFormat = elFilterFormat.value;
    const selDuration = elFilterDuration.value;
    const selSort = elSortOrder.value;

    filteredAds = allAds.filter(ad => {
      // Search
      if (query) {
        const text = `${ad.page_name} ${ad.headline} ${ad.hook} ${ad.body}`.toLowerCase();
        if (!text.includes(query)) return false;
      }

      // Page
      if (selPage && ad.page_name !== selPage) return false;

      // Format
      if (selFormat && ad.format !== selFormat) return false;

      // Duration
      const days = ad.active_days || 1;
      if (selDuration === 'testing' && (days < 0 || days > 7)) return false;
      if (selDuration === 'validating' && (days <= 7 || days > 30)) return false;
      if (selDuration === 'winning' && days < 30) return false;
      if (selDuration === 'evergreen' && days < 90) return false;

      return true;
    });

    // Sorting
    filteredAds.sort((a, b) => {
      const daysA = a.active_days || 1;
      const daysB = b.active_days || 1;

      if (selSort === 'duration-desc') return daysB - daysA;
      if (selSort === 'duration-asc') return daysA - daysB;
      if (selSort === 'brand-asc') return (a.page_name || '').localeCompare(b.page_name || '');
      return 0;
    });

    renderGrid();
  }

  // Render Cards Grid
  function renderGrid() {
    if (currentViewMode === 'orbit') {
      if (orbitalInstance) orbitalInstance.setAds(filteredAds);
      return;
    }

    if (filteredAds.length === 0) {
      elAdsGrid.style.display = 'none';
      elEmptyState.style.display = 'block';
      return;
    }

    elEmptyState.style.display = 'none';
    elAdsGrid.style.display = 'grid';
    elAdsGrid.innerHTML = '';

    filteredAds.forEach(ad => {
      const card = document.createElement('div');
      card.className = 'ad-card-item';

      const days = ad.active_days || 1;
      const isWinning = days >= 30;

      // Thumbnail element
      let thumbHtml = '';
      if (ad.format === 'Video' && ad.videos && ad.videos.length > 0) {
        const vUrl = ad.videos[0].preview_url || ad.videos[0].url;
        thumbHtml = `<img src="${vUrl}" alt="Video Preview" onerror="this.style.display='none'"/>`;
      } else if (ad.images && ad.images.length > 0) {
        thumbHtml = `<img src="${ad.images[0]}" alt="Ad Creative" loading="lazy" onerror="this.style.display='none'"/>`;
      } else {
        thumbHtml = `<div style="color: #6B7280; font-size: 13px;">No Visual Preview</div>`;
      }

      card.innerHTML = `
        <div class="ad-thumb-box">
          ${thumbHtml}
          <div class="card-duration-badge ${isWinning ? 'winning' : ''}">
            ${isWinning ? '🔥 ' : '⏱ '}${days}d Active
          </div>
          <div class="card-format-tag">${ad.format}</div>
        </div>
        <div class="ad-card-info">
          <div class="ad-brand-row">
            <img class="ad-brand-avatar" src="${ad.page_profile_picture_url || '../icons/icon-32.png'}" onerror="this.src='../icons/icon-32.png'">
            <div class="ad-brand-name">${escapeHtml(ad.page_name || 'Brand')}</div>
          </div>
          <div class="ad-hook-text">${escapeHtml(ad.hook || ad.headline || ad.body.slice(0, 100) || 'No Copy available')}</div>
          <div class="ad-cta-row">
            <span>CTA: <b>${escapeHtml(ad.cta_text || 'Learn More')}</b></span>
            <div class="ad-card-actions">
              <button class="icon-btn btn-quick-download" title="Quick Download MP4/Image">📥</button>
              <button class="icon-btn btn-view-inspect" title="Inspect Full Ad Details">🔍</button>
            </div>
          </div>
        </div>
      `;

      // Event listener for opening drawer
      card.addEventListener('click', (e) => {
        if (e.target.closest('.btn-quick-download')) {
          e.stopPropagation();
          quickDownloadAd(ad);
          return;
        }
        openDrawer(ad);
      });

      elAdsGrid.appendChild(card);
    });
  }

  function quickDownloadAd(ad) {
    const days = ad.active_days || 1;
    const page = (ad.page_name || 'Brand').replace(/[^a-zA-Z0-9_-]/g, '_');
    const id = ad.ad_archive_id;

    if (ad.format === 'Video' && ad.videos && ad.videos.length > 0) {
      const vUrl = ad.videos[0].hd_url || ad.videos[0].url;
      chrome.runtime.sendMessage({
        type: 'DOWNLOAD_MEDIA',
        url: vUrl,
        filename: `${page}_${days}d_Video_${id}.mp4`
      });
    } else if (ad.images && ad.images.length > 0) {
      chrome.runtime.sendMessage({
        type: 'DOWNLOAD_MEDIA',
        url: ad.images[0],
        filename: `${page}_${days}d_Image_${id}.jpg`
      });
    } else {
      alert('No media file URL available for this ad.');
    }
  }

  // Open Drawer Detail
  function openDrawer(ad) {
    currentInspectedAd = ad;
    document.body.classList.add('drawer-open');

    elDrawerBrand.textContent = ad.page_name || 'Advertiser';
    elDrawerAdId.textContent = `Library ID: ${ad.ad_archive_id}`;

    // Render Media Box
    if (ad.format === 'Video' && ad.videos && ad.videos.length > 0) {
      elDrawerMediaBox.innerHTML = `
        <video controls autoplay muted src="${ad.videos[0].url}" style="width:100%;height:100%;"></video>
      `;
    } else if (ad.images && ad.images.length > 0) {
      elDrawerMediaBox.innerHTML = `
        <img src="${ad.images[0]}" style="width:100%;height:100%;object-fit:contain;"/>
      `;
    } else {
      elDrawerMediaBox.innerHTML = `<div style="color:#666;padding:40px;">No Media Preview Available</div>`;
    }

    elDrawerCopyText.textContent = ad.body || ad.headline || 'No text body captured.';
    elDrawerDuration.textContent = `${ad.active_days || 1} Days (${ad.is_active ? 'Currently Active' : 'Inactive'})`;
    elDrawerFormat.textContent = ad.format || 'Image';
    elDrawerCta.textContent = ad.cta_text || 'None';
    elDrawerStartDate.textContent = ad.start_date ? ad.start_date.split('T')[0] : 'N/A';

    elDrawerLanding.href = ad.link_url || '#';
    elDrawerLanding.style.display = ad.link_url ? 'inline-flex' : 'none';

    elDrawerLive.href = `https://www.facebook.com/ads/library/?id=${ad.ad_archive_id}`;
  }

  function closeDrawer() {
    document.body.classList.remove('drawer-open');
    elDrawerMediaBox.innerHTML = '';
    currentInspectedAd = null;
  }

  // Attach Event Listeners
  function attachListeners() {
    elSearchInput.addEventListener('input', applyFilters);
    elFilterPage.addEventListener('change', applyFilters);
    elFilterFormat.addEventListener('change', applyFilters);
    elFilterDuration.addEventListener('change', applyFilters);
    elSortOrder.addEventListener('change', applyFilters);

    elDrawerClose.addEventListener('click', closeDrawer);
    elDrawerBackdrop.addEventListener('click', closeDrawer);

    elDrawerDownload.addEventListener('click', () => {
      if (currentInspectedAd) quickDownloadAd(currentInspectedAd);
    });

    // View Switchers
    const btnGrid = document.getElementById('view-mode-grid');
    const btnOrbit = document.getElementById('view-mode-orbit');
    const containerOrbit = document.getElementById('orbit-view-container');
    const btnFinishSort = document.getElementById('btn-finish-and-sort');

    btnGrid.addEventListener('click', () => {
      currentViewMode = 'grid';
      btnGrid.style.background = 'var(--surface)';
      btnGrid.style.fontWeight = '600';
      btnOrbit.style.background = 'transparent';
      btnOrbit.style.fontWeight = 'normal';
      containerOrbit.style.display = 'none';
      if (orbitalInstance) orbitalInstance.stopSpin();
      renderGrid();
    });

    btnOrbit.addEventListener('click', () => {
      if (filteredAds.length === 0) {
        alert('Please collect or load ads first to view 3D Earth orbit.');
        return;
      }
      currentViewMode = 'orbit';
      btnOrbit.style.background = 'var(--surface)';
      btnOrbit.style.fontWeight = '600';
      btnGrid.style.background = 'transparent';
      btnGrid.style.fontWeight = 'normal';
      elAdsGrid.style.display = 'none';
      elEmptyState.style.display = 'none';
      containerOrbit.style.display = 'block';

      if (!orbitalInstance) {
        orbitalInstance = new OrbitalSphere(containerOrbit, {
          radius: 190,
          tileSize: 68,
          onTileClick: (ad) => openDrawer(ad)
        });
      }
      orbitalInstance.setAds(filteredAds);
    });

    if (btnFinishSort) {
      btnFinishSort.addEventListener('click', () => {
        if (!orbitalInstance) return;
        btnFinishSort.disabled = true;
        btnFinishSort.textContent = '✨ Sorting...';
        orbitalInstance.flyToSort(() => {
          btnFinishSort.disabled = false;
          btnFinishSort.textContent = '✨ Finish & Sort Piles';
          btnGrid.click(); // switch back to sorted grid
        });
      });
    }

    // Refresh
    elBtnSyncStorage.addEventListener('click', async () => {
      await syncFromBackground();
      await reloadData();
    });

    // Exports
    elBtnExportExcel.addEventListener('click', () => {
      const page = elFilterPage.value || 'All_Advertisers';
      AdExporters.exportToExcel(filteredAds, `AdSorted_${page}_Meta_Ads.xlsx`);
    });

    elBtnExportCSV.addEventListener('click', () => {
      const page = elFilterPage.value || 'All_Advertisers';
      AdExporters.exportToCSV(filteredAds, `AdSorted_${page}_Ads.csv`);
    });

    elBtnBulkZip.addEventListener('click', () => {
      const page = elFilterPage.value || 'Selected_Brands';
      AdExporters.downloadMediaZip(filteredAds, page, (curr, tot, pct) => {
        if (pct !== undefined) {
          console.log(`Zipping: ${pct}%`);
        }
      });
    });

    elBtnVisualReport.addEventListener('click', () => {
      const page = elFilterPage.value || 'Meta Ads Competitive Creative Audit';
      AdExporters.generatePrintableReport(filteredAds, page);
    });

    // Google Drive Modal
    elBtnGDriveSettings.addEventListener('click', async () => {
      const cfg = await GDriveSync.getConfig();
      elInputWebhook.value = cfg.webhookUrl || '';
      elInputRootFolder.value = cfg.mainFolderName || 'Meta Ads Intelligence';
      elModalGDrive.style.display = 'flex';
    });

    elModalGDriveClose.addEventListener('click', () => {
      elModalGDrive.style.display = 'none';
    });

    elModalGDriveSave.addEventListener('click', async () => {
      const url = elInputWebhook.value.trim();
      const folder = elInputRootFolder.value.trim() || 'Meta Ads Intelligence';
      await GDriveSync.saveConfig({
        webhookUrl: url,
        mainFolderName: folder,
        autoSync: true
      });
      elModalGDrive.style.display = 'none';

      if (url && filteredAds.length > 0) {
        const brand = elFilterPage.value || 'General';
        try {
          alert('Initiating sync to Google Drive...');
          const res = await GDriveSync.syncBrandToDrive(brand, filteredAds);
          alert('Google Drive Sync Successful! Folders and Sheet updated.');
        } catch (e) {
          alert(`Sync note: ${e.message}`);
        }
      }
    });

    // Sample Data Handlers
    elBtnLoadSample.addEventListener('click', loadDemoData);
    elBtnEmptySample.addEventListener('click', loadDemoData);
  }

  // Realistic Demo Dataset for Marketers to Test Instantly
  async function loadDemoData() {
    const demoItems = [
      {
        ad_archive_id: '109283740192',
        page_id: '102938475',
        page_name: 'Nike Running',
        page_like_count: 14200000,
        page_profile_picture_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=100&h=100&fit=crop',
        start_date: new Date(Date.now() - 84 * 86400000).toISOString(),
        end_date: null,
        is_active: true,
        active_days: 84,
        format: 'Video',
        headline: 'Engineered for Zero Distractions • Vaporfly 3',
        body: 'Stop fighting your shoes. Every gram of the new Vaporfly 3 is sculpted to return maximum energy on every stride.\n\nTested by marathon champions. Validated in real conditions.\n\nShop the official release before stock clears out.',
        hook: 'Stop fighting your shoes. Every gram of the new Vaporfly 3 is sculpted to return maximum energy.',
        caption: 'nike.com/running/vaporfly',
        cta_type: 'SHOP_NOW',
        cta_text: 'Shop Now',
        link_url: 'https://nike.com/running/vaporfly?utm_source=meta&utm_medium=cpc&utm_campaign=vaporfly_scaling',
        publisher_platforms: ['FACEBOOK', 'INSTAGRAM'],
        videos: [{
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
          preview_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=400&fit=crop'
        }],
        images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&h=400&fit=crop'],
        cards: [],
        captured_at: new Date().toISOString()
      },
      {
        ad_archive_id: '109283740193',
        page_id: '992837112',
        page_name: 'Gymshark',
        page_like_count: 8500000,
        page_profile_picture_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=100&h=100&fit=crop',
        start_date: new Date(Date.now() - 62 * 86400000).toISOString(),
        end_date: null,
        is_active: true,
        active_days: 62,
        format: 'Carousel',
        headline: 'Power Seamless Collection • Restock Live',
        body: 'Squat proof. Sweat wicking. Designed to endure your heaviest sessions.\n\nGet 20% off your entire cart with code LIFT20.',
        hook: 'Squat proof. Sweat wicking. Designed to endure your heaviest sessions.',
        caption: 'gymshark.com/collections/power',
        cta_type: 'SHOP_NOW',
        cta_text: 'Shop Now',
        link_url: 'https://gymshark.com/collections/power?utm_source=meta',
        publisher_platforms: ['INSTAGRAM'],
        videos: [],
        images: ['https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&h=400&fit=crop'],
        cards: [
          { title: 'Seamless Leggings', image_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&h=400&fit=crop' },
          { title: 'Crop Top', image_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop' }
        ],
        captured_at: new Date().toISOString()
      },
      {
        ad_archive_id: '109283740194',
        page_id: '448822199',
        page_name: 'Ridge Wallet',
        page_like_count: 620000,
        page_profile_picture_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=100&h=100&fit=crop',
        start_date: new Date(Date.now() - 110 * 86400000).toISOString(),
        end_date: null,
        is_active: true,
        active_days: 110,
        format: 'Video',
        headline: 'Ditch the Dad Wallet • Lifetime Warranty',
        body: 'Still sitting on a 2-inch leather brick? It is ruining your back and your pockets.\n\nThe Ridge holds 1–12 cards without stretching out. Block RFID theft and carry 60% less bulk.\n\nTry it risk-free for 99 days.',
        hook: 'Still sitting on a 2-inch leather brick? It is ruining your back and your pockets.',
        caption: 'ridge.com/wallets',
        cta_type: 'GET_OFFER',
        cta_text: 'Get Offer',
        link_url: 'https://ridge.com/wallets?utm_campaign=evergreen_video_01',
        publisher_platforms: ['FACEBOOK', 'INSTAGRAM', 'AUDIENCE_NETWORK'],
        videos: [{
          url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
          preview_url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=400&fit=crop'
        }],
        images: ['https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&h=400&fit=crop'],
        cards: [],
        captured_at: new Date().toISOString()
      },
      {
        ad_archive_id: '109283740195',
        page_id: '33221199',
        page_name: 'Lululemon',
        page_like_count: 3100000,
        page_profile_picture_url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=100&h=100&fit=crop',
        start_date: new Date(Date.now() - 12 * 86400000).toISOString(),
        end_date: null,
        is_active: true,
        active_days: 12,
        format: 'Image',
        headline: 'Align High-Rise Pants • Weightless buttery-soft feel',
        body: 'When you feel your best, you perform your best. Designed for yoga, Pilates, and all-day lounging.\n\nComplimentary shipping and returns on all orders.',
        hook: 'When you feel your best, you perform your best. Designed for yoga, Pilates, and all-day lounging.',
        caption: 'shop.lululemon.com/align',
        cta_type: 'LEARN_MORE',
        cta_text: 'Learn More',
        link_url: 'https://shop.lululemon.com/align?utm_medium=social',
        publisher_platforms: ['INSTAGRAM'],
        videos: [],
        images: ['https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=600&h=400&fit=crop'],
        cards: [],
        captured_at: new Date().toISOString()
      }
    ];

    await AdDB.putBatch(demoItems);
    await reloadData();
    alert('Demo Brand Dataset loaded successfully! You can now test filters, duration badges, and export Excel / PDF / ZIP.');
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Start
  document.addEventListener('DOMContentLoaded', init);

})();
