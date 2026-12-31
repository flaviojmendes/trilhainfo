import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export function criarHash(senha) {
  const sal = randomBytes(16).toString('hex');
  return sal + ':' + scryptSync(senha, sal, 64).toString('hex');
}

export function confere(senha, guardado) {
  const [sal, hash] = guardado.split(':');
  return timingSafeEqual(scryptSync(senha, sal, 64), Buffer.from(hash, 'hex'));
}
