// AdSorted - Google Drive & Sheets Sync Engine
// Manages Company-wise folder creation (Documents, Sheets, Media) and tri-directional linking.

const GDriveSync = (function () {
  const STORAGE_KEY = 'adsorted_gdrive_config';

  // Get current config
  async function getConfig() {
    return new Promise(resolve => {
      chrome.storage.local.get([STORAGE_KEY], (res) => {
        resolve(res[STORAGE_KEY] || {
          webhookUrl: '',
          autoSync: false,
          mainFolderName: 'Meta Ads Intelligence'
        });
      });
    });
  }

  // Save config
  async function saveConfig(cfg) {
    return new Promise(resolve => {
      chrome.storage.local.set({ [STORAGE_KEY]: cfg }, () => resolve(true));
    });
  }

  // Free Google Apps Script Template that user can paste in script.google.com
  const APPS_SCRIPT_TEMPLATE = `
/**
 * AdSorted Google Drive & Sheets Auto-Sync Webhook
 * Paste this in https://script.google.com -> Click Deploy -> New Deployment -> Web App (Access: Anyone)
 */
function doPost(e) {
  try {
    var data = JSON.parse(e.postData.contents);
    var brand = data.brand || 'General';
    var ads = data.ads || [];
    var rootName = data.rootFolder || 'Meta Ads Intelligence';

    // 1. Get or create root folder
    var rootIter = DriveApp.getFoldersByName(rootName);
    var root = rootIter.hasNext() ? rootIter.next() : DriveApp.createFolder(rootName);

    // 2. Get or create Brand folder
    var brandIter = root.getFoldersByName(brand);
    var brandFolder = brandIter.hasNext() ? brandIter.next() : root.createFolder(brand);

    // 3. Create subfolders: Documents, Sheets, Media
    var docsIter = brandFolder.getFoldersByName('Documents');
    var docsFolder = docsIter.hasNext() ? docsIter.next() : brandFolder.createFolder('Documents');

    var sheetsIter = brandFolder.getFoldersByName('Sheets');
    var sheetsFolder = sheetsIter.hasNext() ? sheetsIter.next() : brandFolder.createFolder('Sheets');

    var mediaIter = brandFolder.getFoldersByName('Media');
    var mediaFolder = mediaIter.hasNext() ? mediaIter.next() : brandFolder.createFolder('Media');

    // 4. Create or update Google Sheet
    var sheetName = brand + '_Ads_Master';
    var files = sheetsFolder.getFilesByName(sheetName);
    var ss;
    if (files.hasNext()) {
      ss = SpreadsheetApp.open(files.next());
    } else {
      ss = SpreadsheetApp.create(sheetName);
      var driveFile = DriveApp.getFileById(ss.getId());
      driveFile.moveTo(sheetsFolder);
    }

    var sheet = ss.getActiveSheet();
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        'Ad Archive ID', 'Page Name', 'Active Days', 'Format', 'Is Active',
        'Start Date', 'Headline', 'Hook (First 3 Lines)', 'Body Copy', 'CTA Type',
        'Landing Page URL', 'Video URL', 'Image URL'
      ]);
      sheet.getRange(1, 1, 1, 13).setFontWeight('bold').setBackground('#F0541F').setFontColor('#FFFFFF');
    }

    // Append new rows
    ads.forEach(function(ad) {
      sheet.appendRow([
        ad.ad_archive_id,
        ad.page_name,
        ad.active_days || 1,
        ad.format || 'Image',
        ad.is_active ? 'Yes' : 'No',
        ad.start_date ? ad.start_date.split('T')[0] : '',
        ad.headline || '',
        ad.hook || '',
        ad.body || '',
        ad.cta_type || '',
        ad.link_url || '',
        ad.videos && ad.videos[0] ? ad.videos[0].url : '',
        ad.images && ad.images[0] ? ad.images[0] : ''
      ]);
    });

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      brandFolderUrl: brandFolder.getUrl(),
      sheetUrl: ss.getUrl()
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: err.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
  `.trim();

  return {
    getConfig,
    saveConfig,
    getScriptTemplate() {
      return APPS_SCRIPT_TEMPLATE;
    },

    // Sync a brand's ads to Google Drive
    async syncBrandToDrive(brand, ads, onProgress = null) {
      const cfg = await getConfig();
      if (!cfg.webhookUrl) {
        throw new Error('Google Drive Webhook URL is not configured. Please paste your Google Apps Script URL in Settings.');
      }

      if (onProgress) onProgress('Sending payload to Google Drive...');

      const response = await fetch(cfg.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          brand: brand,
          rootFolder: cfg.mainFolderName || 'Meta Ads Intelligence',
          ads: ads
        })
      });

      if (!response.ok) {
        throw new Error(`Google Drive sync failed with HTTP status ${response.status}`);
      }

      const resData = await response.json();
      if (resData.status !== 'success') {
        throw new Error(resData.message || 'Unknown error from Google Drive Apps Script');
      }

      return resData;
    }
  };
})();
