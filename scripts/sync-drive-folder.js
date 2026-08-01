const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const FOLDER_ID = process.argv[2] || '1wJsHhbXOgzV2EKVRV5UmdO657e2J7ncM';
const OUT_ROOT = process.argv[3] || path.join(__dirname, '..', 'drive-mirror');

const DOC = 'application/vnd.google-apps.document';
const SHEET = 'application/vnd.google-apps.spreadsheet';
const FOLDER = 'application/vnd.google-apps.folder';

const MAP = {
  'Benchmark das Referências — Rumo aos 20k': '06-benchmark/benchmark-referencias.md',
  'Briefing — Vídeo Manifesto (estreia)': '03-conteudo/briefing-video-manifesto.md',
  'Diagnóstico Fase 0 — Instagram & LinkedIn (31/07/2026)': '01-estrategia/diagnostico-fase0-arthur.md',
  'Diário de Bordo — Rumo aos 20k': '05-operacao/diario-de-bordo/diario-de-bordo.csv',
  'Estratégia v2 — Rumo aos 20k (aprovada 31/07/2026)': '01-estrategia/estrategia-v2-arthur.md',
  'Impressão Digital de Voz — Arthur': '02-voz/impressao-digital-voz-arthur.md',
  'Kit de Diagnóstico + Métricas — Rumo aos 20k': '01-estrategia/kit-diagnostico-e-metricas.md',
  'Painel de Métricas — Rumo aos 20k': '01-estrategia/painel-metricas.csv',
  'Playbook LinkedIn — Equipe (executável)': '04-linkedin/playbook-linkedin-equipe.md',
  'Régua de Voz & Anti-Padrão — como este projeto escreve': '02-voz/regua-de-voz-anti-padrao.md',
};

function authDrive() {
  const key = JSON.parse(
    fs.readFileSync(path.join(process.env.HOME, '.config/google/service-account.json'), 'utf8')
  );
  const auth = new google.auth.JWT({
    email: key.client_email,
    key: key.private_key,
    scopes: ['https://www.googleapis.com/auth/drive.readonly'],
  });
  return google.drive({ version: 'v3', auth });
}

function slug(name) {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

async function exportFile(drive, file, destAbs) {
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  let data;
  if (file.mimeType === DOC) {
    const r = await drive.files.export({ fileId: file.id, mimeType: 'text/plain' }, { responseType: 'text' });
    data = typeof r.data === 'string' ? r.data : String(r.data);
    if (!destAbs.endsWith('.md') && !destAbs.endsWith('.txt')) destAbs += '.md';
  } else if (file.mimeType === SHEET) {
    const r = await drive.files.export({ fileId: file.id, mimeType: 'text/csv' }, { responseType: 'text' });
    data = typeof r.data === 'string' ? r.data : String(r.data);
    if (!destAbs.endsWith('.csv')) destAbs += '.csv';
  } else if (file.mimeType === FOLDER) {
    return { skipped: true, reason: 'folder' };
  } else {
    const r = await drive.files.get({ fileId: file.id, alt: 'media' }, { responseType: 'arraybuffer' });
    fs.writeFileSync(destAbs, Buffer.from(r.data));
    return { path: destAbs, bytes: Buffer.from(r.data).length };
  }

  const header = [
    `<!-- synced-from-drive id=${file.id} name=${JSON.stringify(file.name)} modified=${file.modifiedTime} -->`,
    '',
  ].join('\n');
  fs.writeFileSync(destAbs, header + data.trim() + '\n', 'utf8');
  return { path: destAbs, bytes: Buffer.byteLength(header + data) };
}

(async () => {
  const drive = authDrive();
  const repoRoot = path.join(__dirname, '..');
  const mirrorRoot = OUT_ROOT;

  const res = await drive.files.list({
    q: `'${FOLDER_ID}' in parents and trashed=false`,
    fields: 'files(id,name,mimeType,modifiedTime,size)',
    orderBy: 'name',
    pageSize: 100,
    supportsAllDrives: true,
    includeItemsFromAllDrives: true,
  });
  const files = res.data.files || [];
  const results = [];

  for (const file of files) {
    const mapped = MAP[file.name];
    const mirrorName =
      file.mimeType === SHEET
        ? `${slug(file.name)}.csv`
        : file.mimeType === DOC
          ? `${slug(file.name)}.md`
          : slug(file.name);

    const mirrorPath = path.join(mirrorRoot, mirrorName);
    const mappedPath = mapped ? path.join(repoRoot, mapped) : null;

    const mirror = await exportFile(drive, file, mirrorPath);
    let mappedOut = null;
    if (mappedPath) mappedOut = await exportFile(drive, file, mappedPath);

    results.push({
      name: file.name,
      id: file.id,
      mimeType: file.mimeType,
      mirror: mirror.path || null,
      mapped: mappedOut ? mappedOut.path : null,
    });
    console.log('OK', file.name, '→', mapped || mirrorName);
  }

  fs.mkdirSync(mirrorRoot, { recursive: true });
  fs.writeFileSync(
    path.join(mirrorRoot, 'INDEX.md'),
    [
      '# Drive mirror — Estratégia Arthur · Rumo aos 20k',
      '',
      `Folder: https://drive.google.com/drive/folders/${FOLDER_ID}`,
      `Synced: ${new Date().toISOString()}`,
      '',
      '| Arquivo | Destino no repo |',
      '|---------|-----------------|',
      ...results.map((r) => {
        const dest = r.mapped ? path.relative(repoRoot, r.mapped) : path.relative(repoRoot, r.mirror || '');
        return `| ${r.name} | \`${dest}\` |`;
      }),
      '',
    ].join('\n')
  );

  console.log(JSON.stringify({ count: results.length, results }, null, 2));
})().catch((e) => {
  console.error('ERROR:', e.message);
  process.exit(1);
});
