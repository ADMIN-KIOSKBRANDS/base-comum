# Pacote de implementação — malha de eventos

Registro de 31/12/2026. Objetivo deste documento: estender a proposta até
o limite ser meramente de implementação. Depois dele, o que falta é código,
infraestrutura e julgamento de Hugo nas decisões listadas no fim. Nenhuma
decisão de desenho fica escondida em conversa.

## 1. Esquema executável (fonte: Oráculo, versão 0.1.0)

Envelope JSON, campos obrigatórios: `id` (UUID), `tipo`
(`setor.fato[.detalhe]`, minúsculas e sublinhado), `setor`, `entidade`
(`{tipo, id}`), `estado_anterior` (texto ou nulo), `estado_novo` (texto),
`ocorrido_em` e `percebido_em` (ISO 8601 com fuso), `origem_percepcao`
(`listener` ou `sensor`), `correlacao_id` (UUID ou identificador do caso),
`versao_contrato` (semântica), `dados` (objeto, mínimo necessário, sem
segredo nem dado pessoal desnecessário).

Compatibilidade: campo novo opcional sobe versão menor; remover, renomear ou
mudar significado sobe versão maior e exige janela de convivência com as
duas versões aceitas no consumo. Versão desconhecida no consumo vai para
exceção com causa, nunca é descartada em silêncio.

## 2. Adaptador geral (peças e contratos internos)

- Listener: recebe aviso, grava corpo bruto, origem, assinatura e hora na
  caixa de entrada, responde em até o orçamento da fonte. Não valida regra,
  não chama serviço externo. Deduplica por identificador da fonte quando
  houver; senão, por hash do corpo com janela declarada.
- Tradutor: um por fonte, converte aviso bruto em envelope. Falha de
  tradução vira exceção com causa e corpo preservado na caixa.
- Sensor: leitura periódica com foto persistida por entidade; emite só
  mudança de estado; intervalo por fonte declarado no catálogo; leitura
  que falha não apaga foto nem emite fato inventado.
- Publicador: lê caixa de saída gravada na mesma transação da mudança de
  estado, entrega à malha, marca entregue só com recibo. Reentrega é
  esperada; idempotência é do consumo.
- Assinante: declara tipos que assina, processa idempotente pelo `id`,
  registra recibo, falha vai para exceção com causa e política de
  retentativa declarada (tentativas, espera, destino final).
- Telemetria: rastro e métrica por peça, atributos permitidos listados no
  desenho de OpenTelemetry, correlação pelo `correlacao_id`.

## 3. Persistência mínima

SQLite por serviço na primeira fatia, seguindo o padrão que o Hub já usa:
caixa de entrada, caixa de saída, foto do sensor, recibos e exceções, cada
uma com retenção declarada e limpeza programada. WAL ligado. Caixa de
entrada separada da base de domínio para deploy não derrubar recebimento.
Migração para mensageiro dedicado só com volume medido, mantendo envelope
e contratos internos.

## 4. Catálogo inicial fechado

Logística: pedido atualizado, nota autorizada, pedido cancelado, etiqueta
emitida, pacote parado, pacote não localizado, emissão parada.
Pedidos: recebido, fraude, revisão, espera de estoque resolvida, cancelado,
nota autorizada, contato recusado.
Financeiro: conciliação divergente, aguardando extrato, chargeback
recebido, estorno solicitado, inadimplência detectada, saldo registrado,
pendência de cadastro.
Cada fato com dono, entidade, percepção, assinantes permitidos e regra no
Oráculo, nos catálogos de cada repositório.

## 5. Ordem de implementação com critério de aceite

1. Persistência da caixa no Hub em homologação. Aceite: processo cai com
   fato na caixa, volta, nenhum fato se perde nem duplica; cenário
   executável permanente.
2. Um fato real do Hub no envelope, pacote parado. Aceite: fato plantado
   gera um evento, recibo de consumo, telemetria com a mesma correlação.
3. Pedidos publicando cancelado e nota autorizada; Hub assinando. Aceite:
   cancelamento em pedidos gera reação na logística com correlação ligando
   os lados, sem leitura cruzada de base.
4. Sensor de conciliação no financeiro, com caminho de volta do
   repositório para o servidor definido antes. Aceite: divergência
   plantada gera um evento, leitura repetida não duplica.
5. Coletor central de telemetria em homologação e painel mínimo. Aceite:
   mesmo caso como fato, recibo e rastro; coletor desligado não bloqueia.
6. Kio assinando e gerando acompanhamento. Aceite: fato real vira tarefa
   com dono e prazo, pessoa só julga exceção.

## 6. Verificação obrigatória por fatia

Cenário executável antes de ligar, autor diferente do verificador, erro
virando verificação permanente, prova visível anexada à proposta e limite
declarado do que não foi provado. Proposta nasce em rascunho; merge só com
a palavra de Hugo.

## 7. Riscos e antídotos

- Catálogo divergir do código: verificação compara tipos declarados com
  tipos emitidos.
- Versão antiga emitindo sem perceber: consumo recusa versão desconhecida
  para exceção visível.
- Cada setor com adaptador próprio: adaptador é pacote único; setor escreve
  só tradutor e regra.
- Financeiro divergir do servidor: caminho de volta definido antes da
  fatia quatro, sem exceção.
- Observabilidade virar custo escondido: retenção e amostragem registradas
  com dono e revisão periódica.

## 8. Decisões que restam para Hugo

1. Aprovar catálogos com os donos de cada setor ou ajustar vocabulário.
2. Confirmar SQLite por serviço na primeira fatia ou pedir mensageiro já.
3. Escolher o fato real da fatia dois, pacote parado ou etiqueta emitida.
4. Definir retenção e amostragem de telemetria com custo estimado.
5. Autorizar cada merge, fatia a fatia. Nada aqui autoriza merge sozinho.

Fora estas decisões, o limite é meramente de implementação.
