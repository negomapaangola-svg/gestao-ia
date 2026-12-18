# Sessão I — Qualidade, lançamento e piloto

## Marco inicial — 2026-12-18 (WAT)

- Base e produção verificada no GitHub e na Vercel: `99b397c04503c6b38398acc383cc2ea2b2238443` (PR #9); `gestao-ia-seven.vercel.app` apontava para `dpl_H7xpd1bcw33inntxAXWjhqBqieyd` com esse SHA.
- O histórico do Supabase de produção inclui 0700 e 0800–0804; isto não prova execução numa base limpa. Não se executam testes contra produção.
- `package.json` tem scripts de typecheck, build e test; `package-lock.json` ausente na base. O workflow temporário gera um artefacto com o lockfile sem credenciais de produção. Rever e versionar o ficheiro e remover o workflow temporário antes do merge. O CI permanente exige `npm ci`; ainda não validado.
- Em aberto: testes SQL e de concorrência em ambiente isolado, fluxos no browser, ZIP do PR #1, domínio/contactos, publicação e piloto. Revogação da chave antiga e restauro isolado exigem evidência antes do piloto.
