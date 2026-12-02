import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { esteira } from './esteira.ts';
import { paleta, coresDoTema, lerTokens } from '../paleta.ts';
import { cabe } from '../texto.ts';
import { coresUsadas } from './auditoria.ts';

const t = lerTokens();
const e = JSON.parse(readFileSync('conteudo/esteira.json', 'utf8'));

for (const tema of ['light', 'dark'] as const) {
  test(`esteira (${tema}): só cores do tema e texto que cabe`, () => {
    const r = esteira(e, paleta(t, tema));
    assert.deepEqual(coresUsadas(r.svg).filter((c) => !coresDoTema(t, tema).has(c)), []);
    assert.ok(r.textos.every(cabe), JSON.stringify(r.textos.filter((x) => !cabe(x))));
  });
}

test('esteira: as 7 estações aparecem, numeradas de 01 a 07', () => {
  const r = esteira(e, paleta(t, 'dark'));
  for (const s of e.estacoes) assert.ok(r.svg.includes(`>${s.nome}<`), s.nome);
  assert.ok(r.svg.includes('>01<') && r.svg.includes('>07<'));
});

test('esteira: alt em ordem e com o retorno', () => {
  const r = esteira(e, paleta(t, 'dark'));
  assert.ok(r.alt.indexOf('Triagem') < r.alt.indexOf('Fechamento'));
  assert.ok(r.alt.includes('Fixa o que nunca pode acontecer'));
  assert.ok(r.alt.includes(e.retorno));
  assert.ok(r.svg.includes(`<title>${r.alt}</title>`));
});
