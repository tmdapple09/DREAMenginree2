import type { JsonValue } from '@/engine/engin-runtime/EnginBaseState';
import type { JsonObject } from '@/engine/engin-runtime/EnginBaseState';

export function stableJson(value: JsonValue): string {
  if (value === null) return 'null';
  if (typeof value === 'string') return JSON.stringify(value);
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'null';
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (Array.isArray(value)) return `[${value.map(stableJson).join(',')}]`;

  const objectValue = value as JsonObject;

  return `{${Object.keys(objectValue)
    .sort()
    .map((key) => `${JSON.stringify(key)}:${stableJson(objectValue[key] ?? null)}`)
    .join(',')}}`;
}
