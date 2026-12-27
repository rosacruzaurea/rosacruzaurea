# Frontend de conta e lembretes

InterfaceReact migrada doBFF; sem backend, banco ou dados privados neste diretório. [Arquitetura, contrato, build e limites](../docs/FRONTEND-BFF.md).

`npm ci --include=dev --ignore-scripts`; `npm run check`.

Testes usam dados sintéticos. O frontend não habilita formulários antes de confirmar o contrato daAPI. Não remover esse comportamento para demonstrar um cadastro fictício. Produção doBFF tem gates independentes.
