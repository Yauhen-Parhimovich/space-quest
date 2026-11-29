import * as v from 'valibot';

/** Обрезанный непустой читаемый текст. */
export const TextSchema = v.pipe(v.string(), v.trim(), v.nonEmpty('Text must not be empty'));

/** Идентификатор в нижнем регистре kebab-case для URL и в роли стабильного ID. */
export const SlugSchema = v.pipe(
  v.string(),
  v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Expected a kebab-case slug'),
);

/** Безопасный абсолютный URL. */
export const HttpsUrlSchema = v.pipe(
  v.string(),
  v.url('Expected an absolute URL'),
  v.startsWith('https://', 'Only https URLs are allowed'),
);

/** Календарный месяц, `YYYY-MM`. Лексикографический порядок совпадает с хронологическим. */
export const YearMonthSchema = v.pipe(
  v.string(),
  v.regex(/^\d{4}-(?:0[1-9]|1[0-2])$/u, 'Expected YYYY-MM'),
);

type UniqueArraySchema<T extends v.GenericSchema> = v.SchemaWithPipe<
  readonly [v.ArraySchema<T, undefined>, v.CheckAction<Array<v.InferOutput<T>>, string>]
>;

type NonEmptyUniqueArraySchema<T extends v.GenericSchema> = v.SchemaWithPipe<
  readonly [UniqueArraySchema<T>, v.NonEmptyAction<Array<v.InferOutput<T>>, string>]
>;

/** Массив без дубликатов (сравнение через `Object.is`). */
export function uniqueArray<T extends v.GenericSchema>(item: T): UniqueArraySchema<T> {
  return v.pipe(
    v.array(item),
    v.check((list) => new Set(list).size === list.length, 'Items must be unique'),
  );
}

/** Непустой массив без дубликатов. */
export function nonEmptyUniqueArray<T extends v.GenericSchema>(
  item: T,
): NonEmptyUniqueArraySchema<T> {
  return v.pipe(uniqueArray(item), v.nonEmpty('At least one item is required'));
}
