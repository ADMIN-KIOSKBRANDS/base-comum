# Proposta: mapear os contratos do GitHub que o Kio escuta

Registro de 01/01/2027, a pedido de Hugo, na sequência do contrato
proposta é o Work Item. Estado: proposta em rascunho para julgamento
dele. Nada altera código nem comportamento.

## Pergunta

Quais são as formas de comunicação com o GitHub, o que cada uma
entrega, e qual vira a interface que o Kio escuta para acompanhar
proposta como Work Item sem base paralela?

## Opções a mapear

1. **MCP do GitHub:** ferramentas de leitura e escrita que o agente
   chama sob demanda. Bom para agir e conferir; não empurra evento,
   quem chama é o Kio.
2. **Webhook do GitHub:** o GitHub avisa quando proposta abre, muda,
   recebe comentário, verificação termina ou merge acontece. É a
   escuta de verdade: estado muda sozinho e o Kio percebe.
3. **API REST e GraphQL:** leitura completa e busca, para inventário,
   reconciliação e conferência quando webhook perde ou atrasa.
4. **Verificação automática e portão:** estado da esteira dentro da
   proposta, prova mecânica que o Kio lê sem interpretar texto.
5. **Etiqueta, comentário e descrição estruturada:** contrato humano
   e de máquina no mesmo lugar, bloco mínimo que o Codex confere.

## Desenho proposto para análise

- Webhook entra pelo listener geral da malha de eventos, envelope
  comum, fato do setor engenharia: proposta aberta, proposta mudou
  de estado, verificação terminou, veredito registrado, proposta
  incorporada.
- MCP e API ficam como mão do Kio: conferir, comentar, etiquetar e
  reconciliar quando o fato e a leitura divergirem.
- Oráculo guarda o significado: o que cada estado quer dizer, quem
  julga, qual consequência dispara acompanhamento.
- Kio mostra Work Item lendo proposta: dono, prazo, estado, custo
  teto e real, veredito e pendência de julgamento de Hugo.

## O que a análise precisa responder

- Contrato de cada opção: entrada, saída, limite, custo e falha.
- Qual evento do GitHub vira qual fato no envelope comum.
- Como garantir que fato perdido se reconcilia sem duplicar ação.
- Permissão mínima por repositório e quem aprova instalar webhook.
- Prova executável: proposta plantada em homologação, fato recebido,
  Kio acompanhando, duplicado sem agir duas vezes.

## Prova

Contrato proposta é o Work Item e malha de eventos mergeada no Hub
em 31/12/2026.

## Limites

Análise e desenho, sem instalar webhook, sem credencial nova e sem
ligar produção. Permissão e instalação só com palavra de Hugo e do
dono de cada repositório.

## Decisão pendente

Aprovar a análise das opções e o desenho de escuta. Sem merge sem a
palavra de Hugo.
