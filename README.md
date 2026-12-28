## Lembretes e conta

O frontend está em `account/`; leia [contrato e comandos atuais](docs/FRONTEND-BFF.md). O cadastro real permanece indisponível até a homologação do BFF.

## Organização dos repositórios (27/12/2026)

- Fonte pública/frontend: [rosacruzaurea](https://github.com/rosacruzaurea/rosacruzaurea).
- Staging: [rosacruzaurea-staging](https://github.com/rosacruzaurea/rosacruzaurea-staging), somente artefatos gerados/noindex.
- API e serviços: `rosacruzaurea/rosacruzaurea-bff`, privado. Separação de funcionalidades em preparação, não backend de produção.
- Build de staging: `PREVIEW_BASE_URL=https://rosacruzaurea.github.io/rosacruzaurea-staging node tools/build.mjs`, em worktree do commit exato; publicar somente `site/`.
- Nenhuma mudança de DNS oficial nesta preparação. [Estado vigente](docs/ESTADO-ATUAL.md).

# Rosacruz Áurea · site estático

[Estado atual: PR #8, biblioteca de 2026 em revisão](docs/ESTADO-ATUAL.md).
[Biblioteca de 2026: inventário, temas, SEO e pendências de transcrição](docs/BIBLIOTECA-2026.md).
[Histórico do piloto e revisão de privacidade](docs/BIBLIOTECA-PILOTO.md).
[Plano v3 e histórico das decisões](docs/BIBLIOTECA-PLANO.md).

[Ingresso: destino e limites do cadastro](docs/INGRESSO.md).

## Revisão visual e SEO · 23/12/2026

[Estado, fontes editáveis, verificações e limites](docs/REVISAO-VISUAL.md). Relatório histórico da composição visual. A versão atual tem 244 páginas ativas, incluindo a [Biblioteca de Serviços e Conferências](docs/BIBLIOTECA-SERVICOS.md) por URL direta, sem link no menu.

Versão de revisão do site institucional em **HTML, CSS e JavaScript puros**. Sem WordPress, framework, banco ou dependências de runtime para o site. Os players oficiais do YouTube são a integração externa autorizada; o carregamento pode conectar o navegador ao provedor.

## Abrir a versão

O site pronto está em [`site/`](site/). Pode ser servido por qualquer servidor de arquivos estáticos. **Não é necessário instalar dependências nem executar build para visualizar os arquivos já gerados.**

Preview local opcional, com Node.js 22 ou mais recente:

```sh
node tools/serve.mjs
```

Abra `http://127.0.0.1:4173/`. O servidor escuta exclusivamente em loopback. Encerre com Ctrl+C. Ele serve somente `site/`, não conteúdo-fonte, histórico Git ou documentação. `PORT=4174 node tools/serve.mjs` troca a porta.

## Conteúdo desta versão

- Home com três destaques, apresentação da Escola, programação e últimas palestras.
- Sobre, Carta Aberta, palestras ao vivo e privacidade; Ingresso leva ao cadastro oficial externo da versão de revisão.
- Biblioteca com **17 artigos completos e 63 vídeos publicados em 2026**, todos com página própria e player. Uma transcrição revisada permite busca temporal; 62 ainda estão pendentes.
- Diretório com **24 unidades**, seções de endereço, contato e horários e filtros por cidade/estado.
- Páginas de categoria e estado, preservando esses caminhos do site original. Ao todo, **244 páginas ativas e 25 encaminhamentos HTML**.
- Menu móvel, carrossel manual, navegação por teclado, busca sem distinção de acentos e estados vazios.

O inventário anual de vídeos foi conferido em **27/12/2026** e está em [content/library-coverage.json](content/library-coverage.json). A coleta inicial do restante do site foi feita em **19/10/2026**; as imagens de abertura foram recuperadas da auditoria de 18/10/2026. A lista de origem e hashes está em [docs/source-manifest.json](docs/source-manifest.json), e as rotas em [docs/routes.json](docs/routes.json).

Prévias históricas de outubro: [desktop](docs/previews/desktop.png), [celular](docs/previews/mobile.png), [biblioteca no celular](docs/previews/library-mobile.png), [biblioteca completa](docs/previews/library-desktop.png) e [endereços](docs/previews/addresses-desktop.png). [Descrição inicial de PR e galeria](docs/PULL_REQUEST.md), preservada como histórico; consultar o estado atual acima para a revisão vigente.

## Editar e verificar

- Textos visíveis: content/visual/. Dados estruturados: [`content/site.json`](content/site.json).
- Estrutura e templates: [`tools/build.mjs`](tools/build.mjs).
- Estilos: [`site/assets/styles.css`](site/assets/styles.css).
- Comportamento: [`site/assets/app.js`](site/assets/app.js).

```sh
node tools/build.mjs
node tools/check.mjs
node tools/check-seo.mjs
node tools/check-library.mjs
node tools/check-library-2026.mjs
node tools/check-youtube.mjs
node tools/check-ingresso.mjs
```

O gerador usa somente bibliotecas nativas do Node e não consulta serviços externos. Ele atualiza o HTML versionado. Nenhum comando instala pacote, publica ou faz push. Ao excluir uma rota do conteúdo, também revisar o arquivo HTML antigo: o gerador intencionalmente não apaga arquivos.

Os testes opcionais de navegador em `tools/browser-check.mjs` usam uma instalação **já existente** de Playwright e um Chrome/CDP autorizado. Variáveis: `PLAYWRIGHT_MODULE` (caminho absoluto para o módulo) e `CDP_URL`. A execução usa uma origem sintética interceptada integralmente, com os arquivos locais entregues em memória; não acessa os serviços do site original. Não é teste de deploy.

## O que não está migrado

- **Cadastros e RD Station:** links explícitos ao canal oficial. Não existe formulário local fingindo envio ou confirmação.
- **Vídeos e mapas:** links externos acionados pelo visitante. Leaflet local, mapa de ruas sob demanda e geolocalização opcional com processamento local.
- **Busca WordPress, área restrita e integrações internas:** não reproduzidas; busca local por acervo.
- Conteúdo e identidade foram reproduzidos para revisão, **não homologados editorialmente**. Atribuições de citações do carrossel original não foram reutilizadas por falta de confirmação. Tipografia usa fontes do sistema. A estética é uma reconstrução, não reprodução pixel a pixel.
- Datas e contatos refletem a fonte pública, não confirmação junto às unidades. Atualizar a programação e confirmar horários antes de publicar.

## Publicação e segurança

Prévia de revisão com `noindex/nofollow`; isso não fornece controle de acesso. O diretório `site/` é o único artefato da prévia. Não subir a raiz do projeto como site.

`site/_headers` contém sugestões de headers para hospedagens compatíveis. Esse arquivo **não é aplicado automaticamente em todos os provedores**, inclusive não comprova configuração de headers no GitHub Pages. A CSP também está no HTML; `frame-ancestors` exige header HTTP e está apenas em `_headers`/servidor de preview. A configuração efetiva deve ser verificada após a escolha de hospedagem.

O Pages usa a branch de prévia. Antes do envio, inspecionar o repositório de destino, instruções e integrações; branches podem disparar automações externas. Envio para branch não autoriza merge, DNS ou publicação. Ver [docs/PROJETO.md](docs/PROJETO.md) e [docs/VERIFICACAO.md](docs/VERIFICACAO.md).

## Direitos

Textos, marca e imagens pertencem a seus respectivos titulares e foram obtidos das páginas oficiais para este projeto de reconstrução. Este repositório não concede licença de reutilização do acervo a terceiros. A organização deve validar conteúdo, atribuições e direitos antes de publicação.
