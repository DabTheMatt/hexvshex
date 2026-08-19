# hexvshex

## 1. Wizja projektu

hexvshex to minimalistyczna, turowa gra taktyczna 3D rozgrywana na polu bitwy zbudowanym na siatce heksagonalnej.

Pierwszym settingiem gry jest średniowiecze.

Gra powinna sprawiać wrażenie czytelnej, interaktywnej makiety taktycznej, a nie realistycznego symulatora pola bitwy.

Najważniejsza zasada projektowa:

**Czytelność ponad efektownością.**

Każdy element wizualny i każda mechanika powinny pomagać graczowi zrozumieć sytuację taktyczną.

Gra powinna być:

- łatwa do odczytania,
- łatwa do nauczenia,
- wizualnie charakterystyczna,
- interesująca taktycznie,
- wystarczająco prosta technicznie, aby można ją było szybko rozwijać i modyfikować.

Inspiracją mogą być gry planszowe, bitewne i taktyczne gry 3D, w tym Vae Victis, ale wyłącznie w zakresie sposobu prezentowania pola bitwy jako przestrzeni taktycznej 3D.

Nie kopiuj identyfikacji wizualnej Vae Victis ani żadnej innej gry.

hexvshex musi wypracować własny, łatwo rozpoznawalny minimalistyczny język wizualny.

## 2. Główne zasady projektowe

### 2.1 Czytelność ponad efektownością

Informacja o stanie gry ma zawsze pierwszeństwo przed efektami wizualnymi.

Unikaj niepotrzebnych:

- cząsteczek,
- bloom,
- depth of field,
- efektów wolumetrycznych,
- realistycznych odbić,
- skomplikowanych shaderów,
- nadmiernych animacji,
- dekoracyjnego bałaganu.

Efekty powinny być dodawane tylko wtedy, gdy przekazują użyteczną informację.

### 2.2 Sylwetka ważniejsza niż detal

Jednostka musi być rozpoznawalna po sylwetce przy normalnym poziomie zoomu.

Przykłady:

- rycerz konny → koń + jeździec,
- włócznik → długa, wyraźnie widoczna włócznia,
- łucznik → wyraźnie widoczny łuk,
- rycerz pieszy → tarcza + miecz + ciężka sylwetka.

Broń i charakterystyczne elementy jednostek mogą być lekko przeskalowane, jeżeli poprawia to czytelność.

### 2.3 Najpierw mapa taktyczna

Pole bitwy powinno wyglądać jak jeden spójny, minimalistyczny krajobraz.

Nie powinno wyglądać jak 1600 osobnych heksagonalnych kafelków.

Siatka hex istnieje pod powierzchnią krajobrazu jako logiczna struktura gry.

Siatka staje się bardziej widoczna wtedy, gdy jest potrzebna:

- przy wyborze jednostki,
- podczas pokazywania zasięgu ruchu,
- podczas celowania,
- podczas wyświetlania ścieżki,
- podczas sprawdzania terenu.

### 2.4 Proste zasady, ważne pozycjonowanie

Pierwsze wersje gry powinny unikać nadmiernej symulacji.

Głębia taktyczna powinna wynikać przede wszystkim z:

- pozycjonowania,
- terenu,
- wysokości,
- ruchu,
- różnic pomiędzy jednostkami,
- zasięgu ataku.

Nie dodawaj systemów tylko dlatego, że istniały historycznie.

## 3. Stack technologiczny

Używamy:

- Git
- GitHub
- TypeScript
- Vite
- Three.js
- Vitest
- HTML
- CSS
- GitHub Actions
- GitHub Pages

Nie dodawaj frameworków ani zależności bez wyraźnej potrzeby.

W szczególności nie dodawaj Reacta, dopóki złożoność UI faktycznie tego nie uzasadni.

Pierwsza wersja gry działa całkowicie po stronie klienta.

Backend nie jest potrzebny.

## 4. Architektura

Logika gry musi być niezależna od renderowania.

Renderer wizualizuje stan gry, ale nie może definiować zasad gry.

Docelowa struktura:

```
src/
  game/
    hex/
    map/
    units/
    terrain/
    movement/
    combat/
    turns/
    tutorial/
  renderer/
    terrain/
    units/
    camera/
    lighting/
    effects/
  ui/
    hud/
    panels/
    tooltips/
  data/
    units/
    terrain/
    weapons/
  input/
  utils/
  main.ts
```

Nie traktuj obiektów Three.js jako obiektów logiki gry.

Źle:

```ts
class Knight extends THREE.Mesh {}
```

Dobrze:

```ts
interface Unit {
  id: UnitId;
  type: UnitType;
  position: HexCoord;
  hp: number;
}
```

Renderer osobno odwzorowuje taki stan na obiekty Three.js.

## 5. Siatka hex

Początkowy rozmiar pola bitwy:

40 × 40 hexów

Używamy poprawnego matematycznego systemu współrzędnych hex.

Preferowana reprezentacja: współrzędne axial `(q, r)`

```ts
interface HexCoord {
  q: number;
  r: number;
}
```

Obliczenia związane z hexami muszą znajdować się w warstwie logiki gry i nie mogą zależeć od Three.js.

Należy przygotować funkcje dla:

- sąsiadów,
- odległości,
- konwersji współrzędnych,
- konwersji hex → pozycja świata 3D,
- wyszukiwania hexów w zadanym promieniu.

## 6. Elewacja

Teren obsługuje kilka dyskretnych poziomów wysokości.

Początkowy zakres:

```
0
1
2
3
4
```

Logika gry traktuje wysokość jako wartość dyskretną.

Renderer może wizualnie łagodzić lub łączyć przejścia wysokości, jeżeli poprawia to wygląd mapy.

W przyszłości elewacja będzie wpływać na:

- ruch,
- linię widzenia,
- ostrzał dystansowy,
- przewagę obronną.

Nie implementuj wszystkich tych mechanik w pierwszym etapie.

## 7. Teren

Początkowe rodzaje terenu:

- `FIELD`
- `FOREST`
- `SWAMP`
- `WATER`
- `FORD`

### Pole / trawa

Podstawowy teren.

Cechy:

- niski koszt ruchu,
- otwarta przestrzeń,
- dobry teren dla kawalerii.

### Las

Cechy:

- wolniejszy ruch,
- wizualnie reprezentowany przez niewielką liczbę prostych drzew,
- w przyszłości wpływa na obronę i widoczność.

### Bagno

Cechy:

- wysoki koszt ruchu,
- niekorzystne dla kawalerii,
- wizualnie płaskie,
- łatwe do odróżnienia od pola.

### Woda / rzeka

Cechy:

- normalnie nieprzekraczalna,
- rzeki powinny wizualnie tworzyć ciągłe elementy geograficzne.

Rzeka nie może wyglądać jak przypadkowy ciąg niebieskich hexów.

### Bród

Pozwala jednostkom przekraczać rzekę.

Musi być łatwo rozpoznawalny wizualnie.

## 8. Jednostki

Jednostka w logice gry reprezentuje cały oddział/formację, a nie pojedynczego żołnierza.

Początkowe typy jednostek:

- `FOOT_KNIGHTS`
- `MOUNTED_KNIGHTS`
- `SPEARMEN`
- `ARCHERS`

### Rycerze piesi

Rola:

- ciężka piechota,
- wysoka odporność,
- silni w walce bezpośredniej,
- stosunkowo wolni.

Identyfikacja wizualna:

- tarcza,
- miecz,
- ciężka sylwetka.

### Rycerze konni

Rola:

- wysoka mobilność,
- duża siła ofensywna na otwartym terenie,
- w przyszłości możliwość szarży.

Identyfikacja wizualna:

- koń,
- jeździec,
- bardzo czytelna sylwetka.

### Włócznicy

Rola:

- piechota defensywna,
- szczególnie skuteczna przeciw kawalerii.

Identyfikacja wizualna:

- długie i dobrze widoczne włócznie.

### Łucznicy

Rola:

- atak dystansowy,
- słabi w walce bezpośredniej.

Identyfikacja wizualna:

- łuk,
- lżejsza sylwetka.

## 9. Reprezentacja oddziałów

W trybie Simple jedna stylizowana figurka może reprezentować cały oddział.

Przykład:

```
SIMPLE
      ♞
DETAILED
   ♞  ♞
     ♞
```

Jest to wyłącznie różnica renderowania.

Stan i zasady gry pozostają identyczne.

## 10. Styl wizualny

hexvshex używa stylu:

**minimalistyczna, stylizowana makieta taktyczna 3D**

Nie dążymy do fotorealizmu.

Używamy:

- prostej geometrii,
- mocnych i czytelnych sylwetek,
- płaskich lub lekko cieniowanych materiałów,
- ograniczonej palety kolorów,
- czystych form terenu,
- czytelnych cieni.

Materiały powinny być przede wszystkim matowe.

Unikamy szczegółowych, fotograficznych tekstur.

## 11. Język kolorów

Rodzaje terenu muszą być rozpoznawalne przede wszystkim przez kolor i formę.

Ogólny kierunek:

**Pola** — ciepła, stonowana zieleń.

**Las** — ciemniejsza, głęboka zieleń.

**Bagno** — desaturowana zieleń wpadająca w brąz.

**Woda** — stonowany niebieski / niebiesko-szary / delikatny turkus.

**Boki elewacji** — kolory ziemi, gliny i skały.

Dokładne kolory powinny być zdefiniowane centralnie w konfiguracji motywu wizualnego.

```ts
interface VisualTheme {
  field: string;
  forest: string;
  swamp: string;
  water: string;
  earth: string;
}
```

Paleta będzie dopracowywana podczas kolejnych iteracji.

## 12. Armie

Nie koloruj całych jednostek intensywnie na czerwono lub niebiesko.

Armie powinny być rozróżniane przede wszystkim przez ograniczone elementy heraldyczne:

- tarcze,
- proporce,
- fragmenty ubioru,
- niewielkie akcenty kolorystyczne.

Dzięki temu jednostki pozostają częścią naturalnego krajobrazu, ale nadal można łatwo określić ich przynależność.

## 13. Chorągwie

Chorągwie i proporce są potencjalnie ważnym elementem identyfikacji wizualnej hexvshex.

Mogą komunikować:

- przynależność do armii,
- pozycję oddziału,
- stan zaznaczenia.

Przy dużym oddaleniu kamery chorągwie mogą być ważniejsze dla czytelności niż modele samych żołnierzy.

Powinny pozostać proste i czytelne.

## 14. Wizualizacja hexów

Nie rysuj stale mocnych konturów wszystkich hexów.

Stan domyślny:

- siatka subtelna lub prawie niewidoczna.

Podczas interakcji:

- wybrany hex → wyraźny kontur,
- dostępny ruch → delikatne podświetlenie,
- możliwy atak → osobne podświetlenie,
- ścieżka ruchu → prosty i czytelny wskaźnik.

Siatka taktyczna powinna pojawiać się wtedy, gdy jest potrzebna, i znikać w tle, gdy nie przekazuje informacji.

## 15. Kamera

Kamera jest jednym z kluczowych elementów identyfikacji gry.

Musi obsługiwać:

- zoom,
- przesuwanie,
- obrót wokół pola bitwy.

Kąt kamery zmienia się płynnie zależnie od zoomu.

Przy maksymalnym oddaleniu kamera zapewnia wysoki widok taktyczny, zbliżony do widoku mapowego/izometrycznego.

Podczas przybliżania kąt patrzenia stopniowo się obniża.

Docelowy kąt przy dużym zbliżeniu: około 40° nad płaszczyzną poziomą.

Nie implementuj dwóch osobnych trybów kąta kamery.

Użyj płynnej interpolacji zależnej od zoomu.

Koncepcyjnie:

```ts
cameraAngle = lerp(closeAngle, farAngle, zoomFactor);
```

Sterowanie powinno przypominać kontrolowanie mapy strategicznej, a nie swobodną kamerę edytora 3D.

## 16. Oświetlenie

Oświetlenie powinno pozostać celowo proste.

Początkowa konfiguracja:

- jedno główne światło kierunkowe,
- światło ambient / hemisphere,
- miękkie, czytelne cienie.

Cienie są ważne, ponieważ pomagają odczytać:

- pozycję jednostek,
- wysokość terenu,
- kształt krajobrazu.

Nie używaj oświetlenia głównie do tworzenia filmowych efektów.

## 17. Tryb Simple / Detailed

Gra powinna obsługiwać dwa sposoby renderowania:

- `SIMPLE`
- `DETAILED`

Należy uwzględnić ten podział w architekturze renderera od początku.

Nie może on wpływać na mechanikę gry.

| Simple | Detailed |
| --- | --- |
| jedna figurka oddziału | mała formacja |
| niewiele drzew | kilka drzew |
| minimalne dekoracje | dodatkowa roślinność i bryły |
| proste cienie | dokładniejsze cienie |
| minimalna geometria | nieco bogatsza geometria |

Tryb Detailed nadal pozostaje minimalistyczny.

Detailed nie oznacza realistyczny.

## 18. Początkowa filozofia mechaniki

Pierwsza wersja powinna używać niewielkiej liczby statystyk.

```ts
interface UnitDefinition {
  movement: number;
  attack: number;
  defense: number;
  range: number;
  maxHp: number;
}
```

Nie dodawaj przedwcześnie:

- morale,
- zmęczenia,
- zaopatrzenia,
- amunicji,
- dowódców,
- pogody,
- złożonego systemu pancerza,
- wielu typów obrażeń.

Te systemy mogą zostać ocenione później.

## 19. Relacje między jednostkami

Początkowe zależności taktyczne:

**Rycerze konni** — duża mobilność i potencjał ofensywny na otwartym terenie.

**Włócznicy** — silna defensywna odpowiedź na kawalerię.

**Rycerze piesi** — silna, uniwersalna jednostka do walki wręcz.

**Łucznicy** — atakują z dystansu, ale wymagają ochrony.

Relacje te nie powinny powodować automatycznych zwycięstw.

Znaczenie mają również:

- teren,
- pozycja,
- elewacja,
- stan oddziału.

## 20. Tryb gry

Początkowy cel: lokalna bitwa dwóch graczy w trybie hot-seat.

Na początku nie potrzebujemy multiplayera sieciowego.

AI nie jest wymagane w pierwszym grywalnym prototypie.

## 21. Początkowy warunek zwycięstwa

Pierwszy warunek zwycięstwa powinien być prosty:

**Pokonaj wszystkie oddziały przeciwnika.**

Później możemy dodać bardziej interesujące cele:

- przejęcie punktów,
- obronę obszaru,
- przetrwanie określonej liczby tur,
- eskortę,
- przebicie się przez linię przeciwnika.

## 22. Filozofia rozwoju

Projekt rozwijamy przez małe, grywalne etapy.

Nie próbuj implementować kompletnej architektury całej przyszłej gry z wyprzedzeniem.

Preferowana kolejność:

```
pole bitwy 3D
        ↓
interakcja z hexami
        ↓
wybór jednostki
        ↓
ruch
        ↓
system tur
        ↓
walka wręcz
        ↓
walka dystansowa
        ↓
modyfikatory terenu
        ↓
wpływ elewacji
        ↓
line of sight
        ↓
AI
        ↓
tutorial
```

Po każdym etapie gra powinna pozostać uruchamialna.

## 23. Pierwszy prototyp techniczny

Pierwszy prototyp koncentruje się przede wszystkim na polu bitwy, wyglądzie i interakcji.

Wymagane:

- projekt Vite,
- TypeScript,
- Three.js,
- mapa 40×40 hexów,
- współrzędne axial,
- kilka poziomów elewacji,
- pola,
- las,
- bagna,
- rzeka/woda,
- bród,
- podstawowe proceduralne generowanie mapy,
- cztery wizualne typy jednostek,
- proste modele 3D,
- cienie,
- przesuwanie kamery,
- obrót kamery,
- zoom,
- kąt kamery zależny od zoomu,
- hover nad hexem,
- wybór hexa,
- przełącznik Simple/Detailed.

Pierwszy prototyp nie wymaga kompletnego systemu walki.

## 24. Wydajność

Mapa 40×40 zawiera 1600 hexów.

Architektura renderowania musi brać to pod uwagę.

Unikaj tworzenia kosztownych osobnych obiektów bez potrzeby.

Tam, gdzie ma to sens, rozważ:

- InstancedMesh,
- współdzieloną geometrię,
- współdzielone materiały,
- object pooling,
- proste strategie LOD.

Jednocześnie:

Nie optymalizuj przedwcześnie bez pomiarów.

Najpierw kod powinien być prosty i zrozumiały.

## 25. Projektowanie oparte na danych

Definicje jednostek i terenu powinny być w miarę możliwości data-driven.

Unikaj rozbudowanych hierarchii klas dla każdego typu jednostki.

Preferuj:

```
Unit
+
UnitDefinition
```

zamiast:

```
Unit
  ├── Knight
  ├── MountedKnight
  ├── Spearman
  └── Archer
```

chyba że późniejsze zachowanie jednostek rzeczywiście wymaga specjalizacji.

## 26. Testy

Zasady gry i matematyka hexów muszą być możliwe do testowania bez Three.js.

Używaj Vitest między innymi do testowania:

- odległości między hexami,
- sąsiadów,
- zasięgów ruchu,
- pathfindingu,
- obliczeń walki.

Renderer na początku nie wymaga rozbudowanych testów automatycznych.

## 27. Zasady jakości kodu

Cursor powinien:

- używać ścisłego typowania TypeScript,
- preferować małe, wyspecjalizowane moduły,
- unikać `any`,
- unikać niepotrzebnych abstrakcji,
- unikać ogromnych klas typu Manager,
- unikać ukrytego globalnego stanu,
- oddzielać stan gry od stanu renderera,
- komentować decyzje, a nie oczywistą składnię,
- centralizować konfigurację i stałe,
- współdzielić geometrię i materiały tam, gdzie ma to sens.

Przed dodaniem dużej zależności lub nowego wzorca architektonicznego wyjaśnij, dlaczego jest potrzebny.

## 28. Kontrola zakresu

Nie implementuj funkcji tylko dlatego, że mogą kiedyś być przydatne.

Jeżeli dana funkcja należy do późniejszego etapu, pozostaw czytelne miejsce na jej przyszłe dodanie zamiast implementować ją z wyprzedzeniem.

Unikaj architektury budowanej pod hipotetyczne potrzeby.

Priorytet:

**małe → grywalne → zrozumiałe → testowalne → rozszerzalne**

a nie:

kompletne → generyczne → przygotowane na każdą przyszłość.

## 29. Test decyzji wizualnej

Przy każdej propozycji dodania nowego elementu wizualnego zadaj pytania:

1. Czy poprawia czytelność pola bitwy?
2. Czy przekazuje informację o stanie gry?
3. Czy tę samą informację można przekazać prościej?
4. Czy pasuje do minimalistycznej identyfikacji hexvshex?
5. Czy pozostaje czytelny przy normalnym zoomie taktycznym?

Jeżeli odpowiedź jest głównie negatywna, nie dodawaj tego elementu.

## 30. Tożsamość produktu

hexvshex powinno docelowo być rozpoznawalne na pojedynczym screenie nawet bez widocznego logo.

Tożsamość powinna wynikać z połączenia:

- minimalistycznego terenu 3D,
- warstwowej elewacji,
- ograniczonej palety kolorów,
- czytelnych sylwetek jednostek,
- chorągwi i heraldyki,
- subtelnej struktury hexów,
- płynnej kamery taktycznej,
- mocnej hierarchii informacji.

Pole bitwy powinno sprawiać wrażenie:

żywej, minimalistycznej średniowiecznej mapy taktycznej zbudowanej na niewidocznej siatce hex.

Nie realistycznego pola bitwy.

Nie zbioru kafelków planszowych.

Nie wizualnej kopii innej gry.

## 31. Aktualny priorytet

Aktualnym celem nie jest stworzenie kompletnej gry.

Najbliższy etap ma udowodnić trzy rzeczy:

1. Pole bitwy 40×40 hexów jest czytelne wizualnie.
2. Sterowanie kamerą jest płynne, intuicyjne i przyjemne.
3. Typy terenu oraz cztery podstawowe rodzaje jednostek można natychmiast rozpoznać.

Po osiągnięciu tych trzech celów przechodzimy do systemu ruchu i właściwej mechaniki gry.
