import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paleta, coresDoTema, lerTokens } from './paleta.ts';

const t = lerTokens();

test('resolve o token em cada tema', () => {
  assert.equal(paleta(t, 'light')('ink-primary'), '#0a0a0a');
  assert.equal(paleta(t, 'dark')('ink-primary'), '#fafafa');
  assert.equal(paleta(t, 'light')('brand-red'), '#d01718');
});

test('acabamento plano: no escuro usa o par -flat sólido', () => {
  assert.equal(paleta(t, 'dark')('surface-sunken'), '#111114');
});

test('referência {outro} é resolvida até o hex', () => {
  assert.equal(paleta(t, 'light')('surface-sunken'), '#f4f4f5');
});

test('token inexistente falha com o nome', () => {
  assert.throws(() => paleta(t, 'dark')('nao-existe'), /nao-existe/);
});

test('cor com alfa sem par -flat é recusada', () => {
  const falso = { color: { tokens: [{ name: 'x', value: { dark: '#00000059' } }] } };
  assert.throws(() => paleta(falso, 'dark')('x'), /alfa/);
});

test('coresDoTema contém só hex sólidos de 6 dígitos', () => {
  const cores = coresDoTema(t, 'dark');
  assert.ok(cores.has('#fafafa'));
  assert.ok([...cores].every((c) => /^#[0-9a-f]{6}$/.test(c)));
});
