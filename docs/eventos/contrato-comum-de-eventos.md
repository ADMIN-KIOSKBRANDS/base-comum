# Contrato comum de eventos da KIOSK

Versão: 0.1.0 (proposta, 31/12/2026). Estado: rascunho para julgamento de Hugo.

## Para que serve

Um envelope único para todo fato que muda de estado na empresa, para que
qualquer setor publique e qualquer assinante escute sem aprender formato novo
por setor. Contrato comum é gramática; setor é vocabulário; o second brain
guarda o significado e a regra; a malha de eventos entrega.

## Envelope obrigatório

| Campo | Significado |
|---|---|
| `id` | Identificador único do evento; base da idempotência |
| `tipo` | Tipo do fato, no vocabulário do setor (ex.: `logistica.etiqueta.emitida`) |
| `setor` | Setor de origem (`logistica`, `financeiro`, `pedidos`, `vendas`, `atendimento`) |
| `entidade` | Tipo e identificador do que mudou (ex.: pedido, título, pacote) |
| `estado_anterior` | Estado antes da mudança, ou `null` se não havia |
| `estado_novo` | Estado depois da mudança |
| `ocorrido_em` | Hora em que o fato aconteceu |
| `percebido_em` | Hora em que foi percebido (listener ou sensor) |
| `origem_percepcao` | `listener` (a fonte avisou) ou `sensor` (leitura periódica comparou) |
| `correlacao_id` | Liga a cadeia de fatos do mesmo caso |
| `versao_contrato` | Versão deste contrato usada pelo produtor |
| `dados` | Mínimo para o assinante decidir se busca o resto no sistema dono |

## Regras

1. Evento é aviso de mudança, não despejo de cadastro. Dado completo mora no
   sistema dono; o assinante busca lá quando precisa.
2. Quem produz grava o fato na caixa de saída na mesma transação em que muda
   o estado. Publicar depois, sem registro, perde fato.
3. Quem consome é idempotente pelo `id`: receber duas vezes não age duas vezes.
4. Listener só guarda e responde; regra mora no consumo. Sensor compara com a
   última foto conhecida e emite só o que mudou.
5. Falha de consumo vai para fila de exceção com causa nomeada. Fato não some.
6. Segredo, senha e dado pessoal desnecessário nunca entram no envelope.
7. Mudou a forma, sobe a versão aqui e atualiza o significado no second brain
   no mesmo movimento. Divergência código-documento reprova.

## Catálogo de fatos por setor

Cada setor mantém seu catálogo no próprio repositório, em
`docs/eventos/catalogo-de-fatos.md`, declarando tipo, significado, entidade,
quem percebe e quem pode assinar. Setor novo entra declarando fatos, sem
mudança na malha.

## Observabilidade técnica (OpenTelemetry)

Fato de negócio viaja pela malha de eventos. Como o sistema se comportou por
dentro é observabilidade técnica, no padrão OpenTelemetry. Os dois se ligam
pelo `correlacao_id` do envelope, que vira atributo de todo rastro e métrica
do caso. Desenho completo em `desenho-opentelemetry.md`, neste diretório.

Regras mínimas:

1. Publicar, consumir e exceção geram rastro com `evento.id`, `evento.tipo`,
   `evento.setor` e `correlacao_id` como atributos. Nunca dado pessoal nem
   segredo em atributo.
2. Métrica por tipo de fato: publicados, consumidos, duplicados e exceções,
   com tempo de consumo. Nome de métrica segue o padrão do OpenTelemetry,
   em inglês e com ponto separando o domínio.
3. Coletor é infraestrutura central, não de cada setor. Setor exporta por
   HTTP no formato do padrão; quem guarda, retém e amostra é a plataforma.
4. Amostragem e retenção são decisão de custo registrada, não padrão escondido
   de biblioteca.
5. Dependência instalada sem instrumentação não conta como implementado.
   Estado se declara pelo que emite, não pelo que está no `package.json`.
