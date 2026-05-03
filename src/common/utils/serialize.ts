export function serializeDecimal(obj: any): any {
  if (obj === null || obj === undefined) return obj;
  if (typeof obj === 'object' && 'toNumber' in obj) return obj.toNumber();
  if (Array.isArray(obj)) return obj.map(serializeDecimal);
  if (typeof obj === 'object') return Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, serializeDecimal(v)]));
  return obj;
}
