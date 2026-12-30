# Wypatrz

Gra w szukanie przedmiotów na obrazku (mapy: Targ na wyspie, Farma w dzień targowy).
Statyczna strona: `site/index.html` + `site/data.js` + `site/img/`.

Kalambury online (`server/kalambury.js`, `site/kalambury.js`, `site/kalambury.css`): 2–6 graczy, 2 minuty na rysunek,
zgadywanie obrazkami albo pisaniem. Hasła to 300 obrazków z `site/img/kal`,
opisanych w `server/kalambury-hasla.js` (hasło, obrazek, inne odpowiedzi, obrazki o podobnym kształcie).
Podobieństwo kształtów liczy `python3 narzedzia/podobne.py`; uruchom go po dodaniu obrazków. Gra daje do wyboru hasło i 7 najbardziej podobnych. Testy: `node --test server/kalambury.test.js`.

Ranking graczy: `GET /api/ranking?g=razem|szukaj|pary|quiz|kal`, punkty liczone ze statystyk konta (`PTS` w `server/server.js`).
