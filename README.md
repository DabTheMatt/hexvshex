# hexvshex

Minimalistyczna, turowa gra taktyczna 3D na siatce heksagonalnej. Pierwszy setting: średniowiecze. Pole bitwy ma wyglądać jak czytelna, interaktywna makieta taktyczna — nie jak realistyczny symulator.

**Czytelność ponad efektownością.**

Kanoniczna wizja i zasady projektu: [PROJECT.md](PROJECT.md).

## Uruchomienie lokalnie

```bash
npm install
npm test
npm run dev
```

## GitHub Pages

Po wypchnięciu `main` workflow **GitHub Pages** buduje `dist` i publikuje prototyp.

1. Wejdź w repozytorium: [DabTheMatt/hexvshex](https://github.com/DabTheMatt/hexvshex).
2. **Settings → Pages**.
3. W **Build and deployment → Source** wybierz **GitHub Actions** (nie „Deploy from a branch”).
4. Poczekaj, aż workflow na `main` zakończy się na zielono (**Actions**).
5. Prototyp będzie pod:

`https://dabthematt.github.io/hexvshex/`

Jeśli dostaniesz 404, Source nadal jest ustawione na branch albo `base` w Vite nie zgadza się z nazwą repo.

## Stack (docelowy)

TypeScript, Vite, Three.js, Vitest, HTML/CSS. Deploy: GitHub Pages. Gra działa całkowicie po stronie klienta.

## Aktualny priorytet

Udowodnić trzy rzeczy:

1. Pole bitwy 40×40 hexów jest czytelne wizualnie.
2. Sterowanie kamerą jest płynne, intuicyjne i przyjemne.
3. Typy terenu oraz cztery podstawowe rodzaje jednostek można natychmiast rozpoznać.

Potem: ruch i właściwa mechanika gry.
