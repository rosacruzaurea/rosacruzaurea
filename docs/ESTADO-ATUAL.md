# Incremento em revisão: PWA global e segurança

[PWA](PWA.md) disponível em todas as páginas, com início em Palestras ao vivo; [segurança](SEGURANCA-FRONTEND.md), CSP compatível com Turnstile, fetch sem redirect e prazo limitado, cadastro novo com mínimo15. Sem merge, DNS ou API real.

# PWA de todo o site: candidato de revisão

Manifesto único com abertura em Palestras ao vivo, escopo da raiz da aplicação e worker público sem cache de API/HTML autenticado. Compatibilidade de inscrições anteriores preservada. [Contrato e testes](PWA.md). Alteração em revisão no PR #9/staging; sem merge, domínio, backend ou autenticação real liberados. Testes e resultado de publicação registrados no PR; instalação física ainda precisa de conferência.

## Estado anterior preservado

# Estado atual

27/12/2026. Fonte pública `rosacruzaurea/rosacruzaurea`. PR #8 integrado; separação frontend/BFF em revisão no PR #9, sem merge dessa etapa.

## Nome do app e grafia nas transcrições

Nome de instalação unificado como Rosacruz Áurea em name/short_name do manifesto e metadados Apple/application-name, sem mudar identidade ou escopo. Revisão nominal das 63 transcrições: 271 ocorrências corrigidas em 55 vídeos; 275 segmentos afetados, com todos os tempos, demais campos e marcadores de privacidade preservados. As três frases inicialmente reservadas receberam confirmação editorial pontual do nome e também foram corrigidas; não há pendência nominal nessa lista. [Escopo e pendências](TRANSCRICOES-NOME.md). Esta etapa não é aprovação editorial integral nem teste de instalação física. A revisão pública detectou re-render redundante da busca no change/blur, que removia o link sob o primeiro clique. Renderização agora preservada quando os filtros não mudam; submit/reset/histórico mantêm atualização explícita. Regressão: `node tools/check-library-ui-stability.mjs`.

## Rodapé e ícone institucional

Crédito de desenvolvimento removido; copyright institucional 2027 nos dois modelos de rodapé. Iniciativas mantém seis links da descrição oficial, com Contos do Roseiral e Solarium. Facebook, Instagram, Twitter/X e TikTok foram retirados apenas dessa lista, pois já estão nos ícones sociais, que permanecem inalterados. Licenças de terceiros e datas editoriais preservadas. Ícones PWA/favicon/Apple Touch/notificações usam derivados da logo já existente no site, sem mudar identidade/escopo da instalação. 46 testes da conta, tipos/build e auditoria de dependências sem avisos conhecidos; verificações do site/rodapés e PNGs registradas no PR. Rodapés de Lembretes e serviços conferidos visualmente em desktop e mobile emulado após a retirada das duplicações; instalação real do PWA ainda não testada. [Fontes e verificação](RODAPE-ICONE.md).

## Biblioteca publicada

63 publicações longas de 2026 com páginas próprias, players oficiais, descrições, temas em minúsculas e transcrições revisadas para privacidade. As 62 fontes novas foram lidas integralmente e saneadas antes do primeiro commit; piloto preservado. Identificadores de espectadores omitidos, perguntas mantidas. Revisão editorial pendente do Presidium; não houve cotejo integral com áudio.

Há republicações de gravações anteriores e seis datas de realização desconhecidas. Data de publicação não foi apresentada como data da palestra quando desconhecida. [Inventário/proveniência](BIBLIOTECA-2026.md).

17 textos, 270 serviços e 58 coleções preservados. Sem exportação SRT/VTT ou botão de download; HTML e índice público permanecem copiáveis. Palestras ao vivo leva à agenda; antiga página intermediária removida. Ingresso mantém o formulário externo oficial.

PR #8 mergeado em `7a94b652bb18d76d4f3f995d12a24b56b5846f44`, mesma árvore do candidato `a891a4e`. Biblioteca publicada e conferida nos novos endereços. Artefatos da etapa de renomeação: principal `d23dd5c`, staging inicial `84769ff`; 138 arquivos HTTP/hash verificados. Lembretes posteriormente publicado no staging em `c0d2269`, a partir do código `cc92b29`, Pages 52063584566 aprovado e 83 arquivos HTTP/hash conferidos; API ausente (404), conforme comportamento de indisponibilidade testado.

## Correção de preenchimento da prévia

Sem API, os campos agora permitem digitação de dados fictícios; somente o envio permanece bloqueado, tanto no botão quanto no handler. Avisos e títulos identificam a prévia, sem prometer login/cadastro. Autocomplete desligado nessa condição. 45 testes passaram, incluindo digitação, troca de modo, Enter e submissão programática sem POST; bundle/DOM/HTTP, menu/rodapé e biblioteca preservados. Não houve alteração no BFF ou publicação da API. Revisão visual segue pendente de navegador disponível.

## Incremento: formulário, sessão e exclusão

Cadastro/login visíveis como prévia editável quando a API estiver indisponível; envio bloqueado no botão e no handler, com aviso para não usar dados reais. Durante a consulta de sessão não há formulário; uma sessão confirmada mostra “Já logado como …”, preferências e Excluir conta. Confirmação de exclusão exige senha e aceite explícito, sem token/identidade em localStorage. BFF atualizado em seu PR, sem deploy ou remoção dos gates de produção. 40 testes do frontend passaram, além de tipos/build, DOM do bundle, HTTP local e regressões de menu/rodapé em login, conta autenticada e confirmação. BFF `4033e76`, CI 52092844602 aprovada: 47 unitários e 42 integrações, incluindo cascatas, revogação e isolamento. Sem teste com contas reais.

## Simulação adicional sem banco

UI específica para contrato `authMode:demo`, email fictício `@example.test` e cookie emitido pela API. Sem senha, identidade real ou autorização privada. 44 testes do frontend e bundle aprovados; BFF com 55 unitários e jornada HTTP/workerd sem banco. Simulador backend separado e local, não publicado online. No staging sem API os campos aceitam preenchimento fictício, mas o envio continua desativado. Ver [fronteira e limites](FRONTEND-BFF.md).

## Ajuste de estrutura: Lembretes

Lembretes agora usa os mesmos fragmentos e assets de menu/rodapé da agenda, fora da raiz React. Um único `main`, CSS restrito à conta e ausência de rodapé/marca duplicados. Estrutura presente sem JavaScript e preservada nos estados de erro da API, login e confirmação. 33 testes da conta, regressões do bundle/DOM/HTTP, 245 páginas e testes da biblioteca passaram. Nova revisão visual continua indisponível por falta de navegador/CDP; não foi alterada a sandbox. Aplicação `fab3e71`, artefato staging `4c4f80e`, Pages 52091595740 aprovado: 18 páginas, destinos locais do menu/rodapé e recursos comparados por HTTP/hash. PR #9 atualizado, sem merge.

## Repositórios e interface

- Frontend: https://github.com/rosacruzaurea/rosacruzaurea . PR #9 reúne preparação dos caminhos e migração da conta para `account/`.
- Staging: https://rosacruzaurea.github.io/rosacruzaurea-staging/ . Apenas artefato, não uma segunda fonte de conteúdo.
- Prévia principal: https://rosacruzaurea.github.io/rosacruzaurea/ . Biblioteca integrada; nova conta é revisada primeiro no staging.
- BFF privado: `rosacruzaurea-bff`, PR #5 baseado no incremento ainda aberto do PR #2. Sem merge/deploy do backend.

A agenda agora possui chamada para `/lembretes/`. O frontend usa apenas `/api/` na mesma origem HTTPS, com contrato de configuração e recusa explícita de cadastro quando indisponível. GitHub Pages não executa essa API. Separação, testes e limites em [FRONTEND-BFF](FRONTEND-BFF.md).

## Verificação da separação inicial (histórico)

33 testes da interface, tipos, bundle, execução DOM do bundle real e respostas HTTP do servidor local passaram. Gerador verifica hash das fontes do bundle. 245 páginas, 9161 referências locais, 116 URLs no sitemap, 18 grupos de testes da biblioteca e 63 VideoObjects/links LLM validados. Conta excluída do sitemap. Bibliotecas de terceiros distribuídas com seus avisos de licença.

Chrome/CDP indisponível nesta rodada: testes DOM não comprovam layout, reprodução real, instalação PWA ou recebimento em dispositivo. Resultados visuais antigos não certificam o novo candidato. Auditoria de dependências sem avisos conhecidos no momento da consulta, não uma certificação independente.

## Pendências e condição de retomada

1. Revisão editorial do acervo pelo Presidium.
2. Candidato do PR #9 publicado e conferido no staging; aguarda revisão humana. Conta real ainda não disponível.
3. Revisar PRs frontend/BFF e a dependência do PR #2. Não confundir teste local/CI com homologação externa.
4. Escolher/provisionar ambiente autenticado Cloudflare, banco/Hyperdrive, email e Turnstile/VAPID; conciliar calendário e cumprir os critérios de segurança/governança do BFF antes de coletar dados reais. Produção permanece bloqueada.
5. Somente após homologação e autorização específica, preparar corte do domínio institucional. Nenhum DNS/CNAME ou produção WordPress foi alterado; prévias continuam noindex.

[Estado anterior integral](historico/ESTADO-2026-12-27-antes-lembretes.md), preservado como histórico, não como instrução para repetir merge/renomes.
