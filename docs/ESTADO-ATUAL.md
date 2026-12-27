# Estado atual

27/12/2026. Repositório `rosacruzaurea/rosacruzaurea`; PR #8 mergeado. Nova etapa de separação frontend/BFF em branch própria.

## Biblioteca de 2026

63 publicações longas com páginas próprias, players oficiais, descrições, temas padronizados e **63 transcrições revisadas para privacidade**. Foram lidas integralmente as 62 fontes novas; somente projeções saneadas entraram no repositório. Piloto preservado. Identificadores do público omitidos, perguntas mantidas. Revisão editorial pendente do Presidium; não houve cotejo integral com áudio.

36 novas fichas têm participantes identificados total ou parcialmente; as demais não recebem nomes inferidos. Seis datas de realização continuam desconhecidas. Republicações mantêm páginas próprias e referências cruzadas; publicação em2026 não significa realização em2026. [Escopo e proveniência](BIBLIOTECA-2026.md).

17 textos e catálogo separado de270serviços/58coleções preservados. Não há exportaçãoSRT/VTT nem botão de download. HTML e busca são públicos e copiáveis. Menus de Palestras ao vivo levam à agenda; antiga página intermediária removida. Ingresso mantém o cadastro externo oficial.

## Validação atual

244páginas,9154referências locais,116URLsnositemap e18grupos de testes da biblioteca passaram. 63VideoObjects e links do índiceLLM conferidos. Índice público:3.70MB; preparação local~0.73s e maior consulta da amostra~74ms, sem alegação de desempenho em celular real.

Correções encontradas pela expansão: âncoras duplicadas quando dois trechos começam no mesmo segundo; teste que confundia a palavra “download” no texto com atributoHTML. Tempos/textos mantidos; regressões verificadas.

Navegação da versão anterior foi testada em390/1365px, com e semJavaScript. Nova rodada de navegador pendente: Chrome/CDP intermitente, sem alteração de sandbox ou autenticação. Resultados anteriores não certificam a versão atual. Reprodução externa não foi revalidada por automação.

## Publicação e autorização

Pedido de conclusão autoriza merge/publicação após transcrições e testes, seguido da reorganização dos repositórios. PR#8 mergeado em `7a94b652bb18d76d4f3f995d12a24b56b5846f44`, árvore igual ao candidato `a891a4e`. Pages `4b695a5`, run52060506701 aprovado;73verificaçõesHTTP/hash/404 e10interaçõesDOM passaram. Não houve nova revisão visual por indisponibilidadeCDP.

Prévia atual: https://rosacruzaurea.github.io/rosacruzaurea/ ; Pages em `preview-pages:/`, semCNAME. Staging separado `rosacruzaurea-staging` criado, publicação em preparação; BFF renomeado para `rosacruzaurea-bff` e mantido privado. A prévia mantém noindex; domínio institucional/DNS não alterados.

## Próximos passos

1. Encerrar verificação do candidato, atualizar PR#8, mergear e publicar no escopo autorizado.
2. Renomear fonte para `rosacruzaurea`; preparar `rosacruzaurea-staging` com artefato próprio/noindex, sem mudarDNS.
3. Separar frontend e `rosacruzaurea-bff`, preservando revisão e gates de autenticação; integrar Lembretes somente com backend homologado. Não publicar coleta fictícia ou remover controles para viabilizá-la.

[Estado anterior integral, histórico](historico/ESTADO-2026-12-27-antes-transcricoes.md). O histórico não revoga a autorização posterior nem representa a cobertura atual.
