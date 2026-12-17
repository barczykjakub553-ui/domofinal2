# Przepięcie domokoncept.pl ze starego WordPressa na nową stronę

Paczka na żywo: `C:\Users\barcz\Documents\GitHub\domokoncept-live.zip`
(ok. 563 MB, 4695 plików, `robots.txt` **wpuszcza** Google i wskazuje `sitemap.xml`).

Paczka testowa: `C:\Users\barcz\Documents\GitHub\domokoncept-test.zip`
(ta sama strona, ale `robots.txt` blokuje Google). Ta wersja idzie **tylko** na test.domokoncept.pl.

**Domeny nie trzeba nigdzie „przepinać” w DNS.** domokoncept.pl już wskazuje na serwer SeoHost.
Podmieniamy tylko pliki w folderze domeny. Poczta (`salon@domokoncept.pl`) zostaje nietknięta:
nie ruszaj DNS, rekordów MX ani kont e-mail.

Przerwa dla klientów trwa tylko tyle, ile kroki 4–6 (zwykle 10–20 minut).
Najlepiej robić to wieczorem albo w weekend.

---

## 0. Przed startem (dzień wcześniej, 10 minut)

1. Otwórz https://test.domokoncept.pl i przeklikaj listę kontrolną z punktu 7. Wszystko ma działać.
2. Zapisz sobie 5–10 adresów starej strony, które ludzie znają lub które są w Google:
   wpisz w Google `site:domokoncept.pl` i skopiuj kilka linków (strona główna, kontakt, jakieś produkty).
   Posłużą do sprawdzenia przekierowań w kroku 8.
3. Miej pod ręką paczkę `domokoncept-live.zip` (ok. 563 MB; wysyłanie może potrwać kilkanaście minut).

## 1. Kopia zapasowa starej strony (obowiązkowo)

Zaloguj się do DirectAdmin w SeoHost (sam — hasła nie podajemy nikomu).

**a) Baza danych WordPressa**
1. DirectAdmin → **Zarządzanie MySQL** (MySQL Management).
2. Przy bazie WordPressa (nazwa zwykle zawiera `wp`) kliknij **Pobierz / Backup** i zapisz plik `.sql` na komputerze.
   Nie wiesz, która to baza? W Menedżerze plików otwórz `domains/domokoncept.pl/public_html/wp-config.php`
   i znajdź linię `DB_NAME` — tam jest nazwa.

**b) Pliki**
1. DirectAdmin → **Kopie zapasowe** (Create/Restore Backups) → zaznacz **Domeny** i **Bazy danych** → **Utwórz kopię**.
   Gdy przyjdzie e-mail lub kopia pojawi się na liście, pobierz ją na komputer.
2. Dodatkowo (szybki ratunek bez odtwarzania kopii) zrobimy w kroku 3 folder `_stara_strona`.

Nie idź dalej, dopóki nie masz pliku `.sql` i kopii na swoim dysku.

## 2. Wgraj paczkę na serwer (strona jeszcze działa po staremu)

1. DirectAdmin → **Menedżer plików** → wejdź w `domains/domokoncept.pl/`
   (poziom **nad** `public_html`).
2. **Utwórz folder** `nowa_strona`.
3. Wejdź do `nowa_strona` → **Prześlij pliki** → wybierz `domokoncept-live.zip`. Poczekaj do 100%.
4. Prawy klik na `domokoncept-live.zip` → **Rozpakuj** → cel: `/domains/domokoncept.pl/nowa_strona`.
5. Sprawdź, że w `nowa_strona` są bezpośrednio: `index.html`, `.htaccess`, `robots.txt`, `404.html`,
   `sitemap.xml` i foldery `assets`, `sklep`, `info`, `images`, `aranzacje`, `blog`.
   (Pliki z kropką, np. `.htaccess`, są ukryte — w Menedżerze plików może być przełącznik „pokaż ukryte”.)
6. Usuń `domokoncept-live.zip` z serwera.

Do tej chwili klienci nadal widzą starego WordPressa.

## 3. Odłóż starego WordPressa na bok

1. Wejdź w `domains/domokoncept.pl/public_html`.
2. **Utwórz folder** `_stara_strona` (w środku `public_html`, chwilowo).
3. Zaznacz **wszystko** w `public_html` **poza** folderem `_stara_strona`
   (łącznie z ukrytymi: `.htaccess`, `.user.ini`, `.well-known`) → **Przenieś** → do `_stara_strona`.
   - Wyjątek: jeśli jest folder **`.well-known`**, **zostaw go** w `public_html` (służy do certyfikatu SSL).
   - Jeśli jest folder `cgi-bin` — też może zostać.
4. Teraz przenieś cały folder `_stara_strona` piętro wyżej: z `public_html` do `domains/domokoncept.pl/`
   (żeby stara strona nie była dostępna z internetu).
   `public_html` jest teraz prawie pusty — **od tej chwili strona jest chwilowo niedostępna**, działaj sprawnie.

## 4. Wstaw nową stronę

1. Wejdź w `domains/domokoncept.pl/nowa_strona`.
2. Zaznacz **wszystko** (z ukrytymi `.htaccess` i `.nojekyll`) → **Przenieś** → do `/domains/domokoncept.pl/public_html`.
3. Wejdź w `public_html` i sprawdź, że `index.html` i `.htaccess` leżą **bezpośrednio** w `public_html`.
4. Pusty folder `nowa_strona` usuń.

Docelowy układ:

```
domains/domokoncept.pl/
├── _stara_strona/      ← stary WordPress (kopia, niedostępna z internetu)
└── public_html/
    ├── .htaccess
    ├── index.html
    ├── robots.txt
    ├── sitemap.xml
    ├── 404.html
    ├── assets/  aranzacje/  blog/  images/  info/  sklep/
    └── .well-known/   (jeśli był)
```

## 5. Uprawnienia (tylko jeśli strona pokazuje błąd 403)

Zwykle nic nie trzeba robić. Jeśli zobaczysz „403 Forbidden”:
foldery mają mieć uprawnienia **755**, pliki **644** (Menedżer plików → zaznacz → **Uprawnienia/Chmod**).

## 6. Certyfikat SSL (https) — nic nie trzeba robić

Sprawdzone 17.12.2026: domokoncept.pl, www.domokoncept.pl i test.domokoncept.pl mają ważny
certyfikat Let's Encrypt `*.domokoncept.pl` (ważny do 22.01.2027, odnawia się sam).
Certyfikat jest przypięty do domeny, nie do plików, więc podmiana plików go nie rusza.

⚠️ Ekran „Zarządzaj certyfikatami” z serwerem `srv30991.seohost.com.pl` i komunikatem
„System ACME jest wyłączony” dotyczy **serwera SeoHost, nie Twojej domeny** — niczego tam nie klikaj.

Tylko gdyby po przepięciu przeglądarka pokazała ostrzeżenie o certyfikacie: DirectAdmin →
**Certyfikaty SSL** przy domenie domokoncept.pl → Let's Encrypt dla `domokoncept.pl` i `www.domokoncept.pl` → Zapisz.

## 7. Sprawdzenie strony (od razu po kroku 4)

Otwieraj w **oknie incognito** albo odświeżaj **Ctrl + F5** (inaczej przeglądarka pokaże starą stronę z pamięci).

- [ ] https://domokoncept.pl — nowa strona główna, kłódka w pasku adresu.
- [ ] http://domokoncept.pl i https://www.domokoncept.pl przekierowują na **https://domokoncept.pl**.
- [ ] Menu: Sklep, Aranżacje, Outlet, Marki, O nas, Kontakt — każdy przycisk otwiera stronę.
- [ ] Sklep → dowolna kategoria → filtr **Producent** i lupa **Szukaj** działają.
- [ ] Dowolny produkt: zdjęcia, powiększenie zdjęcia, „Zapytaj o produkt” otwiera formularz z nazwą produktu.
- [ ] Sofa Vilmers i krzesło Paged → sekcja **wzornika**, link „Pobierz pełny wzornik (PDF)” działa.
- [ ] Sofa Vilmers (np. Boston), produkt SITS lub Comforty → pod przyciskami „Do pobrania: Karta produktu…”,
      niżej ramka **Karta produktu**; „Otwórz kartę” otwiera PDF z wymiarami.
- [ ] Marki → kliknięcie kafelka (np. Vilmers) otwiera wszystkie produkty marki; filtr **Kategoria** działa.
- [ ] Na tablecie (iPad): przyciski na pasku od razu otwierają strony, menu nie zasłania treści.
- [ ] Kontakt → „Wyślij” otwiera program pocztowy z adresem `salon@domokoncept.pl`
      (formularz działa przez pocztę klienta, nie wysyła sam z serwera).
- [ ] Baza wiedzy → dowolny artykuł się otwiera.
- [ ] https://domokoncept.pl/robots.txt pokazuje `Allow: /` (nie `Disallow`!).
- [ ] https://domokoncept.pl/sitemap.xml otwiera listę adresów.
- [ ] https://domokoncept.pl/xyz → ładna strona 404 z menu.
- [ ] To samo na telefonie (menu rozwijane spod paska).

## 8. Stare adresy z Google (przekierowania 301)

`.htaccess` ma 158 reguł, które kierują stare adresy WordPressa na nowe strony, więc linki z Google
i od klientów nie dają błędu. Sprawdź kilka (w incognito):

| Wpisz stary adres | Powinno otworzyć |
|---|---|
| https://domokoncept.pl/kontakt/ | Kontakt |
| https://domokoncept.pl/o-salonie/ | O nas |
| https://domokoncept.pl/regulamin/ | Regulamin |
| https://domokoncept.pl/koszyk/ | Sklep |
| https://domokoncept.pl/marka/sits/ | Wszystkie produkty SITS |
| https://domokoncept.pl/aris/ | Marki |
| https://domokoncept.pl/paged/ | Wszystkie produkty Paged |
| https://domokoncept.pl/baza-wiedzy/ | Baza wiedzy |
| https://domokoncept.pl/produkty/gotowe-aranzacje/salon/ | Aranżacja salonu |
| https://domokoncept.pl/produkty/sofy/sofa-modulowa/ | Sofy modułowe |
| dowolny link `https://domokoncept.pl/produkt/...` z Google | Strona tego produktu |

Sprawdź też adresy zapisane w kroku 0.

## 9. Google Search Console (tego samego dnia)

1. Wejdź na https://search.google.com/search-console i wybierz usługę **domokoncept.pl**
   (jeśli jej nie ma — **Dodaj usługę** → **Domena** → `domokoncept.pl` → potwierdź rekordem TXT w DNS w DirectAdmin).
2. Menu **Mapy witryn** → wpisz `sitemap.xml` → **Prześlij**.
3. Jeśli była zgłoszona stara mapa WordPressa (np. `sitemap_index.xml`, `wp-sitemap.xml`) — usuń ją z listy.
4. **Sprawdzenie adresu URL** → wpisz `https://domokoncept.pl/` → **Poproś o zindeksowanie**.
5. Przez 2–4 tygodnie zaglądaj do **Strony** / **Indeksowanie**: pojedyncze „404” po starych adresach są normalne
   na początku. Jeśli jakiś ważny stary adres daje 404 — prześlij mi go, dopiszę przekierowanie.

## 10. Inne rzeczy powiązane ze starą stroną

- **Google Moja Firma / Mapy, Facebook, Instagram, Allegro, katalogi firm** — jeśli linkowały do konkretnych
  podstron WordPressa, zaktualizuj je na nowe adresy (strona główna działa bez zmian).
- **Wtyczki WordPressa** (formularze, newsletter, płatności, Comfino) przestają działać razem ze starą stroną.
  Nowa strona nie ma koszyka ani płatności online — zamówienia idą przez kontakt/telefon.
- **Zadania cron** WordPressa w DirectAdmin (Cron Jobs) — jeśli są, usuń je (odwołują się do plików, których już nie ma).
- **Strona testowa** test.domokoncept.pl zostaje z `robots.txt` blokującym Google. Możesz ją zostawić albo usunąć subdomenę.

## 11. Gdyby coś poszło źle — powrót do starej strony (5 minut)

1. W `domains/domokoncept.pl/public_html` utwórz folder `_nowa_strona_wycofana`, przenieś do niego całą zawartość
   `public_html` (poza `.well-known`), a potem przenieś ten folder piętro wyżej.
2. Wejdź w `domains/domokoncept.pl/_stara_strona`, zaznacz wszystko (z ukrytymi) → **Przenieś** do `public_html`.
3. Ctrl + F5 — wraca stary WordPress (baza danych nie była ruszana, więc działa od razu).
4. Napisz, co nie działało — poprawię i powtórzymy.

## 12. Sprzątanie (po 2–4 tygodniach spokojnego działania)

- Folder `domains/domokoncept.pl/_stara_strona` możesz usunąć (masz kopię na dysku z kroku 1).
- Bazę danych WordPressa możesz usunąć w **Zarządzaniu MySQL** — tylko jeśli masz zapisany plik `.sql`.
  Nie spiesz się z tym; nie przeszkadza.
