import * as v from 'valibot'

/** Trimmed, non-empty human-readable text. */
export const TextSchema = v.pipe(v.string(), v.trim(), v.nonEmpty('Text must not be empty'))

/** Lower-case kebab-case identifier used in URLs and as a stable ID. */
export const SlugSchema = v.pipe(
  v.string(),
  v.regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/u, 'Expected a kebab-case slug'),
)

/** Secure absolute URL. */
export const HttpsUrlSchema = v.pipe(
  v.string(),
  v.url('Expected an absolute URL'),
  v.startsWith('https://', 'Only https URLs are allowed'),
)

/** Calendar month, `YYYY-MM`. Lexicographic order equals chronological order. */
export const YearMonthSchema = v.pipe(
  v.string(),
  v.regex(/^\d{4}-(?:0[1-9]|1[0-2])$/u, 'Expected YYYY-MM'),
)

/** Array without duplicate items (compared with `Object.is`). */
type UniqueArraySchema<TItem extends v.GenericSchema> = v.SchemaWithPipe<
  readonly [v.ArraySchema<TItem, undefined>, v.CheckAction<Array<v.InferOutput<TItem>>, string>]
>

export const uniqueArray = <TItem extends v.GenericSchema>(item: TItem): UniqueArraySchema<TItem> =>
  v.pipe(
    v.array(item),
    v.check((list) => new Set(list).size === list.length, 'Items must be unique'),
  )

/** Non-empty array without duplicate items. */
export const nonEmptyUniqueArray = <TItem extends v.GenericSchema>(
  item: TItem,
): v.SchemaWithPipe<
  readonly [UniqueArraySchema<TItem>, v.NonEmptyAction<Array<v.InferOutput<TItem>>, string>]
> => v.pipe(uniqueArray(item), v.nonEmpty('At least one item is required'))
