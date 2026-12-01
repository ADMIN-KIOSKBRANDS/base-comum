import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Paleta } from '../paleta.ts';
import type { Texto } from '../texto.ts';
import { quebrar } from '../texto.ts';
import type { Componente } from './base.ts';
import { raiz, texto, LARGURA } from './base.ts';

export type { Componente } from './base.ts';
export type Capa = { eyebrow: string; manchete: string; apoio: string };

export function lerSimbolo(): string {
  return readFileSync(fileURLToPath(new URL('../../brand/simbolo-k.svg', import.meta.url)), 'utf8');
}

// O símbolo oficial entra como está (cores da marca), só reposicionado e escalado.
function simbolo(svg: string, x: number, y: number, lado: number): string {
  const viewBox = /viewBox="([^"]+)"/.exec(svg)?.[1];
  if (!viewBox) throw new Error('brand/simbolo-k.svg sem viewBox');
  const interno = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  return `<g data-marca="simbolo"><svg x="${x}" y="${y}" width="${lado}" height="${lado}" viewBox="${viewBox}">${interno}</svg></g><!--/marca-->`;
}

const M = 64;
const UTIL = LARGURA - 2 * M;

export function capa(c: Capa, p: Paleta, simboloSvg: string): Componente {
  const linhasManchete = quebrar(c.manchete, 64, 900, UTIL);
  const linhasApoio = quebrar(c.apoio, 26, 400, UTIL);
  const yApoio = 236 + (linhasManchete.length - 1) * 72;
  const altura = yApoio + (linhasApoio.length - 1) * 36 + 60;
  const textos: Texto[] = [
    { texto: c.eyebrow, tamanho: 18, peso: 700, largura: UTIL - 56 },
    ...linhasManchete.map((l) => ({ texto: l, tamanho: 64, peso: 900, largura: UTIL })),
    ...linhasApoio.map((l) => ({ texto: l, tamanho: 26, peso: 400, largura: UTIL })),
  ];
  const alt = `${c.manchete} ${c.apoio}`;
  const corpo = [
    `<rect x="0.5" y="0.5" width="${LARGURA - 1}" height="${altura - 1}" rx="18" fill="${p('surface-canvas')}" stroke="${p('border-subtle')}"/>`,
    simbolo(simboloSvg, M, 56, 40),
    texto(M + 56, 83, c.eyebrow, 18, 700, p('ink-muted'), ' letter-spacing="2.5"'),
    ...linhasManchete.map((l, i) => texto(M, 176 + i * 72, l, 64, 900, p('ink-primary'), ' letter-spacing="-1.5"')),
    ...linhasApoio.map((l, i) => texto(M, yApoio + i * 36, l, 26, 400, p('ink-muted'))),
  ].join('');
  return { svg: raiz(altura, alt, corpo), alt, textos };
}
