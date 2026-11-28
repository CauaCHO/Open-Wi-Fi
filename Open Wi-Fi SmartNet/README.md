# Open Wi-Fi SmartNet

Edição de iniciação científica **0.1.0-research**, derivada da base v2.0.0 RC.3. O histórico anterior está em `../Open Wi-Fi Comercial`.

## Painel

Cabeçalho Open Wi-Fi com data/hora do computador e fuso, usuário, saída, português/inglês e tema claro/escuro. A navegação horizontal reúne Home, Topologia, Internet, Rede Local e Gerenciamento e diagnóstico. O rodapé identifica a edição e a versão.

Tema, idioma, tamanho de fonte e redução de movimento são persistidos por conta no backend. Há navegação por teclado, foco visível, formulários rotulados e estados de erro/ausência de dados.

A Home apresenta os 12 módulos com os estados fornecidos pelo motor. Topologia mostra vínculos cadastrados entre gateway e AP, sem inventar conexões físicas. Links de administração abrem outra guia e exigem rede local ou VPN: não criam acesso remoto nem túnel. Internet apresenta telemetria e uma medição HTTPS navegador→Worker, não um teste de velocidade da WAN.

## Separação

O entrypoint `src/research-worker.js` permite apenas APIs de pesquisa, rede e autenticação. Rotas de pagamentos, Mercado Pago, planos e portal comercial ficam indisponíveis. O núcleo e as 18 migrações históricas foram preservados para compatibilidade; suas tabelas comerciais ainda existem nesta primeira separação. Não importar banco, tokens ou segredos de produção nesta edição.

Os geradores históricos permanecem no núcleo. Uma instalação completa de HotSpot depende do portal comercial, ausente nesta edição; não usar instalação completa científica em uma RB. O fluxo de provisionamento científico dedicado e a remoção física do código legado serão etapas posteriores.

## Executar localmente

```sh
npm ci
npm run db:migrate:local
npm run dev
```

Crie `.dev.vars` local, ignorado pelo Git, com `ADMIN_PASSWORD` e `ADMIN_SESSION_SECRET` próprios, longos e aleatórios. Usuário inicial: `admin`. Nunca envie esses valores ao repositório. Abra o endereço local mostrado pelo Wrangler.

## Validação

```sh
npm run check
npm run validate:migrations
```

Os testes locais verificam rotas, autenticação, sintaxe do painel, contratos herdados, motor SmartNet e migrações SQLite. Não equivalem à validação em RB, AP ou D1 remoto. Os scripts históricos de portal/dashboard verificam o núcleo comercial preservado, não este novo painel.

## Publicação independente

Esta entrega não publica no Cloudflare. Configure um Worker `openwifi-smartnet-research`, D1 e bucket próprios. Substitua o ID fictício do D1 e o `OPENWIFI_BASE_URL` local em `wrangler.toml`, cadastre segredos novos e aplique as migrações no banco científico. `npm run deploy` recusa a configuração inicial incompleta. Nunca use o banco comercial para esta etapa.

Configuração baseada na [documentação do Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/). Mantida a data de compatibilidade da base para evitar mudanças incidentais do runtime.

## Limites científicos

Os 12 módulos têm apresentação e análise disponíveis conforme a telemetria existente; não são 12 otimizações comprovadas em operação. Continuam pendentes validação física do agente/filas, fonte autorizada de rádio dos ZTE, múltiplas RBs para SmartCluster e avaliação experimental comparativa. Sem dados, o painel informa indisponibilidade. Otimização automática permanece desabilitada.
