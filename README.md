# Новогодняя открытка — 2027

Сайт-открытка: поздравление, календарь на весь 2027 год и форма, которая собирает персональную ссылку, чтобы отправить открытку.
Сделан на React + Vite + Tailwind CSS.

## Как опубликован сайт

GitHub Pages раздаёт готовую сборку из папки `docs/`.
В настройках репозитория: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, ветка `main`, папка `/docs`.

Адрес сайта: <https://cotyk207.github.io/supreme-garbanzo/>

## Как обновить сайт

```bash
npm install          # один раз — поставить зависимости
npm run build        # пересобрать сайт в docs/
git add docs
git commit -m "Обновил сайт"
git push
```

После правок в `src/` нужно снова выполнить `npm run build` — иначе опубликованный сайт не изменится.

## Как запустить локально

```bash
npm install
npm run dev
```
