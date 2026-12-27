# Biblioteca de Palestras: acervo de 2026

## Estado desta etapa

Solicitação de 27/12/2026. Catálogo de 63 vídeos públicos de palestras publicados no YouTube em 2026, com página própria, player oficial, descrição do canal sem o rodapé institucional repetido, miniatura local, temas em minúsculas, filtros, datas e metadados. **Transcrições: 63 revisadas para privacidade. Revisão editorial pendente do Presidium.**

Nenhuma nova transcrição bruta foi colocada no repositório. A transcrição já revisada do piloto e sua URL foram preservadas. Sem exportação SRT/VTT, botão de download ou arquivo dedicado de transcrição. Como todo texto público, HTML e índice podem ser copiados; não há promessa de bloqueio técnico absoluto de cópia.

## Inventário e critérios

Fonte: https://www.youtube.com/@rosacruzaurea, abas Vídeos e Ao vivo, coletadas em 27/12/2026. Continuação das duas listas até a fronteira de 2025: 120 candidatos listados; datas exatas verificadas em 80, dos quais 76 em 2026 e quatro de 2025 para conferir a fronteira. Não é uma enumeração de vídeos privados/não listados.

Incluídos: 63 conteúdos longos de palestras, entre transmissões completas e versões editadas. Vídeos com IDs diferentes mantêm entradas distintas; não são fundidos apenas por título semelhante. Versões relacionadas são vinculadas quando a descrição do canal fornece o destino correspondente ou quando a comparação integral das transcrições confirma a mesma exposição e perguntas; a origem da relação é identificada na ficha. O conteúdo de 9min41s originalmente transmitido no TikTok foi mantido como palestra, não classificado como Short por duração arbitrária.

Excluídos: 12 registros identificados como serviços/atividades de conferências (acervo separado) e uma apresentação promocional da Lectio. Não há coleta da aba Shorts. Relação completa com justificativas: `content/library-coverage.json`. Os 17 textos e o catálogo separado de 270 serviços/58 coleções permanecem intactos.

## Datas e autoria

- `publishedAt`: data pública exibida pelo YouTube, sem inventar hora/fuso de upload. O campo da fonte `publishDate` também usa o rótulo de transmissão ao vivo nos registros correspondentes; esse rótulo exato está registrado.
- `lectureDate`: data de transmissão conferida, data original explicitada na descrição ou data de uma versão completa explicitamente vinculada pelo canal. Seis datas de realização permanecem desconhecidas.
- A versão de “Alquimia Real: Da Escuridão à Luz” publicada em2026 remete explicitamente à transmissão original de25/03/2025. Ela permanece identificada como republicação, não como realização de2026.
- Não inferir realização apenas da data de republicação ou de título semelhante.
- Palestrantes não identificados permanecem não informados. O participante identificado no piloto foi preservado; 36 novas fichas receberam participantes confirmados nas apresentações ou diálogos. Uma menção a alguém ausente não conta como participação. Nomes sem grafia segura não são completados por inferência.

## Temas e categorias

Fonte de curadoria: título e descrição do canal, com vocabulário controlado; a busca integral também cobre as falas saneadas. Os temas são propostos para revisão editorial e **não são apresentados como tags nativas do YouTube**.

Sete categorias: caminho espiritual; gnosis e sabedoria universal; consciência e autoconhecimento; alma e transfiguração; vida, morte e renascimento; campos espirituais e ser humano; vida cotidiana e relações.

`site/assets/library-taxonomy.mjs` é a normalização canônica. Todos os temas usam NFC/minúsculas. Exemplos de equivalência: “Busca da Verdade” e “Busca pela Verdade” → `busca da verdade`; `chakras` → `chacras`; `karma` → `carma`; `consciencia` → `consciência`. Não fundir conceitos diferentes, como transmutação e transfiguração. As facetas dos textos antigos também são normalizadas sem reescrever os textos ou apagar URLs de origem. URLs de filtro com rótulos antigos continuam compreendidas.

## Busca e páginas

80 entradas: 63 vídeos e 17 textos. Busca por título, descrição, corpo textual, participante e temas; fala pesquisável somente quando há transcrição revisada. Filtros por formato, categoria, tema, participante, cobertura e intervalo de datas. Data escolhida também rege a ordenação. Sem JavaScript ou com falha do índice, o catálogo estático completo continua acessível.

Todas as 63 páginas mostram a transcrição saneada, com tempos clicáveis e aviso de revisão editorial pendente. O artigo futuro tem campo próprio, sem produzir artigo fictício ou apresentar o resumo como transcrição. O player carrega sem iniciar reprodução automaticamente; interação temporal mantém o comportamento já implementado.

## SEO e descoberta por LLMs

HTML sem dependência de renderização JavaScript para o conteúdo; uma URL e canonical por vídeo; título/meta description diferenciados por publicação; Open Graph, breadcrumbs, `VideoObject`, duração, data pública, miniatura, `embedUrl` e `SeekToAction`. Não inventar `contentUrl`, horários exatos, capítulos ou falas ausentes. A precisão das datas é de um dia, conforme a fonte, não de um horário de upload.

Sitemap inclui as páginas. `site/llms.txt` oferece índice de navegação com escopo, proveniência, datas, temas e cobertura de transcrição; não é um dump de transcrições nem padrão obrigatório dos LLMs. Não garante indexação, citação por IA ou rich results. A prévia mantém **noindex/nofollow e robots.txt Disallow**. Produção/indexação seguem pendentes de aprovação específica.

## Coleta e revisão das transcrições

As62fontes faltantes foram obtidas no painel público moderno doYouTube em27/12/2026, sem credenciais, download de áudio/vídeo ou contorno de proteção. O endpoint antigo havia retornadoHTTP400; isso não significava ausência de legendas. Consulta sequencial e limitada, sem tentativas de contornar401/403/429.

Leitura integral e revisão contextual de nomes/nicknames, referências pessoais nas respostas e dados sensíveis, conservando perguntas. Brutos e listas de identificadores fora doGit; comparações dehash/cobertura/identificadores e igualdade das projeções com fonte/índice/HTML. Os62novos textos entram já saneados. O piloto foi preservado, exceto pela posterior correção delimitada da grafia institucional, descrita em [TRANSCRICOES-NOME](TRANSCRICOES-NOME.md), sem alterar tempos ou demais conteúdos.

Inícios fornecidos peloYouTube, precisão de um segundo; fins derivados do próximo início; último fim estimado até8s e limitado à duração. Não equivalem a uma exportaçãoSRToriginal nem a alinhamento conferido integralmente comáudio. Dois trechos no mesmo segundo recebem âncoras distintas sem alterar os tempos. Detalhes de revisão são exibidos por página.

Persistem possíveis erros da legenda automática. Confirmação editorial, grafias não identificadas e revisão filosófica continuam com oPresidium. A autorização de publicação técnica não é registrada como essa revisão editorial.

## Verificação

Comandos atuais: `node tools/build.mjs`; `node tools/check.mjs`; `node tools/check-seo.mjs`; `node tools/check-ingresso.mjs`; `node tools/check-library.mjs`; `node tools/check-library-2026.mjs`; `node tools/check-youtube.mjs`. Navegação: `tools/browser-library-2026-check.mjs` (player de teste, não comprova reprodução externa), seguido de teste público após publicação da prévia. Não confundir validação estrutural, testes de interface e reprodução real no YouTube.

Padronização nominal posterior: ver [grafia institucional e exceções](TRANSCRICOES-NOME.md). Conferir também `node tools/check-transcript-projections.mjs` depois de gerar o acervo.
