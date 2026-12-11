@echo off
rem Instalador do harness pessoal da KIOSK: baixe este arquivo e de dois cliques.
rem O que vem depois da linha #PS_INICIO e PowerShell; este cabecalho so o entrega ao PowerShell.
rem Com -Etapa <nome> roda so aquela etapa, sem pedir administrador nem pausar, e escreve a linha
rem "KIOSK-ETAPA <nome> <pulada|feita|falhou> <motivo>" que o setup do KIO le.
title Instalador do harness KIOSK
set "KIOSK_INSTALADOR=%~f0"
set "KIOSK_USUARIO_ORIGINAL="
set "KIOSK_ETAPA="
if /i not "%~1"=="-Etapa" goto completo
set "KIOSK_ETAPA=%~2"
if not defined KIOSK_ETAPA set "KIOSK_ETAPA=(vazia)"
goto etapa

:completo
set "KIOSK_USUARIO_ORIGINAL=%~1"
rem fltmc so funciona com administrador: sem ele, reabre este arquivo pedindo a permissao.
fltmc >nul 2>&1
if errorlevel 1 goto elevar
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = (Get-Content -Raw -LiteralPath $env:KIOSK_INSTALADOR) -split '(?m)^#PS_INICIO.?$', 2; Invoke-Expression $p[1]"
echo.
if errorlevel 1 (echo A instalacao parou com erro. Leia a mensagem acima.) else (echo Pode fechar esta janela.)
pause
exit /b

:etapa
rem Quem chama (o setup do KIO) ja roda como administrador e le a saida: sem elevar e sem pause.
powershell -NoProfile -ExecutionPolicy Bypass -Command "$p = (Get-Content -Raw -LiteralPath $env:KIOSK_INSTALADOR) -split '(?m)^#PS_INICIO.?$', 2; Invoke-Expression $p[1]"
exit /b %errorlevel%

:elevar
echo Pedindo permissao de administrador. Confirme na janela do Windows.
powershell -NoProfile -Command "Start-Process -FilePath $env:KIOSK_INSTALADOR -ArgumentList ($env:USERNAME.Replace(' ', '')) -Verb RunAs"
if errorlevel 1 (
  echo.
  echo A permissao de administrador foi negada. Nada foi instalado.
  pause
)
exit /b
#PS_INICIO
# Instala o harness pessoal da KIOSK no Windows: as secoes 1, 3, 4 e 5 da windows.md.
# Pode rodar de novo: o que ja existe e pulado, e o instalacao.yaml nunca e sobrescrito.
# Mensagens sem acento de proposito: o PowerShell 5.1 le .ps1 sem BOM como ANSI e trocaria os acentos.
$ErrorActionPreference = 'Stop'
# A barra de progresso do PowerShell 5.1 deixa o download lento e trava o desenho da janela.
$ProgressPreference = 'SilentlyContinue'
# O claude escreve em UTF-8; sem isto os simbolos dele saem trocados nesta janela.
[Console]::OutputEncoding = [Text.Encoding]::UTF8

# Elevado com a senha de outra conta, tudo iria para o perfil dela (PATH, login do GitHub, plugin, instalacao.yaml).
if ($env:KIOSK_USUARIO_ORIGINAL -and $env:KIOSK_USUARIO_ORIGINAL -ne $env:USERNAME.Replace(' ', '')) {
    throw "A permissao de administrador veio de outra conta ($env:USERNAME), e a instalacao iria para o perfil dela. Siga o passo a passo manual da instalacao/windows.md com a sua conta."
}

function Update-Path {
    $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' +
        [Environment]::GetEnvironmentVariable('Path', 'User')
}

function Test-Comando($nome) { [bool](Get-Command $nome -ErrorAction SilentlyContinue) }

function Assert-Saida($oQue) {
    if ($LASTEXITCODE -ne 0) { throw "$oQue falhou (codigo $LASTEXITCODE). Veja a instalacao/windows.md." }
}

# Linha que o setup do KIO le (instalador/etapas.ts, na plataforma-ia): mudar o formato pede mudar os dois.
$etapa = $env:KIOSK_ETAPA
$nomesEtapa = 'prereqs', 'claude', 'github', 'yaml', 'plugins'
function Write-Etapa($nome, $estado, $motivo) { [Console]::Out.WriteLine("KIOSK-ETAPA $nome $estado $motivo") }
if ($etapa -and $nomesEtapa -notcontains $etapa) {
    Write-Etapa $etapa 'falhou' "etapa desconhecida; use uma de: $($nomesEtapa -join ', ')"
    exit 1
}

# Sem -Etapa roda todas, como sempre. Com -Etapa roda so a pedida e troca o erro pela linha "falhou".
# Cada etapa marca $script:mudou quando instala ou altera algo; se nao marcou, foi pulada.
function Invoke-Etapa($nome, $titulo, [scriptblock]$corpo) {
    if ($etapa -and $etapa -ne $nome) { return }
    Write-Host "== $titulo =="
    $script:mudou = $false
    if (-not $etapa) { & $corpo; return }
    try { & $corpo } catch {
        Write-Etapa $nome 'falhou' ($_.Exception.Message -replace '\s+', ' ')
        exit 1
    }
    if ($script:mudou) { Write-Etapa $nome 'feita' 'instalado agora' } else { Write-Etapa $nome 'pulada' 'ja estava pronto' }
}

if (-not $etapa) {
    Write-Host 'Alguns passos levam minutos sem nada novo na tela. Nao feche a janela.'
    Write-Host 'Nao clique dentro dela: o clique pausa a tela. Se pausar, aperte Esc.'
    Write-Host ''
}
Invoke-Etapa 'prereqs' '1/5 Git, GitHub CLI e uv' {
    if (-not (Test-Comando winget)) {
        # Windows sem winget (o Windows Sandbox, por exemplo). A instalacao dele pede administrador.
        $admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
            [Security.Principal.WindowsBuiltInRole]::Administrator)
        if (-not $admin) {
            throw 'winget nao encontrado. Clique neste arquivo com o botao direito, escolha Executar como administrador e ele instala o winget.'
        }
        Write-Host 'winget nao encontrado; instalando.'
        $script:mudou = $true
        Install-PackageProvider -Name NuGet -Force | Out-Null
        Install-Module -Name Microsoft.WinGet.Client -Force -Repository PSGallery | Out-Null
        Repair-WinGetPackageManager -AllUsers
        Update-Path
        if (-not (Test-Comando winget)) {
            throw 'O winget foi instalado, mas este terminal ainda nao o enxerga. Feche e abra o PowerShell e rode este arquivo de novo.'
        }
    }
    $pacotes = [ordered]@{ git = 'Git.Git'; gh = 'GitHub.cli'; uv = 'astral-sh.uv' }
    foreach ($comando in $pacotes.Keys) {
        if (Test-Comando $comando) { Write-Host "$comando ja instalado."; continue }
        Write-Host "Instalando $comando (pode levar alguns minutos)..."
        $script:mudou = $true
        winget install --id $pacotes[$comando] -e --source winget --accept-source-agreements --accept-package-agreements
        Assert-Saida "winget install $($pacotes[$comando])"
    }
    Update-Path
}

Invoke-Etapa 'claude' '2/5 Claude Code' {
    $bin = "$HOME\.local\bin"
    if (Test-Comando claude) {
        Write-Host 'claude ja instalado.'
    } elseif (-not (Test-Path "$bin\claude.exe")) {
        # Em outro processo: um exit dentro do instalador encerraria este arquivo.
        Write-Host 'Baixando e instalando o Claude Code (pode levar alguns minutos sem nada novo na tela)...'
        $script:mudou = $true
        powershell -NoProfile -ExecutionPolicy Bypass -Command '$ProgressPreference = ''SilentlyContinue''; irm https://claude.ai/install.ps1 | iex'
        Assert-Saida 'O instalador do Claude Code'
    }
    # So quando o claude veio do instalador oficial e a pasta dele ficou fora do PATH.
    $pathUsuario = [Environment]::GetEnvironmentVariable('Path', 'User')
    if ((Test-Path "$bin\claude.exe") -and ($pathUsuario -split ';') -notcontains $bin) {
        [Environment]::SetEnvironmentVariable('Path', "$pathUsuario;$bin", 'User')
        $script:mudou = $true
    }
    Update-Path
    claude --version
    Assert-Saida 'claude --version'
}

Invoke-Etapa 'github' '3/5 GitHub (entre com a conta da organizacao ADMIN-KIOSKBRANDS)' {
    gh auth status
    if ($LASTEXITCODE -ne 0) {
        $script:mudou = $true
        gh auth login --hostname github.com --git-protocol https --web
        Assert-Saida 'gh auth login'
    }
    gh auth setup-git
    Assert-Saida 'gh auth setup-git'
    # Conta logada mas de fora da organizacao: avisa aqui, em vez de falhar no clone do plugin.
    gh api repos/ADMIN-KIOSKBRANDS/second-brain --silent
    if ($LASTEXITCODE -ne 0) {
        throw 'A conta do GitHub logada nao ve o repositorio ADMIN-KIOSKBRANDS/second-brain. Rode "gh auth login" com a conta da organizacao e rode este arquivo de novo.'
    }
}

Invoke-Etapa 'yaml' '4/5 instalacao.yaml' {
    $instalacao = "$HOME\.second-brain\instalacao.yaml"
    if (Test-Path $instalacao) {
        Write-Host "$instalacao ja existe; mantido como esta."
    } else {
        $script:mudou = $true
        New-Item -ItemType Directory -Force (Split-Path $instalacao) | Out-Null
        Set-Content $instalacao 'tipo: pessoa'
        Write-Host "Criado $instalacao"
    }
}

Invoke-Etapa 'plugins' '5/5 Plugins: kiosk, superpowers e ponytail' {
    # Devolve $true quando o plugin esta instalado ao final. O Out-Host impede a saida de virar retorno.
    function Add-Plugin($id, $repositorio) {
        if ((claude plugin list | Out-String) -match [regex]::Escape($id)) {
            Write-Host "Plugin $id ja instalado."
            return $true
        }
        $script:mudou = $true
        # O resultado do marketplace nao decide nada: se ele ja existir, o install abaixo e que vale.
        if ($repositorio) { claude plugin marketplace add $repositorio | Out-Host }
        claude plugin install $id -y | Out-Host
        return ($LASTEXITCODE -eq 0)
    }
    if (-not (Add-Plugin 'kiosk@kiosk' 'ADMIN-KIOSKBRANDS/second-brain')) {
        throw 'A instalacao do plugin kiosk@kiosk falhou. Veja a secao 5 da instalacao/windows.md.'
    }
    # superpowers: a tecnica dentro de cada estacao da esteira; vem do diretorio embutido da Anthropic.
    # ponytail: mudanca minima de codigo. Nenhum dos dois impede o harness de funcionar.
    $extras = [ordered]@{ 'superpowers@anthropic-plugin-directory' = $null; 'ponytail@ponytail' = 'DietrichGebert/ponytail' }
    foreach ($id in $extras.Keys) {
        if (-not (Add-Plugin $id $extras[$id])) {
            Write-Warning "Nao deu para instalar $id. Instale depois pela secao 5 da instalacao/windows.md."
        }
    }

    # Primeira subida do MCP: baixa o Python e as dependencias agora, para o /mcp conectar de primeira.
    # Com a entrada fechada o servidor sobe e sai sozinho.
    $raiz = Get-ChildItem "$HOME\.claude\plugins\cache\kiosk\kiosk" -Directory -ErrorAction SilentlyContinue |
        Sort-Object LastWriteTime | Select-Object -Last 1
    if ($raiz) {
        Write-Host 'Preparando o MCP pessoal: baixa o Python e as dependencias (pode levar alguns minutos)...'
        $null | uvx --from $raiz.FullName second-brain-pessoal
    }
    if (-not $raiz -or $LASTEXITCODE -ne 0) {
        Write-Warning 'Nao deu para preparar o MCP pessoal. Se o /mcp mostrar falha, use o Reconnect (secao 6).'
    }
}

if (-not $etapa) {
    Write-Host ''
    Write-Host 'Instalacao concluida. Falta o que so voce pode fazer (secoes 6 e 7 da windows.md):'
    Write-Host '  1. Feche e abra o terminal.'
    Write-Host '  2. Rode: claude   (e faca o login pelo navegador)'
    Write-Host '  3. Na sessao, digite: /mcp   (deve mostrar plugin:kiosk:pessoal conectado)'
    Write-Host '  4. Peca a primeira daily, como na secao 7.'
    Write-Host 'Se voce usa o app desktop do Claude, saia da conta do Windows e entre de novo (secao 2).'
}
