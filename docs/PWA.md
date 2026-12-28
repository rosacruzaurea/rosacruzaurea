# PWA de todo o site

Todas as páginas de conteúdo compartilham `lembretes/manifest.webmanifest`. `scope: ../` inclui a raiz desta aplicação, e `start_url: ../palestras-ao-vivo/` abre a agenda ao iniciar o app. Nome e ícones continuam Rosacruz Áurea. O manifesto mantém URL e `id: ./` para preservar a identidade anterior (o ID é resolvido contra a origem de start_url, não a pasta do manifesto). Navegadores decidem quando oferecer instalação e atualizar apps existentes; trocar a origem/domínio requer outra instalação. No host compartilhado de staging, esse ID legado não isola identidades de outros PWAs da mesma origem; não criar novos apps ali com o mesmo ID.

`tools/pwa.mjs` gera o cabeçalho comum e o worker raiz. `site/assets/pwa.js` registra somente a raiz da aplicação, relativa ao próprio script; não toma o domínio github.io inteiro. Lembretes mantém seu cabeçalho de conta e referencia o mesmo script. Redirecionamentos curtos levam às páginas instaláveis; o fallback offline não oferece outra instalação.

## Privacidade e compatibilidade

Worker único como fonte: `account/public/sw.js`, servido na raiz e mantido em `/lembretes/sw.js` para clientes anteriores. Novos registros usam a raiz. Registros legados/subscrições de push não são apagados automaticamente. A interface reconhece ambos os escopos exatos, reaproveita assinatura existente e revoga ambos ao desativar notificações. Não há pedido de permissão ao navegar ou instalar. A ativação de push continua exigindo gesto explícito e API homologada.

Cache contém somente fallback público, CSS do fallback e ícone. Nenhum HTML navegado, token, sessão, API ou dado de conta é armazenado pelo worker. API na raiz da origem ou sob a base, POST, terceiros e outras aplicações ficam fora da interceptação. Não há disponibilidade offline da biblioteca completa; sem rede aparece aviso genérico. Cliques de notificação continuam direcionados à conta com ID opaco validado, não para URLs vindas do payload.

## Verificação e manutenção

Executar `npm --prefix account run check`, gerar site e rodar `node tools/check-pwa.mjs`, `check-account.mjs`, `check-account-shell.mjs`, `check-footer-icons.mjs` e verificações de biblioteca. Conferir também URL real e instalação em dispositivo antes de afirmar comportamento físico. Root/subpath, manifest identity, worker legado, ausência de cache privado e autorização de push são contratos distintos.

Rollback de arquivos não remove automaticamente workers/apps instalados. Preservar o endpoint legado; se uma correção futura exigir aposentadoria, revisar assinaturas, escopos e uma atualização do worker antes de retirar arquivos. Nunca limpar todos os caches/registros da origem.
