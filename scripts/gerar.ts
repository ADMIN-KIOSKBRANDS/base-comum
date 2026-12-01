import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Paleta, Tema } from './paleta.ts';
import { paleta, lerTokens } from './paleta.ts';
import type { Componente } from './svg/base.ts';
import { capa, lerSimbolo } from './svg/capa.ts';
import { esteira } from './svg/esteira.ts';
import { manifesto } from './svg/manifesto.ts';
import { arquitetura } from './svg/arquitetura.ts';
import { esc } from './texto.ts';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const conteudo = (nome: string) => JSON.parse(readFileSync(join(raiz, 'conteudo', `${nome}.json`), 'utf8'));
const TEMAS: [Tema, string][] = [['light', 'claro'], ['dark', 'escuro']];

// Cada repositório gera só os componentes que têm arquivo em conteudo/.
function componentes(p: Paleta, simbolo: string): [string, () => Componente][] {
  const todos: [string, () => Componente][] = [
    ['capa', () => capa(conteudo('capa'), p, simbolo)],
    ['esteira', () => esteira(conteudo('esteira'), p)],
    ['manifesto', () => manifesto(conteudo('manifesto'), p)],
    ['arquitetura', () => arquitetura(conteudo('arquitetura'), p)],
  ];
  return todos.filter(([nome]) => existsSync(join(raiz, 'conteudo', `${nome}.json`)));
}

// Sem data nem valor aleatório: gerar duas vezes produz os mesmos bytes.
export function gerar(saida: string, publico?: string): string[] {
  const t = lerTokens();
  const simbolo = lerSimbolo();
  const escritos: string[] = [];
  const gravar = (arquivo: string, svg: string) => { writeFileSync(arquivo, svg); escritos.push(arquivo); };
  mkdirSync(saida, { recursive: true });
  for (const [tema, sufixo] of TEMAS) {
    for (const [nome, fazer] of componentes(paleta(t, tema), simbolo)) gravar(join(saida, `${nome}-${sufixo}.svg`), fazer().svg);
  }
  if (publico) {
    const dir = join(publico, 'profile', 'assets');
    mkdirSync(dir, { recursive: true });
    gravar(join(dir, 'capa-publica-claro.svg'), capa(conteudo('capa-publica'), paleta(t, 'light'), simbolo).svg);
  }
  return escritos;
}

// Alt de cada componente já escapado para atributo HTML (o README usa no <img>).
export function alts(): Record<string, string> {
  return Object.fromEntries(componentes(paleta(lerTokens(), 'light'), lerSimbolo()).map(([nome, fazer]) => [nome, esc(fazer().alt)]));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf('--publico');
  for (const f of gerar(join(raiz, 'assets'), i > 0 ? process.argv[i + 1] : undefined)) console.log(f);
}
