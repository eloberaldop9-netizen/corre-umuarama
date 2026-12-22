# Remotion — ACEU Nipon Fest + Corre Umuarama

Este diretório reúne os vídeos feitos em Remotion para o projeto:

1. **Teaser "Vem Aí"** — ACEU Nipon Fest 2026 (vertical, ~21s).
2. **Vinheta de logo** — Corre Umuarama, para abertura/encerramento de vídeos.

## Rodar localmente

```bash
cd remotion
npm install
npm start                # abre o Remotion Studio (preview interativo das duas composições)
npm run build            # renderiza o teaser do Nipon Fest -> out/nipon-fest-teaser.mp4
npm run build:corre-logo # renderiza a vinheta da Corre Umuarama -> out/corre-logo-intro.mp4
npm run still            # renderiza um frame único do teaser (out/frame.png)
```

## Nipon Fest — editar textos e marca

- `src/config/texts.ts` — todo o texto do vídeo, cena a cena.
- `src/config/brand.ts` — paleta oficial, tipografia, duração de cada cena
  e overlap entre elas (`SCENE_DURATIONS`, `SCENE_OVERLAP`).
- `src/lib/fontData.ts` — fontes da marca (Montserrat, Inter) embutidas em
  base64 (TTF) para que o render headless não dependa de rede. Gerado a
  partir do Google Fonts; não editar à mão.

## Corre Umuarama — vinheta de logo

- `src/compositions/CorreLogoIntro.tsx` — composição `CorreLogoIntro`
  (1080×1920, 30fps, 5s). A marca "chega correndo" (escala + blur de
  movimento resolvendo, leve overshoot), um brilho varre a marca ao
  assentar, há um pequeno pulso de impacto, segura por ~2,4s legível e
  depois esmaece fechando em preto.
  - **Abertura**: corte o vídeo em qualquer ponto do hold (frame ~50–120).
  - **Encerramento**: use o vídeo inteiro — ele já fecha em preto.
- `src/config/correBrand.ts` — paleta exata (amostrada da arte: azul
  `#293F96`, laranja `#F36717`) e timing.
- `public/corre-logo/corre-lockup.png` — o lockup oficial completo (ícone +
  "CORRE UMUARAMA"), recortado em altíssima resolução do PDF vertical
  fornecido e com fundo removido — nunca redesenhado.

## Estrutura

```
src/
  compositions/NiponFestTeaser.tsx   orquestra as 8 cenas do teaser, com overlap
  compositions/CorreLogoIntro.tsx    vinheta de logo da Corre Umuarama
  scenes/Scene01..08*.tsx            uma cena por arquivo, roteiro do briefing do Nipon Fest
  components/                        SakuraPetals, BrushCircle, SeigaihaPattern,
                                      AnimatedText, LogoReveal, FilmGrain, SpeedLines, ...
  lib/animation.ts                   primitivas de entrada/saída (ci, entryUp, exitTo...)
  config/                            brand.ts + texts.ts (Nipon Fest), correBrand.ts (Corre Umuarama)
public/
  logos/aceu-kicker.png              "ACEU" recortado do manual (fonte exata do logo)
  logos/nippon-fest-wordmark.png     "NIPPON FEST" + selo, recortado do manual (fonte exata)
  sakura/branch-0{1,2}.png           galho de sakura oficial do manual de marca
  corre-logo/corre-lockup.png        logo oficial da Corre Umuarama (ícone + wordmark)
```

## Notas de produção

- O logotipo da ACEU ("ACEU" / "NIPPON FEST" + selo) e o logotipo da Corre
  Umuarama nunca são retipografados ou redesenhados: são recortes em
  altíssima resolução extraídos diretamente dos PDFs fornecidos,
  preservando a fonte/arte oficiais exatas. Apenas o texto de apoio do
  teaser (títulos de cena, corpo de texto) usa Montserrat/Inter como
  tipografia cinética.
- Trilha sonora não está incluída em nenhum dos dois vídeos (áudio
  licenciado fica por conta da produção); as cenas já têm pontos de
  impacto/silêncio pensados para sincronizar com uma trilha.
- O render headless deste ambiente usa um Chromium enxuto sem decodificador
  Brotli/WOFF2 — por isso as fontes do Nipon Fest são embutidas como TTF,
  não WOFF2.

