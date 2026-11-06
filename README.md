# 🎂 Joyeux anniversaire Judith — 7 novembre 2026

Petit site surprise réalisé avec **Next.js** par **Touza Isaac**.

## Le déroulé
1. Un ciel étoilé, le prénom de Judith, et un **bouton magique 🎁 qui se balade** sur l'écran (il s'arrête quand on le survole).
2. Au clic : **BIM !** — éclair doré, explosion de confettis et la mélodie « Joyeux anniversaire » (jouée par le navigateur, sans fichier audio).
3. La surprise apparaît : grand titre, la lettre de vœux signée Touza Isaac, une galerie polaroid (clic = plein écran), et un gâteau dont on souffle les bougies.

## Lancer en local
```bash
npm install
npm run dev
```

## Déployer sur Vercel
1. Sur https://vercel.com/new, importer le dépôt GitHub `anniversaire-judith`.
2. Framework détecté automatiquement : **Next.js** — aucun réglage à changer.
3. Cliquer sur **Deploy**, puis envoyer le lien à Judith ✨

Les photos sont dans `public/images/`, le texte du vœu dans `components/Surprise.tsx`.

## 🎬 La vidéo
`public/video/joyeux-anniversaire-judith.mp4` (54 s, 1080×1920, format statut/WhatsApp) est intégrée au site.
Pour la régénérer (dossier `video/`) : la musique est composée par `music.py` (piano + boîte à musique),
les animations sont dans `scene.html`, et `render.js` capture chaque image avec Playwright puis assemble avec ffmpeg :
```bash
python3 video/music.py musique.wav
node video/render.js musique.wav public/video/joyeux-anniversaire-judith.mp4
```
