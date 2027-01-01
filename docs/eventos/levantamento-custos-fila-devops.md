# Levantamento de custos: fila de eventos, fila de mensagens e DevOps

Registro de 01/01/2027, a pedido de Hugo. Estado: levantamento para
julgamento dele, infra e Marcelo Valada. Preços de lista em dólar,
conferidos em fontes de dezembro de 2026; preço real depende de
região, acordo Microsoft e câmbio. Nada aqui é cotação fechada.

## Contexto declarado por Hugo

- Máquinas virtuais já estão na Azure e a conta Microsoft já é paga.
- RabbitMQ roda hoje na mesma máquina virtual das aplicações, sem
  fila separada. Incômodo declarado: acoplamento de falha.
- A partir desta semana, Hugo puxa infra para implementar cultura
  DevOps junto com Marcelo Valada, tomando a frente.

## Fila de eventos

| Opção | Custo de lista | Leitura |
|---|---|---|
| Event Grid básico | US$ 0,60 por milhão de operações, 100 mil grátis por mês | roteador de fato, barato no volume atual |
| Event Grid padrão | US$ 0,60 por milhão, 1 milhão grátis, mais unidade de vazão por hora | quando precisar de entrega puxada e MQTT |
| Adaptador próprio com caixa | custo da máquina e da manutenção | já provado em simulação, sem fornecedor novo |

Evento é aviso de fato, não carga de trabalho. No volume da malha,
custo de evento é troco; o custo real é operação e prova.

## Fila de mensagens

| Opção | Custo de lista | Leitura |
|---|---|---|
| Service Bus básico | US$ 0,05 por milhão de operações | só fila, sem tópico |
| Service Bus padrão | cerca de US$ 10 por mês de base, 13 milhões de operações incluídas | tópico, sessão, duplicidade barrada |
| Service Bus premium | cerca de US$ 677 por mês por unidade | isolamento e rede privada, caro para o estágio |
| RabbitMQ próprio | programa grátis, máquina e operação por conta | controle total, custo é gente e plantão |
| RabbitMQ gerenciado | a partir de cerca de US$ 19 por mês | meio-termo sem operar nó |

Abaixo de volume alto, serviço gerenciado padrão custa dezenas de
dólares e tira operação da equipe. RabbitMQ próprio só vence em
volume sustentado alto ou exigência de isolamento, e mesmo assim o
custo de operação corrói a economia. O problema de hoje não é preço
do RabbitMQ, é ele morar na máquina da aplicação.

## DevOps: verificação no GitHub ou no Azure DevOps

| Dimensão | GitHub Actions | Azure Pipelines |
|---|---|---|
| Cobrança | por minuto além da cota do plano | por vaga paralela, minuto ilimitado |
| Executor próprio | sem licença, só a máquina | US$ 15 por mês por vaga própria |
| Hospedado | US$ 0,006 por minuto Linux | US$ 40 por mês por vaga hospedada |
| Onde mora o processo | proposta, portão e revisor já funcionando | outra casa, migração ou divisão |

Ponto de virada hospedado: cerca de 6.667 minutos por mês por vaga.
Abaixo disso, minuto do GitHub sai mais barato; acima, vaga fixa do
Azure. Com executor próprio na máquina virtual que vocês já pagam, o
GitHub não cobra licença e o Azure cobra por vaga.

## Pacotes

GitHub Packages: pacote ao lado do código, mesma permissão,
armazenamento extra cerca de US$ 0,25 por GB ao mês, cota privada
pequena e formatos limitados. Azure Artifacts: 2 GiB grátis, depois
cerca de US$ 2 por GiB caindo com volume, fonte pública espelhada e
Python. Pacote interno simples fica no GitHub; espelho de fonte
pública ou Python empurra para o Azure.

## Trade-offs do que está sendo feito

- Ficar no GitHub preserva proposta como Work Item, portão e revisor.
  Trocar para Azure DevOps compra quadro e teste maduros e paga com
  migração, divisão de casa e licença de executor próprio.
- Fila gerenciada compra operação zero e paga com dependência de
  fornecedor e limite de mensagem. Fila própria compra controle e
  paga com plantão, atualização e alta disponibilidade na mão.
- Separar a fila da aplicação não depende dessa escolha: é a primeira
  movimentação em qualquer cenário.

## Ordem proposta para a conversa com infra e Marcelo

1. Separar RabbitMQ da máquina da aplicação, ou migrar para Service
   Bus padrão, decidindo pelo custo de operação, não pelo preço da
   mensagem.
2. Executor próprio do Actions em máquina virtual dedicada e isolada.
3. Pacote interno no GitHub Packages, começando pelo adaptador geral.
4. Azure DevOps só se faltar quadro ou teste que o GitHub não entrega.

## Prova

Preços de lista conferidos em fontes de dezembro de 2026 e contexto
declarado por Hugo em 01/01/2027.

## Limites

Sem volume real medido de mensagens e minutos, custo é faixa, não
fechamento. Medir volume atual antes de decidir fornecedor. Preço em
real depende de região e acordo.

## Decisão pendente

Hugo, infra e Marcelo julgam fila, executor e pacote com volume
medido. Sem migração sem palavra de Hugo.
