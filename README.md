# Wypatrz

Gra w szukanie przedmiotów na obrazku (mapy: Targ na wyspie, Farma w dzień targowy).
Statyczna strona: `site/index.html` + `site/data.js` + `site/img/`.

Kalambury online (`server/kalambury.js`, `site/kalambury.js`, `site/kalambury.css`): 2–6 graczy, 2 minuty na rysunek,
zgadywanie obrazkami albo pisaniem. Hasła to 300 obrazków z `site/img/kal`,
opisanych w `server/kalambury-hasla.js` (hasło, obrazek, inne odpowiedzi, obrazki o podobnym kształcie).
Podobieństwo kształtów liczy `python3 narzedzia/podobne.py`; uruchom go po dodaniu obrazków. Gra daje do wyboru hasło i 7 najbardziej podobnych. Testy: `node --test server/kalambury.test.js`.

Puzzle (`site/puzzle.js`, `site/puzzle.css`): obrazek 3:4 (1200×1600) pocięty na 24, 48 albo 96 kawałków. Nowy obrazek: plik w `site/img/puzzle/`
i wiersz w `OBR`. Postęp zapisuje się w przeglądarce; po ułożeniu całości 1 punkt za kawałek idzie do rankingu.

Wieża (`site/wieza.js`, `site/wieza.css`, obrazki w `site/img/wieza/`): cegły spadają ze sznura, a krzywa wieża się przewraca.
O równowadze decyduje środek ciężkości pięter nad każdym złączem (`rownowaga()`), a `PROG()` ustala, ile wieża wybacza.
Online (`server/wieza.js`, `site/wieza-online.js`): 2–6 osób buduje naraz, wygrywa najwyższa wieża w 1, 2 albo 3 minuty. Testy: `node --test server/wieza.test.js`.

Ranking graczy: `GET /api/ranking?g=razem|szukaj|pary|quiz|kal|puz|wie`, punkty liczone ze statystyk konta (`PTS` w `server/server.js`).
