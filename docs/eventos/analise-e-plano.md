# Análise e plano de desenvolvimento — malha de eventos

Registro de 31/12/2026, a partir de conferência nos repositórios.
Estado: rascunho aprovado para seguir por Hugo em conversa; merge só com a
palavra dele.

## Quem tem o esquema

O Oráculo (second brain) é a fonte do esquema: significado de cada campo,
tipos de fato, regra de consequência, dono e quem pode assinar, tudo
versionado. O adaptador de cada produtor carrega cópia executável daquela
versão para validar o envelope sem consultar o Oráculo a cada evento, e
declara a versão no envelope. A base comum guarda a descrição pública do
contrato e aponta para o Oráculo. Divergência entre cópia executável e fonte
reprova no teste do produtor.

## Estado conferido por repositório

- Base comum: conhecimento de onboarding, revisão da TI; guarda contrato,
  ADR e desenho de OpenTelemetry em rascunho. Não é pacote de código.
- Hub Logístico: listener real em produção, caixa de entrada, recibo,
  diagnóstico e alerta; adaptador geral testado em homologação;
  dependências OpenTelemetry instaladas sem instrumentação.
- Hub de integrações de pedidos: decide fraude, revisão, estoque e
  cancelamento, sem publicar para fora.
- Portal financeiro: módulos em lote, sem listener, repositório espelho de
  backup do servidor; entrada por sensor, com caminho de volta definido.
- Second brain: regras por domínio e perguntas de referência em montagem;
  guarda significado, não transporta evento.

## Fatias, cada uma com prova

1. Fechar o desenho: julgamento dos rascunhos e catálogos com os donos.
2. Um fato real de ponta a ponta no Hub, com persistência de caixa.
3. Pedidos publicando para logística: união dos hubs por contrato.
4. Financeiro por sensor sobre a conciliação.
5. OpenTelemetry instrumentado com correlação pelo fato.
6. Kio assinando fatos e gerando acompanhamento com dono e prazo.

## Governança mínima

Dono do esquema nomeado no Oráculo; versão sobe com registro de mudança;
fato novo entra com declaração no catálogo, regra no Oráculo e teste no
produtor; revisão confere catálogo, código e significado. Divergência
entre as três pontas reprova.
