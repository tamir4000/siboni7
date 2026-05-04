import he from '../i18n/he.json';

type Strings = typeof he;
type Path<T> = {
  [K in keyof T & string]: T[K] extends string ? `${K}` : `${K}.${Path<T[K]>}`;
}[keyof T & string];

export type StringKey = Path<Strings>;

export function t(key: StringKey): string {
  const parts = key.split('.');
  let cursor: unknown = he;
  for (const p of parts) {
    if (cursor && typeof cursor === 'object' && p in cursor) {
      cursor = (cursor as Record<string, unknown>)[p];
    } else {
      return key;
    }
  }
  return typeof cursor === 'string' ? cursor : key;
}
