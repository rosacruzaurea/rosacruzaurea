# Frontend e API: segurança do candidato

28/12/2026. Mudanças em revisão, sem liberação de cadastro real.

CSP HTTP de assets contém a base comum (object-src/base-uri/frame-ancestors). Cada HTML gerado acrescenta CSP meta restritiva específica; conta permite Turnstile, páginas de vídeos permitem somente o player aprovado e demais páginas não herdam esses terceiros. Políticas simultâneas se intersectam: não recolocar a antiga CSP global de script/frame, que bloqueava o Turnstile. frame-ancestors precisa do HTTP. No GitHub Pages, _headers não configura cabeçalhos; Cloudflare deve ser testado no hostname efetivo. Respostas do BFF têm sua política própria, não dependem de _headers.

Fetch de conta usa mesma origem, cookies, no-store, redirecionamento recusado e deadline de 15s combinado ao cancelamento da interface. Sem retentativa automática de mutações. Erros de HTML/desafio não viram login fictício. Novo cadastro: 15–128 caracteres; login legado mantém mínimo 12. Sem tokens em localStorage.

Manifesto/worker global: docs/PWA.md. Nenhum HTML autenticado/API é persistido; conta e API recebem no-store na configuração de assets. CSP e headers reais, Turnstile e instalação física continuam exigindo homologação; estes arquivos não ativam serviços no painel.

Painel: configurar assets estáticos + rota /api, regras WAF/rate limiting de escopo estreito, segredos/bindings/quotas do BFF, Turnstile real, banco/Hyperdrive, email e alertas. Não bloquear indiscriminadamente robôs da biblioteca; não usar um Skip geral para API. Backend privado documenta requisitos completos em docs/ANTIBOT.md. Sem merge ou DNS por esta alteração.
