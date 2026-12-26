# Kroma · Gelo com sabor

Site de apresentação da Kroma, gelo com sabor para bebidas, feito em Barcelos.

## Tecnologias
- HTML, CSS e JavaScript simples (sem build)
- [GSAP 3.12.5](https://gsap.com) + ScrollTrigger para as animações de scroll (via cdnjs)
- Google Fonts: Anton, Allura, DM Sans

## Estrutura
```
index.html        secções do site
css/style.css     estilos (cores por sabor, divisórias "derretidas")
js/main.js        conteúdo gerado (sabores) e animações
assets/img/       imagens otimizadas em WebP/PNG
```

## Correr localmente
Abre a pasta num servidor local (por exemplo a extensão Live Server do VS Code, ou `python3 -m http.server`).
Abrir o `index.html` diretamente pode não mostrar o logo, porque as máscaras CSS precisam de um servidor.

## Pôr online
Funciona tal como está no GitHub Pages, Netlify ou Vercel.
