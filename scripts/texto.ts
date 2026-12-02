// Largura máxima da caixa (unidades do viewBox) que o texto precisa respeitar.
export type Texto = { texto: string; tamanho: number; peso: number; largura: number };

// Estimativa conservadora (acima da média da fonte do sistema): o SVG não mede texto, então sobra folga.
export function larguraTexto(texto: string, tamanho: number, peso: number): number {
  return Math.round(texto.length * tamanho * (peso >= 600 ? 0.62 : 0.55) * 100) / 100;
}

export function cabe(t: Texto): boolean {
  return larguraTexto(t.texto, t.tamanho, t.peso) <= t.largura;
}

function guloso(palavras: string[], tamanho: number, peso: number, largura: number): string[] {
  const linhas: string[] = [];
  for (const palavra of palavras) {
    const tentativa = linhas.length ? `${linhas[linhas.length - 1]} ${palavra}` : palavra;
    if (linhas.length && larguraTexto(tentativa, tamanho, peso) <= largura) linhas[linhas.length - 1] = tentativa;
    else linhas.push(palavra);
  }
  return linhas;
}

// Quebra por palavra com linhas equilibradas: o menor limite que mantém o mesmo número de linhas.
export function quebrar(texto: string, tamanho: number, peso: number, largura: number): string[] {
  const palavras = texto.split(/\s+/).filter(Boolean);
  const n = guloso(palavras, tamanho, peso, largura).length;
  let lo = 0, hi = largura;
  while (hi - lo > 1) {
    const meio = (lo + hi) / 2;
    if (guloso(palavras, tamanho, peso, meio).length <= n) hi = meio; else lo = meio;
  }
  return guloso(palavras, tamanho, peso, hi);
}

const ENTIDADES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) => ENTIDADES[c]);
}
