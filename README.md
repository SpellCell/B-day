# Ritu's Enchanted Birthday ✨

A pastel-pink fairytale birthday treasure hunt built with React, Vite, Framer Motion and Lucide icons.

## Run locally

```bash
npm install
npm run dev
```

## Add Ritu's media

Put personal media files in `public/media/` using these names:

| File | Purpose |
| --- | --- |
| `landing-song.mp3` | Landing-page music |
| `memory-1.jpg` … `memory-4.jpg` | Photo gallery |
| `memory-video.mp4` | Birthday memory video |
| `voice-note.mp3` | Personal voice message |

The site includes graceful placeholders until you add the media. Keep the filenames unchanged or edit the MEDIA paths in `src/main.jsx`.

## Personalize

Edit the letter in the `Letter` component and riddles in the `clues` array in `src/main.jsx`.

## Deploy on Vercel

1. Import `SpellCell/B-day` from GitHub.
2. Framework preset: **Vite**.
3. Build command: `npm run build`.
4. Output directory: `dist`.
5. No environment variables or backend are needed.

## Notes

- Music is user-initiated because browsers generally block autoplay with sound.
- This is a frontend-only project.
- If you add personal photos or voice notes, remember that files committed to a public GitHub repository are publicly accessible. Make the repository private if needed.
