# Separação frontend/BFF e Lembretes

## Estado e fronteira

A interface de conta foi migrada do candidato privado `rosacruzaurea-bff@2078acf` para `account/`. Não foram copiados calendário editorial, banco, emails, `.env`, chaves ou dados de usuários. Testes de calendário usam eventos fictícios. Código original e testes permanecem recuperáveis no histórico; a origem da migração é registrada, sem atribuir autoria humana não consentida.

- Público: páginas institucionais estáticas, biblioteca e frontend de conta em `/lembretes/`.
- Privado: Worker, autenticação Better Auth/PostgreSQL, envio de email, preferências/fila/calendário no BFF.
- Staging: artefato do mesmo commit, base própria, semCNAME/noindex. Não é outra fonte de conteúdo.

## Contrato de acesso

A separação de repositórios não exige origens web distintas. O frontend usa somente `/api/` na **mesma origem HTTPS**. A futura hospedagem deverá rotear essa área para o BFF; GitHub Pages sozinho não executa a API. Não há CORS aberto, endpoint configurável pelo visitante ou token em localStorage. Não colocar secrets em variáveisVITE.

`GET /api/config` deve responder JSON com `apiVersion:1` e `authEnabled:true`. Sem esse contrato, a tela mostra cadastro/login como prévia editável para dados fictícios, mantém envio desativado (botão e handler), informa indisponibilidade e não monta Turnstile. Enquanto consulta disponibilidade e sessão, mantém o estado de carregamento, sem assumir usuário anônimo. HTTP200 de fallbackHTML não é API funcional. Este sinal não é autorização do usuário nem prova de disponibilidade do banco: todas as operações continuam validadas no servidor.

Autenticação reutiliza o fluxo anterior: confirmação de email, login por senha, cookiesHttpOnly/SameSite/Secure emHTTPS, Originexato, limites e validação de dados. A confirmação usa `/lembretes/?confirmar-email#token=...`, limpa o fragmento do histórico imediatamente e exige clique. Preferências e ativação por dispositivo permanecem desligadas por padrão. Conta não comprova filiação.

Service worker ampliado para a raiz da aplicação; somente fallback/ícones públicos em cache. PWA abre Palestras ao vivo; identidade e compatibilidade anteriores preservadas, conforme [PWA](PWA.md). API, navegações autenticadas e dados da conta nunca são persistidos no cache. Textos de notificações permanecem genéricos. Nenhuma cópia do calendário privado é incluída no bundle.

## Desenvolvimento e build

1. `npm --prefix account ci --include=dev --ignore-scripts`.
2. `npm --prefix account run check` (tipos, testes, build com hash das fontes).
3. `node tools/build.mjs`, `node tools/check-account.mjs` e verificações do site. O gerador recusa frontend desatualizado.
4. Para staging, usar worktree doSHA exato e `PREVIEW_BASE_URL=https://rosacruzaurea.github.io/rosacruzaurea-staging node tools/build.mjs`. Publicar só `site/`. O teste `check-account` rejeita bundles antigos sobrando em `site/lembretes/assets/`; revisar e retirar somente os arquivos gerados que foram substituídos, nunca apagar outros assets por conveniência.

Os contratos públicos de`account/shared/` são a projeção versionada dos schemas do BFF. Nesta migração, igualdade conferida porhash; mudanças futuras de contrato exigem revisão nos dois repositórios e testes, não cópia de dados operacionais.

Desenvolvimento combinado: BFF local na porta8787 com`APP_ORIGIN=http://localhost:5173`; Vite emlocalhost5173 encaminha `/api` para o Worker. É uma configuração de teste local, não um modo permitido na Internet. A integraçãoHTTP do BFF também pode rodar isoladamente comAPP_ORIGIN8787, como naCI.

## Liberação pendente

O BFF continua deliberadamente bloqueado em produção. A CLI consultada nesta etapa não tem autenticação Cloudflare configurada. Antes de coletar dados reais: escolher/provisionar conta, PostgreSQL/Hyperdrive semcache, email/Turnstile/VAPID, homologação isolada, recuperação/exclusão de conta, governança de dados e revisão técnica humana. Nenhum fornecedor foi contratado nem envio real realizado.

A agenda editorial do BFF ainda exige conciliação; não confundir a programação pública de palestras (retorno02/02/2027, terças20hBrasília) com ativação da fila de lembretes. A opção “Palestras e outros eventos” usa a preferência existente `events` e a política `other`; não cria uma nova inscrição nem ativa registros do calendário. As palestras públicas ainda precisam de cadastro/curadoria no calendário do BFF. Avisos ao público serão opcionais, mas não estão sendo enviados. O email serve atualmente para cadastro/confirmar acesso, não há boletim de lembretes por email implementado.

GitHubPages não aplica`_headers`. Na hospedagem futura, configurar e verificar CSP efetiva da conta (CloudflareTurnstile) e headers no-store das APIs, sem relaxar a CSP das páginas institucionais. A tela HTML já tem política própria; isso não certifica os headers do provedor final.

## Verificação e limites

Frontend:33 testes unitários/interação, tipos/build e HTMLintegrado. BFF:testes de autenticação/validação e Worker, maisCI de integração identificada noPR. Auditorias de lockfiles sem avisos conhecidos após atualização. Não é auditoria independente.

Chrome/CDP indisponível na nova rodada: testesDOM não comprovam layout, dispositivo real, instalaçãoPWA ou entrega física deemail/push. A ausência de backend no staging é uma indisponibilidade explícita, não um cadastro simulado.

## Estrutura visual de Lembretes

A página reutiliza `render()` e os mesmos fragmentos, CSS e JavaScript de menu/rodapé das páginas institucionais. A raiz React fica dentro de um único `main`, sem marca/rodapé alternativos ou layout de aplicação em tela inteira. O shell existe no HTML, inclusive sem JavaScript e quando a API está indisponível. Os estilos da conta estão limitados a `.rc-account`; não podem modificar o cabeçalho/rodapé.

Regressões: `node tools/check-account.mjs` compara os fragmentos com a agenda, confere menu/Escape, CSS isolado e falha fechada; `node tools/check-account-shell.mjs` verifica login, conta autenticada e confirmação com API sintética. São provas DOM/HTTP, não revisão visual nem homologação do backend.

## Sessão reconhecida e exclusão

A sessão é validada por `/api/me`, com cookie HttpOnly/SameSite e Secure em HTTPS; não há token ou identidade persistidos em localStorage. Com sessão válida, cadastro/login desaparecem e a tela informa “Já logado como …”, mantendo as preferências e a opção Excluir conta. Uma resposta indisponível não vira login válido nem autoriza envio.

Excluir conta abre confirmação com senha atual e aceite explícito. O BFF só aceita POST da mesma origem, sessão verificada e payload sem seletor de alvo; a biblioteca valida a senha. A interface aguarda sucesso real, limpa a senha após tentativa e mantém a conta em erro. Revogação/cascatas e isolamento são testados no PR do BFF. Staging estático não executa exclusão nem cadastro real.

## Simulação sem banco (não é autenticação real)

O contrato opcional `authMode:demo` abre uma interface separada, com aviso permanente e somente emails fictícios `@example.test`, sem senha ou preferências privadas. POST `/api/demo/enter` faz a API emitir cookie HttpOnly; GET `/api/me` precisa responder `demo:true` para a tela reconhecer a sessão. Nenhum token é inventado ou gravado pelo JavaScript. Encerramento/exclusão simulados limpam apenas o cookie local, sem alegar exclusão de conta inexistente.

O BFF mantém esse simulador em entrypoint próprio, somente loopback por enquanto; o Worker real não o importa. Testes HTTP/workerd foram executados sem banco. Não há endpoint demo online: Pages sem API mostra a prévia editável, sem envio ou autenticação. Preparação de ambiente de homologação é dependência separada; produção, dados reais e gate do BFF permanecem intactos.
