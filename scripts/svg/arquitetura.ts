import type { Paleta } from '../paleta.ts';
import type { Texto } from '../texto.ts';
import { esc } from '../texto.ts';
import type { Componente } from './base.ts';
import { raiz, texto, LARGURA, MONO } from './base.ts';

// Mesmos tipos de caixa dos diagramas de arquitetura dos documentos: externo, caixa, caixa cinza, destaque e
// "off" (o que não acontece sozinho, tracejado).
type Tipo = 'ext' | 'box' | 'box2' | 'hl' | 'off';
type Caixa = { tipo: Tipo; titulo: string; linha?: string; mono?: string };
type Passo = Caixa & { seta?: string; setaMono?: string };
export type Arquitetura = {
  titulo: string;
  caminho: readonly Passo[];
  notas?: readonly string[];
  grupo: { rotulo: string; itens: readonly Caixa[] };
};

const ALTURA_CAIXA = 76, PASSO = 110, TOPO = 28, PAD = 20;
const ESQ = { x: 40, w: 533 }, DIR = { x: 716, w: 444 }, COTOVELO = 645;

export function arquitetura(a: Arquitetura, p: Paleta): Componente {
  const iDestaque = a.caminho.findIndex((c) => c.tipo === 'hl');
  if (iDestaque < 0 || a.caminho.filter((c) => c.tipo === 'hl').length !== 1)
    throw new Error('arquitetura: o caminho precisa de exatamente uma caixa de destaque (tipo "hl")');

  const forte = p('ink-primary'), muted = p('ink-muted');
  const estilo: Record<Tipo, string> = {
    ext: `fill="${p('surface-subtle')}" stroke="${p('border-strong')}" stroke-width="1.5"`,
    box: `fill="${p('surface-canvas')}" stroke="${p('border-field')}" stroke-width="1.5"`,
    box2: `fill="${p('surface-subtle')}" stroke="${p('border-field')}" stroke-width="1.5"`,
    hl: `fill="${p('info-surface')}" stroke="${p('info-border')}" stroke-width="2"`,
    off: `fill="${p('surface-subtle')}" stroke="${muted}" stroke-width="1.5" stroke-dasharray="2 3"`,
  };
  const textos: Texto[] = [];
  const partes: string[] = [
    `<defs><marker id="seta-arq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${forte}"/></marker></defs>`,
  ];
  const mono = ` font-family="${MONO}"`;

  const caixa = (c: Caixa, x: number, y: number, w: number) => {
    const largura = w - 2 * PAD;
    const sub = c.mono ?? c.linha;
    textos.push({ texto: c.titulo, tamanho: 20, peso: 600, largura });
    partes.push(`<rect x="${x}" y="${y}" width="${w}" height="${ALTURA_CAIXA}" rx="10" ${estilo[c.tipo]}/>`,
      texto(x + PAD, y + 31, c.titulo, 20, 600, forte));
    if (sub) {
      // Mono é mais largo que a estimativa da fonte sem serifa: confere com folga.
      textos.push({ texto: sub, tamanho: c.mono ? 20 : 18, peso: 400, largura });
      partes.push(texto(x + PAD, y + 57, sub, 18, 400, c.mono ? forte : muted, c.mono ? mono : ''));
    }
  };

  // Caminho principal, de cima para baixo, com o rótulo ao lado de cada seta.
  const cx = ESQ.x + ESQ.w / 2;
  a.caminho.forEach((c, i) => {
    const y = TOPO + i * PASSO;
    caixa(c, ESQ.x, y, ESQ.w);
    if (i === a.caminho.length - 1) return;
    const rotulo = c.setaMono ?? c.seta;
    partes.push(`<path d="M${cx} ${y + ALTURA_CAIXA}V${y + PASSO - 2}" fill="none" stroke="${forte}" stroke-width="1.5" marker-end="url(#seta-arq)"/>`);
    if (rotulo) {
      // O rótulo pode passar da borda da coluna, mas para antes do cotovelo das chamadas.
      textos.push({ texto: rotulo, tamanho: c.setaMono ? 20 : 18, peso: 400, largura: COTOVELO - cx - 40 });
      partes.push(texto(cx + 20, y + ALTURA_CAIXA + 23, rotulo, 18, 400, c.setaMono ? forte : muted, c.setaMono ? mono : ''));
    }
  });
  let fimEsq = TOPO + (a.caminho.length - 1) * PASSO + ALTURA_CAIXA;
  for (const nota of a.notas ?? []) {
    fimEsq += 30;
    textos.push({ texto: nota, tamanho: 18, peso: 400, largura: ESQ.w - PAD });
    partes.push(texto(ESQ.x + PAD, fimEsq, nota, 18, 400, muted));
  }

  // Grupo lateral: as chamadas que saem da caixa de destaque, centradas na altura dela.
  const yDestaque = TOPO + iDestaque * PASSO;
  const meio = yDestaque + ALTURA_CAIXA / 2;
  const n = a.grupo.itens.length;
  const yItem = (k: number) => yDestaque + (k - (n - 1) / 2) * PASSO;
  if (yItem(0) - 34 < 12) throw new Error('arquitetura: o grupo lateral não cabe acima da caixa de destaque');
  textos.push({ texto: a.grupo.rotulo, tamanho: 18, peso: 700, largura: DIR.w - 60 });
  partes.push(`<text x="${DIR.x}" y="${yItem(0) - 16}" font-size="18" font-weight="700" fill="${muted}" letter-spacing="1.5">${esc(a.grupo.rotulo)}</text>`);
  a.grupo.itens.forEach((c, k) => {
    const y = yItem(k), alvo = y + ALTURA_CAIXA / 2;
    const d = alvo === meio ? `M${ESQ.x + ESQ.w} ${meio}H${DIR.x - 2}` : `M${ESQ.x + ESQ.w} ${meio}H${COTOVELO}V${alvo}H${DIR.x - 2}`;
    partes.push(c.tipo === 'off'
      ? `<path d="${d}" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="4 3"/>`
      : `<path d="${d}" fill="none" stroke="${forte}" stroke-width="1.5" marker-end="url(#seta-arq)"/>`);
    caixa(c, DIR.x, y, DIR.w);
  });

  const altura = Math.max(fimEsq, yItem(n - 1) + ALTURA_CAIXA) + 30;
  const dizer = (c: Caixa) => `${c.titulo}${c.mono ?? c.linha ? ` (${c.mono ?? c.linha})` : ''}`;
  const caminho = a.caminho.map((c, i) => dizer(c) + (i < a.caminho.length - 1 ? ` → ${c.setaMono ?? c.seta ?? ''} →` : '')).join(' ');
  const grupo = a.grupo.itens.map((c) => (c.tipo === 'off' ? `${dizer(c)}, tracejado: não acontece sozinho` : dizer(c))).join('; ');
  const alt = `${a.titulo}: ${caminho}. ${a.grupo.rotulo}, a partir de ${a.caminho[iDestaque].titulo}: ${grupo}.`
    + (a.notas?.length ? ` ${a.notas.join(' ')}` : '');
  const corpo = [
    `<rect x="0.5" y="0.5" width="${LARGURA - 1}" height="${altura - 1}" rx="18" fill="${p('surface-canvas')}" stroke="${p('border-subtle')}"/>`,
    ...partes,
  ].join('');
  return { svg: raiz(altura, alt, corpo), alt, textos };
}
