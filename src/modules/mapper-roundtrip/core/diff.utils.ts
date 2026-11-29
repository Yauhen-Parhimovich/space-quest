import type { ValueDiff } from '../model';

/** Плоский список листьев `путь → JSON значения`; массивы — по индексам. */
function flatten(value: unknown, path: string, leaves: Map<string, string>): Map<string, string> {
  if (Array.isArray(value)) {
    for (const [index, item] of value.entries()) {
      flatten(item, `${path}[${index}]`, leaves);
    }
    return leaves;
  }
  if (typeof value === 'object' && value !== null) {
    for (const [key, item] of Object.entries(value)) {
      flatten(item, path === '' ? key : `${path}.${key}`, leaves);
    }
    return leaves;
  }
  leaves.set(path === '' ? '$' : path, value === undefined ? '—' : JSON.stringify(value));
  return leaves;
}

/** Расхождения двух значений по путям листьев; отсутствующий лист — «—». */
export function diffValues(expected: unknown, received: unknown): ValueDiff[] {
  const left = flatten(expected, '', new Map());
  const right = flatten(received, '', new Map());
  const paths = [...new Set([...left.keys(), ...right.keys()])];
  return paths.flatMap((path) => {
    const before = left.get(path) ?? '—';
    const after = right.get(path) ?? '—';
    return before === after ? [] : [{ path, expected: before, received: after }];
  });
}
