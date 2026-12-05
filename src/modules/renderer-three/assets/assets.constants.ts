import { AssetTier } from './assets.enums.ts';
import type { SpaceAsset } from './assets.types.ts';

/**
 * Каталог ассетов внутри приложения Space (`src/apps/space/public/`), от его базового адреса.
 * Не `assets/`: туда Vite кладёт чанки с хэшем, и хостинг кэширует их навсегда (`immutable`).
 */
export const ASSET_DIR = 'media/';

/** Реестр ассетов Space: источник и лицензия каждого файла. Наполняется с этапа 9.3. */
export const SPACE_ASSETS: readonly SpaceAsset[] = [];

/**
 * Бюджет трафика всех ассетов реестра по набору (КиБ, файлы как есть — WebP и glTF уже сжаты).
 * Проверяется `npm run size:check`; поднимать только с обоснованием в PR.
 */
export const ASSET_TRAFFIC_BUDGET_KIB: Readonly<Record<AssetTier, number>> = {
  [AssetTier.FULL]: 4096,
  [AssetTier.LIGHT]: 1536,
};
