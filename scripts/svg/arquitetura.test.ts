import { test } from 'node:test';
import assert from 'node:assert/strict';
import { arquitetura } from './arquitetura.ts';
import { paleta, coresDoTema, lerTokens } from '../paleta.ts';
import { cabe } from '../texto.ts';
import { coresUsadas } from './auditoria.ts';

const t = lerTokens();
// Conteúdo no próprio teste: o componente vale em qualquer repositório, com ou sem conteudo/arquitetura.json.
const a = {
  titulo: 'Caminho de uma demanda',
  caminho: [
    { tipo: 'ext', titulo: 'Você', linha: 'descreve a demanda', seta: 'pedido' },
    { tipo: 'box', titulo: 'Claude Code', mono: 'plugins kiosk · superpowers', setaMono: '/kiosk:esteira-workflow' },
    { tipo: 'hl', titulo: 'Esteira', linha: 'sete estações', seta: 'branch, testes e PR' },
    { tipo: 'box2', titulo: 'Repositório da demanda', linha: 'código só muda na Execução' },
  ],
  notas: ['Consulta no Discovery, captura no Fechamento.'],
  grupo: {
    rotulo: 'MEMÓRIAS',
    itens: [
      { tipo: 'box', titulo: 'Pasta pessoal', mono: '~/.second-brain/pessoal' },
      { tipo: 'ext', titulo: 'Base da TI: consulta', linha: 'sistemas, decisões e regras' },
      { tipo: 'off', titulo: 'Base da TI: captura', linha: 'só com o seu pedido' },
    ],
  },
} as const;

for (const tema of ['light', 'dark'] as const) {
  test(`arquitetura (${tema}): só cores do tema e texto que cabe`, () => {
    const r = arquitetura(a, paleta(t, tema));
    assert.deepEqual(coresUsadas(r.svg).filter((c) => !coresDoTema(t, tema).has(c)), []);
    assert.ok(r.textos.every(cabe), JSON.stringify(r.textos.filter((x) => !cabe(x))));
  });
}

test('arquitetura: todas as caixas, rótulos de seta, grupo e notas aparecem', () => {
  const r = arquitetura(a, paleta(t, 'dark'));
  for (const s of ['Você', 'Claude Code', 'Esteira', 'Repositório da demanda', 'pedido', '/kiosk:esteira-workflow',
    'MEMÓRIAS', 'Pasta pessoal', '~/.second-brain/pessoal', 'Base da TI: captura', a.notas[0]]) assert.ok(r.svg.includes(`>${s}<`), s);
});

test('arquitetura: item "off" é tracejado e sem ponta de seta; os outros têm ponta', () => {
  const r = arquitetura(a, paleta(t, 'light'));
  // 3 setas do caminho + 2 chamadas com ponta; a chamada do item off não tem.
  assert.equal((r.svg.match(/marker-end=/g) ?? []).length, 5);
  assert.equal((r.svg.match(/stroke-dasharray="4 3"/g) ?? []).length, 1);
  assert.equal((r.svg.match(/stroke-dasharray="2 3"/g) ?? []).length, 1);
});

test('arquitetura: exige exatamente uma caixa de destaque no caminho', () => {
  const sem = { ...a, caminho: a.caminho.map((c) => ({ ...c, tipo: 'box' })) };
  assert.throws(() => arquitetura(sem, paleta(t, 'light')), /destaque/);
});

test('arquitetura: nenhum texto abaixo de 18 unidades', () => {
  const r = arquitetura(a, paleta(t, 'light'));
  const tamanhos = [...r.svg.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)].map((x) => Number(x[1]));
  assert.ok(tamanhos.length > 0 && tamanhos.every((x) => x >= 18), String(Math.min(...tamanhos)));
});

test('arquitetura: alt com todo o texto, na ordem do caminho, e determinístico', () => {
  const r = arquitetura(a, paleta(t, 'dark'));
  for (const s of ['descreve a demanda', 'plugins kiosk · superpowers', 'só com o seu pedido', a.notas[0], 'MEMÓRIAS'])
    assert.ok(r.alt.includes(s), s);
  assert.ok(r.alt.indexOf('Você') < r.alt.indexOf('Repositório da demanda'));
  assert.equal(r.svg, arquitetura(a, paleta(t, 'dark')).svg);
});
