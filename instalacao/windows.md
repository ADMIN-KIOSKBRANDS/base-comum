# Instalação no Windows

Este caminho instala o Claude Code, o plugin `kiosk` (as skills da esteira) e o MCP local `pessoal`, que
busca na sua pasta pessoal só por stdio, sem rede e sem porta. Use o PowerShell, sem precisar de
administrador. Ao terminar, leia [`harness-pessoal.md`](../harness-pessoal.md).

## 1. Pré-requisitos

Instale com o `winget`:

```powershell
winget install --id Git.Git -e
winget install --id GitHub.cli -e
winget install --id astral-sh.uv -e
```

O `uv` fornece o `uvx`, que inicia o MCP `pessoal`. O `gh` e o `git` dão acesso ao repositório privado.

Instale o Claude Code pelo instalador oficial. Comando copiado da documentação oficial
(<https://code.claude.com/docs/en/setup>) em 01/12/2026; se não funcionar, use o comando atual dessa página:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Depois feche e abra o terminal e rode `claude --version`. Ele deve imprimir um número de versão. Esse comando
não abre sessão. Não rode `claude` sozinho agora: o primeiro `claude` e o login ficam para a seção 6, depois do
`instalacao.yaml`.

## 2. Saia da conta do Windows e entre de novo

Depois do `winget`, saia da sua conta do Windows (sair da sessão) e entre de novo. Reabrir o terminal basta para
o `claude` da linha de comando. O app desktop, porém, herda o PATH do Explorer, e reiniciar o app não basta.
Sem esse passo, o `/mcp` mostra `plugin:kiosk:pessoal` com "Connection closed", porque o app não acha o `uvx`.
Isso foi visto em 30/11, com o app reiniciado às 17:50 e o Explorer aberto desde as 08:07.

## 3. Entre no GitHub com a conta da organização

```powershell
gh auth login
gh auth setup-git
```

Escolha GitHub.com e entre com a conta que pertence à organização `ADMIN-KIOSKBRANDS`.

## 4. Crie o `instalacao.yaml` antes do primeiro `claude`

Crie `~/.second-brain/instalacao.yaml` (no PowerShell, a pasta é `$HOME\.second-brain`). O arquivo mínimo é:

```yaml
tipo: pessoa
```

O campo `pessoal_dir` é opcional e o padrão é `~/.second-brain/pessoal`. O arquivo não tem campo de segredo. O
exemplo completo está em
[`esteira/instalacao.exemplo.yaml`](https://github.com/ADMIN-KIOSKBRANDS/second-brain/blob/main/esteira/instalacao.exemplo.yaml),
e cada campo é explicado em [`harness-pessoal.md`](../harness-pessoal.md). Para usar outro caminho, aponte a
variável `SECOND_BRAIN_INSTALACAO` para o arquivo.

## 5. Instale o plugin

```powershell
claude plugin marketplace add ADMIN-KIOSKBRANDS/second-brain
claude plugin install kiosk@kiosk -y
```

## 6. Confira

Agora, com o `instalacao.yaml` criado, rode `claude` pela primeira vez e siga o login pelo navegador. Na
sessão nova:

- `/skills` lista as skills com o prefixo do plugin, por exemplo `kiosk:second-brain-capture`.
- `/mcp` mostra `plugin:kiosk:pessoal` conectado.

Se faltar o `instalacao.yaml`, o `/mcp` mostra esta mensagem: `(mensagem real: tarefa 6)`.

## 7. Primeira daily

Peça: "registre esta sessão no second-brain". O arquivo aparece em
`~/.second-brain/pessoal/daily/AAAA-MM-DD.md`, e a ferramenta `buscar_pessoal` passa a achá-lo.

## 8. Atualizar e remover

```powershell
claude plugin marketplace update kiosk
claude plugin uninstall kiosk@kiosk
claude plugin marketplace remove kiosk
```
