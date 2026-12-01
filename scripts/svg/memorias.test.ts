import { test } from 'node:test';
import assert from 'node:assert/strict';
import { memorias } from './memorias.ts';
import { paleta, coresDoTema, lerTokens } from '../paleta.ts';
import { cabe } from '../texto.ts';
import { coresUsadas } from './auditoria.ts';

const t = lerTokens();
// Conteúdo no próprio teste: o componente vale em qualquer repositório, com ou sem conteudo/memorias.json.
const m = {
  pessoal: { rotulo: 'MEMÓRIA PESSOAL', nome: 'Pasta pessoal', linha: 'Daily, rascunhos e pendências, só na sua máquina',
    consulta: 'consulta depois', captura: 'captura: o que é seu' },
  agente: { rotulo: 'NO CENTRO', nome: 'Você e o agente', linha: 'Consulta antes de agir, captura ao fechar um ciclo' },
  compartilhada: { rotulo: 'MEMÓRIA COMPARTILHADA', nome: 'Base da TI', linha: 'Sistemas, decisões e regras, no GitHub da organização',
    consulta: 'consulta primeiro', captura: 'captura: branch e PR, com o seu pedido' },
  fronteira: 'O que é pessoal só vai para a base da TI com o seu pedido explícito',
};

for (const tema of ['light', 'dark'] as const) {
  test(`memorias (${tema}): só cores do tema e texto que cabe`, () => {
    const r = memorias(m, paleta(t, tema));
    assert.deepEqual(coresUsadas(r.svg).filter((c) => !coresDoTema(t, tema).has(c)), []);
    assert.ok(r.textos.every(cabe), JSON.stringify(r.textos.filter((x) => !cabe(x))));
  });
}

test('memorias: os três lugares, as quatro setas e a fronteira aparecem', () => {
  const r = memorias(m, paleta(t, 'dark'));
  for (const s of [m.pessoal.nome, m.agente.nome, m.compartilhada.nome, m.pessoal.consulta, m.pessoal.captura,
    m.compartilhada.consulta, m.compartilhada.captura, m.fronteira]) assert.ok(r.svg.includes(`>${s}<`), s);
  assert.equal((r.svg.match(/marker-end=/g) ?? []).length, 5);
});

test('memorias: nenhum texto abaixo de 18 unidades', () => {
  const r = memorias(m, paleta(t, 'light'));
  const tamanhos = [...r.svg.matchAll(/font-size="(\d+(?:\.\d+)?)"/g)].map((x) => Number(x[1]));
  assert.ok(tamanhos.length > 0 && tamanhos.every((x) => x >= 18), String(Math.min(...tamanhos)));
});

test('memorias: alt com todo o texto e igual ao title', () => {
  const r = memorias(m, paleta(t, 'dark'));
  for (const s of [m.pessoal.linha, m.agente.linha, m.compartilhada.linha, m.compartilhada.captura, m.fronteira])
    assert.ok(r.alt.includes(s), s);
  assert.ok(r.alt.indexOf(m.compartilhada.consulta) < r.alt.indexOf(m.pessoal.consulta));
  assert.ok(r.svg.includes('<title>'));
});

test('memorias: determinístico', () => {
  assert.equal(memorias(m, paleta(t, 'light')).svg, memorias(m, paleta(t, 'light')).svg);
});
