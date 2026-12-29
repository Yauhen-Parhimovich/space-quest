/// <reference lib="dom" />

/** Слова в ячейках таблицы, разорванные переносом. Выполняется в браузере (`page.evaluate`). */
export function findBrokenWords(): string[] {
  return [...document.querySelectorAll('main th, main td')].flatMap((cell) => {
    const node = cell.firstChild;
    if (!(node instanceof Text)) {
      return [];
    }
    return [...node.data.matchAll(/\S+/gu)].flatMap(({ 0: word, index }) => {
      const range = document.createRange();
      range.setStart(node, index);
      range.setEnd(node, index + word.length);
      const lines = new Set([...range.getClientRects()].map(({ top }) => Math.round(top)));
      return lines.size > 1 ? [word] : [];
    });
  });
}
