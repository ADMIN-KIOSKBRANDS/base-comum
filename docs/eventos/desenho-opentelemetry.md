# Desenho de implementação — OpenTelemetry na malha de eventos

Estado: proposta de desenho, 31/12/2026. Decisão final: Hugo.
Relaciona-se com `contrato-comum-de-eventos.md` e com a ADR do contrato comum.

## Estado conferido

No `hub-logistico`, sete pacotes OpenTelemetry estão declarados no
`package.json` (API, contexto assíncrono, exportadores de métrica e rastro
por HTTP, recursos, SDK de métricas e SDK de Node), mas busca por uso no
código retorna só os arquivos de dependência. Instalado, não instrumentado.
Este desenho liga a instrumentação ao adaptador geral de eventos já
implementado em homologação, sem dependência nova.

## Fronteira

- Malha de eventos responde: o que mudou no negócio, quem foi acordado,
  quem agiu, quem falhou.
- OpenTelemetry responde: quanto demorou, onde travou, qual etapa errou,
  com rastro atravessando serviços.
- O fio entre os dois é o `correlacao_id` do envelope. Diretoria vê fato,
  operação vê ação, técnico vê rastro, tudo do mesmo caso.

## Instrumentação por peça do adaptador

| Peça | Rastro | Métrica |
|---|---|---|
| Listener | `eventos.listener.receber` | `eventos.recebidos` por setor e origem |
| Sensor | `eventos.sensor.observar` | `eventos.percebidos` por tipo de fato |
| Tradutor | `eventos.tradutor.converter` | `eventos.traducao.falhas` por fonte |
| Publicador | `eventos.publicador.publicar` | `eventos.publicados` por tipo |
| Assinante | `eventos.assinante.consumir` | `eventos.consumidos`, `eventos.duplicados`, `eventos.excecoes`, tempo de consumo |

Atributos permitidos: `evento.id`, `evento.tipo`, `evento.setor`,
`entidade.tipo`, `origem_percepcao`, `correlacao_id`, `assinante`.
Proibido: dado pessoal, segredo, corpo bruto do aviso, identificador de
cliente. Entidade entra pelo tipo; o identificador fica no envelope e no
sistema dono, não no rastro.

## Coletor e retenção

- Um coletor central recebe por HTTP no formato do padrão, de todos os
  setores. Setor não guarda rastro próprio nem escolhe ferramenta própria.
- Retenção curta para rastro detalhado e longa para métrica agregada.
  Prazo exato é decisão de custo registrada na ADR de adoção, com dono.
- Amostragem: erro e exceção sempre; caminho feliz amostrado por taxa
  declarada. Taxa muda por registro, não por variável esquecida.
- Sem coletor no ar, o adaptador continua publicando e consumindo.
  Observabilidade nunca derruba o fato de negócio.

## Fatias de implementação

1. Instrumentar o adaptador em homologação com rastro e métrica em memória,
   provado por teste que lê o que foi emitido, sem coletor.
2. Ligar exportador HTTP para coletor central em homologação, com painel
   mínimo: fatos por tipo, exceções por causa e tempo de consumo.
3. Instrumentar um fato real do catálogo, pacote parado ou etiqueta
   emitida, e comparar rastro com recibo da malha no mesmo caso.
4. Só então declarar OpenTelemetry implementado na comunicação. Antes
   disso, a frase honesta é: dependências instaladas, instrumentação em
   homologação.

## Critério de prova

- Evento publicado gera rastro com o mesmo `correlacao_id` do envelope.
- Duplicado conta como duplicado, não como consumo novo.
- Exceção aparece com causa nomeada e rastro de erro, sem dado pessoal.
- Coletor desligado não impede publicar nem consumir.
- Teste automatizado lê rastro e métrica emitidos; relato não conta.
