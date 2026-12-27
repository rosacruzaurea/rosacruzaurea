# Rodapé institucional e ícone do PWA

O rodapé compartilhado está em `content/visual/footer.html`, com fallback equivalente em `tools/build.mjs`: copyright institucional 2027, sem bloco de crédito de desenvolvimento. Licenças e copyrights de bibliotecas/fontes de terceiros permanecem intactos, assim como datas editoriais das palestras.

Iniciativas inclui os dez links da descrição oficial referenciada em `content/footer-links.json`, incluindo Contos do Roseiral (YouTube) e Solarium (Instagram). O U+200B ao final do endereço LOGON foi removido. Os outros links sociais do rodapé são preservados; Instagram/TikTok da descrição são destinos distintos dos antigos, não substituídos silenciosamente. Alguns perfis sociais exigem login ou retornam erro de acesso; a URL foi confirmada na descrição, sem alegar validação do perfil nesses casos.

Ícones da conta derivam da logo existente em https://s.criacaostatic.cc/rosacruzaureas405hqj4/uploads/2020/10/logo_lectorium.png , usada no site institucional. Fonte original 150×150 preservada em `account/public/icons/rc-logo-source.png`. `account/scripts/build-icons.mjs` apenas dimensiona/acolchoa essa imagem para 180/192/512 px sobre branco, sem redesenhar o símbolo ou alegar resolução adicional. Manifesto, favicon, Apple Touch e notificações usam a mesma logo. Id, scope e start_url do PWA preservados. Cache público antigo apenas deste escopo é substituído; API/dados privados continuam fora do cache.

`node tools/check-footer-icons.mjs` verifica rodapés e dimensões/arquivos do manifesto. Testes unitários do SW verificam limpeza limitada e ausência de interceptação de API/POST. Instalação real no aparelho continua exigindo homologação; sistemas podem precisar atualizar/reinstalar uma instalação existente para trocar seu ícone.
