<p align="center">
  <img alt="Logo do TUBA" src="docs/logo.png" width="160" />
</p>

<h1 align="center">TUBA LAB</h1>

<p align="center">
  <img alt="React" src="https://img.shields.io/badge/React-18-20232A?logo=react&logoColor=61DAFB" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white" />
  <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white" />
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind%20CSS-3-06B6D4?logo=tailwindcss&logoColor=white" />
  <img alt="PWA" src="https://img.shields.io/badge/PWA-offline-5A0FC8?logo=pwa&logoColor=white" />
  <img alt="Zustand" src="https://img.shields.io/badge/Zustand-4-443E38" />
  <img alt="Dexie" src="https://img.shields.io/badge/Dexie-IndexedDB-1F6FEB" />
  <img alt="Tone.js" src="https://img.shields.io/badge/Tone.js-15-F734D7" />
  <img alt="VexFlow" src="https://img.shields.io/badge/VexFlow-4-4B5563" />
  <img alt="Tonal" src="https://img.shields.io/badge/Tonal-6-8B5CF6" />
  <img alt="Vitest" src="https://img.shields.io/badge/Vitest-2-6E9F18?logo=vitest&logoColor=white" />
  <img alt="Playwright" src="https://img.shields.io/badge/Playwright-e2e-2EAD33" />
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white" />
  <img alt="npm" src="https://img.shields.io/badge/npm-scripts-CB3837?logo=npm&logoColor=white" />
</p>

## Objetivo
App web (PWA, instalável no celular) para alunos iniciantes de **tuba em Si♭ 3/4** praticarem, leitura de notas e dedilhado. O aluno vê a nota na pauta (clave de fá, som real) e responde abaixando os **pistos**

## Como rodar

Requer Node 20+ (`node -v`).

```bash
npm install
npm run dev          # desenvolvimento
npm run build        # build de produção + service worker (PWA)
npm run preview      # serve o build em http://localhost:4173
npm test             # Vitest (lógica e dados musicais)
npm run test:e2e     # Playwright (usa o Google Chrome 
```

Samples da tuba: [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) (CC0, domínio público).
O script baixa as notas sustentadas e gera `public/audio/`:

```bash
bash scripts/prepare-audio.sh      # requer curl e ffmpeg no PATH
```

## Estrutura

```
src/domain/music/      notas, dedilhado, frequência, embocadura, pauta (TS puro)
src/ui/                design system: Piston, ValveGroup, Staff, Button, Chip, LipLevel
src/components/        Header/Footer, NoteMap, KeyEditor
src/screens/           /leitura, /embocadura, /escala, /dedilhados, /progresso
src/lib/               audio (Tone), atalhos, rng
src/store/session.ts   estado da sessão (Zustand)
src/db/db.ts           progresso (Dexie / IndexedDB)
tests/unit, tests/e2e  Vitest e Playwright
`
