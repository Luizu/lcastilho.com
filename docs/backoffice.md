# Backoffice do portfólio

O painel é um aplicativo independente em `apps/backoffice`, dentro do monorepo. O site público permanece em `apps/web`, com build próprio. Os apps podem compartilhar schemas e utilitários; o site não contém as rotas, o login ou o bundle do painel. A instrumentação pública de cliques é a única integração de navegação.

## Teste local

Instale dependências na raiz com `pnpm install --frozen-lockfile`. Para validar a interface sem credenciais e sem escrita remota:

```sh
BACKOFFICE_LOCAL_DEMO=1 pnpm --filter @portfolio/backoffice exec next dev --port 3201 --hostname 127.0.0.1
```

Abra `http://127.0.0.1:3201`. A demonstração só atende em desenvolvimento local e trabalha com dados de exemplo, que não devem ser usados em produção.

## Antes de lançar

- Criar um projeto de deploy separado para `apps/backoffice` e manter o portfólio publicado com a raiz atual. Não colocar os segredos do painel no projeto público. Usar URLs e credenciais diferentes entre ensaio e produção.
- Configurar OAuth com origem e callback do painel. Usar o callback `/api/auth/callback/github` no domínio HTTPS canônico do painel e vincular o acesso ao ID numérico estável do proprietário. Validar que uma conta não permitida não lê nem altera dados; `noindex` não substitui autenticação.
- Configurar o armazenamento de rascunhos no repositório privado dedicado. Iniciar o repo privado com um primeiro commit (por exemplo, README), para que a branch tenha um HEAD. A instalação do GitHub App pode abranger os dois repos, mas cada token emitido pelo painel fica limitado ao repo daquela operação. Não colocar segredos em arquivos, logs ou variáveis `NEXT_PUBLIC_*`. Se a branch exigir revisão/PR, respeitar a regra; não habilitar bypass.
- Conferir se um commit que muda só `content/blog/*` dispara build do projeto público; a raiz do conteúdo fica fora de `apps/web`. Se o projeto ignora mudanças consideradas não relacionadas, ajustar sua configuração só antes do lançamento e com autorização.
- Configurar read-only do projeto **público** na Vercel para confirmar deploy por commit e, se disponível no plano, consultar métricas. Conferir cobertura e persistência da fonte de cliques; sem elas, o painel deve indicar indisponibilidade em vez de zero inventado.
- Habilitar tradução separadamente com a chave do provedor e confirmar que o provedor recebe os trechos só em ação explícita. Sem configuração, escrever e revisar manualmente continua funcionando.

### Variáveis por ambiente

| Uso                  | Variáveis                                                                                                                                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Login do painel      | `BACKOFFICE_ORIGIN` e `AUTH_URL` (mesma origem canônica), `BACKOFFICE_ADMIN_GITHUB_ACCOUNT_ID`, `AUTH_SECRET` (mínimo 32 caracteres), `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`                                                                                                      |
| Repositórios         | `BACKOFFICE_GITHUB_APP_ID`, `BACKOFFICE_GITHUB_PRIVATE_KEY`, `BACKOFFICE_GITHUB_INSTALLATION_ID`, `BACKOFFICE_GITHUB_DRAFT_REPO`, `BACKOFFICE_GITHUB_DRAFT_BRANCH`, `BACKOFFICE_GITHUB_PUBLIC_REPO`, `BACKOFFICE_GITHUB_PUBLIC_BRANCH`. Repos distintos, no formato `owner/repo`. |
| Confirmar publicação | `BACKOFFICE_PUBLIC_ORIGIN` (domínio canônico do portfólio, sem redirecionamento), `BACKOFFICE_VERCEL_TOKEN`, `BACKOFFICE_VERCEL_PROJECT_ID`, `BACKOFFICE_VERCEL_TEAM_ID` apenas quando necessário                                                                                 |
| Tradução opcional    | `BACKOFFICE_TRANSLATION_API_KEY` (OpenAI), `BACKOFFICE_TRANSLATION_MODEL` opcional                                                                                                                                                                                                |
| Métricas             | [Variáveis e fontes de métricas](./backoffice-metrics.md)                                                                                                                                                                                                                         |

## Rascunhos, publicação e recuperação

Salvar mantém a revisão privada. Em conflito, não feche a aba com texto ainda não salvo; preserve sua edição antes de carregar a revisão mais recente. Restaurar pelo histórico cria uma nova revisão privada e não mexe no site.

Publicar grava a versão aprovada no repositório público e acompanha o deploy. Se o commit foi aceito mas o deploy falhou, não repita criando outra publicação: confira o registro e o SHA e reconcilie a operação antes de tentar de novo. A versão anterior pode continuar servindo no domínio. Despublicar atualiza a página, as listas, o RSS e o sitemap depois de entrar no ar; não apaga o histórico público ou cópias de terceiros.

Para reverter um artigo, recupere uma revisão, compare e publique-a novamente. Não reescreva o histórico da branch. Para suspender só o painel, desative a autenticação/deploy do app, revogue suas credenciais e mantenha o site e o repositório de rascunhos intactos.
