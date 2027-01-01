# ADR: contrato comum de eventos e catálogo de fatos por setor

Status: Proposto (31/12/2026). Decisão final: Hugo.

## Contexto

Os sistemas já produzem fatos que mudam de estado, mas cada um percebe e
registra do seu jeito: o Hub Logístico escuta avisos do Bling com receptor
próprio e caixa de entrada; o hub de integrações de pedidos decide revisão,
fraude e estoque; o portal financeiro lê fontes em lote e concilia. Sem
linguagem comum, nenhum setor escuta o outro e o conhecimento do que já
acontece fica espalhado em título de proposta, tela e memória de pessoa.

## Decisão proposta

1. Envelope comum de evento, versionado, guardado na base comum.
2. Catálogo de fatos por setor neste repositório, em
   `docs/eventos/catalogo-de-fatos.md`, listando o que já acontece hoje,
   com origem de percepção (listener ou sensor) e estado de prova.
3. Significado e regra de cada fato registrados no second brain (Oráculo);
   forma executável e validação em código, na base comum.
4. Adaptador geral com listener, sensor, tradutor, publicador e assinante,
   adotado por piloto, sem reescrever módulo de domínio.
5. Ponteiro permanente no `AGENTS.md` para este registro, para o
   conhecimento não depender de conversa.

## Consequências

- Fato novo nasce declarado no catálogo antes de virar integração.
- Quem assina não aprende formato por setor; aprende vocabulário.
- Documento sem código que valide vira intenção; por isso a forma executável
  mora em código e a divergência entre os dois reprova na revisão.
- Nada aqui autoriza despacho, gasto ou merge. Proposta em rascunho até
  julgamento de Hugo.
