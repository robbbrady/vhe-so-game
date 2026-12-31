/* explorer-data.js — content for the 14 category spot explorers.
 *
 * Each category registers one spot-explorer config through
 * VHSOExplorerKit.regSpots() (engine lives in study-explorer.js). Configs are
 * pure data + short strings — no DOM, no rendering. Facts shown in panels are
 * pulled from the study JSONs by factRe (regex matched against fact text), so
 * sources/urls stay attached automatically. Question chips come from the
 * category question bank via topics (exact topic strings) or qids.
 *
 * Subject ids: S = starry-starry-night, B = backyard-biologist.
 * Layout: viewBox 640x400; starry rows at y≈110 / y≈285, backyard rows at
 * y≈130 / y≈300; x ≈ 105/255/405/550. Labels stay short.
 */
(function () {
  "use strict";
  var K = window.VHSOExplorerKit;
  if (!K) return;
  var reg = K.regSpots;
  var S = "starry-starry-night", B = "backyard-biologist";

  /* ============ STARRY: Celestial Sphere ============ */
  reg(S, "Celestial Sphere", {
    title: "🌌 The Celestial Sphere",
    blurb: "Astronomers pretend the stars are painted on a giant dome around Earth. Learn the fake lines on that dome — your test questions use exactly these.",
    bg: "sky", seed: 11, stageLabel: "The imaginary dome we project onto the sky",
    spots: [
      { id: "horizon", label: "Horizon", emoji: "🌄", x: 105, y: 110, color: "#7dd3fc",
        body: "Where sky seems to meet land. Altitude is measured up from here — 0° at the horizon, straight up is 90°.",
        factRe: /altitude/, topics: ["Sky positions"] },
      { id: "zenith", label: "Zenith", emoji: "⬆️", x: 255, y: 110, color: "#f2b632",
        body: "The spot on the celestial sphere directly over your head. Whatever you stand under is at (or near) its zenith.",
        factRe: /zenith/, topics: ["Sky positions"] },
      { id: "meridian", label: "Meridian", emoji: "📏", x: 405, y: 110, color: "#c084fc",
        body: "An imaginary line from due north, through the zenith, to due south. An object crosses the meridian at its highest point for the night — the best moment to observe.",
        factRe: /meridian/, topics: ["Sky positions"] },
      { id: "ncp", label: "North Celestial Pole", emoji: "🧭", x: 550, y: 110, color: "#9fc4ff",
        body: "The point the whole northern sky seems to spin around. Polaris sits almost exactly on it, so it never moves while everything else wheels around.",
        topics: ["Poles & equator"] },
      { id: "ceq", label: "Celestial Equator", emoji: "🌍", x: 105, y: 285, color: "#4ade80",
        body: "Earth's equator, extended out onto the sky. It splits the dome into northern and southern halves.",
        topics: ["Poles & equator"] },
      { id: "ecliptic", label: "Ecliptic", emoji: "☀️", x: 255, y: 285, color: "#fb923c",
        body: "The Sun's path along the celestial sphere over one year. The Moon and planets hug this same band — that's why eclipses happen where it crosses the Moon's orbit.",
        topics: ["Poles & equator"] }
    ]
  });

  /* ============ STARRY: Constellations ============ */
  reg(S, "Constellations", {
    title: "✨ Constellation Spotting",
    blurb: "Eight star patterns your questions actually ask about. Tap a pattern — or tap the chip row — and see which stars and stories go with it.",
    bg: "sky", seed: 12, stageLabel: "A tour of eight famous sky patterns",
    links: [["dipper", "polaris"]],
    first: "orion",
    spots: [
      { id: "orion", label: "Orion", emoji: "🏹", x: 105, y: 110, color: "#9fc4ff",
        body: "The Hunter, with three Belt stars in a row. Betelgeuse (orange) and Rigel (blue) frame him; follow the Belt down-left to bright Sirius in Canis Major. A winter showpiece.",
        topics: ["Names & meanings", "Constellation + star", "Seasons of the sky"] },
      { id: "dipper", label: "Big Dipper", emoji: "🐻", x: 255, y: 110, color: "#f2b632",
        body: "A saucepan-shaped asterism inside Ursa Major, the Great Bear. The two stars at the end of the bowl point straight to Polaris — the classic 'pointers'.",
        topics: ["Finding constellations", "Constellation + star"] },
      { id: "polaris", label: "Polaris", emoji: "⭐", x: 405, y: 110, color: "#ffd76b",
        body: "The North Star. It hovers above the north celestial pole, so it barely moves all night — face it and you're facing north.",
        topics: ["Finding constellations"] },
      { id: "cass", label: "Cassiopeia", emoji: "👑", x: 550, y: 110, color: "#c084fc",
        body: "The queen on her throne — an obvious W (sometimes an M) that circles the pole all year, always opposite the Big Dipper.",
        topics: ["Names & meanings", "Myths & neighbors", "Seasons of the sky"] },
      { id: "cygnus", label: "Cygnus", emoji: "🦢", x: 105, y: 285, color: "#7dd3fc",
        body: "The Swan, flying down the Milky Way. Its 'Northern Cross' shape marks summer; bright Deneb is one of the most luminous stars we know.",
        topics: ["Myths & neighbors", "Constellation + star"] },
      { id: "scorpius", label: "Scorpius", emoji: "🦂", x: 255, y: 285, color: "#f87171",
        body: "The Scorpion, with red supergiant Antares as its heart — literally 'rival of Mars'. Its curved tail is unmistakable low in southern summer skies.",
        topics: ["Constellation + star", "Seasons of the sky"] },
      { id: "leo", label: "Leo", emoji: "🦁", x: 405, y: 285, color: "#fbbf24",
        body: "The Lion. Its 'Sickle' asterism makes a backwards question mark; the dot at the base is Regulus, sitting almost on the ecliptic.",
        topics: ["Names & meanings", "Constellation + star"] },
      { id: "taurus", label: "Taurus", emoji: "🐂", x: 550, y: 285, color: "#fb923c",
        body: "The Bull: angry orange eye Aldebaran, plus the Pleiades — a tiny fuzzy star cluster you can spot without any telescope.",
        topics: ["Constellation + star", "Myths & neighbors"] }
    ]
  });

  /* ============ STARRY: Moons ============ */
  reg(S, "Moons", {
    title: "🌙 Moons of the Solar System",
    blurb: "There are hundreds of moons out there — these are the ones your questions love. Tap one to meet it.",
    bg: "sky", seed: 13, stageLabel: "Six famous moons",
    spots: [
      { id: "moon", label: "Our Moon", emoji: "🌙", x: 105, y: 110, color: "#cbd5e1",
        body: "Earth's Moon is tidally locked — it spins once in the same time it orbits once, so we only ever see one face. Every other moon here orbits a planet instead.",
        topics: [] },
      { id: "phobos", label: "Phobos", emoji: "👾", x: 255, y: 110, color: "#b08968",
        body: "Mars's potato-shaped inner moon races around Mars three times a day — faster than Mars spins. It's drifting closer bit by bit.",
        topics: ["Mars & Neptune moons"] },
      { id: "io", label: "Io", emoji: "🌋", x: 405, y: 110, color: "#facc15",
        body: "Jupiter's volcanic world — squeezed and flexed by Jupiter's gravity, it's the most volcanically active body known.",
        topics: ["Jupiter's moons"] },
      { id: "europa", label: "Europa", emoji: "🧊", x: 550, y: 110, color: "#93c5fd",
        body: "A global ice shell over (probably) a salty ocean with more water than Earth — one of the best places to look for life.",
        factRe: /Europa/, topics: ["Jupiter's moons"] },
      { id: "ganymede", label: "Ganymede", emoji: "🌕", x: 105, y: 285, color: "#d6c9a8",
        body: "Jupiter's moon is the largest in the solar system — bigger than the planet Mercury — and the only moon with its own magnetic field.",
        factRe: /Ganymede/, topics: ["Jupiter's moons"] },
      { id: "titan", label: "Titan", emoji: "🌫️", x: 255, y: 285, color: "#fb923c",
        body: "Saturn's moon is the only moon with a thick atmosphere — and its lakes and rivers aren't water, they're liquid methane.",
        factRe: /Titan/, topics: ["Saturn's moons"] },
      { id: "triton", label: "Triton", emoji: "🔱", x: 405, y: 285, color: "#67e8f9",
        body: "Neptune's big moon orbits backwards — it was likely captured from the Kuiper Belt. Nitrogen geysers erupt from its icy surface.",
        topics: ["Mars & Neptune moons"] }
    ]
  });

  /* ============ STARRY: Planets ============ */
  reg(S, "Planets", {
    title: "🪐 The Planet Lineup",
    blurb: "Eight planets orbit the Sun, in order: Mercury, Venus, Earth, Mars, Jupiter, Saturn, Uranus, Neptune. Sizes are scaled down to fit — tap the Sun or any planet.",
    bg: "sky", seed: 14, stageLabel: "The Sun and its eight planets, not to scale (except roughly!)",
    first: "sun",
    before: '<defs>' +
      '<radialGradient id="pl-body"><stop offset="0%" stop-color="#fffbe0"/><stop offset="45%" stop-color="#ffdf6b"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient>' +
      '<radialGradient id="pl-glow"><stop offset="0%" stop-color="#ffc83c" stop-opacity=".75"/><stop offset="60%" stop-color="#ff9d3b" stop-opacity=".25"/><stop offset="100%" stop-color="#ff9d3b" stop-opacity="0"/></radialGradient>' +
      '</defs>',
    spots: [
      { id: "sun", label: "Sun", orb: true, x: 58, y: 200, r: 38, color: "#ffc83c",
        fill: "url(#pl-body)", glow: "pl-glow", labelY: 262,
        title: "☀️ The Sun — our star",
        body: "An ordinary middle-sized star that looks brilliant only because it's our closest. Everything here orbits it, and its gravity holds the whole family.",
        factRe: /Eight planets orbit/, topics: ["Planet order & size"] },
      { id: "mercury", label: "Mercury", orb: true, x: 150, y: 190, r: 6, color: "#c9b39e",
        labelY: 262, title: "☿ Mercury — smallest & fastest",
        body: "Smallest planet, closest to the Sun — its year is just 88 Earth days. With almost no atmosphere it swings from scorching days to freezing nights.",
        topics: ["Planet extremes", "Planet ID"] },
      { id: "venus", label: "Venus", orb: true, x: 205, y: 190, r: 9, color: "#e8c46b",
        labelY: 292, title: "♀ Venus — the hottest",
        body: "A thick carbon-dioxide atmosphere traps heat until surfaces reach about 465°C — hotter than Mercury, even though Venus is farther from the Sun.",
        topics: ["Planet extremes", "Planet ID"] },
      { id: "earth", label: "Earth", orb: true, x: 262, y: 190, r: 10, color: "#4f83d6",
        labelY: 262, title: "🌍 Earth — our ocean world",
        body: "The only planet known to host life, and the only one with liquid oceans covering most of its surface.",
        topics: ["Planet ID"] },
      { id: "mars", label: "Mars", orb: true, x: 318, y: 190, r: 7, color: "#c1552e",
        labelY: 292, title: "♂ Mars — the red planet",
        body: "Rusty iron-oxide dust gives it its color. It hosts the tallest volcano (Olympus Mons) and the deepest canyon system in the solar system.",
        topics: ["Planet extremes", "Planet ID"] },
      { id: "jupiter", label: "Jupiter", orb: true, x: 392, y: 190, r: 26, color: "#d9a066",
        labelY: 262, title: "♃ Jupiter — the giant",
        body: "More than 1,300 Earths could fit inside, and its Great Red Spot is a storm wider than Earth that has raged for centuries.",
        factRe: /1,300 Earths/, topics: ["Planet order & size", "Planet extremes", "Planet ID"] },
      { id: "saturn", label: "Saturn", orb: true, x: 478, y: 190, r: 21, color: "#e3c47c",
        ring: "#c9b07a", labelY: 292, title: "♄ Saturn — the ringed jewel",
        body: "Its dazzling rings are billions of chunks of ice and rock, from sand-grain size to house size, all orbiting in a thin disk.",
        topics: ["Planet ID"] },
      { id: "uranus", label: "Uranus", orb: true, x: 545, y: 190, r: 13, color: "#8fd3d9",
        labelY: 262, title: "⛢ Uranus — the sideways planet",
        body: "An ice giant tipped over on its side — it rolls around the Sun like a ball, likely after an ancient giant collision.",
        topics: ["Planet extremes", "Planet ID"] },
      { id: "neptune", label: "Neptune", orb: true, x: 596, y: 190, r: 12, color: "#4f6fd6",
        labelY: 292, title: "♆ Neptune — the windy far-one",
        body: "The farthest planet, with the fastest winds in the solar system — supersonic gusts over 2,000 km/h.",
        topics: ["Planet extremes", "Planet ID"] }
    ]
  });

  /* ============ STARRY: Small Bodies & Dwarf Planets ============ */
  reg(S, "Small Bodies & Dwarf Planets", {
    title: "☄️ Small Bodies & Dwarf Planets",
    blurb: "Everything the solar system kept after the planets formed: rocks, ice, dust, and the worlds that didn't quite clear their orbits.",
    bg: "sky", seed: 15, stageLabel: "The leftovers and the almost-planets",
    spots: [
      { id: "meteor", label: "Meteors", emoji: "🌠", x: 105, y: 110, color: "#fbbf24",
        body: "A meteoroid is a grain of space dust; a meteor is the streak it makes burning up; a meteorite is the piece that survives to the ground. Showpieces happen when Earth plows through a comet's dust trail.",
        factRe: /trail of dust/, topics: ["Meteors & meteorites"] },
      { id: "asteroid", label: "Asteroids", emoji: "🪨", x: 255, y: 110, color: "#a8a29e",
        body: "Rocky leftovers from 4.6 billion years ago. Most orbit in the belt between Mars and Jupiter — leftovers that never built a planet.",
        factRe: /4.6 billion/, topics: ["Asteroids"] },
      { id: "comet", label: "Comets", emoji: "☄️", x: 405, y: 110, color: "#67e8f9",
        body: "Icy leftovers. Near the Sun the ice turns straight to gas, sprouting a glowing coma — and the tail always points away from the Sun, not behind the travel.",
        factRe: /turns straight to gas/, topics: ["Comets"] },
      { id: "ceres", label: "Ceres", emoji: "🌑", x: 550, y: 110, color: "#94a3b8",
        body: "The largest object in the asteroid belt — round enough to be a dwarf planet, the only one in the inner solar system.",
        topics: ["Dwarf planets"] },
      { id: "pluto", label: "Pluto", emoji: "🧊", x: 105, y: 285, color: "#d8b4fe",
        body: "Demoted to dwarf planet in 2006: it orbits the Sun and is round, but it never cleared its neighborhood of other Kuiper Belt objects.",
        factRe: /orbit the Sun, be round/, topics: ["Dwarf planets"] },
      { id: "eris", label: "Eris", emoji: "❄️", x: 255, y: 285, color: "#bae6fd",
        body: "A scatter-disc world slightly more massive than Pluto — its discovery is what forced astronomers to redefine 'planet'.",
        topics: ["Dwarf planets"] },
      { id: "kuiper", label: "Kuiper Belt", emoji: "💫", x: 405, y: 285, color: "#818cf8",
        body: "A ring of icy bodies beyond Neptune's orbit — home to Pluto, Eris and many comets. It's the solar system's cold storage.",
        topics: ["Kuiper Belt & Oort Cloud", "Dwarf planets"] },
      { id: "oort", label: "Oort Cloud", emoji: "☁️", x: 550, y: 285, color: "#a5b4fc",
        body: "A hypothetical spherical shell surrounding the whole solar system light-years out — the source of long-period comets that rain in from every direction.",
        topics: ["Kuiper Belt & Oort Cloud"] }
    ]
  });

  /* ============ STARRY: Space Missions ============ */
  reg(S, "Space Missions", {
    title: "🚀 Space Missions",
    blurb: "The probes, rovers and telescopes behind your questions — from Apollo footprints to the edge of the solar system.",
    bg: "sky", seed: 16, stageLabel: "Seven stops in exploration history",
    spots: [
      { id: "apollo", label: "Moon Missions", emoji: "🌕", x: 105, y: 110, color: "#cbd5e1",
        body: "Apollo 11 in 1969 was the first crewed landing. Twelve people have walked on the Moon — all of them American, all between 1969 and 1972.",
        topics: ["Moon missions"] },
      { id: "voyager", label: "Voyagers", emoji: "🛰️", x: 255, y: 110, color: "#9fc4ff",
        body: "Voyager 1 and 2 launched in 1977, toured the outer planets, and keep flying — they have crossed into interstellar space and still phone home.",
        factRe: /Voyager 1 and Voyager 2/, topics: ["Outer planet probes"] },
      { id: "rovers", label: "Mars Rovers", emoji: "🤖", x: 405, y: 110, color: "#f87171",
        body: "NASA has sent five robotic rovers to Mars: Sojourner, then the twin Spirit and Opportunity, then Curiosity and Perseverance.",
        factRe: /five robotic rovers/, topics: ["Mars rovers & landers"] },
      { id: "dart", label: "DART & OSIRIS-REx", emoji: "🎯", x: 550, y: 110, color: "#fbbf24",
        body: "DART deliberately nudged an asteroid's orbit in 2022 — the first planetary defense test. OSIRIS-REx returned samples of asteroid Bennu in 2023.",
        topics: ["Small-body missions"] },
      { id: "parker", label: "Parker Probe", emoji: "🌞", x: 105, y: 285, color: "#fb923c",
        body: "The fastest spacecraft ever built dives through the Sun's corona to solve why the solar atmosphere is millions of degrees hotter than the surface.",
        topics: ["Sun & inner planets"] },
      { id: "scopes", label: "Hubble & JWST", emoji: "🔭", x: 255, y: 285, color: "#c084fc",
        body: "Hubble orbits above the blurring atmosphere; JWST sees in infrared, slipping through dust clouds to spot the universe's earliest galaxies.",
        factRe: /Hubble Space Telescope/, topics: ["Telescopes"] },
      { id: "iss", label: "ISS", emoji: "🧑‍🚀", x: 405, y: 285, color: "#4ade80",
        body: "A laboratory orbiting Earth at about 17,500 mph — crewed continuously since November 2000, and visible at night as a fast moving star.",
        factRe: /International Space Station/, topics: ["Space stations"] }
    ]
  });

  /* ============ STARRY: Stars & Deep-Sky ============ */
  reg(S, "Stars & Deep-Sky", {
    title: "🌟 Stars & Deep-Sky Objects",
    blurb: "Stars are born, change, and die — and the leftovers make the deep-sky showpieces. Tap your way through a stellar life story.",
    bg: "sky", seed: 17, stageLabel: "From birth to remnant",
    spots: [
      { id: "blue", label: "Blue Stars", emoji: "🔵", x: 105, y: 110, color: "#60a5fa",
        body: "Color reveals temperature: blue stars burn hottest, red coolest. Our middle-aged yellow Sun is somewhere in between.",
        factRe: /blue stars burn hottest/, topics: ["Brightness & color"] },
      { id: "sunlike", label: "Sun-like Stars", emoji: "☀️", x: 255, y: 110, color: "#fbbf24",
        body: "When a Sun-like star's fuel runs low it swells into a red giant, then sheds its layers and leaves a cooling white dwarf behind.",
        factRe: /red giant/, topics: ["Brightness & color"] },
      { id: "redgiant", label: "Red Giants", emoji: "🔴", x: 405, y: 110, color: "#f87171",
        body: "Cool at the surface but huge — a red giant can swell past Earth's orbit. Betelgeuse and Aldebaran are famous examples.",
        topics: ["Brightness & color"] },
      { id: "snova", label: "Supernovae", emoji: "💥", x: 550, y: 110, color: "#fb923c",
        body: "A massive star's collapse (or a white dwarf's runaway) can outshine a whole galaxy for weeks — and forge many of the elements life needs.",
        topics: ["Brightness & color", "Deep-sky objects"] },
      { id: "nebula", label: "Nebulae", emoji: "🌫️", x: 105, y: 285, color: "#9fc4ff",
        body: "Giant clouds of gas and dust — stellar nurseries where new stars ignite, and the wreckage of dead ones.",
        factRe: /born in giant clouds/, topics: ["Deep-sky objects"] },
      { id: "galaxy", label: "Galaxies", emoji: "🌌", x: 255, y: 285, color: "#c084fc",
        body: "Billions of stars bound by gravity. Light is fast but not instant: it circles Earth seven times a second, yet still needs years to reach us from the nearest stars.",
        factRe: /circles Earth seven times/, topics: ["Deep-sky objects"] },
      { id: "hole", label: "Black Holes", emoji: "🕳️", x: 405, y: 285, color: "#64748b",
        body: "The densest remnants: gravity so strong that not even light escapes. Supermassive ones anchor the centers of galaxies.",
        topics: ["Deep-sky objects"] }
    ]
  });

  /* ============ BACKYARD: Plants ============ */
  reg(B, "Plants", {
    title: "🌿 Plant Detective",
    blurb: "Plants make their own food from sunlight, water and carbon dioxide — and every plant question is really about spotting differences. Tap a station.",
    bg: "day", seed: 21, stageLabel: "Six ways to ID a plant",
    spots: [
      { id: "leaves", label: "Leaf Types", emoji: "🍃", x: 105, y: 130, color: "#4d9e4f",
        body: "Simple leaves are one blade; compound leaves are divided into leaflets on one stem. Arrangement matters too: alternate, opposite, or whorled.",
        topics: ["Leaf types & arrangement"] },
      { id: "evergreen", label: "Ever vs Decid", emoji: "🌳", x: 255, y: 130, color: "#2f7d4f",
        body: "Deciduous trees like oaks and maples drop all their leaves for winter; evergreens keep needles or tough leaves year-round.",
        factRe: /deciduous forests/, topics: ["Evergreen vs deciduous"] },
      { id: "poisonivy", label: "Poison Ivy", emoji: "☠️", x: 405, y: 130, color: "#c2410c",
        body: "The rash isn't the ID — the leaf is: three leaflets per leaf. 'Leaves of three, let it be.'",
        factRe: /leaves of three/, topics: ["Poison ivy & dangerous plants"] },
      { id: "kudzu", label: "Kudzu", emoji: "🌿", x: 550, y: 130, color: "#8b5cf6",
        body: "An invasive vine from Asia, promoted in the early 1900s for erosion control. Today it blankets — and smothers — native plants.",
        factRe: /Kudzu/, topics: ["Invasive & native plants"] },
      { id: "bark", label: "Bark", emoji: "🪵", x: 105, y: 300, color: "#a16207",
        body: "Bark is a fingerprint: sycamores peel in white-and-cream patches, some barks smell like 'burnt potato chips'. Learn three Georgia barks and you can ID trees in winter.",
        topics: ["Bark & tree ID"] },
      { id: "seeds", label: "Seeds", emoji: "🌰", x: 255, y: 300, color: "#92400e",
        body: "Seeds travel everywhere: wind, water, and hitchhikes on animals — burrs, tasty fruit, and wings each have a strategy.",
        factRe: /Seeds travel/, topics: ["Fruits, seeds & dispersal"] },
      { id: "wildlife", label: "Wildlife Links", emoji: "🐿️", x: 405, y: 300, color: "#65a30d",
        body: "Oaks feed caterpillars that feed birds; acorns feed deer and squirrels. Most Georgia wildlife questions trace back to which plant feeds which animal.",
        topics: ["Plants & wildlife links"] }
    ]
  });

  /* ============ BACKYARD: Birds ============ */
  reg(B, "Birds", {
    title: "🐦 Birdwatching Basics",
    blurb: "Birds are the only animals with feathers — scientists consider them living dinosaurs. Every beak, foot and call is a tool. Tap to learn the toolkit.",
    bg: "day", seed: 22, stageLabel: "The bird ID toolkit",
    spots: [
      { id: "idbird", label: "Bird ID", emoji: "🐦", x: 105, y: 130, color: "#3b82f6",
        body: "Georgia's state bird is the Northern Cardinal. Start with shape, color and behavior — then learn songs one at a time.",
        topics: ["Bird ID & behavior"] },
      { id: "owls", label: "Owls & Calls", emoji: "🦉", x: 255, y: 130, color: "#8b5cf6",
        body: "Owls swallow prey whole, then cough up a pellet — a compact disk of bone, fur and teeth they didn't digest. Calls: who's hooting?",
        factRe: /pellet/, topics: ["Owls & bird calls"] },
      { id: "beaks", label: "Beaks & Feet", emoji: "🦆", x: 405, y: 130, color: "#f59e0b",
        body: "A beak is a feeding tool: short thick cones crack seeds; long probes pull worms from mud; stabbing shapes grab fish. Feet match — webbed, perching, talons.",
        factRe: /beak is a feeding tool/, topics: ["Bird beaks & feet"] },
      { id: "migrants", label: "Stay vs Go", emoji: "🧭", x: 550, y: 130, color: "#0ea5e9",
        body: "Residents stick around year-round; migrants time their trips with day length and weather. Which species on your list do each?",
        topics: ["Residents & migrants"] },
      { id: "nests", label: "Nests & Eggs", emoji: "🪹", x: 105, y: 300, color: "#d97706",
        body: "Nests come in every style — cups, cavities, domes. The swallow builds a mud cup under bridges and barn eaves, with a deeply forked tail.",
        topics: ["Bird nests & eggs"] },
      { id: "feeders", label: "Feeders & Diet", emoji: "🥜", x: 255, y: 300, color: "#16a34a",
        body: "Offer black-oil sunflower seeds and nearly every feeder species lines up — thin shells, high oil. Each bird prefers different food.",
        factRe: /black-oil sunflower/, topics: ["Bird feeders & diet"] }
    ]
  });

  /* ============ BACKYARD: Reptiles & Amphibians ============ */
  reg(B, "Reptiles & Amphibians", {
    title: "🐸 Cold-Blooded Corner",
    blurb: "Scales vs moist skin, venom vs no venom — the two groups split on a few checkable features. Tap an animal to see which side it's on.",
    bg: "day", seed: 23, stageLabel: "Six Georgia cold-blooded locals",
    spots: [
      { id: "frog", label: "Frogs & Toads", emoji: "🐸", x: 105, y: 130, color: "#4d9e4f",
        body: "Amphibians have moist skin they can breathe through, and most begin life in water as gilled tadpoles. Frogs: smooth skin, long jumping legs; toads: dry warty skin, short hops.",
        factRe: /moist skin/, topics: ["Reptile vs amphibian"] },
      { id: "snake", label: "Snakes", emoji: "🐍", x: 255, y: 130, color: "#b45309",
        body: "Four of Georgia's snakes are venomous: copperhead, timber rattlesnake, cottonmouth (water moccasin) and coral snake. Learn the ID rules before you ever get close.",
        factRe: /Four of Georgia's snakes/, topics: ["Venomous snakes"] },
      { id: "anole", label: "Green Anole", emoji: "🦎", x: 405, y: 130, color: "#65a30d",
        body: "A tiny tree-dweller that changes shade with mood and temperature. Males flash a bright red throat fan — the dewlap — to display.",
        topics: ["Lizards, skinks & turtles"] },
      { id: "skink", label: "Skinks", emoji: "🦎", x: 550, y: 130, color: "#ca8a04",
        body: "Shiny, smooth-scaled, sausage-shaped. The Southeastern Five-Lined Skink drops its tail if a predator grabs it — and the tail keeps wiggling as a distraction.",
        topics: ["Lizards, skinks & turtles"] },
      { id: "turtle", label: "Snapping Turtle", emoji: "🐢", x: 105, y: 300, color: "#5f6f52",
        body: "Georgia's largest turtle: a big predatory head, long tail, and a bite to match. It eats snails, plants and whatever else it can ambush.",
        topics: ["Lizards, skinks & turtles"] },
      { id: "tortoise", label: "Gopher Tortoise", emoji: "🕳️", x: 255, y: 300, color: "#a16207",
        body: "A keystone of sandy Southeastern soils: its hand-dug burrows shelter hundreds of other species — foxes, owls, gopher frogs and more.",
        factRe: /keystone species/, topics: ["Gopher Tortoise & keystones"] }
    ]
  });

  /* ============ BACKYARD: Mammals ============ */
  reg(B, "Mammals", {
    title: "🦌 Mammal Tracks & Traits",
    blurb: "Warm-blooded, furred, and nursing their young on milk — that's the checklist. Now learn who's who from tracks, teeth and tail flags.",
    bg: "day", seed: 24, stageLabel: "Six mammal clues",
    spots: [
      { id: "deer", label: "Whitetail Deer", emoji: "🦌", x: 105, y: 130, color: "#b45309",
        body: "Tail dark on top, white underneath. When a deer bounds away holding its tail up — the flag — it's alarm signaling.",
        factRe: /white underneath/, topics: ["Mammal ID & adaptations"] },
      { id: "bear", label: "Black Bear", emoji: "🐻", x: 255, y: 130, color: "#57534e",
        body: "Needs large blocks of unbroken forest with acorns and safe dens for winter. Omnivore — berries, insects, small mammals, whatever's available.",
        factRe: /unbroken forest/, topics: ["Habitat needs & ecology"] },
      { id: "bat", label: "Bats", emoji: "🦇", x: 405, y: 130, color: "#7c3aed",
        body: "The only mammals capable of sustained flight. Most eat insects — a little brown bat can catch hundreds an hour.",
        factRe: /sustained flight/, topics: ["Mammal ID & adaptations"] },
      { id: "teeth", label: "Teeth & Diet", emoji: "🦷", x: 550, y: 130, color: "#e7e5e4",
        body: "Teeth reveal diet: flat molars grind plants, sharp canines tear meat, chisel incisors gnaw. Count and compare to sort an animal's menu.",
        factRe: /Teeth reveal diet/, topics: ["Mammal teeth & diet"] },
      { id: "tracks", label: "Tracks & Scat", emoji: "🐾", x: 105, y: 300, color: "#78716c",
        body: "Cat-like prints with four toes and NO claw marks mean feline; coyote tracks show claws. Scat, rubs and dig spots tell even more.",
        topics: ["Mammal tracks & scat"] },
      { id: "signs", label: "Behavior & Signs", emoji: "🐿️", x: 255, y: 300, color: "#65a30d",
        body: "Squirrels girdle twigs, moles push dirt volcanoes, deer browse at knee height. Learning the signs means seeing the animal without seeing it.",
        topics: ["Mammal behavior & signs"] }
    ]
  });

  /* ============ BACKYARD: Insects & Arachnids ============ */
  reg(B, "Insects & Arachnids", {
    title: "🐝 Bugs & Eight-Legs",
    blurb: "Six legs and three body sections = insect. Eight legs and two sections = arachnid. That one check answers half the questions — tap to practice.",
    bg: "day", seed: 25, stageLabel: "Six arthropod clues",
    spots: [
      { id: "arachnid", label: "Insect vs Arachnid", emoji: "🕷️", x: 105, y: 130, color: "#475569",
        body: "Count the legs: insects have six legs and three body sections — head, thorax, abdomen. Spiders, scorpions and ticks are arachnids: eight legs, two sections.",
        factRe: /Count the legs/, topics: ["Insect vs arachnid"] },
      { id: "butterfly", label: "Metamorphosis", emoji: "🦋", x: 255, y: 130, color: "#f59e0b",
        body: "Complete metamorphosis is a full transformation: egg, caterpillar, chrysalis, adult butterfly. Incomplete metamorphosis skips the pupal stage.",
        factRe: /Complete metamorphosis/, topics: ["Metamorphosis & life cycles"] },
      { id: "bee", label: "Bees", emoji: "🐝", x: 405, y: 130, color: "#fbbf24",
        body: "Honeybees report flowers with a waggle dance — the angle matches the flower's direction from the hive. Bumblebees buzz-pollinate, vibrating flowers to shake out pollen.",
        factRe: /waggle dance/, topics: ["Pollinators & bees"] },
      { id: "ladybug", label: "Ladybugs", emoji: "🐞", x: 550, y: 130, color: "#dc2626",
        body: "Gardener's ally: ladybugs, lacewings and spiders hunt the plant-eaters. Leave them be and they do pest control for free.",
        topics: ["Insect ID, safety & status"] },
      { id: "ant", label: "Carpenter Ants", emoji: "🐜", x: 105, y: 300, color: "#991b1b",
        body: "Big, black, and busy — they tunnel through moist wood but don't eat it. Watch their trail: workers follow scent paths to food.",
        topics: ["Insect ID, safety & status"] },
      { id: "tick", label: "Lone Star Tick", emoji: "🎯", x: 255, y: 300, color: "#334155",
        body: "Not an insect — an arachnid. The female Lone Star wears one white 'star' on her back. After hikes, check skin, hair and clothes.",
        topics: ["Insect ID, safety & status"] }
    ]
  });

  /* ============ BACKYARD: Georgia Ecoregions ============ */
  var GEO_OUTLINE = "80,75 420,70 445,160 470,215 555,295 520,330 420,350 350,335 240,342 140,330";
  reg(B, "Georgia Ecoregions", {
    title: "🍑 Georgia's Ecoregions",
    blurb: "Scientists divide the land into ecoregions by shared landforms, soils, water and natural communities. Georgia's run northwest → southeast. Tap a band on the map.",
    bg: "day", seed: 26, stageLabel: "Stylized map — tap a band",
    first: "piedmont",
    before: '<defs><clipPath id="geo-clip"><polygon points="' + GEO_OUTLINE + '"/></clipPath></defs>',
    after: '<polygon points="' + GEO_OUTLINE + '" fill="none" stroke="rgba(20,38,28,.55)" stroke-width="2.5"/>',
    spots: [
      { id: "plateau", label: "App. Plateau", x: 118, y: 88, color: "#7f9e63", clip: "geo-clip",
        poly: "60,55 200,55 145,355 60,355",
        body: "Northwest corner: gnarled streams, steep wooded slopes and the state's highest waterfall. Cooler and wetter than the lowlands.",
        factRe: /ecoregions by shared/, topics: ["Ecoregion names & features"] },
      { id: "ridge", label: "Ridge & Valley", x: 218, y: 178, color: "#4f8f7a", clip: "geo-clip",
        poly: "200,55 290,55 235,355 145,355",
        body: "Named for its shape: long, narrow, parallel ridges separated by wide valleys — limestone soil famous for fertile farmland and caves.",
        factRe: /parallel ridges/, topics: ["Ecoregion names & features"] },
      { id: "blueridge", label: "Blue Ridge", x: 315, y: 88, color: "#4b7f9e", clip: "geo-clip",
        poly: "290,55 430,55 445,160 330,250 235,355",
        body: "Georgia's oldest and highest land. Brasstown Bald — the state's roof at 4,784 feet — rises here, wrapped in national forest.",
        factRe: /Brasstown Bald/, topics: ["Ecoregion names & features", "Soil & ecoregion species"] },
      { id: "piedmont", label: "Piedmont", x: 392, y: 168, color: "#c2703d", clip: "geo-clip",
        poly: "385,55 455,70 460,190 405,355 330,355 330,250",
        body: "'Foot of the Piedmont' — Atlanta's ecoregion: rolling hills over red clay, stretching from the fall line south. Georgia peanuts grow in its sandy edges.",
        factRe: /Atlanta's ecoregion/, topics: ["Ecoregion names & features", "Soil & ecoregion species"] },
      { id: "sandhills", label: "Sandhills", x: 449, y: 248, color: "#e0c271", clip: "geo-clip",
        poly: "455,70 515,110 460,360 405,355",
        body: "A narrow band of deep, sandy soil — dry and fast-draining, it hosts longleaf pine forests and Venus flytraps in wet ditches.",
        factRe: /Longleaf pine/, topics: ["Ecoregion names & features", "Soil & ecoregion species"] },
      { id: "coastal", label: "Coastal Plain", x: 522, y: 262, color: "#35815f", clip: "geo-clip",
        poly: "515,110 620,150 620,400 460,400 460,360",
        body: "The state's biggest ecoregion: flat, low and watery. The Okefenokee Swamp — vast peat beds and dark water — sprawls across its south.",
        factRe: /Okefenokee/, topics: ["Ecoregion names & features", "Soil & ecoregion species"] }
    ]
  });

  /* ============ BACKYARD: Putting It Together ============ */
  reg(B, "Putting It Together", {
    title: "🕸️ Ecosystem Connections",
    blurb: "The big-picture questions: who eats whom, who holds an ecosystem together, and how plants spread. Tap a role to see it work.",
    bg: "day", seed: 27, stageLabel: "How a Georgia ecosystem fits together",
    spots: [
      { id: "producers", label: "Producers", emoji: "🌱", x: 105, y: 130, color: "#4d9e4f",
        body: "Plants capture sunlight and start every food chain. Energy flows one way: producers → consumers → decomposers, losing heat at every step.",
        factRe: /Energy flows one way/, topics: ["Food chains & roles"] },
      { id: "consumers", label: "Consumers", emoji: "🦊", x: 255, y: 130, color: "#ea580c",
        body: "Herbivores eat plants; carnivores eat herbivores; omnivores do both. Trace any Georgia food chain back to a plant to find its source of energy.",
        topics: ["Food chains & roles"] },
      { id: "decomposers", label: "Decomposers", emoji: "🍄", x: 405, y: 130, color: "#92400e",
        body: "Fungi and bacteria recycle the dead back into soil nutrients. Without them, forests would be buried in fallen logs and leaves.",
        topics: ["Food chains & roles"] },
      { id: "keystone", label: "Keystones", emoji: "🐢", x: 175, y: 300, color: "#a16207",
        body: "A keystone species holds a whole community together out of all proportion to its numbers. The gopher tortoise's burrows shelter hundreds of species.",
        factRe: /keystone species/, topics: ["Habitat, keystones & adaptations"] },
      { id: "adapt", label: "Adaptations", emoji: "🪶", x: 320, y: 300, color: "#0ea5e9",
        body: "Structural — a copperhead's leaf-matching camouflage, a woodpecker's chisel beak. Behavioral — migration, web-spinning, waggle dances.",
        factRe: /structural/, topics: ["Habitat, keystones & adaptations"] },
      { id: "dispersal", label: "Seed Spread", emoji: "🌼", x: 470, y: 300, color: "#d946ef",
        body: "Animals move seeds and pollen too: pollinators like bumblebees carry pollen between flowers so plants can reproduce across the landscape.",
        factRe: /pollinators like bumblebees/, topics: ["Seed dispersal & spreading"] }
    ]
  });
})();