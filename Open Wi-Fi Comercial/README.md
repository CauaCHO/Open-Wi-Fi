# Open Wi-Fi Comercial

Linha destinada à monetização de hotspots: venda de acesso, planos, Pix/Mercado Pago, códigos, clientes e gestão dos estabelecimentos. Mantém a base Cloudflare Workers, D1, R2 e a integração MikroTik.

## Arquivo anterior à separação

Esta pasta preserva os **44 pacotes anteriores** existentes na pasta oficial `OpenWifi/Versões`, incluindo as candidatas SmartNet que ainda faziam parte da mesma linha. Os nomes dos pacotes e seus conteúdos originais foram mantidos; a nova linha científica fica em [Open Wi-Fi SmartNet](../Open%20Wi-Fi%20SmartNet/).

- [`archives/`](archives/): ZIPs originais e [hashes SHA-256](archives/SHA256SUMS.txt).
- [`versions/`](versions/): os 44 pacotes descompactados, respeitando a estrutura original de cada versão.
- [`docs/`](docs/): propostas, relatórios e documentos históricos do projeto.

A base mais recente neste arquivo é a [v2.0.0 RC.3](versions/open-wifi-v2.0.0-rc.3-smartnet/), cuja publicação no Worker comercial foi confirmada em 6 de novembro de 2026. Esse registro descreve a publicação daquela data, não uma verificação contínua do ambiente. As migrações 0016, 0017 e 0018 foram aplicadas naquela publicação; o agente instalado na RB não foi substituído por ela.

## Uso das versões

Leia o README e o relatório dentro do pacote escolhido. Arquivos antigos podem exigir dependências, variáveis e migrações diferentes. Os relatórios internos são registros da época de cada versão; por isso alguns descrevem uma candidata como ainda não publicada.

A linha científica não deve reutilizar o Worker, o D1 ou as credenciais comerciais de produção. Essa organização mantém o histórico Git, mas não efetua implantação, migração nem atualização de equipamentos.
