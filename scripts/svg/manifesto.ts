import type { Paleta } from '../paleta.ts';
import type { Texto } from '../texto.ts';
import { quebrar } from '../texto.ts';
import type { Componente } from './base.ts';
import { raiz, texto, LARGURA, MONO } from './base.ts';

export type Manifesto = { principios: { titulo: string; explicacao: string }[] };

const M = 64, GAP = 32, TOPO = 24, LINHA = 150;

export function manifesto(m: Manifesto, p: Paleta): Componente {
  // A grade é fixa em 2 x 4: outra quantidade quebraria o layout.
  if (m.principios.length !== 8) throw new Error(`o manifesto tem 8 princípios; recebeu ${m.principios.length}`);
  const colW = (LARGURA - 2 * M - GAP) / 2;
  const textos: Texto[] = [];
  const partes: string[] = [];

  m.principios.forEach((pr, i) => {
    const linha = Math.floor(i / 2), coluna = i % 2;
    const x = M + coluna * (colW + GAP), y0 = TOPO + linha * LINHA;
    const num = String(i + 1).padStart(2, '0');
    const exp = quebrar(pr.explicacao, 18, 400, colW);
    // A linha da grade tem altura fixa: uma terceira linha invadiria o princípio seguinte.
    if (exp.length > 2) throw new Error(`explicação do princípio ${i + 1} passa de 2 linhas; encurte o texto`);
    textos.push({ texto: num, tamanho: 18, peso: 400, largura: colW }, { texto: pr.titulo, tamanho: 26, peso: 600, largura: colW },
      ...exp.map((l) => ({ texto: l, tamanho: 18, peso: 400, largura: colW })));
    partes.push(
      texto(x, y0 + 40, num, 18, 400, p('ink-muted'), ` font-family="${MONO}"`),
      texto(x, y0 + 76, pr.titulo, 26, 600, p('ink-primary')),
      ...exp.map((l, k) => texto(x, y0 + 106 + k * 26, l, 18, 400, p('ink-secondary'))),
    );
    if (linha > 0 && coluna === 0) partes.push(`<line x1="${M}" y1="${y0 + 8}" x2="${LARGURA - M}" y2="${y0 + 8}" stroke="${p('border-subtle')}"/>`);
  });

  const altura = TOPO + 4 * LINHA + 16;
  const alt = `Manifesto: ${m.principios.map((pr, i) => `${i + 1}. ${pr.titulo} ${pr.explicacao}`).join(' ')}`;
  const corpo = `<rect x="0.5" y="0.5" width="${LARGURA - 1}" height="${altura - 1}" rx="18" fill="${p('surface-canvas')}" stroke="${p('border-subtle')}"/>` + partes.join('');
  return { svg: raiz(altura, alt, corpo), alt, textos };
}
