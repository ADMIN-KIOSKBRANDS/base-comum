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

### Memória pessoal e memória compartilhada

O agente consulta as duas memórias antes de agir: primeiro a compartilhada (a base da TI), depois a sua pasta
pessoal. Ao fechar um ciclo, a skill `kiosk:second-brain-capture` separa o que é seu do que é conhecimento da TI.

```mermaid
flowchart LR
    subgraph MAQ["Sua máquina"]
        VOCE["Você e o agente"]
        PES["Memória pessoal<br/>~/.second-brain/pessoal<br/>daily, rascunhos, pendências"]
        CLONE["Clone da base da TI<br/>só para quem grava na base"]
    end
    subgraph GH["GitHub da organização"]
        TI["Memória compartilhada<br/>base da TI: sistemas, decisões, regras"]
        COMUM["Base comum<br/>onboarding, lida por todos os times"]
    end
    COMUM -->|"leitura no GitHub"| VOCE
    VOCE -->|"primeiro: consulta antes de agir"| CLONE
    VOCE -->|"depois: consulta"| PES
    VOCE -->|"captura: o que é seu"| PES
    VOCE -->|"captura: conhecimento durável"| CLONE
    TI -->|"git pull"| CLONE
    CLONE -->|"branch e PR, só com o seu pedido"| TI
    PES -.->|"nunca sai sem o seu pedido explícito"| CLONE
```

- **Memória pessoal:** fica só na sua máquina. Quem lê e grava é você e o MCP `pessoal` (`buscar_pessoal`).
- **Memória compartilhada:** é a base da TI. Entra por branch e pull request, com revisão da TI. O clone e o MCP
  `second-brain` são para quem captura conhecimento na base; sem eles, o agente consulta só a memória pessoal
  e a base da TI se lê no GitHub.
- Os detalhes estão em [`harness-pessoal.md`](harness-pessoal.md).

### Fluxo de desenvolvimento

Toda demanda passa pela esteira, invocada com `/kiosk:esteira-workflow`. Cada estação termina num documento de
passagem para a seguinte; Spec e Plano só avançam com a sua aprovação por escrito.

```mermaid
flowchart LR
    T["0 · Triagem<br/>chamado e trilha"] --> D["1 · Discovery<br/>investigar sem mexer em código"]
    D --> S["2 · Spec<br/>o que fazer e como provar"]
    S -->|"sua aprovação"| P["3 · Plano<br/>tarefas com comandos exatos"]
    P -->|"sua aprovação"| E["4 · Execução<br/>TDD, uma tarefa por agente"]
    E --> R["5 · Revisão<br/>adversarial, contra a spec"]
    R --> F["6 · Fechamento<br/>ADR, runbook, glossário"]
    E -.->|"premissa nova"| S
    R -.->|"premissa nova"| S
    MEM[("Memórias<br/>compartilhada e pessoal")] -.->|"consulta"| D
    F -->|"captura"| MEM
```

- A consulta às memórias acontece antes de projetar ou corrigir; a captura acontece no Fechamento.
- Se a Execução ou a Revisão encontram uma premissa que a spec não cobre, o trabalho volta para a Spec.
- Os detalhes estão em [`manifesto-e-esteira.md`](manifesto-e-esteira.md).

## Sistemas

| Sistema | Página | Estado da prova |
| - | - | - |
| Windows | [`instalacao/windows.md`](instalacao/windows.md) | provado na tarefa 6 (preencher depois) |
| Linux e WSL | ainda sem página | prova na tarefa 7 |
| macOS | ainda sem página | sem prova |
