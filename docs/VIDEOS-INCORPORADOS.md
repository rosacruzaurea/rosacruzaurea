# Vídeos incorporados e correção dos menus

> Histórico desta etapa. A ampliação vigente de 2026 está em [BIBLIOTECA-2026.md](BIBLIOTECA-2026.md), com 63 páginas de vídeos e cobertura de transcrição explicitada. Contagens e limitações datadas abaixo não substituem o [estado atual](ESTADO-ATUAL.md).

27/12/2026. Escopo: vídeos já cadastrados no static-site, PR #8 e prévia. Sem importação do restante do canal, merge ou produção.

## Player e preservação

- 282 IDs distintos no catálogo servido; 32 iframes estáticos em 26 páginas (incluindo aliases) e 279 links de seleção. Serviços: 270 registros/58 coleções, sem alterar títulos, URLs, durações ou ordem.
- Páginas individuais e blocos de vídeo: player oficial responsivo em `www.youtube-nocookie.com`, controles nativos e link alternativo. Carregamento lazy, sem autoplay inicial. Funciona sem JavaScript do site nas páginas que têm iframe estático.
- Listas: um player compartilhado por página, criado ao selecionar uma gravação; trocar seleção substitui o iframe, fechar o remove. Sem JavaScript, o acervo e os links para o YouTube continuam disponíveis. Não são criados centenas de players ao abrir o catálogo.
- Transcrição: os trechos e resultados da busca posicionam o vídeo com o parâmetro oficial `start`. Clique num trecho troca apenas o iframe e permite autoplay por ação explícita; carregamento da página ou resultado da busca não inicia reprodução. Links temporais externos permanecem como alternativa. Não se declara sincronização contínua da fala ou precisão superior à permitida pelo player.
- Nenhuma transcrição, tag, data ou descrição foi alterada. Sem exportação VTT/SRT ou botão de download. A revisão editorial permanece necessária.

## Segurança e privacidade

Validação compartilhada de esquema HTTPS, hosts, ID e tempo. Rejeição de credenciais/portas/origens não autorizadas; texto escapado no build e inserção via `textContent` no navegador. Sem SDK, scripts externos no documento pai, credenciais, instalação ou atualização do host. CSP permite exclusivamente a origem de frames necessária; páginas sem vídeo mantêm `frame-src 'none'`. O `_headers` é configuração para hosts compatíveis, não prova de headers ativos no Pages.

O referrer do iframe é limitado à origem em requisições externas, sem encaminhar consultas da busca. O modo de privacidade avançada não significa ausência de conexões ou de tratamento de dados pelo YouTube. A página de privacidade inclui essa integração. Disponibilidade, autorização de incorporação e verificações de acesso continuam sob controle do provedor; o link alternativo fica visível.

Dependências: nenhuma nova dependência de runtime/build, somente APIs nativas do navegador e Node. Ambiente de teste observado: Node26.15.1/Chrome159.0.8154.112; nenhuma atualização administrativa realizada. Referências conferidas: [parâmetros do player](https://developers.google.com/youtube/player_parameters) e [incorporação/modo de privacidade](https://support.google.com/youtube/answer/171780?hl=pt-BR).

## Menus e página removida

O erro foi reproduzido na prévia anterior: o fragmento visual compartilhado ainda usava o endereço RD Station nos dois menus “Palestras ao vivo”, e o renderizador convertia esse destino na página intermediária local. A causa constatada era o link gerado; não se atribuiu a falha a cache sem evidência.

O fragmento agora aponta para `/palestras-ao-vivo/`; a conversão antiga foi removida. A página `/autoconhecimento-e-espiritualidade/` foi excluída do gerador e de `site/`. A remoção publicada deve retornar404, sem redirecionamento para cadastro. “Ingresso” e CTAs de cadastro mantêm o endereço externo original. Não se reescreve histórico Git nem se promete apagar caches de terceiros.

## Verificação

Comandos: `node tools/build.mjs`, `node tools/check.mjs`, `node tools/check-library.mjs`, `node tools/check-youtube.mjs`, `node tools/check-ingresso.mjs`.

Testes específicos verificam allowlist/entradas inválidas, preservação das três fontes JSON, cobertura dos links, menu Palestras ao vivo e Ingresso em todas as páginas, e ausência do arquivo removido. Testes de interface com fixture de iframe são registrados separadamente da reprodução real.

Nos dois testes reais locais e nos dois públicos, o player carregou, mas o YouTube solicitou login para confirmar que o visitante não é um robô. Não houve tentativa de contornar essa verificação nem alegação de reprodução confirmada. É necessária a conferência em navegador humano. Resultado de publicação e testes públicos será registrado no estado atual.

Interface local: 14 jornadas passaram em 390/1365px, com dois percursos sem JavaScript. Busca→trecho→player, troca/fechamento de seleção, filtros/limpeza, tempo inicial de artigo, home e menu ao vivo. Evidências em [previews/embeds](previews/embeds/browser-local.json). `tools/browser-youtube-check.mjs` usa fixture explícita do iframe; `tools/playback-youtube-check.mjs` usa o YouTube real e não contorna desafios. Resultado de reprodução real separado em [playback-local.json](previews/embeds/playback-local.json).

Publicação verificada: aplicação `5979ef0`, artefato `1bbab9d`, [Pages52047792527](https://github.com/rosacruzaurea/static-site/actions/runs/52047792527). As 14 jornadas de interface também passaram na prévia pública. Dez arquivos conferidos por HTTP/hash e três URLs retiradas com404. [Resultados públicos](previews/embeds/browser-public.json).

[Resultado do player real na prévia](previews/embeds/playback-public.json): ambos os exemplos carregaram o player, mas exigiram login antirrobô. Reprodução não confirmada no ambiente automatizado; nenhuma alteração foi feita para contornar o controle do YouTube.
