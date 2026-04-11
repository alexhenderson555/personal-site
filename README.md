# Personal site (lab)

Персональный лендинг / лаборатория: Next.js (App Router), React 19, Tailwind CSS v4, Framer Motion. Статическая выгрузка (`output: "export"`) — удобно для GitHub Pages или любого static host.

## Разделы

- Главная, проекты, блог, музыка, мини-игры, контакты
- Контент частично в `src/lib/project-content.ts`, `blog-content.ts` и статических HTML в корне (наследие / зеркало)

## Команды

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # статический экспорт в каталог out/ (см. next.config.ts)
npm run lint
```

Локальный просмотр собранного сайта: любой static server для папки **`out/`** (например `npx serve out`).

## Деплой (GitHub Pages)

В `package.json` есть `gh-pages`. После `npm run build` выкладывайте содержимое **`out/`** на хостинг.

## Требования

- Node.js с поддержкой текущего Next16 (см. `package.json`)
