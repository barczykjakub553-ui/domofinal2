# Jak wgrać nową paczkę na test.domokoncept.pl

Paczka: `C:\Users\barcz\Documents\GitHub\domokoncept-test.zip` (ok. 563 MB, 4695 plików).
To wersja **testowa**: `robots.txt` blokuje Google, więc strona testowa nie trafi do wyszukiwarki.
Strona na żywo (domokoncept.pl) zostaje nietknięta.

## Kroki (DirectAdmin → Menedżer plików)

1. Zaloguj się do DirectAdmin w SeoHost (sam, hasła nie podajemy nikomu).
2. Otwórz **Menedżer plików** i wejdź w:
   `domains/test.domokoncept.pl/public_html`
   ⚠️ Upewnij się, że to **test.domokoncept.pl**, a nie `domains/domokoncept.pl/public_html` (to jest strona na żywo).
3. Usuń starą wersję testową:
   zaznacz wszystko w tym folderze (łącznie z ukrytym plikiem `.htaccess`) → **Usuń**.
   Dzięki temu nie zostaną stare pliki z poprzedniej wersji.
4. Kliknij **Prześlij pliki** i wgraj `domokoncept-test.zip`. Poczekaj, aż pasek dojdzie do 100%.
5. Kliknij prawym na `domokoncept-test.zip` → **Rozpakuj** → cel: ten sam folder
   (`/domains/test.domokoncept.pl/public_html`).
6. Sprawdź układ: `index.html`, `.htaccess`, `robots.txt` i foldery `assets`, `sklep`, `info`, `images`…
   muszą leżeć **bezpośrednio** w `public_html`, a nie w podfolderze.
   Jeśli wszystko wylądowało w podfolderze, przenieś zawartość piętro wyżej.
7. Usuń `domokoncept-test.zip` z serwera (już niepotrzebny, zajmuje miejsce).

## Sprawdzenie

Otwórz https://test.domokoncept.pl i odśwież z pominięciem cache: **Ctrl + F5**.

- [ ] Górny pasek: „Napisz do nas” i „Pon–Pt 10:00–18:00”.
- [ ] Sklep → kafelek **Sofy modułowe** ma zdjęcie sofy Domino SITS.
- [ ] Kontakt → formularz „Napisz do nas”; po kliknięciu „Wyślij” otwiera się program pocztowy.
- [ ] Dowolny produkt → „Zapytaj o produkt” otwiera formularz z wpisaną nazwą produktu.
- [ ] Sklep → filtr **Producent** i lupa **Szukaj** działają.
- [ ] Zdjęcie produktu po kliknięciu powiększa się w całości.
- [ ] Krzesło Paged (np. TUK 4) i sofa Vilmers → sekcja **wzornika** z kolekcjami tkanin/wybarwień;
      po kliknięciu próbki „Zapytaj o ten wariant” wpisuje kolor do formularza, link „Pobierz pełny wzornik (PDF)” działa.
- [ ] Produkt Vilmers/SITS/Comforty → „Karta produktu” (PDF) otwiera się.
- [ ] Marki → kafelek marki pokazuje wszystkie jej produkty.
- [ ] Nieistniejący adres, np. https://test.domokoncept.pl/xyz → ładna strona 404.

Jeśli coś wygląda po staremu, to najczęściej cache przeglądarki: Ctrl + F5 albo okno incognito.

## Strona na żywo (później, dopiero po Twojej akceptacji)

Na domokoncept.pl potrzebna będzie **osobna paczka** z prawdziwym `robots.txt` (wpuszcza Google)
— gotowa jako `domokoncept-live.zip`. Dokładne kroki: `PRZEPIECIE-DOMENY.md`. W skrócie:
stare pliki WordPressa przenosimy do folderu `_stara_strona`, wgrywamy nową paczkę do
`domains/domokoncept.pl/public_html`, sprawdzamy SSL i przekierowania, a na koniec zgłaszamy
`sitemap.xml` w Google Search Console.
