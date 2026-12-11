// Prova do modo -Etapa do windows.cmd: node --test instalacao/windows.test.ts (no Windows).
// Usa um perfil temporario e so a etapa yaml, que nao instala nada nem pede administrador.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, parse, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = join(dirname(fileURLToPath(import.meta.url)), 'windows.cmd');

function rodar(perfil: string, ...args: string[]) {
  const { root } = parse(perfil);
  const r = spawnSync('cmd.exe', ['/d', '/c', SCRIPT, ...args], {
    encoding: 'utf8',
    timeout: 60_000,
    env: { ...process.env, USERPROFILE: perfil, HOMEDRIVE: root.slice(0, 2), HOMEPATH: perfil.slice(2) },
  });
  return { codigo: r.status, saida: `${r.stdout}${r.stderr}` };
}

const linhas = (saida: string) => saida.split(/\r?\n/).filter((l) => l.startsWith('KIOSK-ETAPA '));
const perfilNovo = () => mkdtempSync(join(tmpdir(), 'kiosk-etapa-'));

test('-Etapa yaml cria o instalacao.yaml e diz feita', () => {
  const perfil = perfilNovo();
  const r = rodar(perfil, '-Etapa', 'yaml');
  assert.equal(r.codigo, 0, r.saida);
  assert.deepEqual(linhas(r.saida), ['KIOSK-ETAPA yaml feita instalado agora']);
  assert.match(readFileSync(join(perfil, '.second-brain', 'instalacao.yaml'), 'utf8'), /tipo: pessoa/);
});

test('-Etapa yaml de novo diz pulada e nao mexe no arquivo', () => {
  const perfil = perfilNovo();
  mkdirSync(join(perfil, '.second-brain'));
  const arquivo = join(perfil, '.second-brain', 'instalacao.yaml');
  writeFileSync(arquivo, 'tipo: pessoa\nnome: teste\n');
  const r = rodar(perfil, '-Etapa', 'yaml');
  assert.equal(r.codigo, 0, r.saida);
  assert.deepEqual(linhas(r.saida), ['KIOSK-ETAPA yaml pulada ja estava pronto']);
  assert.equal(readFileSync(arquivo, 'utf8'), 'tipo: pessoa\nnome: teste\n');
});

test('-Etapa yaml que falha diz falhou com o motivo e sai com codigo diferente de 0', () => {
  const perfil = perfilNovo();
  writeFileSync(join(perfil, '.second-brain'), 'um arquivo no lugar da pasta');
  const r = rodar(perfil, '-Etapa', 'yaml');
  assert.notEqual(r.codigo, 0, r.saida);
  const [linha, ...resto] = linhas(r.saida);
  assert.equal(resto.length, 0, r.saida);
  assert.match(linha ?? '', /^KIOSK-ETAPA yaml falhou \S/);
});

test('-Etapa com nome desconhecido falha sem rodar nenhuma etapa', () => {
  const perfil = perfilNovo();
  const r = rodar(perfil, '-Etapa', 'nada');
  assert.equal(r.codigo, 1, r.saida);
  assert.deepEqual(linhas(r.saida), [
    'KIOSK-ETAPA nada falhou etapa desconhecida; use uma de: prereqs, claude, github, yaml, plugins',
  ]);
  assert.doesNotMatch(r.saida, /== \d\/5/);
});

test('-Etapa sem nome falha e nao cai na instalacao completa', () => {
  const perfil = perfilNovo();
  const r = rodar(perfil, '-Etapa');
  assert.equal(r.codigo, 1, r.saida);
  assert.match(linhas(r.saida)[0] ?? '', /^KIOSK-ETAPA \S+ falhou etapa desconhecida/);
  assert.doesNotMatch(r.saida, /== \d\/5|permissao de administrador/);
  assert.equal(existsSync(join(perfil, '.second-brain')), false);
});
