# Contrato: proposta é o Work Item

Registro de 01/01/2027, decisão de Hugo. Estado: proposta em rascunho
para julgamento dele. Nada altera código nem comportamento.

## A leitura

Hugo trabalha com o Orca orquestrando e não quer olhar para o Orca:
quer olhar para as propostas e seguir como segue com o Muse e o Duet.
Portanto o acompanhamento mora onde ele já olha.

- **Issue é fila de entrada:** ideia, planejamento, revisão
  adversarial, fatia esperando julgamento.
- **Proposta é o Work Item:** título, contexto, critério de aceite,
  dono como autor, estado como rascunho, aberta, aprovada ou
  incorporada, etiqueta, comentário como evidência, verificação
  automática, revisão de quem não escreveu, correção em commit novo
  e fechamento com prova.
- Issue aponta para a proposta; proposta fecha a issue.

## Papéis

- Antigravity coordena e executa o volume no Orca: leitura de
  contexto, despacho, correção, documento e análise.
- Codex é verificador determinístico: recebe só o bloco mínimo da
  descrição da proposta, roda comando, teste, lint e conferência de
  arquivo e linha, devolve inconsistência com prova curta em
  comentário na proposta. Não corrige, não decide, não escreve.
- Hugo julga divergência, portão e merge. Sem merge sem a palavra
  escrita dele.

## Bloco mínimo na descrição da proposta

Além de prova, limites e decisão pendente, que o portão já cobra:

```text
afirmacao: o que a proposta diz
onde_conferir: repositório, branch, arquivo e linha
regra: comando ou conferência determinística a rodar
devolver: confere ou não confere, com a prova curta
limite: somente leitura, sem corrigir, sem decidir
custo_teto: declarado antes de gastar
custo_real: registrado no fechamento
```

## O que o Kio visualiza

Proposta aberta com dono e prazo, estado mudando sozinho quando a
verificação roda ou o revisor comenta, custo teto e real, veredito e
pendência de julgamento. Sem base paralela: o Kio lê as propostas.

## Decomposição pendente

Work Item grande se decompõe em propostas menores, uma por fatia,
cada uma com bloco mínimo próprio. Critério de tamanho e ordem de
decomposição ficam para julgamento de Hugo com a fila andando.

## Prova

Processo de proposta já em vigor no Hub Logístico e nas frentes da
malha de eventos em 31/12/2026.

## Limites

Contrato de leitura e acompanhamento, não ferramenta nova. Orca
orquestra fora da vista; proposta é a superfície de julgamento.

## Decisão pendente

Aprovar o contrato e o bloco mínimo na descrição. Sem merge sem a
palavra de Hugo.
