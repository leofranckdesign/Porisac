# PORISACTORRES

Site pessoal de Isac Torres (porisac.com.br). Astro + TypeScript, estático, hospedado na Netlify: cada push na branch `main` publica o site (configuração em `netlify.toml`).

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

## Onde editar

- `src/content/site.ts`: todos os textos, links, discos, e-mail de parcerias, convite do grupo VIP.
- `src/assets/photos/`: fotos (sem tratamento; o preto e branco é aplicado por seção com a classe `.bw`).
- `src/components/`: uma seção por arquivo.

## Redes sociais (conteúdo real)

Cada card leva ao post exato. A cada build o site busca os dados atuais:

| Rede | Fonte ao vivo | Precisa |
|---|---|---|
| YouTube | RSS público do canal (vídeos e Shorts) + YouTube Data API para inscritos | `YOUTUBE_API_KEY` (só para inscritos) |
| Instagram | Instagram API com login do Instagram: últimos posts e seguidores | `INSTAGRAM_ACCESS_TOKEN` |
| TikTok | TikTok Display API: últimos vídeos, seguidores e curtidas | `TIKTOK_ACCESS_TOKEN` |

Se uma fonte falhar, o site usa `src/content/social-snapshot.ts` (retrato real de 03/12/2026).
Na Vercel, um Deploy Hook chamado de hora em hora (Cron) mantém tudo atualizado.

## Outras integrações

- **Outrahora**: lista manual em `vinyl.records`, sem preço.
- **Grupo VIP**: link de convite em `selected.whatsappInvite`.
