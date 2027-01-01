# Levantamento de processos, automação e ligações emite-escuta

Registro de 31/12/2026. Estado: mapeamento para julgamento de Hugo.
Processo mapeado não é processo provado; a coluna de prova diz o estado.

## Processos já mapeados e encaixe como automação

| Processo | Onde está mapeado | Prova | Automação possível | Emite | Escuta |
|---|---|---|---|---|---|
| Pedido até etiqueta | Hub Logístico, catálogo mergeado | listener real, recibo | alerta de pacote parado com causa | logística | financeiro, atendimento, Kio |
| Cancelamento de pedido | hub de pedidos, catálogo em rascunho | decisão sem publicação | cancelar etiqueta ou revisar | pedidos | logística, Kio |
| Conciliação divergente | portal financeiro, catálogo reprovado e em correção | módulos em lote | sensor emite só mudança | financeiro | Hub, Kio |
| Baixa de cartões | financeiro, achado da revisão | depósito conferido no SAP | fato de baixa para cobrança | financeiro | Kio, diretoria |
| Nota recorrente de taxa | sap-recorrente, branch por sprints | código sem proposta | emissão com fato e duplicidade barrada | fiscal | financeiro, Kio |
| Cadastro de franqueado no SAP | hub-sap | automação existente | fato de cadastro e falha | expansão | Kio, financeiro |
| Transação SAP pelo MCP | mcp-sap, ontologia no Oráculo | sessão e token, concorrência relatada | recusa por concorrência vira fato e retentativa | MCP SAP | serviços que transacionam |
| Consulta custosa e bloqueio | sap-hana-observabilidade | tela de observabilidade | sensor emite fato, Kio acompanha | SAP HANA | técnico, Kio |
| Atendimento ao cliente | agent-harness | agentes em WhatsApp e redes | assina pedido e pacote, escala humano | atendimento | Kio |
| Rastreio J&T | jt-hub e Hub Logístico | leitura duplicada | jt-hub assina o Hub em vez de reler | logística | jt-hub, atendimento |
| Revisão de proposta | Hub, processo em seis etapas | portão mecânico funcionando | parecer, correção e reverificação por etapa | repositório | autor, verificador, Hugo |
| Fechamento de execução | Interface dos Agentes | linha, handoff e sinal | vigia confere e reporta divergência | agente | Hugo, Duet |

## O buraco que este levantamento expõe

Você tem razão: as ligações emite-escuta não estão nos YAML de registro
nem nos testes nem no desenho como peça de primeira classe. Cada registro
diz fato candidato e assinante candidato em texto solto. Falta a ligação
declarada e verificável: quem emite, quem escuta, qual regra decide a
consequência, qual prova mostra que a ligação funciona e o que acontece
quando o escuta falha.

## Proposta: ligação como registro próprio

Cada ligação vira item em YAML no Oráculo, com emissor, fato, escuta,
regra, consequência, prova exigida e estado. Exemplo:

```yaml
ligacao: pedidos-cancelado-logistica-reage
emite: hub-integracoes-pedidos
fato: pedidos.pedido.cancelado
escuta: hub-logistico
regra: cancelar etiqueta se não postado; senão revisão humana
consequencia: etiqueta cancelada ou tarefa de revisão com dono e prazo
prova: cenario executavel com cancelamento plantado e recibo dos dois lados
estado: desenhada
```

Estados da ligação: desenhada, simulada, em homologação, em produção,
quebrada. Ligação sem prova não passa de desenhada. Teste de simulação
cobre ligação, não só peça isolada: emissor publica, escuta reage,
duplicado não reage duas vezes, falha do escuta vira exceção com causa.

## Ordem sugerida

1. Ligações já simuladas viram registro: pedidos-logística,
   logística-financeiro, financeiro-Hub, fato-Kio.
2. Ligações do SAP: MCP recusa por concorrência, nota recorrente para
   financeiro, cadastro de franqueado para Kio.
3. Ligação de atendimento assinando pedido e pacote.
4. Cada ligação nova nasce com cenário executável antes de ligar.

## Prova

Catálogos, rascunhos, revisão do financeiro, simulações e histórico
conferidos em 31/12/2026.

## Limites

Processo mapeado não é processo provado em produção. Ligação declarada
não é ligação funcionando. Estados acima separam desenho, simulação e
produção.

## Decisão pendente

Aprovar o formato de ligação como registro e a ordem das primeiras
ligações. Sem merge sem a palavra de Hugo.
