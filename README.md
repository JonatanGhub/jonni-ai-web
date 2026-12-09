# jonni-ai.com

Source code of **[jonni-ai.com](https://jonni-ai.com)**, the personal CV website of Jónatan García Ripollés (Industrial Engineer, applied-AI process automation and energy efficiency).

- **Astro** static site, **bilingual ES/EN** (`/` and `/en/`).
- **Four UI styles** the visitor can switch between: Liquid Glass, Aurora, Terminal and Clay. The downloadable CV PDF follows the selected style and language (`public/cv/`).
- **Cookieless analytics** with a self-hosted [Umami](https://umami.is) instance.
- **Contact form** handled by a small Python API (`contact-api/app.py`, stdlib only) that stores messages in SQLite and can send e-mail alerts through an SMTP relay.
- **"Chat with my CV" assistant** (`contact-api/chat.py`) backed by Groq, with a fixed system prompt/profile (`contact-api/profile.txt`, not committed; start from `contact-api/profile.example.txt`) and guardrails that keep answers on his professional profile.
- Both APIs run as small Docker containers bound to localhost, behind **nginx** (`deploy/`), which also serves the static files, rate-limits the APIs and caches public GitHub data for the projects section.
- **Deployment** to a VPS with atomic releases: each build goes to a new release directory and a `current` symlink is switched, so a rollback is just pointing the symlink back (`deploy/deploy.sh`).

## Layout

```
src/            Astro pages, components, styles (one CSS file per UI style) and CV content (src/data/cv.json)
public/         Static assets and the public CV PDFs (ES/EN, four styles)
contact-api/    Contact form API + CV chat backend (Python, Docker Compose)
deploy/         nginx vhost, rate-limit zones and the release-symlink deploy script
```

## Develop

```bash
npm install
npm run dev       # http://localhost:4321
npm run build     # static output in dist/
```

Secrets (Groq API key, SMTP credentials) live only in root-only env files on the server and are never committed. See `contact-api/.env.example`.

The chat assistant's prompt is not in the repository. Before building the `contact-api` image, create it from the placeholder:

```bash
cp contact-api/profile.example.txt contact-api/profile.txt
```

---

**ES:** Código fuente de [jonni-ai.com](https://jonni-ai.com), la web-CV de Jónatan García Ripollés. Sitio estático con Astro, bilingüe ES/EN, con cuatro estilos visuales, analítica sin cookies (Umami), formulario de contacto y un asistente de chat sobre el CV (Groq). Las dos APIs funcionan en pequeños contenedores detrás de nginx y se despliega en un VPS con releases y enlace simbólico `current`.
