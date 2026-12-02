# Base comum da KIOSK

Base de conhecimento comum de onboarding da KIOSK Brands. É lida no GitHub por todos os times e escrita
pela TI, por pull request. O CODEOWNERS (`@ADMIN-KIOSKBRANDS/ti`) exige a revisão da TI em toda mudança.

A busca por agente chega com o servidor central (fase 2). Por ora, a leitura é aqui, no GitHub.

## Ordem de leitura

1. `instalacao/<seu sistema>.md`: instala o Claude Code, o plugin `kiosk` e o MCP `pessoal`.
2. [`harness-pessoal.md`](harness-pessoal.md): a pasta pessoal, o `instalacao.yaml`, os MCPs e o harness enxuto.
3. [`manifesto-e-esteira.md`](manifesto-e-esteira.md): o manifesto de engenharia e a esteira de entrega.

## Instalador para Windows

**[Baixar o `windows.cmd`](https://github.com/ADMIN-KIOSKBRANDS/base-comum/releases/download/instalador/windows.cmd)**
(é preciso estar logado no GitHub com a conta da organização). Depois de baixar, dê dois cliques no arquivo e
clique em **Sim** no pedido de administrador. O passo a passo está na seção "Atalho" de
[`instalacao/windows.md`](instalacao/windows.md).

## Depois de instalar

<!-- Os dois desenhos são gerados: edite conteudo/*.json e rode `node scripts/gerar.ts` (skill kiosk-readme). -->

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/arquitetura-escuro.svg">
  <img src="assets/arquitetura-claro.svg" alt="Caminho de uma demanda depois da instalação: Você (descreve a demanda no Claude Code) → pedido → Claude Code (plugins kiosk · superpowers · ponytail) → /kiosk:esteira-workflow → Esteira (sete estações, da Triagem ao Fechamento) → branch, testes e pull request → Repositório da demanda (o código só muda na Execução). MEMÓRIAS, a partir de Esteira: Memória pessoal (~/.second-brain/pessoal); Base da TI: consulta (sistemas, decisões e regras, no GitHub); Base da TI: captura (branch e PR, só com o seu pedido), tracejado: não acontece sozinho. Consulta às memórias no Discovery; captura no Fechamento.">
</picture>

- A linha tracejada é o que não acontece sozinho: o conhecimento só sobe para a base da TI quando você pede, pela
  skill `kiosk:second-brain-capture`.
- O clone da base da TI e o MCP `second-brain` são para quem captura conhecimento nela. Sem eles, o agente consulta
  só a memória pessoal, pelo MCP `pessoal`.
- Os detalhes das memórias estão em [`harness-pessoal.md`](harness-pessoal.md).

### As estações da esteira

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/esteira-escuro.svg">
  <img src="assets/esteira-claro.svg" alt="Esteira: 01 Triagem: Define a trilha e o porte; 02 Discovery: Acha a causa com prova; 03 Spec: Fixa o que nunca pode acontecer; 04 Plano: Fatia em tarefas testáveis; 05 Execução: Teste antes do código; 06 Revisão: Outro par de olhos aprova; 07 Fechamento: Registra e entrega com prova. Premissa nova volta para a Spec.">
</picture>

- Spec e Plano só avançam com a sua aprovação por escrito.
- Os detalhes estão em [`manifesto-e-esteira.md`](manifesto-e-esteira.md).

## Sistemas

| Sistema | Página | Estado da prova |
| - | - | - |
| Windows | [`instalacao/windows.md`](instalacao/windows.md) | provado na tarefa 6 (preencher depois) |
| Linux e WSL | ainda sem página | prova na tarefa 7 |
| macOS | ainda sem página | sem prova |
