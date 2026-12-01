import type { Paleta } from '../paleta.ts';
import type { Texto } from '../texto.ts';
import { quebrar } from '../texto.ts';
import type { Componente } from './base.ts';
import { raiz, texto, LARGURA, MONO } from './base.ts';

type Lugar = { rotulo: string; nome: string; linha: string };
type Memoria = Lugar & { consulta: string; captura: string };
export type Memorias = { pessoal: Memoria; agente: Lugar; compartilhada: Memoria; fronteira: string };

const M = 64;
const PONTO_Y = 172;
// Uma linha por sentido: a de cima chega no agente (consulta), a de baixo sai dele (captura).
const CONSULTA_Y = 160, CAPTURA_Y = 184;
const FOLGA = 18;
const BLOCO = 300;

export function memorias(m: Memorias, p: Paleta): Componente {
  const xEsq = M + 5, xMeio = LARGURA / 2, xDir = LARGURA - M - 5;
  const muted = p('ink-muted');
  const textos: Texto[] = [];
  const partes: string[] = [
    `<defs><marker id="seta-memorias" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${muted}"/></marker></defs>`,
  ];
  const seta = (x1: number, x2: number, y: number) =>
    `<path d="M${x1} ${y}L${x2} ${y}" fill="none" stroke="${muted}" stroke-width="1.5" marker-end="url(#seta-memorias)"/>`;
  const rotuloDaSeta = (x: number, y: number, t: string, largura: number) => {
    textos.push({ texto: t, tamanho: 18, peso: 400, largura });
    return texto(x, y, t, 18, 400, muted, ' text-anchor="middle"');
  };

  // Trecho entre uma memória (xMem) e o agente (xMeio): consulta vem da memória, captura vai para ela.
  const trecho = (lado: Memoria, xMem: number) => {
    const sinal = xMem < xMeio ? 1 : -1;
    const a = xMem + sinal * FOLGA, b = xMeio - sinal * FOLGA;
    const centro = (a + b) / 2, largura = Math.abs(b - a) - 40;
    partes.push(
      seta(a, b, CONSULTA_Y), rotuloDaSeta(centro, CONSULTA_Y - 14, lado.consulta, largura),
      seta(b, a, CAPTURA_Y), rotuloDaSeta(centro, CAPTURA_Y + 28, lado.captura, largura),
    );
  };
  trecho(m.pessoal, xEsq);
  trecho(m.compartilhada, xDir);

  let maxLinhas = 1;
  const bloco = (l: Lugar, x: number, cx: number, ancora: 'start' | 'middle' | 'end') => {
    const extra = ` text-anchor="${ancora}"`;
    const linhas = quebrar(l.linha, 18, 400, BLOCO);
    maxLinhas = Math.max(maxLinhas, linhas.length);
    textos.push({ texto: l.rotulo, tamanho: 18, peso: 400, largura: BLOCO }, { texto: l.nome, tamanho: 22, peso: 600, largura: BLOCO },
      ...linhas.map((t) => ({ texto: t, tamanho: 18, peso: 400, largura: BLOCO })));
    partes.push(
      `<circle cx="${cx}" cy="${PONTO_Y}" r="5" fill="${p('ink-primary')}"/>`,
      texto(x, 262, l.rotulo, 18, 400, muted, `${extra} font-family="${MONO}"`),
      texto(x, 294, l.nome, 22, 600, p('ink-primary'), extra),
      ...linhas.map((t, k) => texto(x, 322 + k * 24, t, 18, 400, muted, extra)),
    );
  };
  bloco(m.pessoal, M, xEsq, 'start');
  bloco(m.agente, xMeio, xMeio, 'middle');
  bloco(m.compartilhada, LARGURA - M, xDir, 'end');

  // A fronteira: o caminho direto da memória pessoal para a compartilhada, tracejado como o retorno da esteira.
  textos.push({ texto: m.fronteira, tamanho: 18, peso: 400, largura: LARGURA - 2 * M });
  partes.push(
    `<path d="M${xEsq} ${PONTO_Y - 40} C${xEsq} 64 ${xDir} 64 ${xDir} ${PONTO_Y - 38}" fill="none" stroke="${muted}" stroke-width="1.5" stroke-dasharray="5 5" marker-end="url(#seta-memorias)"/>`,
    texto(xMeio, 40, m.fronteira, 18, 400, muted, ' text-anchor="middle"'),
  );

  const altura = 322 + (maxLinhas - 1) * 24 + 44;
  const lado = (l: Memoria) => `${l.rotulo}, ${l.nome}: ${l.linha}; ${l.consulta}; ${l.captura}`;
  const alt = `Memórias: ${m.agente.nome}: ${m.agente.linha}. ${lado(m.compartilhada)}. ${lado(m.pessoal)}. ${m.fronteira}.`;
  const corpo = [
    `<rect x="0.5" y="0.5" width="${LARGURA - 1}" height="${altura - 1}" rx="18" fill="${p('surface-canvas')}" stroke="${p('border-subtle')}"/>`,
    ...partes,
  ].join('');
  return { svg: raiz(altura, alt, corpo), alt, textos };
}
