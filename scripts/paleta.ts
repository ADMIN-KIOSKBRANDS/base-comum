import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export type Tema = 'light' | 'dark';
export type Paleta = (token: string) => string;

type Token = { name: string; value: string | Partial<Record<Tema, string>> };

const lista = (tokens: unknown): Token[] => (tokens as { color: { tokens: Token[] } }).color.tokens;

export function lerTokens(): unknown {
  return JSON.parse(readFileSync(fileURLToPath(new URL('../brand/tokens.json', import.meta.url)), 'utf8'));
}

// Acabamento plano (impressão, e-mail, SVG): o par -flat vence, e cor com alfa é recusada.
export function paleta(tokens: unknown, tema: Tema): Paleta {
  const porNome = new Map(lista(tokens).map((t) => [t.name, t]));
  const bruto = (nome: string, visitados: string[] = []): string => {
    const t = porNome.get(nome);
    if (!t) throw new Error(`token inexistente: ${nome}`);
    if (visitados.includes(nome)) throw new Error(`referência circular: ${[...visitados, nome].join(' > ')}`);
    const v = typeof t.value === 'string' ? t.value : t.value[tema];
    if (!v) throw new Error(`token ${nome} sem valor no tema ${tema}`);
    const ref = /^\{(.+)\}$/.exec(v);
    return ref ? bruto(ref[1], [...visitados, nome]) : v;
  };
  return (token) => {
    const v = bruto(porNome.has(`${token}-flat`) ? `${token}-flat` : token).toLowerCase();
    if (/^#[0-9a-f]{8}$/.test(v) || /^rgba|hsla/.test(v)) throw new Error(`token ${token} tem alfa (${v}) e não tem par -flat`);
    if (!/^#[0-9a-f]{6}$/.test(v)) throw new Error(`token ${token} não é cor sólida: ${v}`);
    return v;
  };
}

export function coresDoTema(tokens: unknown, tema: Tema): Set<string> {
  const p = paleta(tokens, tema);
  const cores = new Set<string>();
  for (const t of lista(tokens)) {
    try { cores.add(p(t.name)); } catch { /* token sem cor sólida no tema: fora do conjunto */ }
  }
  return cores;
}
