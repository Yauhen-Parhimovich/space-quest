export type TokenTree = {
  readonly [key: string]: string | TokenTree;
};

export type TokenOverrides<T> = {
  readonly [K in keyof T]?: T[K] extends string ? string : TokenOverrides<T[K]>;
};

type JoinPath<S extends string, T extends string> = T extends '' ? S : `${S}.${T}`;

/** Dot-путь к каждому листовому токену `T`, например `'color.accent.base'`. */
export type TokenPath<T> = {
  [K in keyof T & string]: T[K] extends string ? K : JoinPath<K, TokenPath<T[K]>>;
}[keyof T & string];

export type CssDeclaration = {
  readonly name: string;
  readonly value: string;
};
