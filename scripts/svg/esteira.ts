import type { Paleta } from '../paleta.ts';
import type { Texto } from '../texto.ts';
import { quebrar, esc } from '../texto.ts';
import type { Componente } from './base.ts';
import { raiz, texto, LARGURA, MONO } from './base.ts';

export type Esteira = { estacoes: { nome: string; linha: string }[]; retorno: string };

const M = 64;
const LINHA_Y = 124;
// Estações que o retorno liga: de Execução de volta para Spec.
const DE = 'Execução', PARA = 'Spec';

export function esteira(e: Esteira, p: Paleta): Componente {
  const col = (LARGURA - 2 * M) / e.estacoes.length;
  const larguraCol = col - 12;
  const x = (i: number) => M + i * col;
  const textos: Texto[] = [];
  const partes: string[] = [];
  let maxLinhas = 1;

  e.estacoes.forEach((s, i) => {
    const num = String(i + 1).padStart(2, '0');
    const linhas = quebrar(s.linha, 18, 400, larguraCol);
    maxLinhas = Math.max(maxLinhas, linhas.length);
    textos.push({ texto: num, tamanho: 18, peso: 400, largura: larguraCol }, { texto: s.nome, tamanho: 22, peso: 600, largura: larguraCol },
      ...linhas.map((l) => ({ texto: l, tamanho: 18, peso: 400, largura: larguraCol })));
    partes.push(
      texto(x(i), 104, num, 18, 400, p('ink-muted'), ` font-family="${MONO}"`),
      `<circle cx="${x(i) + 5}" cy="${LINHA_Y}" r="5" fill="${p('ink-primary')}"/>`,
      texto(x(i), 166, s.nome, 22, 600, p('ink-primary')),
      ...linhas.map((l, k) => texto(x(i), 194 + k * 24, l, 18, 400, p('ink-muted'))),
    );
  });

  const iDe = e.estacoes.findIndex((s) => s.nome === DE);
  const iPara = e.estacoes.findIndex((s) => s.nome === PARA);
  if (iDe >= 0 && iPara >= 0) {
    const x1 = x(iDe) + 5, x2 = x(iPara) + 5, meio = (x1 + x2) / 2;
    textos.push({ texto: e.retorno, tamanho: 18, peso: 400, largura: x1 - x2 + col });
    partes.push(
      `<defs><marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${p('ink-muted')}"/></marker></defs>`,
      `<path d="M${x1} 82 C${x1} 52 ${x2} 52 ${x2} 80" fill="none" stroke="${p('ink-muted')}" stroke-width="1.5" stroke-dasharray="5 5" marker-end="url(#seta)"/>`,
      `<text x="${meio}" y="40" font-size="18" font-weight="400" fill="${p('ink-muted')}" text-anchor="middle">${esc(e.retorno)}</text>`,
    );
  }

  const altura = 194 + (maxLinhas - 1) * 24 + 44;
  const alt = `Esteira: ${e.estacoes.map((s, i) => `${String(i + 1).padStart(2, '0')} ${s.nome}: ${s.linha}`).join('; ')}. ${e.retorno}.`;
  const corpo = [
    `<rect x="0.5" y="0.5" width="${LARGURA - 1}" height="${altura - 1}" rx="18" fill="${p('surface-canvas')}" stroke="${p('border-subtle')}"/>`,
    `<line x1="${M}" y1="${LINHA_Y}" x2="${LARGURA - M}" y2="${LINHA_Y}" stroke="${p('border-subtle')}"/>`,
    ...partes,
  ].join('');
  return { svg: raiz(altura, alt, corpo), alt, textos };
}
