# car-to-letters
A game to help my kid learn about letters through cars that he knows.

## Guess the Car

A small React + Tailwind game where a kid guesses which car it is.

- **See the car → pick the name**: a picture is shown, choose the written name.
- **Read the name → pick the car**: the name is spelled out in big letters, choose the picture.

Correct guesses trigger a celebration; wrong ones can be retried.

```
npm install
npm run dev     # development
npm run build   # production build (registers an offline service worker)
npm run preview # serve the built app on your local network
```

While your phone and computer are on the same Wi-Fi network, open the network URL
printed by Vite (or `http://<computer-local-IP>:4173`) on your phone.

### Hosting on GitHub Pages

The GitHub Actions workflow deploys the app when changes are pushed to `main`.
In the repository's **Settings → Pages**, set the build and deployment source to
**GitHub Actions**. After the workflow succeeds, open
https://rsinohara.github.io/car-to-letters/ from any device.

### Adding cars and pictures

Add a line to `src/cars.js` (with the number of pictures and brand name), put pictures named `1.jpg`, `2.jpg`, … in `public/cars/<id>/`, and ensure the brand logo exists in `public/logos/<brand>.svg`. A random picture is chosen each round.
All car photos and brand logos are bundled locally and cached by the service worker for offline play. See `public/cars/ATTRIBUTION.md` and `public/logos/ATTRIBUTION.md` for credits and licenses.
