import type { Vec3 } from '@/engins/isosurfaceDualContouring';
import type { GameReadyAssetCertificate } from '@/types/gameReadyAsset';
import { createHash } from 'crypto';

export function digestObject(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

export function sha256Hex(value: Uint8Array): string {
  return createHash('sha256').update(value).digest('hex');
}

export function computeIndexedGeometryDigest(vertices: readonly Vec3[], indices: readonly number[]): string {
  return digestObject({ vertices, indices });
}

export function verifyGameReadyCertificate(certificate: GameReadyAssetCertificate): boolean {
  const { certificateDigest, ...rest } = certificate;
  return digestObject(rest) === certificateDigest;
}

export function verifySha256Integrity(bytes: Uint8Array, integrity: string): boolean {
  return `sha256-${sha256Hex(bytes)}` === integrity;
}
