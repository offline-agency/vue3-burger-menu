# Memoria: aggiornamento ecosistema Vue

- Data: 2026-12-14 · Tipo: LIBRERIA · Node target: 26.15.0 (linea 26 "Lithium", Active LTS; CI anche su 24)
- Esito controllo compatibilità: VIA LIBERA (nessun bloccante, dry install senza ERESOLVE)

## Baseline (Vue CLI 4, Node 26 con `--openssl-legacy-provider`)
- `npm pack --dry-run`: LICENSE, README.md, package.json, `dist/vue3-burger-menu.common.js`, `dist/vue3-burger-menu.umd.js` (5 file).
- Export (oggetto default): Menu, Slide, Bubble, Reveal, Push, PushRotate, ScaleDown, ScaleRotate, Stack, FallDown, Elastic.
- Props di Menu: isOpen, right, width, disableEsc, noOverlay, onStateChange, burgerIcon, crossIcon, disableOutsideClick, closeOnNavigation.
- CSS inline nel JS (iniettato con un tag `<style>` all'import). UMD: global `vue3-burger-menu`, `Vue` esterno.

## Mappa pacchetti
| Prima | Dopo |
| --- | --- |
| @vue/cli-service/-plugin-babel/-plugin-eslint 4, @vue/compiler-sfc, less-loader | vite 8, @vitejs/plugin-vue 6, vite-plugin-css-injected-by-js 5 |
| eslint 6, babel-eslint, eslint-plugin-vue 7 | eslint 10 (flat config), eslint-plugin-vue 10, vue-eslint-parser 10, @eslint/js, globals |
| less 3 | less 4 |
| nessun test | vitest 5, @vue/test-utils 2, jsdom 31 |

## Passi e problemi
1. `.nvmrc` = 26.
2. Vite lib mode (`vite.config.mjs`, `.mjs` perché il package non è `type: module`). Servono `resolve.extensions` con `.vue` (import senza estensione) e `publicDir: false` (altrimenti `public/` finisce in `dist/`). Contratto verificato: stessi file, stessi export, CSS inline, global `Vue`.
3. Test smoke Vitest. Difetto preesistente: `fallDown.vue` usa `this.sideNav` (undefined in Vue 3, serve `this.$refs.sideNav`), crash al mount; tracciato con `it.fails`. `bubble.vue` ha lo stesso problema nei metodi.
4. ESLint flat config. `vue/multi-word-component-names` e `no-reserved-component-names` ora sono in "essential": registrazione locale `Menu` → `BurgerMenu` e `name` dei componenti reso multi-parola (`Burger<Variante>`), senza disattivare regole. Unica differenza osservabile col baseline: la proprietà `name` dei componenti.
5. CI GitHub Actions (Node 26 e 24), README aggiornato.

## Decisioni / follow-up
- `build` e `build-bundle` ora producono entrambi la libreria; il demo è `build:demo` (output `dist-demo/`).
- Rimosso dal playground lo snippet Universal Analytics (spento nel 2023).
- Raccomandazioni non applicate: `vue` è in `dependencies` (andrebbe in `peerDependencies`); correggere `this.sideNav` → `this.$refs.sideNav` in FallDown/Bubble; `watch(right.value, ...)` in Menu.vue osserva un booleano non reattivo (warning Vue); aggiungere `exports` map/`module`; committare un lockfile e passare a `npm ci` in CI; dipendenza `vue` ^3.0.0-0 troppo larga.
- Nessun release triggerato (nessun semantic-release in repo).
- `gh` non installato: PR non aperta da CLI, usare l'URL di confronto.
- Branch: chore/vue-ecosystem-upgrade
