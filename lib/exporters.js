// AdSorted / MetaAdLens - Multi-Format Export Engine (Excel, CSV, Bulk ZIP, and Visual Reports)
// Exports all rich CRM columns: Dimensions, Aspect Ratio, IG Account, FB Page, Running Duration,
// Delivery Platforms, Headline, Copy, Landing URL, Media URL, and Direct Meta Ad Library Link.

const AdExporters = (function () {

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
  }

  function formatAdRow(ad) {
    const id = ad.id || ad.ad_archive_id || '';
    const days = ad.active_days || 1;
    const media = ad.videoUrl || ad.thumbnailUrl || (ad.videos && ad.videos[0]?.url) || (ad.images && ad.images[0]) || '';
    const platforms = Array.isArray(ad.platforms) ? ad.platforms.join(', ') : (ad.publisher_platforms || []).join(', ');

    return {
      'Ad Library ID': id,
      'Advertiser / Brand': ad.page_name || 'Advertiser',
      'Instagram Handle': ad.instagram_actor || '',
      'Facebook Page / Link': ad.facebook_page_url || (ad.page_id ? `https://facebook.com/${ad.page_id}` : ''),
      'Format': ad.format || 'Image',
      'Dimensions (W x H)': ad.dimension_str || (ad.dimensions ? `${ad.dimensions.width}x${ad.dimensions.height}` : '1080x1080'),
      'Aspect Ratio': ad.aspect_label || ad.aspect_ratio || '1:1 Square',
      'Running Duration (Days)': days,
      'Running Duration (Detail)': ad.duration_formatted || `${days} days`,
      'Longevity Tier': days >= 90 ? '💎 Evergreen (90d+)' : (days >= 30 ? '🔥 Winning (30d+)' : (days >= 8 ? 'Validating (8-30d)' : 'Testing (<7d)')),
      'Ad Status': ad.is_active ? 'Active' : 'Inactive',
      'Start Date': ad.start_date ? ad.start_date.split('T')[0] : '',
      'End Date': ad.end_date ? ad.end_date.split('T')[0] : (ad.is_active ? 'Currently Active' : ''),
      'Delivery Platforms': platforms,
      'Multiple Versions': ad.has_multiple_versions ? `Yes (${ad.version_count || 2} versions)` : 'No',
      'Headline': ad.headline || ad.hook || '',
      'Primary Copy': ad.body || ad.caption || '',
      'Call to Action (CTA)': ad.cta_text || ad.cta_type || 'Learn More',
      'Destination Landing Page': ad.destinationUrl || ad.link_url || '',
      'Media Asset Link': media,
      'Meta Ad Library Link': ad.canonicalUrl || `https://www.facebook.com/ads/library/?id=${id}`,
      'Captured Date': (ad.captured_at || '').split('T')[0]
    };
  }

  return {
    // 1. Rich Structured Excel Export (.xlsx)
    exportToExcel(ads, filename = 'AdSorted_Meta_Ads_Master.xlsx') {
      if (!window.XLSX) {
        alert('Excel export engine is loading. Please try again.');
        return;
      }

      if (!ads || !ads.length) {
        alert('No ads available to export.');
        return;
      }

      const wb = XLSX.utils.book_new();

      // Master Dataset Rows
      const masterRows = ads.map(formatAdRow);
      const wsMaster = XLSX.utils.json_to_sheet(masterRows);
      XLSX.utils.book_append_sheet(wb, wsMaster, 'All_Filtered_Ads');

      // Winning Ads (30d+) Sheet
      const winningAds = masterRows.filter(r => r['Running Duration (Days)'] >= 30);
      if (winningAds.length > 0) {
        const wsWinning = XLSX.utils.json_to_sheet(winningAds);
        XLSX.utils.book_append_sheet(wb, wsWinning, 'Winning_Ads_30d_Plus');
      }

      // Brand-wise Breakdown Sheet
      const brandMap = new Map();
      ads.forEach(a => {
        const b = a.page_name || 'Unknown';
        brandMap.set(b, (brandMap.get(b) || 0) + 1);
      });
      const brandRows = Array.from(brandMap.entries()).map(([brand, count]) => ({
        'Advertiser / Brand': brand,
        'Total Ads': count,
        'Winning Ads (30d+)': ads.filter(a => (a.page_name === brand) && (a.active_days >= 30)).length,
        'Video Ads': ads.filter(a => (a.page_name === brand) && a.format === 'Video').length,
        'Carousel Ads': ads.filter(a => (a.page_name === brand) && a.format === 'Carousel').length,
        'Single Images': ads.filter(a => (a.page_name === brand) && a.format === 'Image').length
      }));
      const wsBrands = XLSX.utils.json_to_sheet(brandRows);
      XLSX.utils.book_append_sheet(wb, wsBrands, 'Brand_Breakdown');

      // Summary Stats Sheet
      const total = ads.length;
      const videos = ads.filter(a => a.format === 'Video').length;
      const images = ads.filter(a => a.format === 'Image').length;
      const carousels = ads.filter(a => a.format === 'Carousel').length;

      const summaryRows = [
        { Metric: 'Total Filtered Ads', Value: total },
        { Metric: 'Winning Ads (>= 30 Days Active)', Value: winningAds.length },
        { Metric: 'Video Ads Count', Value: `${videos} (${Math.round((videos / total) * 100)}%)` },
        { Metric: 'Image Ads Count', Value: `${images} (${Math.round((images / total) * 100)}%)` },
        { Metric: 'Carousel Ads Count', Value: `${carousels} (${Math.round((carousels / total) * 100)}%)` },
        { Metric: 'Unique Advertisers', Value: brandMap.size },
        { Metric: 'Export Timestamp', Value: new Date().toLocaleString() }
      ];

      const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary_Stats');

      XLSX.writeFile(wb, filename);
    },

    // 2. Clean CSV Export (.csv)
    exportToCSV(ads, filename = 'AdSorted_Ads.csv') {
      if (!ads || !ads.length) {
        alert('No ads available to export.');
        return;
      }

      const rows = ads.map(formatAdRow);
      const headers = Object.keys(rows[0]);

      function escapeCSV(val) {
        if (val === null || val === undefined) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
      }

      const csvLines = [headers.join(',')];
      rows.forEach(row => {
        csvLines.push(headers.map(h => escapeCSV(row[h])).join(','));
      });

      const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
      triggerDownload(blob, filename);
    },

    // 3. Bulk ZIP Media Downloader
    async downloadBulkMediaZIP(ads, filename = 'AdSorted_Media_Assets.zip') {
      if (!window.JSZip) {
        alert('ZIP engine is loading. Please try again.');
        return;
      }

      if (!ads || !ads.length) {
        alert('No ads available to download.');
        return;
      }

      const zip = new JSZip();
      const videoFolder = zip.folder('Videos');
      const imageFolder = zip.folder('Images');
      const metadataFolder = zip.folder('Metadata');

      metadataFolder.file('exported_ads.json', JSON.stringify(ads, null, 2));

      let fetchedCount = 0;
      const downloadTasks = ads.map(async (ad, idx) => {
        const id = ad.id || ad.ad_archive_id || idx;
        const brand = (ad.page_name || 'Brand').replace(/[^a-zA-Z0-9]/g, '_');

        if (ad.format === 'Video' && (ad.videoUrl || (ad.videos && ad.videos[0]?.url))) {
          const vUrl = ad.videoUrl || ad.videos[0].url;
          try {
            const resp = await fetch(vUrl);
            if (resp.ok) {
              const blob = await resp.blob();
              videoFolder.file(`${brand}_${id}_video.mp4`, blob);
              fetchedCount++;
            }
          } catch (e) {}
        } else if (ad.thumbnailUrl || (ad.images && ad.images[0])) {
          const iUrl = ad.thumbnailUrl || ad.images[0];
          try {
            const resp = await fetch(iUrl);
            if (resp.ok) {
              const blob = await resp.blob();
              imageFolder.file(`${brand}_${id}_image.jpg`, blob);
              fetchedCount++;
            }
          } catch (e) {}
        }
      });

      await Promise.all(downloadTasks);
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      triggerDownload(zipBlob, filename);
    },

    // 4. Client-Ready Visual Pitch Deck / PDF Report
    generateVisualReport(ads) {
      if (!ads || !ads.length) {
        alert('No ads available for Visual Report.');
        return;
      }

      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        alert('Pop-up blocked. Please allow pop-ups for visual report.');
        return;
      }

      const winningCount = ads.filter(a => (a.active_days || 1) >= 30).length;
      const brandsList = Array.from(new Set(ads.map(a => a.page_name))).join(', ');

      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Meta Ads Competitive Intelligence Deck</title>
          <style>
            body { font-family: system-ui, -apple-system, sans-serif; padding: 40px; color: #111; max-width: 1100px; margin: 0 auto; background: #fff; }
            .report-hdr { border-bottom: 2px solid #E5E7EB; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; align-items: flex-end; }
            .hdr-brand { font-size: 28px; font-weight: 800; color: #F0541F; letter-spacing: -0.02em; }
            .hdr-sub { color: #6B7280; font-size: 14px; margin-top: 4px; }
            .stats-bar { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 30px; }
            .stat-box { background: #F9FAFB; border: 1px solid #E5E7EB; border-radius: 12px; padding: 16px; text-align: center; }
            .stat-val { font-size: 24px; font-weight: 800; color: #111; margin-top: 4px; }
            .stat-lbl { font-size: 11px; text-transform: uppercase; color: #6B7280; font-weight: 600; }
            .deck-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 24px; }
            .ad-plate { border: 1px solid #E5E7EB; border-radius: 12px; padding: 18px; page-break-inside: avoid; }
            .plate-img { width: 100%; aspect-ratio: 1; border-radius: 8px; object-fit: cover; background: #000; margin-bottom: 12px; }
            .plate-brand { font-size: 15px; font-weight: 700; display: flex; justify-content: space-between; align-items: center; }
            .badge { font-size: 11px; padding: 3px 8px; border-radius: 6px; font-weight: 600; background: #FEF2F2; color: #DC2626; }
            .plate-headline { font-weight: 600; font-size: 13px; margin: 8px 0 4px; color: #111; }
            .plate-copy { font-size: 12px; color: #4B5563; line-height: 1.5; max-height: 80px; overflow: hidden; }
            .specs { font-size: 11px; color: #6B7280; margin-top: 10px; border-top: 1px solid #F3F4F6; padding-top: 8px; display: flex; justify-content: space-between; }
            @media print { body { padding: 0; } }
          </style>
        </head>
        <body>
          <div class="report-hdr">
            <div>
              <div class="hdr-brand">Meta Ads Intelligence Pitch Deck</div>
              <div class="hdr-sub">Advertisers: ${brandsList} • Generated: ${new Date().toLocaleDateString()}</div>
            </div>
            <button id="btn-print-deck" style="padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; background: #1877f2; color: #fff; border: none; border-radius: 4px;">Print / Save as PDF</button>
          </div>

          <div class="stats-bar">
            <div class="stat-box"><div class="stat-lbl">Analyzed Ads</div><div class="stat-val">${ads.length}</div></div>
            <div class="stat-box"><div class="stat-lbl">Winning (30d+)</div><div class="stat-val" style="color: #DC2626;">${winningCount}</div></div>
            <div class="stat-box"><div class="stat-lbl">Video Creatives</div><div class="stat-val">${ads.filter(a => a.format === 'Video').length}</div></div>
            <div class="stat-box"><div class="stat-lbl">Identified Brands</div><div class="stat-val">${new Set(ads.map(a => a.page_name)).size}</div></div>
          </div>

          <div class="deck-grid">
            ${ads.map(ad => `
              <div class="ad-plate">
                <img class="plate-img" src="${ad.thumbnailUrl || ad.preview_url || '../icons/icon-48.png'}">
                <div class="plate-brand">
                  <span>${ad.page_name || 'Brand'}</span>
                  <span class="badge">🔥 ${ad.duration_short || `${ad.active_days || 1}d`} Active</span>
                </div>
                <div class="plate-headline">${ad.headline || ad.hook || ''}</div>
                <div class="plate-copy">${ad.body || ad.caption || ''}</div>
                <div class="specs">
                  <span>${ad.format} • ${ad.dimension_str || '1080x1080'} (${ad.aspect_ratio || '1:1'})</span>
                  <span>CTA: ${ad.cta_text || 'Learn More'}</span>
                </div>
              </div>
            `).join('')}
          </div>
          <script>
            document.getElementById('btn-print-deck')?.addEventListener('click', function() { window.print(); });
            document.querySelectorAll('.plate-img').forEach(function(img) {
              img.addEventListener('error', function() { img.src = '../icons/icon-48.png'; });
            });
          </script>
        </body>
        </html>
      `);
      printWindow.document.close();
    }
  };
})();
