# Fondamentaux de Contrôle de Gestion Quiz

Application statique pour reviser le cours de Fondamentaux de Contrôle de Gestion.

- Banque: 250 questions, avec les quiz Moodle lisibles, le document `Questions_leandro` et des questions originales inspirees du cours.
- Modes: examen 120 questions, choix rapides 20/40/60, ou nombre personnalise.
- Correction: verdict, bonne reponse, explication et principe derriere le concept.
- Hebergement: compatible GitHub Pages, Netlify, Vercel ou n'importe quel serveur statique.

## Lancer en local

Ouvre `index.html` dans le navigateur, ou lance un serveur local:

```bash
python3 -m http.server 8000
```

Puis va sur:

```text
http://localhost:8000
```

## Heberger sur GitHub Pages

1. Cree un repository GitHub, par exemple `fcg-quiz`.
2. Ajoute ces fichiers a la racine du repo:
   `index.html`, `style.css`, `app.js`, `questions.js`, `README.md`.
3. Dans GitHub, va dans `Settings` puis `Pages`.
4. Choisis `Deploy from a branch`.
5. Selectionne la branche `main` et le dossier `/root`.
6. GitHub donnera une URL du type:

```text
https://ton-user.github.io/fcg-quiz/
```

Si tu preferes publier depuis un dossier `docs`, cree un dossier `docs` dans le repo, mets les fichiers du site dedans, puis choisis `main` et `/docs` dans les reglages Pages.

## Regenerer la banque

Les textes extraits sont dans `extracted/`. Pour reconstruire `questions.js`:

```bash
/Users/leandroluca/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3 tools/build_questions.py
```
