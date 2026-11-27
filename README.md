# ad-humaita

Site da **Assembleia de Deus no Humaitá** — Vila do V, Porto Acre – AC.
Pastor Presidente: Maurílio Borges.

Site estático (HTML, CSS e JavaScript), com modo claro (azul e branco) e modo escuro (preto e azul).

## Estrutura

- `index.html` — página inicial (sobre, cultos, localização, contato)
- `projetos.html` — projetos da igreja (Retiro Espiritual, DiscipuLAR)
- `styles.css` — estilos e temas claro/escuro
- `script.js` — tema, menu mobile, carrossel e animações
- `img/` — imagens otimizadas

## Ver no computador

Abra o `index.html` no navegador.

## Publicar

```bash
./preparar-publicacao.sh
```

Gera a pasta `../site-ad-humaita-publicar` só com os arquivos que o site usa,
pronta para arrastar em https://app.netlify.com/drop.
