import type { Texto } from '../texto.ts';
import { esc } from '../texto.ts';

export type Componente = { svg: string; alt: string; textos: Texto[] };

export const SANS = 'system-ui,-apple-system,&quot;Segoe UI&quot;,Roboto,Arial,sans-serif';
export const MONO = 'ui-monospace,&quot;Cascadia Mono&quot;,Consolas,monospace';
export const LARGURA = 1200;

// Raiz de todo componente: viewBox de 1200, role img e title igual ao alt.
export function raiz(altura: number, alt: string, corpo: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LARGURA} ${altura}" width="${LARGURA}" height="${altura}" role="img" font-family="${SANS}">`
    + `<title>${esc(alt)}</title>${corpo}</svg>\n`;
}

export function texto(x: number, y: number, t: string, tamanho: number, peso: number, cor: string, extra = ''): string {
  return `<text x="${x}" y="${y}" font-size="${tamanho}" font-weight="${peso}" fill="${cor}"${extra}>${esc(t)}</text>`;
}
