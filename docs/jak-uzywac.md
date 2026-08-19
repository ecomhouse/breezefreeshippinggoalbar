# Instrukcja obsługi

Ten pakiet nie ma żadnych ustawień. Istnieje po to, aby pasek postępu do darmowej dostawy
renderował się na froncie Breeze; cała konfiguracja jest w module bazowym.

## Uruchomienie

1. Zainstaluj i skonfiguruj `ecomhouse/freeshippinggoalbar` — patrz `docs/jak-uzywac.md` tamtego
   modułu. Próg, włącznik i treści komunikatów są tam.
2. Zainstaluj ten pakiet obok niego.
3. Przebuduj pliki statyczne i wyczyść cache:

   ```bash
   bin/magento setup:static-content:deploy -f
   bin/magento cache:flush
   ```

To cała instalacja. Jeśli pasek działa na Lumie, od teraz działa też na Breeze.

## Co powinno być widoczne

Na widokach sklepu `/breeze_*/`, przy włączonym pasku i ustawionym progu:

- **Strona koszyka** — pasek nad zawartością koszyka, na pełną szerokość.
- **Minikoszyk** — ten sam pasek pod podsumowaniem, nad przyciskiem przejścia do kasy.

Oba przechodzą w stan „przesyłka jest bezpłatna" po osiągnięciu progu, z tą samą treścią i tym
samym formatowaniem waluty co Luma — bo oba czytają ten sam payload z serwera.

## Stylowanie

Style są w `view/frontend/web/css/breeze/_default.less` — to jeden z
[punktów wejścia CSS](https://breezefront.com/docs/styles) Breeze. Motyw kompiluje ten plik
automatycznie, nie trzeba nic deklarować w layoucie ani ładować osobnego arkusza.

Plik jest **samowystarczalny**: nie odwołuje się do żadnej zmiennej ani mixinu motywu, więc
kompiluje się pod dowolnym motywem Breeze — także takim, który nie dziedziczy po `breeze-blank`
i nie ma nazw LESS Breeze. Kolory czytają zmienne CSS Breeze z wartością zapasową:

```less
@freeshipping-goal-bar__accent-color: ~'rgba(var(--brand-color, 25, 121, 195), 1)';
```

Jeśli motyw definiuje te zmienne — `--brand-color`, `--muted-bg`, `--base-color`, `--base-bg`,
`--success-color`, `--success-bg` — pasek przejmuje paletę sklepu w czasie działania, razem z
trybem ciemnym. Jeśli nie, zadziała wartość zapasowa.

Dwa sposoby na przestylowanie:

- **Nadpisz zmienne modułu** w LESS-ie motywu (`@freeshipping-goal-bar__background`,
  `@freeshipping-goal-bar__accent-color`, `@freeshipping-goal-bar__border-radius`,
  `@freeshipping-goal-bar__track-height` oraz odpowiedniki `-reached__*`).
- **Albo ustaw zmienne CSS**, które pasek już czyta — wtedy zmiana obejmie spójnie resztę motywu.

Jaśniejszy koniec gradientu to ten sam kolor przy alfie `.55`, więc pasek pozostaje
monochromatyczny niezależnie od ustawionej barwy — `lighten()` nie działa na CSS `var()`.

Nazwy klas są identyczne jak w wersji dla Lumy:

| Klasa | Element |
|---|---|
| `.freeshipping-goal-bar` | kontener zewnętrzny |
| `.freeshipping-goal-bar-reached` | dokładana po osiągnięciu progu |
| `.freeshipping-goal-bar-message` | zdanie nad paskiem |
| `.freeshipping-goal-bar-amount` | wyróżniona brakująca kwota |
| `.freeshipping-goal-bar-track` / `-fill` | sam pasek |
| `.freeshipping-goal-bar-limit` | etykiety `0` i progu |

Dopisując własne reguły w tym module, zachowaj dwie osłony CSS Breeze: wszystko, co wpływa na
wymiary i pozycję, wchodzi do `& when (@critical)`, reszta do `& when not (@critical)`. Reguły
poza osłonami trafiają do obu arkuszy naraz.

## Rozwiązywanie problemów

### Pasek jest na Lumie, ale nie ma go na Breeze

1. `bin/magento module:status EcomHouse_BreezeFreeShippingGoalBar` musi zwrócić
   `Module is enabled`.
2. Przebuduj pliki statyczne — bundle Breeze jest zasobem generowanym:

   ```bash
   bin/magento setup:static-content:deploy -f
   bin/magento cache:flush
   ```

3. Odśwież stronę z pominięciem cache przeglądarki — przeglądarki trzymają zarówno bundle JS,
   jak i arkusz stylów.

### Pasek renderuje się bez stylów

Skompilowany CSS motywu jest nieaktualny — LESS modułu jest wbudowywany w motywowe `default.css`
i `deferred-default.css`, więc po każdej zmianie trzeba przebudować statyki:

```bash
bin/magento setup:static-content:deploy -f
bin/magento cache:flush
```

### W minikoszyku widać język poprzedniego widoku sklepu

Sekcja customer-data jest zapisywana per przeglądarka, nie per widok sklepu. Dowolna akcja na
koszyku ją odświeża. Dotyczy to każdej sekcji customer-data w Magento, nie tylko tej.

### Pasek stoi pod tabelą produktów

Nie zadziałała reguła kolejności dla Breeze, co również wskazuje na nieaktualne pliki statyczne.
Przebuduj je.
