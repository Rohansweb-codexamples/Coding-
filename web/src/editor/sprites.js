// Built-in sprite and backdrop art.
//
// Everything here is inline SVG turned into a data URL, so the sprite library
// ships with the app and the canvas can draw any entry without extra downloads.

const svgUrl = (inner, w = 120, h = 120) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`,
  )}`

const INK = '#2c3152'
const stick = (paths, extra = '') =>
  `<g fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${paths}</g>` +
  `<circle cx="60" cy="24" r="13" fill="${INK}"/>${extra}`

export const SPRITE_GROUPS = ['Stick figures', 'Christmas', 'Animals', 'Arrows', 'Objects']

export const SPRITES = {
  elf: { label: 'Elf dancer', group: 'Christmas', animated: true },

  // ---------------------------------------------------------- stick figures
  'stick-stand': {
    label: 'Stick figure',
    group: 'Stick figures',
    svg: svgUrl(stick('<path d="M60 38v40M60 50l-19 11M60 50l19 11M60 78l-16 36M60 78l16 36"/>')),
  },
  'stick-walk': {
    label: 'Stick walking',
    group: 'Stick figures',
    svg: svgUrl(stick('<path d="M60 38v40M60 50l-20 7M60 50l18 15M60 78l-23 34M60 78l24 30"/>')),
  },
  'stick-wave': {
    label: 'Stick waving',
    group: 'Stick figures',
    svg: svgUrl(stick('<path d="M60 38v40M60 50l-19 11M60 50l17-13M77 37l4-13M60 78l-15 36M60 78l15 36"/>')),
  },
  'stick-jump': {
    label: 'Stick jumping',
    group: 'Stick figures',
    svg: svgUrl(stick('<path d="M60 40v38M60 52l-21-9M60 52l21-9M60 78l-19 21-5 15M60 78l19 21 5 15"/>')),
  },
  'stick-dance': {
    label: 'Stick dancing',
    group: 'Stick figures',
    svg: svgUrl(stick('<path d="M60 38v40M60 50l-19-13M60 50l19-13M60 78l-17 36M60 78l21 26"/>')),
  },

  // -------------------------------------------------------------- Christmas
  'worker-elf-1': { label: 'Workshop elf 1', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-1-front.svg' },
  'worker-elf-2': { label: 'Workshop elf 2', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-2-front.svg' },
  'worker-elf-3': { label: 'Workshop elf 3', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-3-front.svg' },
  'worker-elf-4': { label: 'Workshop elf 4', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-4-front.svg' },
  'worker-elf-5': { label: 'Workshop elf 5', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-5-front.svg' },
  'worker-elf-6': { label: 'Workshop elf 6', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-6-front.svg' },
  'worker-elf-side-1': { label: 'Workshop elf 1 (side)', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-1-side.svg' },
  'worker-elf-side-2': { label: 'Workshop elf 2 (side)', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-2-side.svg' },
  'worker-elf-side-3': { label: 'Workshop elf 3 (side)', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/elf-3-side.svg' },
  'workshop-elf': { label: 'Christmas elf (Rohan’s art)', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/02-christmas-elf.png' },
  'polar-bear': { label: 'Polar bear', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/03-polar-bear.png' },
  'christmas-sheep': { label: 'Christmas sheep', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/04-christmas-sheep.png' },
  'christmas-rabbit': { label: 'Christmas rabbit', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/07-christmas-rabbit.png' },
  'nutcracker': { label: 'Nutcracker', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/08-nutcracker.png' },
  'christmas-penguin': { label: 'Christmas penguin', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/14-christmas-penguin.png' },
  'tree-elf': { label: 'Tree workshop elf', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmasgames/main/public/google-santa-village/tree-elf.svg' },
  'reindeer-real': { label: 'Reindeer', group: 'Christmas', svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/01-reindeer.png' },
  'google-reindeer-1': { label: 'Tracker reindeer 1', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/demoscene/img/easteregg-wrangler-reindeer1-1.svg' },
  'google-reindeer-2': { label: 'Tracker reindeer 2', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/demoscene/img/easteregg-wrangler-reindeer2-1.svg' },
  'rudolph': { label: 'Rudolph', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/rudolph.svg' },
  'sleigh': { label: 'Santa’s sleigh', group: 'Christmas', svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/img/sleigh/sleigh-s-santa.svg' },
  santa: {
    label: 'Santa',
    group: 'Christmas',
    svg: svgUrl(`
      <ellipse cx="60" cy="102" rx="27" ry="16" fill="#c62828"/>
      <circle cx="60" cy="46" r="18" fill="#f7d9c4"/>
      <path d="M48 56q12 16 24 0z" fill="#fff"/>
      <path d="M40 44a20 20 0 0 1 40 0z" fill="#e53935"/>
      <rect x="41" y="30" width="38" height="7" rx="3.5" fill="#fff"/>
      <circle cx="60" cy="21" r="6" fill="#fff"/>
      <circle cx="54" cy="43" r="2.2" fill="#2c3152"/>
      <circle cx="66" cy="43" r="2.2" fill="#2c3152"/>
      <circle cx="60" cy="50" r="3" fill="#e57373"/>`),
  },
  tree: {
    label: 'Christmas tree',
    group: 'Christmas',
    svg: svgUrl(`
      <rect x="53" y="88" width="14" height="24" rx="3" fill="#8d6e63"/>
      <polygon points="60,12 92,60 28,60" fill="#2e7d32"/>
      <polygon points="60,36 102,90 18,90" fill="#43a047"/>
      <circle cx="46" cy="70" r="4" fill="#ffd54f"/>
      <circle cx="72" cy="58" r="4" fill="#ef5350"/>
      <circle cx="62" cy="80" r="4" fill="#42a5f5"/>
      <circle cx="36" cy="82" r="3.5" fill="#ab47bc"/>
      <circle cx="86" cy="80" r="3.5" fill="#ffd54f"/>`),
  },
  snowman: {
    label: 'Snowman',
    group: 'Christmas',
    svg: svgUrl(`
      <ellipse cx="60" cy="94" rx="32" ry="24" fill="#f7fbff" stroke="#b0bec5" stroke-width="3"/>
      <ellipse cx="60" cy="58" rx="24" ry="21" fill="#fff" stroke="#b0bec5" stroke-width="3"/>
      <circle cx="60" cy="30" r="17" fill="#fff" stroke="#b0bec5" stroke-width="3"/>
      <rect x="43" y="14" width="34" height="7" rx="3" fill="#2c3152"/>
      <rect x="51" y="2" width="18" height="14" rx="3" fill="#2c3152"/>
      <circle cx="54" cy="28" r="2.2" fill="#2c3152"/>
      <circle cx="66" cy="28" r="2.2" fill="#2c3152"/>
      <polygon points="60,34 76,38 60,41" fill="#fb8c00"/>
      <circle cx="60" cy="58" r="2.4" fill="#2c3152"/>
      <circle cx="60" cy="74" r="2.4" fill="#2c3152"/>
      <path d="M44 44l-16 12M76 44l16 12" stroke="#8d6e63" stroke-width="4" stroke-linecap="round"/>`),
  },
  reindeer: {
    label: 'Reindeer',
    group: 'Christmas',
    svg: svgUrl(`
      <path d="M42 50l-9-20M42 50l-17 3M78 50l9-20M78 50l17 3" stroke="#6d4c41" stroke-width="5" stroke-linecap="round" fill="none"/>
      <ellipse cx="60" cy="80" rx="27" ry="27" fill="#a1683a"/>
      <ellipse cx="60" cy="92" rx="15" ry="12" fill="#c99a6b"/>
      <circle cx="50" cy="72" r="3.4" fill="#2c3152"/>
      <circle cx="70" cy="72" r="3.4" fill="#2c3152"/>
      <circle cx="60" cy="92" r="6" fill="#e53935"/>
      <path d="M33 76q-10 4-14 14" stroke="#a1683a" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  },
  gift: {
    label: 'Gift',
    group: 'Christmas',
    svg: svgUrl(`
      <rect x="24" y="46" width="72" height="60" rx="5" fill="#1e88e5"/>
      <rect x="24" y="46" width="72" height="14" rx="5" fill="#42a5f5"/>
      <rect x="54" y="46" width="12" height="60" fill="#ffd54f"/>
      <path d="M60 46q-18-4-18-14t16-2q2 8 2 16z" fill="#ffd54f"/>
      <path d="M60 46q18-4 18-14t-16-2q-2 8-2 16z" fill="#ffd54f"/>`),
  },
  star: {
    label: 'Star',
    group: 'Christmas',
    svg: svgUrl(
      `<polygon points="60,6 73,44 113,44 81,68 93,106 60,82 27,106 39,68 7,44 47,44" fill="#ffca28" stroke="#f9a825" stroke-width="3"/>`,
    ),
  },
  cane: {
    label: 'Candy cane',
    group: 'Christmas',
    svg: svgUrl(`
      <path d="M78 106V44a18 18 0 0 0-36 0" stroke="#e53935" stroke-width="16" fill="none" stroke-linecap="round"/>
      <path d="M78 106V44a18 18 0 0 0-36 0" stroke="#fff" stroke-width="16" fill="none" stroke-linecap="round" stroke-dasharray="7 11"/>`),
  },
  bell: {
    label: 'Bell',
    group: 'Christmas',
    svg: svgUrl(`
      <path d="M60 18a26 26 0 0 1 26 26v30l10 14H24l10-14V44a26 26 0 0 1 26-26z" fill="#ffca28" stroke="#f9a825" stroke-width="3"/>
      <circle cx="60" cy="98" r="9" fill="#8d6e63"/>
      <rect x="54" y="10" width="12" height="10" rx="5" fill="#f9a825"/>`),
  },
  snowflake: {
    label: 'Snowflake',
    group: 'Christmas',
    svg: svgUrl(`
      <g stroke="#4fc3f7" stroke-width="6" stroke-linecap="round" fill="none">
        <path d="M60 12v96M20 36l80 48M100 36L20 84"/>
        <path d="M60 30l-12-12M60 30l12-12M60 90l-12 12M60 90l12 12"/>
        <path d="M34 44l-16 2M34 44l-4-15M86 76l16-2M86 76l4 15"/>
      </g>`),
  },
  lights: {
    label: 'Fairy lights',
    group: 'Christmas',
    svg: svgUrl(`
      <path d="M6 30q54 46 108 0" stroke="#2e7d32" stroke-width="4" fill="none"/>
      <g>
        <circle cx="24" cy="48" r="9" fill="#e53935"/>
        <circle cx="46" cy="62" r="9" fill="#ffd54f"/>
        <circle cx="70" cy="64" r="9" fill="#42a5f5"/>
        <circle cx="94" cy="48" r="9" fill="#ab47bc"/>
      </g>`),
  },

  // ---------------------------------------------------------------- animals
  sheep: {
    label: 'Sheep',
    group: 'Animals',
    svg: svgUrl(`
      <rect x="38" y="86" width="7" height="28" rx="3" fill="#546e7a"/>
      <rect x="56" y="86" width="7" height="28" rx="3" fill="#546e7a"/>
      <rect x="74" y="86" width="7" height="28" rx="3" fill="#546e7a"/>
      <g fill="#f7f7f7">
        <circle cx="40" cy="70" r="18"/><circle cx="60" cy="60" r="20"/>
        <circle cx="82" cy="70" r="18"/><circle cx="60" cy="84" r="18"/>
      </g>
      <ellipse cx="92" cy="60" rx="14" ry="16" fill="#37474f"/>
      <circle cx="88" cy="56" r="2.6" fill="#fff"/>
      <circle cx="98" cy="56" r="2.6" fill="#fff"/>
      <ellipse cx="92" cy="68" rx="5" ry="3.6" fill="#f48fb1"/>`),
  },
  cow: {
    label: 'Cow',
    group: 'Animals',
    svg: svgUrl(`
      <rect x="30" y="86" width="8" height="28" rx="3" fill="#37474f"/>
      <rect x="48" y="86" width="8" height="28" rx="3" fill="#37474f"/>
      <rect x="66" y="86" width="8" height="28" rx="3" fill="#37474f"/>
      <rect x="82" y="86" width="8" height="28" rx="3" fill="#37474f"/>
      <rect x="24" y="48" width="72" height="42" rx="16" fill="#fff" stroke="#cfd8dc" stroke-width="3"/>
      <ellipse cx="44" cy="64" rx="12" ry="9" fill="#37474f"/>
      <ellipse cx="78" cy="76" rx="9" ry="7" fill="#37474f"/>
      <ellipse cx="98" cy="46" rx="17" ry="15" fill="#fff" stroke="#cfd8dc" stroke-width="3"/>
      <path d="M84 34l-6-10M110 34l6-10" stroke="#8d6e63" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="98" cy="56" rx="10" ry="7" fill="#f8bbd0"/>
      <circle cx="92" cy="42" r="2.6" fill="#2c3152"/>
      <circle cx="104" cy="42" r="2.6" fill="#2c3152"/>`),
  },
  pig: {
    label: 'Pig',
    group: 'Animals',
    svg: svgUrl(`
      <rect x="40" y="88" width="8" height="26" rx="3" fill="#d81b60"/>
      <rect x="70" y="88" width="8" height="26" rx="3" fill="#d81b60"/>
      <ellipse cx="60" cy="64" rx="38" ry="32" fill="#f48fb1"/>
      <path d="M34 40l6-20 18 14z" fill="#ec407a"/>
      <path d="M86 40l-6-20-18 14z" fill="#ec407a"/>
      <circle cx="46" cy="58" r="3.4" fill="#2c3152"/>
      <circle cx="74" cy="58" r="3.4" fill="#2c3152"/>
      <ellipse cx="60" cy="76" rx="15" ry="11" fill="#f06292"/>
      <circle cx="55" cy="76" r="2.6" fill="#ad1457"/>
      <circle cx="65" cy="76" r="2.6" fill="#ad1457"/>`),
  },
  cat: {
    label: 'Cat',
    group: 'Animals',
    svg: svgUrl(`
      <path d="M34 44l4-24 20 16z" fill="#ffb74d"/>
      <path d="M86 44l-4-24-20 16z" fill="#ffb74d"/>
      <ellipse cx="60" cy="66" rx="32" ry="30" fill="#ffb74d"/>
      <circle cx="48" cy="60" r="4" fill="#2c3152"/>
      <circle cx="72" cy="60" r="4" fill="#2c3152"/>
      <path d="M60 72l-5 5h10z" fill="#e57373"/>
      <path d="M22 66h16M22 74h16M82 66h16M82 74h16" stroke="#8d6e63" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M92 86q12 6 4 18" stroke="#ffb74d" stroke-width="7" fill="none" stroke-linecap="round"/>`),
  },
  dog: {
    label: 'Dog',
    group: 'Animals',
    svg: svgUrl(`
      <ellipse cx="60" cy="64" rx="30" ry="30" fill="#a1887f"/>
      <ellipse cx="28" cy="58" rx="12" ry="22" fill="#8d6e63"/>
      <ellipse cx="92" cy="58" rx="12" ry="22" fill="#8d6e63"/>
      <circle cx="50" cy="58" r="3.6" fill="#2c3152"/>
      <circle cx="70" cy="58" r="3.6" fill="#2c3152"/>
      <ellipse cx="60" cy="78" rx="12" ry="9" fill="#d7ccc8"/>
      <ellipse cx="60" cy="73" rx="5" ry="4" fill="#2c3152"/>
      <path d="M60 84v6" stroke="#6d4c41" stroke-width="3" stroke-linecap="round"/>`),
  },
  duck: {
    label: 'Duck',
    group: 'Animals',
    svg: svgUrl(`
      <ellipse cx="58" cy="78" rx="36" ry="26" fill="#ffd54f"/>
      <circle cx="82" cy="42" r="20" fill="#ffe082"/>
      <path d="M100 42l18 6-18 8z" fill="#fb8c00"/>
      <circle cx="88" cy="38" r="3.4" fill="#2c3152"/>
      <path d="M34 68q18-12 34 4" stroke="#f9a825" stroke-width="4" fill="none" stroke-linecap="round"/>`),
  },
  bird: {
    label: 'Bird',
    group: 'Animals',
    svg: svgUrl(`
      <ellipse cx="58" cy="66" rx="32" ry="26" fill="#42a5f5"/>
      <circle cx="86" cy="44" r="16" fill="#64b5f6"/>
      <path d="M100 42l16 6-16 7z" fill="#ffb300"/>
      <circle cx="90" cy="40" r="3" fill="#2c3152"/>
      <path d="M40 62q16-14 30 6" stroke="#1e88e5" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M48 90l-6 18M66 90l6 18" stroke="#fb8c00" stroke-width="4" stroke-linecap="round"/>`),
  },

  // ----------------------------------------------------------------- arrows
  'arrow-right': {
    label: 'Arrow right',
    group: 'Arrows',
    svg: svgUrl(`<polygon points="10,46 68,46 68,20 112,60 68,100 68,74 10,74" fill="#4c97ff"/>`),
  },
  'arrow-up': {
    label: 'Arrow up',
    group: 'Arrows',
    svg: svgUrl(`<polygon points="46,110 46,52 20,52 60,8 100,52 74,52 74,110" fill="#4c97ff"/>`),
  },
  'arrow-down': {
    label: 'Arrow down',
    group: 'Arrows',
    svg: svgUrl(`<polygon points="46,10 46,68 20,68 60,112 100,68 74,68 74,10" fill="#4c97ff"/>`),
  },
  'arrow-left': {
    label: 'Arrow left',
    group: 'Arrows',
    svg: svgUrl(`<polygon points="110,46 52,46 52,20 8,60 52,100 52,74 110,74" fill="#4c97ff"/>`),
  },
  target: {
    label: 'Target ring',
    group: 'Arrows',
    svg: svgUrl(`
      <circle cx="60" cy="60" r="48" fill="#fff" stroke="#4c97ff" stroke-width="6"/>
      <circle cx="60" cy="60" r="30" fill="#4c97ff"/>
      <circle cx="60" cy="60" r="14" fill="#fff"/>`),
  },

  // ---------------------------------------------------------------- objects
  cookie: {
    label: 'Cookie',
    group: 'Objects',
    svg: svgUrl(`
      <circle cx="60" cy="60" r="48" fill="#d7a26a" stroke="#a1723c" stroke-width="4"/>
      <circle cx="44" cy="44" r="7" fill="#6d4c41"/>
      <circle cx="76" cy="52" r="6" fill="#6d4c41"/>
      <circle cx="58" cy="76" r="7" fill="#6d4c41"/>
      <circle cx="84" cy="80" r="5" fill="#6d4c41"/>
      <circle cx="36" cy="72" r="5" fill="#6d4c41"/>`),
  },
  coin: {
    label: 'Coin',
    group: 'Objects',
    svg: svgUrl(`
      <circle cx="60" cy="60" r="46" fill="#ffca28" stroke="#f9a825" stroke-width="5"/>
      <circle cx="60" cy="60" r="32" fill="none" stroke="#f9a825" stroke-width="4"/>
      <path d="M60 36v48M50 48h16a8 8 0 0 1 0 16H50h18" stroke="#f57f17" stroke-width="6" fill="none" stroke-linecap="round"/>`),
  },
  ball: {
    label: 'Ball',
    group: 'Objects',
    svg: svgUrl(`
      <circle cx="60" cy="60" r="46" fill="#e53935"/>
      <path d="M14 60q46-34 92 0" stroke="#fff" stroke-width="6" fill="none"/>
      <circle cx="60" cy="60" r="46" fill="none" stroke="#b71c1c" stroke-width="4"/>`),
  },
  heart: {
    label: 'Heart',
    group: 'Objects',
    svg: svgUrl(
      `<path d="M60 106S14 78 14 48a24 24 0 0 1 46-10 24 24 0 0 1 46 10c0 30-46 58-46 58z" fill="#ec407a"/>`,
    ),
  },
  balloon: {
    label: 'Balloon',
    group: 'Objects',
    svg: svgUrl(`
      <path d="M60 82l-6 30" stroke="#90a4ae" stroke-width="3" fill="none"/>
      <ellipse cx="60" cy="46" rx="32" ry="38" fill="#ab47bc"/>
      <ellipse cx="48" cy="32" rx="9" ry="13" fill="#ce93d8" opacity="0.7"/>
      <polygon points="54,82 66,82 60,92" fill="#8e24aa"/>`),
  },
  rocket: {
    label: 'Rocket',
    group: 'Objects',
    svg: svgUrl(`
      <path d="M60 6q26 26 26 62 0 20-26 34-26-14-26-34 0-36 26-62z" fill="#eceff1" stroke="#90a4ae" stroke-width="4"/>
      <circle cx="60" cy="48" r="12" fill="#42a5f5" stroke="#1e88e5" stroke-width="4"/>
      <path d="M34 74l-16 26 18-6zM86 74l16 26-18-6z" fill="#e53935"/>
      <path d="M52 100l8 18 8-18z" fill="#fb8c00"/>`),
  },
  car: {
    label: 'Car',
    group: 'Objects',
    svg: svgUrl(`
      <rect x="10" y="58" width="100" height="30" rx="10" fill="#43a047"/>
      <path d="M32 58l12-20h34l12 20z" fill="#66bb6a"/>
      <circle cx="34" cy="90" r="12" fill="#37474f"/>
      <circle cx="86" cy="90" r="12" fill="#37474f"/>
      <circle cx="34" cy="90" r="5" fill="#cfd8dc"/>
      <circle cx="86" cy="90" r="5" fill="#cfd8dc"/>`),
  },
  apple: {
    label: 'Apple',
    group: 'Objects',
    svg: svgUrl(`
      <circle cx="60" cy="68" r="38" fill="#e53935"/>
      <path d="M60 32q-4-14 10-20 2 14-10 20z" fill="#66bb6a"/>
      <path d="M60 34v10" stroke="#6d4c41" stroke-width="5" stroke-linecap="round"/>`),
  },
  button: {
    label: 'Big button',
    group: 'Objects',
    svg: svgUrl(`
      <rect x="12" y="34" width="96" height="56" rx="16" fill="#e53935"/>
      <rect x="12" y="34" width="96" height="26" rx="16" fill="#ef5350"/>
      <rect x="24" y="76" width="72" height="6" rx="3" fill="#b71c1c" opacity="0.4"/>`),
  },
  flag: {
    label: 'Flag',
    group: 'Objects',
    svg: svgUrl(`
      <rect x="30" y="10" width="7" height="104" rx="3.5" fill="#78909c"/>
      <path d="M37 16h56l-12 18 12 18H37z" fill="#43a047"/>`),
  },
}

export const DEFAULT_SPRITE = 'elf'

export const spriteIds = () => Object.keys(SPRITES)

export function spriteLabel(id) {
  return (SPRITES[id] && SPRITES[id].label) || id
}

export function spriteImage(id) {
  const sprite = SPRITES[id]
  return sprite && sprite.svg ? sprite.svg : null
}

export const COSTUME_CHOICES = SPRITE_GROUPS.flatMap((group) =>
  Object.entries(SPRITES)
    .filter(([, sprite]) => sprite.group === group)
    .map(([id, sprite]) => [sprite.label, id]),
)

// ------------------------------------------------------------------ backdrops

export const BACKDROP_GROUPS = ['Simple', 'Outdoors', 'Space', 'Stage', 'Christmas']

export const BACKDROPS = {
  'north-pole-village': {
    label: 'North Pole village',
    group: 'Christmas',
    svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/Whimsical%20North%20Pole%20Christmas%20Village.png',
  },
  'xmas-background': {
    label: 'Christmas world',
    group: 'Christmas',
    svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmas/main/Background.jpg',
  },
  'santa-workshop': {
    label: 'Santa’s workshop',
    group: 'Christmas',
    svg: 'https://raw.githubusercontent.com/google/santa-tracker-web/main/static/scenes/elfexpress/img/workshop-bg.svg',
  },
  'santa-village-trees': {
    label: 'Santa Tracker forest',
    group: 'Christmas',
    svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmasgames/main/public/elf-jam-band/google-assets/background-trees.svg',
  },
  'santa-mountain-forest': {
    label: 'Snowy mountain forest',
    group: 'Christmas',
    svg: 'https://raw.githubusercontent.com/Rohansweb-codexamples/Xmasgames/main/public/elf-jam-band/google-assets/background-mountains.svg',
  },

  plain: {
    label: 'Plain white',
    group: 'Simple',
    svg: svgUrl('<rect width="480" height="360" fill="#ffffff"/>', 480, 360),
  },
  paper: {
    label: 'Grid paper',
    group: 'Simple',
    svg: svgUrl(
      `<rect width="480" height="360" fill="#fdfcf7"/>
       <g stroke="#e3e0d2" stroke-width="1">
         ${Array.from({ length: 11 }, (_, i) => `<path d="M${i * 48} 0V360"/>`).join('')}
         ${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 45}H480"/>`).join('')}
       </g>`,
      480,
      360,
    ),
  },
  night: {
    label: 'Starry night',
    group: 'Simple',
    svg: svgUrl(
      `<defs><linearGradient id="n" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#141a3a"/><stop offset="1" stop-color="#2b3a6b"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#n)"/>
       ${Array.from({ length: 60 }, (_, i) => {
         const x = (i * 97) % 470
         const y = (i * 61) % 340
         const r = i % 7 === 0 ? 2.4 : 1.4
         return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="0.8"/>`
       }).join('')}
       <circle cx="390" cy="70" r="34" fill="#fff6d5" opacity="0.9"/>`,
      480,
      360,
    ),
  },
  sky: {
    label: 'Sunny sky',
    group: 'Outdoors',
    svg: svgUrl(
      `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#8fd3ff"/><stop offset="1" stop-color="#d7f0ff"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#s)"/>
       <circle cx="400" cy="64" r="34" fill="#ffe082"/>
       <g fill="#fff" opacity="0.95">
         <ellipse cx="110" cy="80" rx="46" ry="24"/><ellipse cx="150" cy="70" rx="34" ry="20"/>
         <ellipse cx="300" cy="130" rx="40" ry="20"/>
       </g>
       <rect y="300" width="480" height="60" fill="#9ccc65"/>`,
      480,
      360,
    ),
  },
  snow: {
    label: 'Snowy hills',
    group: 'Outdoors',
    svg: svgUrl(
      `<defs><linearGradient id="sn" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#cfe8ff"/><stop offset="1" stop-color="#f4fbff"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#sn)"/>
       <path d="M0 300q120-90 240-30t240-10v100H0z" fill="#ffffff"/>
       <path d="M0 330q140-60 260-10t220 0v40H0z" fill="#e8f4ff"/>
       ${Array.from({ length: 40 }, (_, i) => {
         const x = (i * 113) % 470
         const y = (i * 79) % 280
         return `<circle cx="${x}" cy="${y}" r="${2 + (i % 3)}" fill="#fff" opacity="0.9"/>`
       }).join('')}`,
      480,
      360,
    ),
  },
  forest: {
    label: 'Forest',
    group: 'Outdoors',
    svg: svgUrl(
      `<defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#cfe9d0"/><stop offset="1" stop-color="#eef7ea"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#f)"/>
       <g fill="#7cb342">
         <polygon points="60,140 110,260 10,260"/><polygon points="180,110 240,260 120,260"/>
         <polygon points="300,140 350,260 250,260"/><polygon points="420,120 480,260 360,260"/>
       </g>
       <rect y="260" width="480" height="100" fill="#8d6e63"/>
       <rect y="260" width="480" height="14" fill="#a1887f"/>`,
      480,
      360,
    ),
  },
  sea: {
    label: 'Under the sea',
    group: 'Outdoors',
    svg: svgUrl(
      `<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#4fc3f7"/><stop offset="1" stop-color="#0277bd"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#o)"/>
       <path d="M0 330q80-40 160 0t160 0 160 0v30H0z" fill="#f9e79f"/>
       <g fill="#81d4fa" opacity="0.7">
         <circle cx="70" cy="120" r="12"/><circle cx="90" cy="96" r="8"/>
         <circle cx="380" cy="180" r="10"/><circle cx="400" cy="150" r="7"/>
       </g>`,
      480,
      360,
    ),
  },
  space: {
    label: 'Deep space',
    group: 'Space',
    svg: svgUrl(
      `<rect width="480" height="360" fill="#05060f"/>
       ${Array.from({ length: 80 }, (_, i) => {
         const x = (i * 73) % 476
         const y = (i * 47) % 356
         return `<circle cx="${x}" cy="${y}" r="${i % 9 === 0 ? 2 : 1.2}" fill="#fff" opacity="0.85"/>`
       }).join('')}
       <circle cx="120" cy="120" r="46" fill="#3f51b5" opacity="0.6"/>`,
      480,
      360,
    ),
  },
  sunset: {
    label: 'Sunset',
    group: 'Outdoors',
    svg: svgUrl(
      `<defs><linearGradient id="su" x1="0" y1="0" x2="0" y2="1">
         <stop offset="0" stop-color="#ff9a76"/><stop offset="0.55" stop-color="#ffca7a"/>
         <stop offset="1" stop-color="#fde9b0"/>
       </linearGradient></defs>
       <rect width="480" height="360" fill="url(#su)"/>
       <circle cx="240" cy="250" r="60" fill="#fff3c4"/>
       <rect y="290" width="480" height="70" fill="#7e57c2" opacity="0.55"/>`,
      480,
      360,
    ),
  },
  stage: {
    label: 'Concert stage',
    group: 'Stage',
    svg: svgUrl(
      `<rect width="480" height="360" fill="#1a1033"/>
       <g opacity="0.55">
         <polygon points="120,0 60,300 180,300" fill="#ff4fa3"/>
         <polygon points="360,0 300,300 420,300" fill="#4fd1ff"/>
       </g>
       <rect y="300" width="480" height="60" fill="#2b1b4d"/>
       <rect y="296" width="480" height="8" fill="#ff4fa3" opacity="0.6"/>`,
      480,
      360,
    ),
  },
  classroom: {
    label: 'Classroom board',
    group: 'Stage',
    svg: svgUrl(
      `<rect width="480" height="360" fill="#2e7d32"/>
       <rect x="0" y="0" width="480" height="360" fill="none" stroke="#8d6e63" stroke-width="16"/>
       <g stroke="#a5d6a7" stroke-width="2" opacity="0.35">
         ${Array.from({ length: 9 }, (_, i) => `<path d="M0 ${i * 40}H480"/>`).join('')}
       </g>`,
      480,
      360,
    ),
  },
}

export const DEFAULT_BACKDROP = 'plain'

export const backdropIds = () => Object.keys(BACKDROPS)

export function backdropLabel(id) {
  return (BACKDROPS[id] && BACKDROPS[id].label) || 'Backdrop'
}

export function backdropImage(id) {
  const backdrop = BACKDROPS[id]
  return backdrop ? backdrop.svg : null
}

export const BACKDROP_CHOICES = BACKDROP_GROUPS.flatMap((group) =>
  Object.entries(BACKDROPS)
    .filter(([, backdrop]) => backdrop.group === group)
    .map(([id, backdrop]) => [backdrop.label, id]),
)
