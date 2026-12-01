# Harness pessoal

Depois de instalar ([`instalacao/windows.md`](instalacao/windows.md)), esta página explica o que fica na sua
máquina e como deixar o harness enxuto.

## Pasta pessoal

É a sua pasta de notas, por padrão `~/.second-brain/pessoal`. Vai nela o que é seu: a daily (narrativa das
sessões), rascunhos, pendências e fatos de trabalho que ainda não são conhecimento da TI. Só você e o MCP
`pessoal` leem e gravam ali. Nada da pasta pessoal vai para um PR ou para a base da TI sem o seu pedido
explícito. Nunca grave valor de credencial em nota; cite o `caminho:linha`.

## `~/.second-brain/instalacao.yaml`

- `tipo`: `pessoa` (uma pessoa na sua máquina), `servidor` ou `central`. Quem instala o harness usa `pessoa`.
- `pessoal_dir`: pasta pessoal. Só vale para `pessoa`; se omitido, o padrão é `~/.second-brain/pessoal`.
- `central_url`: endereço do servidor central. Fica vazio (`""`) até a fase 2.
- `clones`: base para clone local, usado para abrir PR. Só para quem grava na base da TI; por exemplo
  `ti: ~/KIOSK/second-brain`, e a base da TI é `<clone>/vault`.

Arquivo ausente ou valor inválido faz o MCP `pessoal` falhar ao iniciar. O arquivo não tem campo de segredo.

## MCPs

- `pessoal`: vem no plugin `kiosk` e não pede mais nada. Tem as ferramentas `buscar_pessoal` (busca na pasta
  pessoal) e `instalacao` (diz os caminhos da sua instalação; nunca suponha um caminho).
- `second-brain`: só para quem captura conhecimento na base da TI. São três passos: (1) clonar o repositório da
  base no caminho de `clones.ti`; (2) criar o `.venv` desse clone e instalar o `requirements.txt`, com o Python
  em `<clones.ti>/.venv/Scripts/python.exe` no Windows e `<clones.ti>/.venv/bin/python` no Linux, WSL e macOS
  (`<python> -m pip install -r requirements.txt`); (3) registrar o MCP `second-brain` conforme o `README.md` da
  base, na seção dos servidores MCP (o módulo é `mcp_servers/brain_mcp.py`).
- Produção: só para quem tem acesso concedido pela TI. Não é detalhado aqui.

## Captura

Ao fechar um ciclo (branch terminada, incidente resolvido, decisão de arquitetura, fato durável sobre um
sistema), use a skill `kiosk:second-brain-capture`. O que é seu (narrativa da sessão, daily) vai para a pasta
pessoal. O que é conhecimento durável da TI (fato sobre um sistema, decisão, regra) vira uma branch na base da
TI, com PR só se você pedir.

## Harness enxuto recomendado

Quanto menos conectores, skills e plugins carregados, menos tokens cada pedido gasta. Em `~/.claude/settings.json`:

- `deniedMcpServers`: negue os conectores do claude.ai que você não usa e deixe só os que usa.
- `env`: `CLAUDE_CODE_DISABLE_ARTIFACT=1` e `CLAUDE_CODE_DISABLE_CRON=1`.
- `skillOverrides`: desligue as skills sem uso.
- `enabledPlugins`: deixe `false` nos plugins sem uso.

Exemplo (os nomes abaixo são ilustrativos; troque pelos seus):

```json
{
  "deniedMcpServers": [
    { "serverName": "claude.ai Exemplo de conector" }
  ],
  "skillOverrides": {
    "exemplo:skill-sem-uso": "off"
  },
  "enabledPlugins": {
    "kiosk@kiosk": true,
    "exemplo@exemplo": false
  },
  "env": {
    "CLAUDE_CODE_DISABLE_ARTIFACT": "1",
    "CLAUDE_CODE_DISABLE_CRON": "1"
  }
}
```

Não copie o `settings.json` de outra pessoa por inteiro: ele traz permissões e caminhos dela.

Meta de tokens do primeiro pedido: até 44 mil, medido com `/context` no começo de uma sessão nova em 01/12/2026 (43,3 mil no harness de referência da TI). Se o seu passar disso, desligue conectores, plugins e skills sem uso.
