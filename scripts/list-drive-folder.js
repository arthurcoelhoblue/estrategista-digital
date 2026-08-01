const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const FOLDER_ID = process.argv[2] || '1wJsHhbXOgzV2EKVRV5UmdO657e2J7ncM';
const key = JSON.parse(
  fs.readFileSync(path.join(process.env.HOME, '.config/google/service-account.json'), 'utf8')
);
console.log('SA:', key.client_email);

const auth = new google.auth.JWT({
  email: key.client_email,
  key: key.private_key,
  scopes: ['https://www.googleapis.com/auth/drive.readonly'],
});
const drive = google.drive({ version: 'v3', auth });

(async () => {
  try {
    const meta = await drive.files.get({
      fileId: FOLDER_ID,
      fields: 'id,name,mimeType',
      supportsAllDrives: true,
    });
    console.log('FOLDER:', JSON.stringify(meta.data));
    const res = await drive.files.list({
      q: `'${FOLDER_ID}' in parents and trashed=false`,
      fields: 'files(id,name,mimeType,modifiedTime,size)',
      orderBy: 'name',
      pageSize: 100,
      supportsAllDrives: true,
      includeItemsFromAllDrives: true,
    });
    console.log(JSON.stringify(res.data.files || [], null, 2));
  } catch (e) {
    console.error('ERROR:', e.message);
    process.exit(1);
  }
})();
