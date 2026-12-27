# Estado atual

27/12/2026.

## Base integrada

[PR #6](https://github.com/rosacruzaurea/static-site/pull/6) integrado em `04cb795c0bcfcd71bfa651c573dc7e5ed94d4f54`, com árvore idêntica ao candidato aprovado. Main e produção institucional não foram alteradas pelo piloto.

## PR #8: piloto textual publicado para revisão

[PR #8](https://github.com/rosacruzaurea/static-site/pull/8), branch `docs/biblioteca-integrada-plano-20261224`, permanece draft, sem merge autorizado. A autorização posterior ao plano v3 liberou a implementação de **uma palestra**, não o canal inteiro.

[Escopo, procedência, privacidade, testes e pendências](BIBLIOTECA-PILOTO.md). A Biblioteca reúne 17 textos e duas gravações; a última, de 15/12/2026, tem página própria e 664 trechos desidentificados. Busca textual, filtros, transcrição HTML sem download e links temporais. Agenda: retorno em 02/02/2027, terças às 20h de Brasília.

Pendente: reprodução incorporada, que requer cópia de mídia enviada ou biblioteca conectada autorizada devido à trilha musical; revisão editorial do Presidium; confirmação da grafia do palestrante principal. O vídeo atual abre no YouTube, não dentro do site. Nenhuma legenda original do YouTube foi alterada.

## Publicação da prévia

URL: https://rosacruzaurea.github.io/static-site/ . Origem preservada: `preview-pages:/`, sem domínio próprio. Aplicação `bfe7e8129bbb210e8744951e4cbfa91ca9e3bf0d`; artefato `639b63f62abac7da48f385672a0d77bd88e9d637`, com 312 arquivos públicos e `.nojekyll`. [Pages52034859710](https://github.com/rosacruzaurea/static-site/actions/runs/52034859710) concluído com sucesso. A revisão atual retira o rodapé institucional repetitivo da descrição da palestra e do índice, preservando a transcrição. O arquivo VTT antigo continua retornando HTTP404. Commits posteriores de documentação não alteram o artefato.

Sem configuração de CI específica do PR; verificações locais não equivalem a CI remota. Sem ativação de importação em lote, automações, alterações no YouTube/Pentagrama, DNS ou produção. Referência histórica das decisões: [plano v3](BIBLIOTECA-PLANO.md).

## Histórico de 24/12: verificações da retirada do download

183 páginas, 7099 referências locais, 54 URLs de sitemap sem órfãs; 13 grupos de testes de busca/schema; 3 cenários Chrome locais e 3 públicos (celular/desktop com JS e celular sem JS). 664 trechos legíveis e nenhum controle de download. Três arquivos públicos conferidos por HTTP/hash e antigo VTT com HTTP404. Fonte textual e índice de busca inalterados. [HTTP](previews/biblioteca-sem-download/http-public.json), [navegação](previews/biblioteca-sem-download/browser-public.json).

A validação ampla do piloto inicial e as verificações de VTT anteriores são históricas; não reintroduzir exportações por causa desses registros. A solicitação de 24/12 retirou botão, gerador e arquivo de download. Leitura e busca continuam públicas; não se promete impedir cópia/salvamento, apagar caches ou reescrever o histórico Git.

## Revisão de 27/12/2026: descrições sem rodapé repetitivo

A descrição temática é preservada; o bloco final “Mais informações” com canais institucionais é removido da fonte pública, página e índice. Teste de regressão impede sua reintrodução em futuras importações. Transcrição, tags, datas, ausência de download e links gerais do site preservados. Publicação verificada no Pages52034859710: 14 grupos de testes de biblioteca, estrutura/menu em 183 páginas e 3 cenários Chrome locais + 3 públicos (celular/desktop com JavaScript e celular sem JavaScript). Três arquivos públicos idênticos ao candidato por HTTP/hash; VTT antigo HTTP404. Comparação de fonte, índice e HTML confirmou que somente a descrição mudou. [Preservação](previews/biblioteca-descricoes/preservation.json), [HTTP](previews/biblioteca-descricoes/http-public.json), [navegação pública](previews/biblioteca-descricoes/browser-public.json). Sem novas rotas ou alteração de destinos de navegação.
