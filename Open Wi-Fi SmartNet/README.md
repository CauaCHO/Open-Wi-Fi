# Open Wi-Fi SmartNet

Edição de iniciação científica **0.3.0-research**, derivada da base v2.0.0 RC.3. O histórico anterior está em `../Open Wi-Fi Comercial`.

## Layout v0.3.0

Organização inspirada nas telas de administração ZTE fornecidas pelo usuário: cabeçalho compacto com marca e horário, usuário/logout/idiomas à direita, barra horizontal destacada, menus laterais contextuais e tabelas em seções expansíveis. Tema claro e escuro preservados. A Home mostra o caminho lógico WAN → gateway → rede local e a lista de dispositivos; os 12 módulos permanecem no submenu SmartNet. Topologia reúne gateway, APs e dispositivos; Gerenciamento apresenta informações do equipamento e sistema em tabelas.

As relações exibidas vêm do inventário. WLAN/LAN não são classificados sem fonte adequada; RSSI, SSID, banda, firewall e informações de rádio não são inventados. O portal gratuito e o gerador mantêm os fluxos da v0.2.0.

Validação da v0.3.0: `npm run check` aprovado, incluindo o bundle compilado e o fluxo de acesso gratuito com SQLite. Painel publicado conferido com login em 1366×850 e 390×844, sem transbordamento horizontal da página ou erros no console; navegação contextual, 12 módulos, temas e português/inglês verificados. Deploy: `7afdb18e-0551-4033-8702-09170f31d86e` (28/11/2026). Nenhuma migração nova nesta versão.

## Painel

Cabeçalho Open Wi-Fi com data/hora do computador e fuso, usuário, saída, português/inglês e tema claro/escuro. A navegação horizontal reúne Home, Topologia, Internet, Rede Local e Gerenciamento e diagnóstico. O rodapé identifica a edição e a versão.

Tema, idioma, tamanho de fonte e redução de movimento são persistidos por conta no backend. Há navegação por teclado, foco visível, formulários rotulados e estados de erro/ausência de dados.

A Home apresenta os 12 módulos com os estados fornecidos pelo motor. Topologia mostra vínculos cadastrados entre gateway e AP, sem inventar conexões físicas. Links de administração abrem outra guia e exigem rede local ou VPN: não criam acesso remoto nem túnel. Internet apresenta telemetria e uma medição HTTPS navegador→Worker, não um teste de velocidade da WAN.

## Separação

O entrypoint `src/research-worker.js` permite apenas APIs de pesquisa, rede e autenticação. Rotas de pagamentos, Mercado Pago, planos e portal comercial ficam indisponíveis. O núcleo e as 18 migrações históricas foram preservados para compatibilidade; suas tabelas comerciais ainda existem nesta primeira separação. Não importar banco, tokens ou segredos de produção nesta edição.

O proprietário pode gerar em Gerenciamento e diagnóstico um script para RB de teste com HotSpot existente: Portal gratuito + agente ou Somente agente. O modo completo continua bloqueado nesta edição. O script é temporário e contém credencial. Não aplicar na RB comercial sem planejar a migração; o nome do HotSpot deve corresponder ao existente. A publicação web não executa o script na RB.

## Portal gratuito

Disponível em `/portal`, com aceite explícito dos termos e sessão de quatro horas (configurável por `RESEARCH_SESSION_HOURS`, entre 1 e 24). A API confere MAC/IP reportados por uma RB habilitada e com contato recente. O servidor gera o identificador do dispositivo e um token aleatório; armazena somente o hash do token e usa cookie HttpOnly/Secure. O aceite registra versão dos termos, horário e gateway. Repetir a solicitação não cria outra autorização ativa, e revogação não é revertida pelo visitante.

É acesso livre por dispositivo, não prova de identidade pessoal. MAC/IP podem ser imitados na rede local. Não há login social, coleta de nome/e-mail ou pagamento. O aceite de uso da rede não equivale a consentimento de pesquisa. São necessários isolamento de clientes e revisão operacional dos termos e retenção antes de um experimento com participantes.

A resposta informa autorização no servidor; não afirma que a RB aplicou a regra. O polling entrega os acessos somente ao gateway associado. A validação física em uma RB de teste permanece pendente.

## Correção da v0.2.0

A v0.1.0 travava antes do login por `ReferenceError: __name is not defined`: o empacotador inseria um auxiliar no cliente serializado. `keep_names = false` elimina essa dependência. O teste `validate-bundle.mjs` passa a verificar o JavaScript do painel e do portal **após** a compilação. Verificados no navegador publicado: relógio, formulário de login, alternância de tema, idioma e portal com termos. Validados com SQLite: aceite, origem, MAC/IP, cookie, repetição, entrega via polling, revogação e gateway offline. Migração científica `0019_research_free_access.sql` aplicada ao D1 independente.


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

Publicado em https://openwifi-smartnet-research.cauaholiveira06.workers.dev/admin com Worker, D1 e bucket próprios. As 19 migrações foram aplicadas ao D1 científico. Segredos independentes foram cadastrados diretamente no Cloudflare e não fazem parte deste repositório. Health, login, preferências, listagem de RBs e bloqueio de acesso sem sessão foram verificados após o deploy. O ambiente começa sem RBs cadastradas. Nunca use o banco comercial nesta configuração.

Deploy inicial: `21c32bc1-5ab1-4402-8c74-180081a23f64` (28/11/2026 UTC). Para novas publicações autorizadas deste ambiente: `npm ci` e `npm run deploy`.

Configuração baseada na [documentação do Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/). Mantida a data de compatibilidade da base para evitar mudanças incidentais do runtime.

## Limites científicos

Os 12 módulos têm apresentação e análise disponíveis conforme a telemetria existente; não são 12 otimizações comprovadas em operação. Continuam pendentes validação física do agente/filas, fonte autorizada de rádio dos ZTE, múltiplas RBs para SmartCluster e avaliação experimental comparativa. Sem dados, o painel informa indisponibilidade. Otimização automática permanece desabilitada.
