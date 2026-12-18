# Personal site

An earlier portfolio built with Next.js, TypeScript and Tailwind CSS. The project includes a blog, project pages and sections for music and games.

[Current CV and interactive projects](https://alexeyfeskov.cv/) · [GitHub profile](https://github.com/alexhenderson555)

## Explore the project

| Area | Source |
| --- | --- |
| Home and navigation | [App entry](src/app/page.tsx) |
| Project catalogue | [Project pages](src/app/projects/) and [project descriptions](src/lib/project-content.ts) |
| Writing | [Blog routes](src/app/blog/) and [post content](src/lib/blog-content.ts) |
| Site configuration | [Constants](src/lib/constants.ts) |

## Run locally

Install Node.js and npm. Review the [example environment file](.env.example) and supply local settings where needed.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use `npm run build` to check a production build and `npm start` to serve it locally.
