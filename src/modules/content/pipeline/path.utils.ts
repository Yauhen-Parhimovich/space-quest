/** Appends `key` to a dot path: `joinPath('a.b', 'c')` → `'a.b.c'`. */
export function joinPath(path: string, key: string): string {
  return path === '' ? key : `${path}.${key}`;
}
