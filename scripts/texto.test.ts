import { test } from 'node:test';
import assert from 'node:assert/strict';
import { larguraTexto, cabe, esc } from './texto.ts';

test('largura estimada usa fator por peso', () => {
  assert.equal(larguraTexto('abcd', 10, 400), 22);
  assert.equal(larguraTexto('abcd', 10, 700), 24.8);
});

test('texto longo demais não cabe', () => {
  assert.equal(cabe({ texto: 'x'.repeat(100), tamanho: 20, peso: 700, largura: 300 }), false);
  assert.equal(cabe({ texto: 'Spec', tamanho: 20, peso: 600, largura: 300 }), true);
});

test('escape dos caracteres que quebram o SVG', () => {
  assert.equal(esc(`A & B <c> "d" 'e'`), 'A &amp; B &lt;c&gt; &quot;d&quot; &#39;e&#39;');
});

test('quebrar divide em linhas que cabem, sem cortar palavra', async () => {
  const { quebrar } = await import('./texto.ts');
  const linhas = quebrar('Tecnologia por trás de Touti Cosméticos, Amávia Cosméticos e Yes! Cosméticos.', 26, 400, 1072);
  assert.equal(linhas.length, 2);
  // linhas equilibradas: nenhuma palavra sozinha na última linha
  assert.deepEqual(linhas, ['Tecnologia por trás de Touti Cosméticos,', 'Amávia Cosméticos e Yes! Cosméticos.']);
  assert.ok(linhas.every((l) => cabe({ texto: l, tamanho: 26, peso: 400, largura: 1072 })));
  assert.equal(linhas.join(' '), 'Tecnologia por trás de Touti Cosméticos, Amávia Cosméticos e Yes! Cosméticos.');
});
