import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import process from 'node:process';
import { gzipSync } from 'node:zlib';
import * as v from 'valibot';

import {
  ASSET_DIR,
  ASSET_TRAFFIC_BUDGET_KIB,
  AssetTier,
  GalaxyBackdrop,
  listAssetFiles,
  SPACE_ASSETS,
} from '@modules/space-assets/registry';

/** Gzip-бюджеты сборки Professional в КиБ; поднимать только с обоснованием в PR. */
const budgets = {
  /** Скрипты и стили, которые одна пререндеренная страница грузит до гидрации (худшая страница). */
  initialJs: 150,
  initialCss: 16,
  /**
   * Все чанки, которые приложение может подгрузить лениво. 200 → 230: каждая песочница лаборатории
   * (~5 КиБ) — отдельный ленивый чанк, который грузится только на `/lab/:slug`.
   */
  totalJs: 230,
  totalCss: 20,
  /**
   * Начальная загрузка Space: скрипты и стили из `space/index.html` (главный чанк без ленивых
   * экранов, D-126). Замер после 10.E6 (словари интерфейса — ленивые чанки по локалям): JS 68,3 КиБ,
   * CSS 7,4 КиБ (gzip); порог — замер + 10 %, округлённый вверх, чтобы возврат экранов или
   * словарей в главный чанк ронял проверку.
   */
  spaceInitialJs: 76,
  spaceInitialCss: 9,
};

/** Ассеты Space (нарисованные фоны и слои полёта) лежат в `public/` приложения и попадают в сборку как есть. */
const spaceAssetDir = new URL(`../src/apps/space/public/${ASSET_DIR}`, import.meta.url).pathname;
const spacePublicDir = new URL('../src/apps/professional/.output/public/space/', import.meta.url)
  .pathname;
const publicDir = new URL('../src/apps/professional/.output/public/', import.meta.url).pathname;
/** Скрипты, modulepreload и стили; фоновые ссылки `rel="prefetch"` к начальной загрузке не относятся. */
const assetPattern =
  /<(?:script|link)(?![^>]*rel="prefetch")[^>]*(?:src|href)="(\/_nuxt\/[^"]+\.(?:js|css))"/g;
const spaceAssetPattern =
  /<(?:script|link)(?![^>]*rel="prefetch")[^>]*(?:src|href)="(\/space\/assets\/[^"]+\.(?:js|css))"/g;
const gzipCache = new Map<string, number>();

function getGzipSize(file: string): number {
  const cached = gzipCache.get(file);

  if (cached !== undefined) {
    return cached;
  }

  const size = gzipSync(readFileSync(file)).length;
  gzipCache.set(file, size);

  return size;
}

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);

    return statSync(path).isDirectory() ? listFiles(path) : [path];
  });
}

function sumSizes(files: Iterable<string>): number {
  let total = 0;

  for (const file of files) {
    total += getGzipSize(file);
  }

  return total;
}

function getInitialAssets(html: string, extension: string): Set<string> {
  const assets = new Set<string>();

  for (const [, href] of html.matchAll(assetPattern)) {
    if (href?.endsWith(extension) === true) {
      assets.add(join(publicDir, href));
    }
  }

  return assets;
}

/** Ассеты начальной загрузки Space: пути в `index.html` — от корня сайта (`/space/assets/…`). */
function getSpaceInitialAssets(extension: string): Set<string> {
  const html = readFileSync(join(spacePublicDir, 'index.html'), 'utf8');
  const assets = new Set<string>();

  for (const [, href] of html.matchAll(spaceAssetPattern)) {
    if (href?.endsWith(extension) === true) {
      assets.add(join(spacePublicDir, '..', href));
    }
  }

  return assets;
}

function getWorstPage(pages: string[], extension: string): { page: string; size: number } {
  let worst = { page: '-', size: 0 };

  for (const page of pages) {
    const size = sumSizes(getInitialAssets(readFileSync(page, 'utf8'), extension));

    if (size > worst.size) {
      worst = { page: relative(publicDir, page), size };
    }
  }

  return worst;
}

function toKib(bytes: number): string {
  return (bytes / 1024).toFixed(1);
}

if (!existsSync(publicDir) || !existsSync(spacePublicDir)) {
  process.stderr.write('bundle: no build output, run `npm run build:deploy` first\n');
  process.exit(1);
}

const files = listFiles(publicDir);
const pages = files.filter((file) => file.endsWith('.html'));
const chunks = files.filter((file) => file.includes('/_nuxt/'));
const initialJs = getWorstPage(pages, '.js');
const initialCss = getWorstPage(pages, '.css');
const scripts = chunks.filter((file) => file.endsWith('.js'));
const styles = chunks.filter((file) => file.endsWith('.css'));

const checks = [
  { name: 'initialJs', limit: budgets.initialJs, ...initialJs, unit: 'gzip' },
  { name: 'initialCss', limit: budgets.initialCss, ...initialCss, unit: 'gzip' },
  {
    name: 'totalJs',
    limit: budgets.totalJs,
    page: 'all chunks',
    size: sumSizes(scripts),
    unit: 'gzip',
  },
  {
    name: 'totalCss',
    limit: budgets.totalCss,
    page: 'all chunks',
    size: sumSizes(styles),
    unit: 'gzip',
  },
  {
    name: 'spaceInitialJs',
    limit: budgets.spaceInitialJs,
    page: 'space/index.html',
    size: sumSizes(getSpaceInitialAssets('.js')),
    unit: 'gzip',
  },
  {
    name: 'spaceInitialCss',
    limit: budgets.spaceInitialCss,
    page: 'space/index.html',
    size: sumSizes(getSpaceInitialAssets('.css')),
    unit: 'gzip',
  },
];

/** Трафик ассетов реестра по набору качества: файлы уже сжаты (WebP, glTF), без gzip. */
function getAssetTraffic(tier: AssetTier): { size: number; missing: string[] } {
  let size = 0;
  const missing: string[] = [];

  for (const name of SPACE_ASSETS.flatMap((asset) => listAssetFiles(asset, tier))) {
    const file = join(spaceAssetDir, name);

    if (existsSync(file)) {
      size += statSync(file).size;
    } else {
      missing.push(name);
    }
  }

  return { size, missing };
}

for (const tier of Object.values(AssetTier)) {
  const { size, missing } = getAssetTraffic(tier);

  checks.push({
    name: `spaceAssets.${tier}`,
    limit: ASSET_TRAFFIC_BUDGET_KIB[tier],
    page: `${SPACE_ASSETS.length} assets`,
    size,
    unit: 'raw',
  });

  if (missing.length > 0) {
    process.stderr.write(`bundle: missing space assets: ${missing.join(', ')}\n`);
    process.exitCode = 1;
  }
}

/** Вес Space для строки под баннером Professional; пишет `npm run size:write`. */
const spaceWeightFile = new URL(
  '../src/apps/professional/model/spaceWeight.generated.json',
  import.meta.url,
);
const spaceWeightSchema = v.object({ openMb: v.number(), totalMb: v.number() });
const bytesInMb = 1_000_000;
/** Шаг округления на сайте: числа округляются вверх, «до N МБ» не занижает вес. */
const weightStepMb = 0.1;

/**
 * Вес Space сверху: `open` — весь код (экраны подгружаются в фоне сразу после старта), два
 * шрифта русского интерфейса и фон карты; `total` — то же и все фоны полного набора.
 */
function getSpaceWeight(): { open: number; total: number } {
  const built = listFiles(join(spacePublicDir, 'assets'));
  const code = built.filter((file) => file.endsWith('.js') || file.endsWith('.css'));
  const fonts = built.filter((file) => /inter-(?:latin|cyrillic)-wght-[^/]+\.woff2$/.test(file));
  const galaxy = SPACE_ASSETS.filter((asset) => asset.id === GalaxyBackdrop.SYSTEM)
    .flatMap((asset) => listAssetFiles(asset, AssetTier.FULL))
    .map((name) => join(spaceAssetDir, name));
  const media = [...fonts, ...galaxy].reduce((sum, file) => sum + statSync(file).size, 0);
  const galaxySize = galaxy.reduce((sum, file) => sum + statSync(file).size, 0);
  const open = sumSizes(code) + media;

  return { open, total: open - galaxySize + getAssetTraffic(AssetTier.FULL).size };
}

function toWeightMb(bytes: number): number {
  return Number((Math.ceil(bytes / bytesInMb / weightStepMb) * weightStepMb).toFixed(1));
}

/** Запас в один лишний шаг: мелкая правка у границы округления не роняет проверку. */
function checkWeightStale(statedMb: number, bytes: number): boolean {
  const actualMb = bytes / bytesInMb;

  return actualMb > statedMb || statedMb - actualMb > weightStepMb * 2;
}

const spaceWeight = getSpaceWeight();

if (process.argv.includes('--write')) {
  const stated = { openMb: toWeightMb(spaceWeight.open), totalMb: toWeightMb(spaceWeight.total) };
  writeFileSync(spaceWeightFile, `${JSON.stringify(stated, null, 2)}\n`);
}

const statedWeight = v.parse(spaceWeightSchema, JSON.parse(readFileSync(spaceWeightFile, 'utf8')));
const weightStale =
  checkWeightStale(statedWeight.openMb, spaceWeight.open) ||
  checkWeightStale(statedWeight.totalMb, spaceWeight.total);

process.stdout.write(
  `${weightStale ? '✗' : '✓'} spaceWeight: open ${toKib(spaceWeight.open)} KiB (stated ${statedWeight.openMb} MB), ` +
    `total ${toKib(spaceWeight.total)} KiB (stated ${statedWeight.totalMb} MB)\n`,
);

if (weightStale) {
  process.stderr.write('bundle: stated space weight is stale, run `npm run size:write`\n');
  process.exitCode = 1;
}

let failed = false;

for (const { name, limit, page, size, unit } of checks) {
  const over = size > limit * 1024;
  failed ||= over;
  process.stdout.write(
    `${over ? '✗' : '✓'} ${name}: ${toKib(size)} / ${limit} KiB ${unit} (${page})\n`,
  );
}

if (failed) {
  process.stderr.write('bundle: size budget exceeded\n');
  process.exitCode = 1;
}
