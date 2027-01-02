# Wypatrz

Gra w szukanie przedmiotów na obrazku (mapy: Targ na wyspie, Farma w dzień targowy).
Statyczna strona: `site/index.html` + `site/data.js` + `site/img/`.

Kalambury online (`server/kalambury.js`, `site/kalambury.js`, `site/kalambury.css`): 2–6 graczy, 60 sekund na rysunek,
zgadywanie obrazkami albo pisaniem. Hasła to 324 obrazki z `site/img/kal`,
opisanych w `server/kalambury-hasla.js` (hasło, obrazek, inne odpowiedzi, obrazki o podobnym kształcie).
Podobieństwo kształtów liczy `python3 narzedzia/podobne.py`; uruchom go po dodaniu obrazków. Gra daje do wyboru hasło i 7 najbardziej podobnych. Trzy trudniejsze zestawy po 8 obrazków (kto na czym jedzie, co robi miś, domki różniące się szczegółem; obrazki z Canva) mają odpowiedzi ułożone ręcznie i trafiają się co trzecią turę. Testy: `node --test server/kalambury.test.js`.
- Rysowanie: ten sam silnik co w „Śmiesznym stworku” (`site/stworek-rys.js`, `zrobRys(1000,1000,…)`): 16 pędzli, 8 wzorów wiaderka, 20 kolorów, 8 kształtów (koło, kwadrat, serce…), gumka. Obrazkowych stempli ze Stworka tu nie ma, bo byłyby gotową odpowiedzią. Każdy ruch to jedna pozycja na liście (kreska, gumka, wiaderko, czysta kartka), serwer tylko je sprawdza i przekazuje, a każdy telefon rysuje sam.
- Głos: `site/audio/kal/<numer obrazka>.mp3` i zdania obok. Hasło czytamy dopiero po turze, żeby nikt w pokoju go nie podsłuchał. Po dodaniu obrazków uruchom `narzedzia/kalambury/nagraj_kal.py`.
- Galeria rysunków na koniec gry jest tylko w pamięci telefonu i znika po wyjściu.

Quiz (`site/quiz.js`, `server/quizdata.js`): 300 pytań o bajki. Malowane obrazki są w `site/img/quiz/`, a `site/quiz-obrazki.js` przypisuje je do numerów pytań (jeden obrazek może pasować do kilku). Obrazek pokazuje scenę, nie odpowiedź. Pytania bez obrazka dostają emoji z `site/hints.js`. Obrazki powstały w Higgsfield.
- Głos: pytania i odpowiedzi czytają nagrania `site/audio/quiz/<numer>.mp3` (jedno pytanie w pliku, długości kawałków w `site/quiz-glos.js`), a zdania wspólne są obok (`zle.mp3`, `koniec.mp3`…). Pytania tylko dla dorosłych mają numery od 301. Po dodaniu albo zmianie pytania trzeba uruchomić `narzedzia/quiz/nagraj_quiz.py` i `zloz_quiz.py`; bez nagrania pytanie czyta głos telefonu, który na iPhonie często milczy.

Dźwięk (`site/dzwiek.js`): jeden wspólny AudioContext dla wszystkich gier, budzony przy każdym dotknięciu (iPhone sam go wstrzymuje), i typ „playback”, żeby głos było słychać także w trybie cichym iPhone’a. Gry dalej piszą `new AudioContext()` i dostają ten wspólny; nie wolno go zamykać.

Puzzle (`site/puzzle.js`, `site/puzzle.css`) – **od 1.01.2027 zdjęte ze strony, ale zachowane** (pliki, obrazki, wyspa `site/img/mapa/puzzle.webp` i zdobyte punkty; ostatnia wersja z wyspą na mapie: `30f4d32`. Żeby wróciły: `<link>` i `<script>` puzzli oraz przycisk `mPuz` w `index.html`, obsługa i `naKoniec` w `mapa.js`, `puz` w `RTAB` i `RMIN`, punkt w „Za co są punkty?”. Mozaika bierze z nich listę obrazków): obrazek 3:4 (1200×1600) pocięty na 24, 48 albo 96 kawałków. Nowy obrazek: plik w `site/img/puzzle/`
i wiersz w `OBR`. Postęp zapisuje się w przeglądarce; po ułożeniu całości 1 punkt za kawałek idzie do rankingu.

Wieża (`site/wieza.js`, `site/wieza.css`, obrazki w `site/img/wieza/`): cegły spadają ze sznura, a krzywa wieża się przewraca.
O równowadze decyduje środek ciężkości pięter nad każdym złączem (`rownowaga()`), a `PROG()` ustala, ile wieża wybacza.
Online (`server/wieza.js`, `site/wieza-online.js`): 2–6 osób buduje naraz, wygrywa najwyższa wieża w 1, 2 albo 3 minuty. Testy: `node --test server/wieza.test.js`.

Tratwa (`site/tratwa.js`, `site/tratwa-uklad.js`, `site/tratwa.css`, obrazki w `site/img/tratwa/`): klockami trzeba wypełnić dziurę w tratwie, zanim dopłynie rekin.
`TrUklad.plansza(ziarno, poziom)` układa planszę z liczby, więc to samo ziarno daje wszystkim to samo.
Online (`server/tratwa.js`, `site/tratwa-online.js`): 2–6 osób łata naraz te same pięć tratw, punkty za kolejność 5, 3, 2 i dalej po 1. Testy: `node --test server/tratwa.test.js`.

Króliki (`site/kroliki.js`, `site/kroliki.css`, obrazki w `site/img/kroliki/`): z dwunastu norek wyskakują króliki, trzeba je pacnąć młotkiem, a jeża omijać.
`plan(ziarno, poziom)` ustala, kto, kiedy i skąd wyskoczy, więc to samo ziarno daje wszystkim to samo. Tempo poziomów jest w `POZ`.
Online (`server/kroliki.js`, `site/kroliki-online.js`): 2–6 osób przez minutę zbiera punkty, każdy u siebie. Testy: `node --test server/kroliki.test.js`.

Mozaika (`site/mozaika.js`, `site/mozaika.css`, `server/mozaika.js`): 2–6 telefonów leży na stole i układa się w jeden obrazek z gry. Boki łączy się palcami: dwie sąsiednie kropki dotknięte naraz. Link prosto do gry: `?g=moz`, zaproszenie do pokoju: `?room=KOD&g=moz`. **Od 31.12.2026 zdjęta ze strony, ale zachowana:** pliki gry, wyspa `site/img/mapa/mozaika.webp`, serwer i zdobyte punkty zostały. Ostatnia wersja z wyspą na mapie: `7a9b168`. Żeby wróciła: `<link>` i `<script>` mozaiki oraz przycisk `mMoz` w `index.html`, `moz` w `RTAB`, punkt w pomocy i w „Za co są punkty?” (wszystko do przepisania z `7a9b168`).

Misiek (`site/misiek.js`, `site/misiek.css`, `server/misiek.js`): 2–8 telefonów, pluszowy miś z bombą skacze między nimi po stuknięciu, a u kogo wybuchnie, ten robi zadanie. Zadania są w `site/misiek-zadania.js`, a ich nagrania w `site/audio/misiek/<numer>.mp3` (głos z syntezatora Piper, polski głos „gosia”, CC0). Link prosto do gry: `?g=mis`, zaproszenie do pokoju: `?room=KOD&g=mis`.

Balonowy wyścig (`site/balon.js`, `site/balon.css`, `site/balon-ruch.js`, `server/balon.js`), **podgląd czekający na akceptację, nie ma go na mapie**: dzieci pompują balony ćwiczeniami, które rozpoznaje przednia kamera. Link: `?g=bal`, zaproszenie: `?room=KOD&g=bal`.
- Obraz z kamery nie opuszcza telefonu. Do serwera idzie tylko `bal:rep` („jedno powtórzenie”), a serwer pilnuje tempa, liczy procenty i rozstrzyga.
- `balon-ruch.js` to same reguły ćwiczeń (przysiad, podskok, pajacyk, klaśnięcie, kolana), sprawdzane w `server/balon-ruch.test.js`.
- `site/mp/`: MediaPipe 0.10.21 i model sylwetki; przed podmianą wersji przeczytaj `site/mp/README.md`.

Odbij bombę! (`site/bomba.js`, `site/bomba.css`, `site/bomba-silnik.js`, `server/bomba.js`): 2–8 telefonów, bomby wpadają do bramki na jednym i wylatują z bramki na drugim. Link: `?g=bom`, zaproszenie: `?room=KOD&g=bom`, a w pokoju także kod QR (`site/qr.js`).
- `bomba-silnik.js` to wspólne zasady: tory lotu, bramki, serca, bonusy, boty. Na serwerze prowadzi mecz online, w telefonie mecz z botami, a testy puszczają go z udawanym zegarem. Tempo i szerokość paletki są w `TRYBY`; każde odbicie przyspiesza bombę o 8% (`PRZYSP`), a po wybuchu następna ma połowę rozpędu. Przy włączonych bonusach bomba sama rozdwaja się co kilka odbić (`dziel`), a druga z pary znika po trzech (`ZYC`). Bonusy: magnes, turbo, śnieżynka i szeroka paletka działają na 3 kolejne bomby gracza (`ILEB`), tarcza i podwójna bomba na jedno użycie.
- Loty są policzone z góry i mają czas serwera, dlatego bomba znika z jednego telefonu i pojawia się na drugim w tej samej chwili. Telefon wysyła tylko, gdzie była paletka; o trafieniu, sercach i wyniku decyduje serwer.
- Obrazki: `site/img/bomba/`, nagrania: `site/audio/bomba/`. Testy: `node --test server/bomba.test.js`.

Labirynt Jeżyka (`site/labirynt.js`, `site/labirynt-3d.js`, `site/labirynt.css`, `site/labirynt-silnik.js`, `site/labirynt-pytania.js`, `server/labirynt.js`): jeżyk idzie przez ogród do domku, a drogę otwiera dobra odpowiedź. Link: `?g=lab`, zaproszenie: `?room=KOD&g=lab`.
- `labirynt-silnik.js` układa ogród z liczby (`uloz({ziarno, wiek, temat})`), więc na każdym telefonie i na serwerze wychodzi taki sam, i liczy przebieg (`postep`). Miejsca to numery, ich położenie jest w `poz`. Wszystko liczy się na liczbach całkowitych, żeby telefony się nie rozjechały. Liczba pytań, długość drogi, skrzynie i zaułki są w `POZ`.
- `labirynt-3d.js` rysuje ogród zza jeżyka (WebGL 2, three.js r147 w `site/lib/tri3.js`, ładowane dopiero przy pierwszym labiryncie). Droga za zamkniętymi furtkami jest przykryta żywopłotem, więc z góry nie widać, która prowadzi dalej. Gdy telefon nie nadąża, najpierw spada ostrość i liczba drobiazgów w oddali; bez WebGL 2 albo na bardzo wolnym telefonie zostaje mapa z góry z `labirynt.js`.
- Przed furtkami jeżyk zawsze staje. Głos czyta pytanie do końca, potem pokazują się odpowiedzi, a furtkę otwiera osobne dotknięcie; samo prowadzenie palcem nigdy nie wybiera. Za złą furtką siedzi kret.
- Skrzynie w zaułkach mają dodatkowe pytanie i jedną próbę: dobra odpowiedź daje `ZE_SKRZ` jabłek, zła nic. W przewodniku odpowiedź sprawdza serwer (`lab:skrz`).
- `labirynt-pytania.js`: dziewięć tematów w trzech grupach wieku. Każde pytanie ma nagranie w `site/audio/labirynt/`; nazwę pliku daje `plik(nazwa)`, a spis zdań `nagrania()`. Głos polski: Piper „gosia” (CC0), angielskie słówka: Piper „ljspeech” (domena publiczna).
- Przewodnik (2–4 telefony): prowadzący widzi na furtkach tylko zwierzątka, przewodnicy mają mapę i pytania. Serwer wysyła numer labiryntu i kroki jeżyka, sprawdza drogę i pilnuje zmiany ról. Gdy ktoś ma w profilu wiek (`osob`), długość ogrodu jest dla prowadzącego, a pytania każdy przewodnik ma dla swojego wieku (`wiekP`); furtki, skrzynie i dobra droga są na wszystkich telefonach te same. Testy: `node --test server/labirynt.test.js server/wiek.test.js`.
- Tekstury, model jeżyka z ruchami i lista części three.js: `narzedzia/labirynt3d/`.

Podłoga to lawa (`site/lawa.js`, `site/lawa.css`, `site/lawa-silnik.js`, `server/lawa.js`): kamienie zapalają się po kolei i gasną, dziecko z pamięci skacze po nich na wyspę, a z tyłu płynie lawa. Link: `?g=law`, zaproszenie: `?room=KOD&g=law`.
- Trzy życia (`ZYCIA`): każdy zły kamień i każde złapanie przez lawę zabiera jedno i rozpędza lawę (`TEMPO`). W grze solo życia są na całą grę, na kilku telefonach trzy na każdą planszę.
- Płynącą lawę rysuje na karcie graficznej `site/lawa-ogien.js` (WebGL 2); bez niej gra używa `lawa1.webp` i `lawa2.webp`. Kamienie, wyspy i skarb to rendery z Blendera, skrypty są w `narzedzia/lawa/`.
- Drogi, wielkość plansz, tempo świecenia i prędkość lawy dla każdego wieku są w `WIEK` w `lawa-silnik.js`. Telefon i serwer liczą drogę z tego samego ziarna.
- Na kilku telefonach (2–6) serwer sprawdza każdy skok; lawę liczy telefon. Nagrania: `site/audio/lawa/`. Testy: `node --test server/lawa.test.js`.

Wyścig zwierzaków (`site/wyscig.js`, `site/wyscig.css`, `site/wyscig-silnik.js`, `server/wyscig.js`): dobra odpowiedź rozpędza zwierzaka, po złej potyka się o kłodę. Link: `?g=wys`, zaproszenie: `?room=KOD&g=wys`.
- `wyscig-silnik.js` liczy bieg z samych odpowiedzi, tak samo na telefonie i na serwerze. Długość toru jest w `DL`, prędkości w stałych na górze, poziomy komputera w `BC` i `BP`.
- Pytania i nagrania są wspólne z Labiryntem (`labirynt-pytania.js`, `site/audio/labirynt/`); własne zdania leżą w `site/audio/wyscig/`.
- Arkusze `site/img/wyscig/z_*.webp`: 15 klatek ciała i trzy głowy. Na kilku telefonach (2–6) serwer sprawdza odpowiedzi i rozsyła je jako zdarzenia. Testy: `node --test server/wyscig.test.js`.

Ekran startowy z logo jest na początku `<body>` w `site/index.html`; czas ustawia `ILE`.

Przerwa (`site/przerwa.js`, `site/przerwa.css`) to jeden przycisk ‖ i jedno okno we wszystkich grach: gram dalej, od nowa, wyjdź i wyłącznik dźwięku. Nowa gra woła `Przerwa.guzik(przycisk, f)` i `Przerwa.otworz({nowa, wyjdz, dalej, net})`, a czas zatrzymuje sama, patrząc na `Przerwa.on`. Online nie ma „od nowa”. Wyjście wraca tam, skąd gra ruszyła: na mapę albo do Szukaj.

Wiek gracza (`site/wiek.js`, `server/wiek.js`): wpisuje się go w profilu, zostaje w telefonie i na koncie. W grach online każdy dostaje zadania dla swojej grupy (3–5, 6–7, 8–12, dorosły), więc czterolatek i rodzic mogą grać przeciwko sobie. Inni gracze widzą tylko grupę. Gospodarz może to wyłączyć przełącznikiem „Każdy na swoim poziomie”; kto nie podał wieku, gra na poziomie pokoju.

| Gra | Co się zmienia z wiekiem |
| --- | --- |
| Szukaj online | starsi widzą, czego szukać, o 2, 4 albo 6 sekund później |
| Pary | młodsi mają 2 albo 3 próby w swojej kolejce |
| Quiz | osobne pytania (`server/quiz-poziomy.js`), najmłodsi wybierają z dwóch odpowiedzi |
| Kalambury | 4, 6, 8 albo 12 obrazków do wyboru i krótsza blokada; najmłodsi nigdy nie piszą |
| Wieża | tempo cegieł i wyrozumiałość, piętra młodszych liczą się ×1,6 albo ×1,3 |
| Tratwa | 3, 4, 5 albo 6 klocków |
| Króliki | tempo królików, punkty najmłodszych ×1,5 |
| Odbij bombę! | czas reakcji i szerokość paletki |
| Wyścig | pytania dla swojej grupy i trochę mocniejszy rozpęd młodszych |
| Lawa | długość drogi i czas pokazu |

Królik, który do 31.12.2026 witał dzieci na mapie wysp, jest zdjęty ze strony; jego klatki i głosy czekają w `narzedzia/krolik/mapa/`, a kod jest w historii (commit 6501d01). Ten sam model 3D jest królikiem w grach; model, miny i skrypty do robienia póz leżą w `narzedzia/krolik/`.

Mapa (`site/mapa.js`, `site/mapa.css`) ma dwa poziomy: archipelag pięciu wysp i wnętrze wyspy z 3–4 grami. Spis `WYSPY` na początku `mapa.js` mówi, która gra leży na której wyspie; z niego liczy się liczba na szyldzie. Nowa gra: przycisk `.mgra` w `index.html` (`data-g` to jej nazwa w linku `?g=`), obrazek `site/img/mapa/bez/` (720 × 720, bez wody) i jeden wpis w `gry`.
- Obrazki: `site/img/mapa/wyspy/NAZWA.webp` to wyspa na mapie (i wnętrze na szerokim ekranie), `NAZWA-pion.webp` to wnętrze na telefonie z pustymi polanami. Miejsca gier na polanach podaje `MIEJSCA`. Wyspy narysowała Canva, wnętrza ChatGPT; tło wycina i kształt dotyku liczy `narzedzia/mapa5/doweb.py`, wodę z miniatur usuwa `bez.py`, szyld to render `szyld.py`.
- Przycisk Wstecz zamyka po jednej warstwie: okno, grę (najpierw „Przerwa”), Szukaj, wyspę. Naciska te same przyciski co dziecko (`ZAMYKA`), więc pokoje rozłącza tylko sama gra.
- Gra otwarta z linku pokazuje po zamknięciu swoją wyspę.

Ranking graczy: `GET /api/ranking?g=razem|szukaj|pary|quiz|kal|puz|wie|tra|kro|moz|mis|bom|lab|wys|law`, punkty liczone ze statystyk konta (`PTS` w `server/server.js`).

## Zwierzaki 3D w grach

Wszystkie osiem zwierzaków w Wyścigu, Lawie i Odbij bombę! to modele 3D z Higgsfield zamienione na arkusze klatek. Królik jest w `narzedzia/krolik/`, reszta (lis, miś, panda, żaba, kot, pingwin, jeż) w `narzedzia/zwierzaki/`: modele `.glb`, zdziwione miny `oj_*.webp`, `ogony.py` (poprawki ogonów), `pozy7.py` z `pozy.html` (wszystkie pozy) i `wstaw7.py` (wstawienie obrazków do gier oraz położenia głów `GLZ` do `site/wyscig.js`). Skrypty mają ścieżki z komputera, na którym powstały.

Te same modele są też w Królikach (`kro8.py`: pięć maści królika, garnek, marchewka, jeżyk ze słonecznikiem), Labiryncie (jeżyk idący w trzy strony), Miśku (miś z bombą), Tratwie, oknach i czajniku w Wieży oraz na wyspach mapy (`biust8.py`, `okna8.py`, `statek8.py`, `tr8.py`). Kret, ośmiorniczka, rekin, krab, rybka i lawowy stworek to obrazki w tym samym stylu 3D z Higgsfield (`postacie/`), wycięte przez `maska8.py`. `inst8.py` wstawia wszystko do gier.

Śmieszny stworek (`site/stworek.js`, `site/stworek-rys.js`, `site/stworek-naklejki.js`, `site/stworek-nazwy.js`, `site/stworek.css`, `server/stworek.js`): każdy rysuje jedną część stworka (głowa, brzuch, nogi) i widzi tylko brzeg poprzedniej, a na końcu części się sklejają. Link: `?g=stw`, zaproszenie: `?room=KOD&g=stw`.
- `stworek-rys.js`: kartka 900×720, kreski, wiaderko, naklejki, wycinanie z białym brzegiem (`zloz`) i taniec (`stwor`). Kropki na zgięciu (`styk`) pokazują, gdzie ma się zacząć następna część.
- Na kilku telefonach (2–6) powstaje tyle stworków, ile jest dzieci. Serwer trzyma rysunki tylko w pamięci i tylko do końca gry; przyjmuje wyłącznie obrazki webp, png albo jpeg z maską png (tak wysyła iPhone) do 110 000 znaków.
- Malowanie: 16 pędzli (`PEDZLE`) i 8 wzorów do wiaderka (`WZORY`) w `stworek-rys.js`, 20 kolorów (`KOL`), 148 nakładek na półkach `KAT` i 32 stemple `ST` (24 obrazki, 8 konturów) w `stworek-naklejki.js`; nakładkę można przemalować na dowolny kolor. Numery pędzli i stempli są zapisane w ruchach, więc nowe dopisuj na końcu, a ich liczbę popraw też w `server/kalambury.js`.
- „Znana postać”: `stworek-postacie.js` ma listę imion, które losuje gospodarz. Gra podaje samo imię i nie pokazuje obrazka postaci. Nową postać dopisz na końcu i nagraj `p{numer}.mp3` oraz `w{numer}.mp3` (`narzedzia/stworek/nagraj_pos.py`).
- Nagrania: `site/audio/stworek/` (40 imion `n{numer}.mp3`). Testy: `node --test server/stworek.test.js`.

Ukryty skarb (`site/skarb.js`, `site/skarb.css`, `site/skarb-silnik.js`, `server/skarb.js`): każdy chowa na swojej wyspie (5 × 6 kopczyków) cztery skarby i dwa kraby, a potem wszyscy naraz kopią na cudzych wyspach, kierując się podpowiedziami „zimno”, „ciepło”, „gorąco”. Link: `?g=ska`, zaproszenie: `?room=KOD&g=ska`.
- `skarb-silnik.js`: wspólne zasady telefonu i serwera; liczba łopatek według wieku jest w `LOP`, odległość liczą kroki w bok i w górę (`ile`).
- Na kilku telefonach (2–6) schowki zna tylko serwer. Rund jest najwyżej trzy, a każdą wyspę przekopuje tyle samo osób. Nieznaleziony skarb wraca do właściciela.
- Obrazki `site/img/skarb/` to rendery z Blendera: `narzedzia/skarb/wyspa.py` (wyspa i dołek), `rzeczy.py` (skarby, rzeczy na piasku, łopatka), `obrobka.py` (piana, przycięcie, webp). Korzystają z `narzedzia/lawa/wsp.py`.
- Nagrania: `site/audio/skarb/`. Testy: `node --test server/skarb.test.js`.

Przeciąganie liny (`site/lina.js`, `site/lina.css`, `site/lina-silnik.js`, `server/lina.js`): dwie drużyny, jedna lina z kokardą. Dobra odpowiedź ciągnie linę w swoją stronę, po złej zwierzak się ślizga. Kto wygra 2 z 3 rund, wygrywa mecz. Link: `?g=lin`, zaproszenie: `?room=KOD&g=lin`.
- `lina-silnik.js`: wspólne zasady telefonu i serwera. Pytania biorą się z `labirynt-pytania.js`, siła dzieli się przez liczbę osób w drużynie, a młodsi ciągną trochę mocniej (`FORY`).
- Gra: kilka telefonów (drużyny układa serwer, puste miejsce zajmuje komputer), dwie osoby na jednym telefonie albo solo.
- Obrazki `site/img/lina/`: `narzedzia/lina/boisko.py` (łąka z kałużą, Blender), `lina8.py` (zwierzaki w pozach z modeli 3D), `doweb.py` (przycięcie, webp).
- Nagrania: `site/audio/lina/`. Testy: `node --test server/lina.test.js`.

Ranking (`openRank` w `site/mapa.js`): grę wybiera się z wysuwanej półki z miniaturami wysp. Nowa gra potrzebuje wpisu w `RTAB` i nazwy obrazka w `RMIN`.

## Druga połówka

Gra w rysowanie odbicia (`site/lustro.js`, `site/lustro.css`, `site/lustro-obrazki.js`): widać pół obrazka, dziecko palcem dorysowuje drugą, a rysunek sam się koloruje i trafia do albumu (`wypatrz.lustro` w `localStorage`). Leży na Wyspie Łamigłówek, link prosto do gry: `?g=lustro`.

- 36 obrazków z Kalamburów w trzech poziomach. `narzedzia/lustro/polowki.py` odbija połowę, rozdziela kolor od kreski (`img/lustro/<nr>.webp` i `<nr>k.webp`) i zapisuje punkty na liniach. Nowy obrazek to nowy wpis w `L` i uruchomienie skryptu.
- Młodszym kropki pokazują całą linię, a kreska jest lekko przyciągana (`POZ` w `lustro.js`); od 8 lat zostaje sama kratka, a co drugi obrazek rysuje się z lewej strony.
- Gwiazdki: ile punktów linii jest narysowanych, minus kreski obok (`wynik`, `PROG`). Nie liczy się do rankingu.
- Głos: `narzedzia/lustro/nagraj_lustro.py`, nazwy obrazków z `audio/kal`. `podglad.py KATALOG` robi samodzielną stronę do obejrzenia.
- Obrazek na mapie (`img/mapa/bez/druga.webp`) i wnętrze Wyspy Łamigłówek z czterema polanami (`narzedzia/mapa5/cztery.py`) powstały z gotowych grafik mapy.
