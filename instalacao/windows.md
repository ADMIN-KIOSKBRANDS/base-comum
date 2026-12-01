# Instalação no Windows

Este caminho instala o Claude Code, o plugin `kiosk` (as skills da esteira) e o MCP local `pessoal`, que
busca na sua pasta pessoal só por stdio, sem rede e sem porta. Use o PowerShell, sem precisar de
administrador. Ao terminar, leia [`harness-pessoal.md`](../harness-pessoal.md).

## Atalho: o instalador

O arquivo [`windows.cmd`](windows.cmd) faz as seções 1, 3, 4 e 5 de uma vez:

1. Baixe o arquivo por este link:
   [`windows.cmd`](https://github.com/ADMIN-KIOSKBRANDS/base-comum/releases/download/instalador/windows.cmd).
   Se o link não baixar, abra o [`windows.cmd`](windows.cmd) no GitHub e clique em **Download raw file** (a seta
   para baixo, no alto à direita do arquivo).
2. Na pasta Downloads, dê dois cliques no `windows.cmd`.
3. Se aparecer "O Windows protegeu o computador", clique em **Mais informações** e em **Executar assim mesmo**.
4. O Windows pede a permissão de administrador: clique em **Sim**.
5. Acompanhe a janela preta. Ela abre o navegador para o login do GitHub e avisa quando terminou.

A permissão tem que ser dada pela sua própria conta. Se o Windows pedir a senha de outra conta (a sua não é
administradora), o instalador para sem instalar nada, porque tudo iria para o perfil da outra conta. Nesse caso,
siga as seções abaixo.

Ele pode ser rodado de novo: pula o que já está instalado e nunca sobrescreve o `instalacao.yaml`. Quando
terminar, continue na seção 6. Se ele parar com erro, a seção correspondente abaixo traz o passo manual.

## 1. Pré-requisitos

Instale com o `winget`:

```powershell
winget install --id Git.Git -e --source winget
winget install --id GitHub.cli -e --source winget
winget install --id astral-sh.uv -e --source winget
```

O `uv` fornece o `uvx`, que inicia o MCP `pessoal`. O `gh` e o `git` dão acesso ao repositório privado. O
`--source winget` evita o erro `Falha na pesquisa da origem: msstore` em máquina sem acesso à Microsoft Store.

Se `winget --version` falhar (acontece no Windows Sandbox, que vem sem ele), instale-o antes, num PowerShell
de administrador, e abra o terminal de novo:

```powershell
Install-PackageProvider -Name NuGet -Force | Out-Null
Install-Module -Name Microsoft.WinGet.Client -Force -Repository PSGallery | Out-Null
Repair-WinGetPackageManager -AllUsers
```

Instale o Claude Code pelo instalador oficial. Comando copiado da documentação oficial
(<https://code.claude.com/docs/en/setup>) em 01/12/2026; se não funcionar, use o comando atual dessa página:

```powershell
irm https://claude.ai/install.ps1 | iex
```

Se o instalador avisar que `C:\Users\<você>\.local\bin` não está no PATH (`is not in your PATH`), ponha a pasta
no PATH do seu usuário:

```powershell
[Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path','User') + ";$HOME\.local\bin", 'User')
```

Depois feche e abra o terminal e rode:

```powershell
claude --version
uvx --version
```

Cada um deve imprimir um número de versão. Esses comandos não abrem sessão. Não rode `claude` sozinho agora: o
primeiro `claude` e o login ficam para a seção 6, depois do `instalacao.yaml`.

## 2. Saia da conta do Windows e entre de novo

Depois do `winget`, saia da sua conta do Windows (sair da sessão) e entre de novo. Reabrir o terminal basta para
o `claude` da linha de comando. O app desktop, porém, herda o PATH do Explorer, e reiniciar o app não basta.
Sem esse passo, o `/mcp` mostra `plugin:kiosk:pessoal` com "Connection closed", porque o app não acha o `uvx`.
Isso foi visto em 30/11, com o app reiniciado às 17:50 e o Explorer aberto desde as 08:07.

Para sair pela linha de comando (fecha tudo o que estiver aberto; salve antes):

```powershell
logoff
```

## 3. Entre no GitHub com a conta da organização

```powershell
gh auth login
gh auth setup-git
```

Escolha GitHub.com e entre com a conta que pertence à organização `ADMIN-KIOSKBRANDS`.

## 4. Crie o `instalacao.yaml` antes do primeiro `claude`

Crie `~/.second-brain/instalacao.yaml` (no PowerShell, a pasta é `$HOME\.second-brain`):

```powershell
New-Item -ItemType Directory -Force "$HOME\.second-brain" | Out-Null
Set-Content "$HOME\.second-brain\instalacao.yaml" "tipo: pessoa"
Get-Content "$HOME\.second-brain\instalacao.yaml"
```

A última linha deve imprimir o arquivo mínimo:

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

Instale também os dois plugins que acompanham a esteira. O `superpowers` traz a técnica usada dentro de cada
estação (brainstorming, plano, TDD, revisão). O `ponytail` faz o agente resolver com a menor mudança de código:

```powershell
claude plugin install superpowers@anthropic-plugin-directory -y
claude plugin marketplace add DietrichGebert/ponytail
claude plugin install ponytail@ponytail -y
```

## 6. Confira

Agora, com o `instalacao.yaml` criado, rode `claude` pela primeira vez e siga o login pelo navegador:

```powershell
claude
```

Na sessão nova, digite:

```text
/skills
```

Ele lista as skills com o prefixo do plugin, por exemplo `kiosk:second-brain-capture`. Depois:

```text
/mcp
```

Ele mostra `plugin:kiosk:pessoal` conectado.

Na primeira vez o `uvx` baixa o Python e as dependências do MCP, e o `/mcp` pode mostrar `plugin:kiosk:pessoal`
com falha (`×`). Nesse caso, selecione o servidor no `/mcp` e escolha **Reconnect**.

Se faltar o `instalacao.yaml`, o `/mcp` mostra o servidor conectado do mesmo jeito. O erro só aparece quando uma
ferramenta é chamada: `buscar_pessoal` e `instalacao` respondem
`<caminho>\instalacao.yaml: arquivo ausente; crie-o a partir de esteira/instalacao.exemplo.yaml`.

## 7. Primeira daily

Uma sessão nova não tem o que salvar, então peça um registro com conteúdo:

```text
Registre na minha daily de hoje: instalei o harness pessoal da KIOSK no Windows seguindo a instalacao/windows.md da base-comum.
```

O arquivo aparece em `~/.second-brain/pessoal/daily/AAAA-MM-DD.md`, e a ferramenta `buscar_pessoal` passa a
achá-lo. Peça:

```text
busque na minha pasta pessoal por instalação do harness
```

Saia do `claude` e confira no PowerShell o plugin ativo e o começo da daily de hoje (deve trazer `type: daily`):

```powershell
claude plugin list
Get-Content "$HOME\.second-brain\pessoal\daily\$(Get-Date -Format yyyy-MM-dd).md" -TotalCount 5 -Encoding UTF8
```

## 8. Atualizar e remover

Para atualizar:

```powershell
claude plugin marketplace update kiosk
```

Para remover:

```powershell
claude plugin uninstall kiosk@kiosk
claude plugin marketplace remove kiosk
```
