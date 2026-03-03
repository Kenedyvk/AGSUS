# AgSUS 26 UGP/UAC — Site + Sistema de Estudos + IA

Site estático com abas, painel do edital e chat de suporte 24h (offline e online).

## Fonte oficial
- Página do concurso (Cebraspe): https://www.cebraspe.org.br/concursos/AGSUS_26_UGP_UAC
- PDF do edital: (veja no site)
- Retificações: https://agenciasus.org.br/trabalhe-conosco/edital-de-processo-seletivo-simplificado-no-2-2026/

## Rodar local (sem IA online)
Basta abrir `index.html`.

## Publicar no GitHub Pages (sem IA online)
1. Suba este repositório
2. Settings → Pages → Deploy from branch
3. Pronto: o chat funciona em modo FAQ (offline).

## IA ONLINE (recomendado) via Vercel
> Necessário para o chat “IA real” (não expõe chave no navegador)

1. Suba o repo no GitHub
2. Vá no Vercel → Import Project
3. Em Settings → Environment Variables:
   - OPENAI_API_KEY = sua_chave
4. Deploy

## Atualizar dados do edital
Edite `data/edital.json`.
Se sair retificação, atualize o JSON e faça novo commit/deploy.