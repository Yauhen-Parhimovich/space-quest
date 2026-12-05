/**
 * Закрытые наборы значений ассетов Space в виде const-object enum (`erasableSyntaxOnly`
 * запрещает TypeScript `enum`).
 */

type ValueOf<TEnum> = TEnum[keyof TEnum];

/**
 * Вид ассета: цветовая текстура (sRGB — альбедо, облака), текстура данных (линейная — нормали,
 * шероховатость, рельеф) и модель glTF.
 */
export const AssetKind = {
  COLOR_MAP: 'color-map',
  DATA_MAP: 'data-map',
  MODEL: 'model',
} as const;
export type AssetKind = ValueOf<typeof AssetKind>;

/** Набор файлов ассета: полный — для `high` и `medium`, лёгкий (меньшие текстуры) — для `low`. */
export const AssetTier = {
  FULL: 'full',
  LIGHT: 'light',
} as const;
export type AssetTier = ValueOf<typeof AssetTier>;

/** Лицензии, допустимые для ассетов Space без отдельного согласования: только PD и CC0. */
export const AssetLicense = {
  PUBLIC_DOMAIN: 'public-domain',
  CC0: 'cc0',
} as const;
export type AssetLicense = ValueOf<typeof AssetLicense>;
