const toggle = document.querySelector(".nav-toggle");
const navLinks = document.getElementById("navLinks");

const closeMenu = () => {
  if (!navLinks || !toggle) return;
  navLinks.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
};

window.toggleMenu = function (btn) {
  if (!navLinks) return;
  const open = navLinks.classList.toggle("open");
  (btn || toggle)?.setAttribute("aria-expanded", String(open));
};

/* Dark mode */
const themeToggle = document.querySelector(".theme-toggle");
const applyTheme = (t) => {
  document.documentElement.setAttribute("data-theme", t);
  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.setAttribute("content", t === "dark" ? "#1A0B2E" : "#FFF7F2");
  if (themeToggle) {
    const label = t === "dark" ? "Mode clair" : "Mode sombre";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
  }
};
const prefersDark = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const savedTheme = localStorage.getItem("theme");
applyTheme(savedTheme || (prefersDark && prefersDark.matches ? "dark" : "light"));
if (prefersDark) {
  const onSystemTheme = (e) => {
    if (!localStorage.getItem("theme")) applyTheme(e.matches ? "dark" : "light");
  };
  if (prefersDark.addEventListener) prefersDark.addEventListener("change", onSystemTheme);
  else if (prefersDark.addListener) prefersDark.addListener(onSystemTheme);
}
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
  });
}

if (toggle && navLinks) {
  navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("click", (e) => {
    if (!navLinks.classList.contains("open")) return;
    if (navLinks.contains(e.target) || e.target.closest?.(".nav-toggle")) return;
    closeMenu();
  });
  document.querySelector(".mobile-cta")?.addEventListener("click", closeMenu);
}

document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener("click", (e) => {
    const id = a.getAttribute("href");
    if (id && id.length > 1) {
      let el = document.querySelector(id);
      if (!el) el = document.querySelector('[data-lang-block]:not([hidden]) [data-anchor="' + id.slice(1) + '"]');
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: "smooth" });
      }
    }
  });
});

/* ===== Shared helpers ===== */
const MAX_TRAVELERS = 6;
const getTravelers = () => {
  const n = parseInt(localStorage.getItem("itinerip_travelers") || "2", 10);
  return Number.isFinite(n) ? Math.min(MAX_TRAVELERS, Math.max(1, n)) : 2;
};
let travelers = getTravelers();
const budgetTier = (price) => (price < 470 ? "Petit" : price < 620 ? "Moyen" : "Élevé");
const CITY_PRICE = { "Bruxelles": 400 };
const priceOf = (city) => CITY_PRICE[city] || 390 + ([...city].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);

const b64urlEncode = (obj) => {
  const json = JSON.stringify(obj);
  return btoa(unescape(encodeURIComponent(json))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const b64urlDecode = (str) => {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64);
  const json = decodeURIComponent(Array.prototype.map.call(bin, (c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
  return JSON.parse(json);
};

/* ===== Destination data ===== */
const DEST_DATA = {
  "Europe": {
    "Belgique": ["Bruxelles"],
    "France": ["Paris", "Lyon", "Nice"],
    "Italie": ["Rome", "Venise", "Florence"],
    "Espagne": ["Barcelone", "Madrid", "Séville"]
  },
  "Asie": {
    "Japon": ["Tokyo", "Kyoto", "Osaka"],
    "Thaïlande": ["Bangkok", "Chiang Mai", "Phuket"],
    "Vietnam": ["Hanoï", "Ho Chi Minh", "Hoi An"]
  },
  "Amérique du Nord": {
    "Mexique": ["Mexico", "Cancún", "Oaxaca"],
    "Canada": ["Montréal", "Toronto", "Vancouver"]
  },
  "Amérique du Sud": {
    "Brésil": ["Rio de Janeiro", "São Paulo", "Salvador"]
  },
  "Afrique": {
    "Maroc": ["Marrakech", "Fès", "Casablanca"],
    "Égypte": ["Le Caire", "Louxor", "Assouan"],
    "Afrique du Sud": ["Le Cap", "Johannesburg", "Durban"]
  },
  "Océanie": {
    "Australie": ["Sydney", "Melbourne", "Brisbane"],
    "Nouvelle-Zélande": ["Auckland", "Wellington", "Queenstown"]
  }
};

const ALL_DESTS = [];
Object.keys(DEST_DATA).forEach((continent) => {
  Object.keys(DEST_DATA[continent]).forEach((country) => {
    DEST_DATA[continent][country].forEach((city) => {
      ALL_DESTS.push({ city, country, continent });
    });
  });
});

const findDest = (city) => ALL_DESTS.find((d) => d.city === city) || null;

/* Day-by-day example itineraries, one for each destination */
const ITINERAIRES = {
  "Paris": [
    ["Paris historique", ["Balade sur l'île de la Cité et visite de Notre-Dame", "Déjeuner dans une brasserie du Quartier latin", "Coucher de soleil sur les quais de Seine"]],
    ["Musées et jardins", ["Matinée au musée du Louvre", "Pause au jardin des Tuileries", "Dîner dans le Marais"]],
    ["Montmartre et panorama", ["Ascension de la butte Montmartre", "Visite du Sacré-Cœur", "Vue sur Paris depuis le parvis"]]
  ],
  "Lyon": [
    ["Vieux Lyon", ["Traversée des traboules du Vieux Lyon", "Déjeuner dans un bouchon lyonnais", "Montée à la basilique de Fourvière"]],
    ["Presqu'île", ["Balade sur la place Bellecour", "Visite du musée des Confluences", "Dîner sur les quais du Rhône"]],
    ["Parc et gastronomie", ["Matinée au parc de la Tête d'Or", "Découverte des Halles Paul Bocuse", "Soirée dans la Croix-Rousse"]]
  ],
  "Nice": [
    ["Vieux Nice", ["Marché aux fleurs du cours Saleya", "Balade dans les ruelles du Vieux Nice", "Dîner sur la promenade des Anglais"]],
    ["Colline et mer", ["Montée au parc du château", "Baignade à la plage du Castel", "Coucher de soleil sur la baie des Anges"]],
    ["Côte et culture", ["Visite du musée Matisse", "Balade sur la colline de Cimiez", "Excursion à Villefranche-sur-Mer"]]
  ],
  "Rome": [
    ["Rome antique", ["Visite du Colisée", "Balade au Forum romain", "Dîner dans le quartier Monti"]],
    ["Vatican", ["Matinée aux musées du Vatican", "Visite de la basilique Saint-Pierre", "Promenade sur la place Navone"]],
    ["Trastevere", ["Fontaine de Trevi et Panthéon", "Déjeuner dans une trattoria du Trastevere", "Balade nocturne sur le Janicule"]]
  ],
  "Venise": [
    ["Grand Canal", ["Traversée en vaporetto sur le Grand Canal", "Visite de la place Saint-Marc", "Dîner près du pont du Rialto"]],
    ["Dorsoduro", ["Visite de la galerie de l'Accademia", "Balade sur les Zattere", "Apéritif au bord d'un canal calme"]],
    ["Les îles", ["Excursion à Murano, l'île du verre", "Déjeuner à Burano", "Retour en gondole au coucher du soleil"]]
  ],
  "Florence": [
    ["Le Duomo", ["Montée à la coupole du Duomo", "Visite du Baptistère", "Dîner toscan près de Santa Croce"]],
    ["Renaissance", ["Matinée à la galerie des Offices", "Balade sur le Ponte Vecchio", "Coucher de soleil au Piazzale Michelangelo"]],
    ["Oltrarno", ["Marché de San Lorenzo", "Visite du palais Pitti et des jardins de Boboli", "Soirée dans l'Oltrarno"]]
  ],
  "Barcelone": [
    ["Gaudí", ["Visite de la Sagrada Família", "Balade dans le parc Güell", "Dîner dans le quartier de Gràcia"]],
    ["Quartier gothique", ["Ruelles du quartier gothique", "Visite de la cathédrale", "Tapas sur la Rambla"]],
    ["Mer et panoramas", ["Matinée à la plage de la Barceloneta", "Déjeuner au marché de la Boqueria", "Soirée aux Bunkers del Carmel"]]
  ],
  "Madrid": [
    ["Centre historique", ["Balade sur la Puerta del Sol", "Visite du musée du Prado", "Tapas dans le quartier de La Latina"]],
    ["Madrid royal", ["Visite du palais royal", "Promenade dans le parc du Retiro", "Dîner sur la plaza Mayor"]],
    ["Malasaña", ["Matinée au marché de San Miguel", "Balade dans Malasaña", "Soirée sur la Gran Vía"]]
  ],
  "Séville": [
    ["Alcázar", ["Visite de l'Alcázar", "Balade dans le quartier de Santa Cruz", "Dîner andalou près de la Giralda"]],
    ["Triana", ["Traversée du pont de Triana", "Découverte de la céramique locale", "Soirée flamenco"]],
    ["Plaza de España", ["Matinée à la plaza de España", "Balade dans le parc de María Luisa", "Coucher de soleil sur les berges du Guadalquivir"]]
  ],
  "Tokyo": [
    ["Shibuya", ["Traversée de Shibuya", "Balade dans Harajuku", "Vue sur la ville depuis Shibuya Sky"]],
    ["Asakusa", ["Visite du temple Senso-ji", "Déjeuner de ramen à Asakusa", "Croisière sur la Sumida"]],
    ["Shinjuku", ["Jardin national de Shinjuku", "Découverte de Golden Gai", "Dîner dans un izakaya"]]
  ],
  "Kyoto": [
    ["Temples de l'est", ["Visite du temple Kiyomizu-dera", "Balade dans Higashiyama", "Dîner dans Gion"]],
    ["Arashiyama", ["Bambouseraie d'Arashiyama", "Balade au pont Togetsukyo", "Visite du temple Tenryu-ji"]],
    ["Fushimi", ["Matinée au sanctuaire Fushimi Inari", "Dégustation de thé à Uji", "Promenade sur la rivière Kamo"]]
  ],
  "Osaka": [
    ["Dotonbori", ["Balade sur Dotonbori", "Dégustation de takoyaki", "Vue nocturne sur la rivière"]],
    ["Le château", ["Visite du château d'Osaka", "Pause dans le parc", "Dîner à Shinsekai"]],
    ["Kuromon", ["Marché de Kuromon", "Visite du temple Shitenno-ji", "Soirée à Umeda"]]
  ],
  "Bangkok": [
    ["Les temples", ["Visite du Grand Palais", "Découverte du temple Wat Pho", "Coucher de soleil au Wat Arun"]],
    ["Les marchés", ["Matinée au marché de Chatuchak", "Déjeuner de street food", "Balade sur Khao San Road"]],
    ["Le fleuve", ["Croisière sur le Chao Phraya", "Visite du quartier chinois", "Dîner en rooftop"]]
  ],
  "Chiang Mai": [
    ["Vieille ville", ["Visite du temple Wat Phra Singh", "Balade dans la vieille ville", "Dîner au marché de nuit"]],
    ["Montagne", ["Excursion au temple Doi Suthep", "Balade dans la jungle", "Soirée à Nimman"]],
    ["Éléphants", ["Matinée dans un sanctuaire d'éléphants", "Déjeuner local", "Détente dans un café de la vieille ville"]]
  ],
  "Phuket": [
    ["Vieille ville", ["Balade dans la vieille ville sino-portugaise", "Déjeuner local", "Coucher de soleil à Promthep Cape"]],
    ["Les plages", ["Matinée à Kata Beach", "Déjeuner en bord de mer", "Snorkeling à Koh Hey"]],
    ["La baie", ["Excursion en bateau dans la baie de Phang Nga", "Visite de Koh Panyee", "Dîner à Patong"]]
  ],
  "Hanoï": [
    ["Vieille ville", ["Balade autour du lac Hoan Kiem", "Découverte du quartier des 36 corporations", "Dîner de pho"]],
    ["Culture", ["Visite du mausolée de Ho Chi Minh", "Temple de la Littérature", "Spectacle de marionnettes sur l'eau"]],
    ["Baie d'Ha Long", ["Excursion à la baie d'Ha Long", "Déjeuner sur un bateau", "Retour en fin de journée"]]
  ],
  "Ho Chi Minh": [
    ["Centre", ["Visite du palais de la Réunification", "Balade sur la rue Dong Khoi", "Dîner dans le quartier 1"]],
    ["Histoire", ["Musée des vestiges de la guerre", "Marché Ben Thanh", "Soirée sur le toit d'un immeuble"]],
    ["Delta du Mékong", ["Excursion dans le delta du Mékong", "Balade en barque", "Dégustation de fruits tropicaux"]]
  ],
  "Hoi An": [
    ["Vieille ville", ["Balade dans la vieille ville", "Traversée du pont japonais", "Lampions sur la rivière Thu Bon"]],
    ["Artisanat", ["Visite d'un atelier de tailleurs", "Découverte des lanternes", "Cours de cuisine vietnamienne"]],
    ["Plage et rizières", ["Matinée à la plage d'An Bang", "Déjeuner de cao lau", "Vélo dans les rizières"]]
  ],
  "Mexico": [
    ["Centre historique", ["Balade sur le Zócalo", "Visite du Templo Mayor", "Dîner dans le centre historique"]],
    ["Chapultepec", ["Musée national d'anthropologie", "Balade dans le parc de Chapultepec", "Soirée à Roma Norte"]],
    ["Xochimilco", ["Balade en trajinera à Xochimilco", "Déjeuner de tacos", "Visite de la maison de Frida Kahlo"]]
  ],
  "Cancún": [
    ["Plage", ["Matinée à la plage de Cancún", "Déjeuner de poisson grillé", "Coucher de soleil sur la lagune"]],
    ["Monde maya", ["Visite de Chichén Itzá", "Baignade dans un cénote", "Dîner à Valladolid"]],
    ["Isla Mujeres", ["Ferry pour Isla Mujeres", "Snorkeling dans le récif", "Balade dans le centre-ville"]]
  ],
  "Oaxaca": [
    ["Centre", ["Balade sur le Zócalo", "Visite du marché Benito Juárez", "Dîner de mole oaxaqueño"]],
    ["Monte Albán", ["Visite de Monte Albán", "Découverte de la vallée", "Soirée dans une mezcalería"]],
    ["Artisanat", ["Ateliers de céramique de San Bartolo", "Découverte des textiles", "Excursion à Hierve el Agua"]]
  ],
  "Montréal": [
    ["Vieux-Montréal", ["Balade dans le Vieux-Montréal", "Visite de la basilique Notre-Dame", "Dîner sur la place Jacques-Cartier"]],
    ["Mont-Royal", ["Montée au mont Royal", "Balade dans le Plateau", "Dîner de poutine"]],
    ["Les quartiers", ["Marché Jean-Talon", "Balade dans le Mile End", "Soirée dans le quartier des spectacles"]]
  ],
  "Toronto": [
    ["Le centre", ["Vue depuis la tour CN", "Visite du musée royal de l'Ontario", "Dîner au quartier des divertissements"]],
    ["Les quartiers", ["Balade dans Kensington Market", "Découverte de Distillery District", "Soirée à Queen West"]],
    ["Les îles", ["Ferry pour les îles de Toronto", "Pique-nique face à la skyline", "Balade au bord du lac Ontario"]]
  ],
  "Vancouver": [
    ["La ville", ["Balade dans Stanley Park", "Visite de Granville Island", "Dîner à Gastown"]],
    ["La nature", ["Excursion au mont Grouse", "Balade dans la forêt", "Vue sur la baie"]],
    ["L'océan", ["Matinée à Kitsilano Beach", "Déjeuner de saumon", "Balade au pont suspendu de Capilano"]]
  ],
  "Rio de Janeiro": [
    ["Les plages", ["Matinée à Copacabana", "Balade sur la plage d'Ipanema", "Coucher de soleil au Pain de Sucre"]],
    ["Corcovado", ["Montée au Christ Rédempteur", "Visite de la forêt de Tijuca", "Dîner à Santa Teresa"]],
    ["Le centre", ["Balade dans le centre historique", "Escalier Selarón", "Soirée à Lapa"]]
  ],
  "São Paulo": [
    ["Le centre", ["Visite du marché municipal", "Balade sur l'avenue Paulista", "Dîner dans le quartier italien"]],
    ["Culture", ["Musée d'art de São Paulo", "Parc Ibirapuera", "Soirée à Vila Madalena"]],
    ["Gastronomie", ["Marché de Pinheiros", "Dégustation de café", "Dîner dans un restaurant brésilien"]]
  ],
  "Salvador": [
    ["Pelourinho", ["Balade dans le Pelourinho", "Visite de l'église du Bonfim", "Dîner de moqueca"]],
    ["La mer", ["Matinée à la plage de Porto da Barra", "Déjeuner de acarajé", "Coucher de soleil au phare de Barra"]],
    ["Culture afro-brésilienne", ["Découverte de la capoeira", "Atelier de percussions", "Soirée de samba"]]
  ],
  "Marrakech": [
    ["La médina", ["Balade dans la médina", "Visite des souks", "Dîner sur la place Jemaa el-Fna"]],
    ["Les jardins", ["Visite du jardin Majorelle", "Palais de la Bahia", "Dîner dans la kasbah"]],
    ["Vallée de l'Ourika", ["Excursion dans la vallée de l'Ourika", "Déjeuner berbère", "Détente dans un riad"]]
  ],
  "Fès": [
    ["La médina", ["Entrée dans la médina de Fès el-Bali", "Visite des tanneries", "Dîner dans un riad"]],
    ["Artisanat", ["Ateliers de zellige", "Découverte des souks", "Panorama depuis les tombeaux des Mérinides"]],
    ["Culture", ["Visite de la médersa Bou Inania", "Palais royal", "Dégustation de thé à la menthe"]]
  ],
  "Casablanca": [
    ["La mosquée", ["Visite de la mosquée Hassan II", "Balade sur la corniche", "Dîner de poisson"]],
    ["La ville", ["Quartier Art déco", "Marché central", "Soirée à la marina"]],
    ["Rabat", ["Journée à Rabat", "Visite de la tour Hassan", "Retour en fin de journée"]]
  ],
  "Le Caire": [
    ["Les pyramides", ["Visite des pyramides de Gizeh", "Découverte du Sphinx", "Dîner face au Nil"]],
    ["Le musée", ["Visite du musée égyptien", "Balade dans le vieux Caire", "Marché Khan el-Khalili"]],
    ["Le Caire islamique", ["Visite de la citadelle de Saladin", "Mosquée Mohammed Ali", "Promenade sur le Nil en felouque"]]
  ],
  "Louxor": [
    ["Rive ouest", ["Visite de la vallée des Rois", "Temple d'Hatchepsout", "Colosses de Memnon"]],
    ["Rive est", ["Temple de Louxor", "Temple de Karnak", "Balade sur le Nil"]],
    ["Le fleuve", ["Matinée en felouque", "Découverte des villages nubiens", "Coucher de soleil sur le fleuve"]]
  ],
  "Assouan": [
    ["Le Nil", ["Balade en felouque", "Visite de l'île Éléphantine", "Dîner sur la corniche"]],
    ["Les temples", ["Visite du temple de Philae", "Haut barrage d'Assouan", "Soirée au marché"]],
    ["La Nubie", ["Excursion dans un village nubien", "Déjeuner local", "Baignade dans le Nil"]]
  ],
  "Le Cap": [
    ["Table Mountain", ["Montée à Table Mountain", "Balade dans les jardins de Kirstenbosch", "Dîner au Waterfront"]],
    ["La péninsule", ["Route de Chapman's Peak", "Plage de Boulders et pingouins", "Cap de Bonne-Espérance"]],
    ["La ville", ["Quartier coloré de Bo-Kaap", "Musée District Six", "Dégustation de vins à Stellenbosch"]]
  ],
  "Johannesburg": [
    ["Histoire", ["Visite de Soweto", "Musée de l'Apartheid", "Dîner à Maboneng"]],
    ["La ville", ["Quartier de Sandton", "Marché de Neighbourgoods", "Soirée à Braamfontein"]],
    ["Nature", ["Excursion au Cradle of Humankind", "Balade dans la réserve", "Dîner dans un restaurant local"]]
  ],
  "Durban": [
    ["Front de mer", ["Balade sur la promenade de Golden Mile", "Plage de uShaka", "Dîner de curry bunny"]],
    ["Culture", ["Marché Victoria", "Quartier indien", "Soirée sur la Florida Road"]],
    ["Drakensberg", ["Excursion dans les Drakensberg", "Balade dans la vallée", "Retour en fin de journée"]]
  ],
  "Sydney": [
    ["Le port", ["Visite de l'Opéra de Sydney", "Balade sur le Harbour Bridge", "Dîner à The Rocks"]],
    ["Les plages", ["Matinée à Bondi Beach", "Balade côtière vers Coogee", "Dîner à Surry Hills"]],
    ["Blue Mountains", ["Excursion dans les Blue Mountains", "Balade aux Trois Sœurs", "Retour en fin de journée"]]
  ],
  "Melbourne": [
    ["Le centre", ["Balade dans les ruelles de Melbourne", "Marché Queen Victoria", "Dîner sur la Yarra"]],
    ["Culture", ["Visite de la National Gallery of Victoria", "Jardin botanique", "Soirée à Fitzroy"]],
    ["Great Ocean Road", ["Départ sur la Great Ocean Road", "Arrêt aux Douze Apôtres", "Retour en fin de journée"]]
  ],
  "Brisbane": [
    ["Le centre", ["Balade sur South Bank", "Visite du musée du Queensland", "Dîner au bord du fleuve"]],
    ["La nature", ["Excursion au Lone Pine Koala Sanctuary", "Balade dans les jardins botaniques", "Soirée à Fortitude Valley"]],
    ["La baie", ["Ferry pour Moreton Island", "Snorkeling", "Coucher de soleil sur la baie"]]
  ],
  "Auckland": [
    ["La ville", ["Montée à la Sky Tower", "Balade au Viaduc Harbour", "Dîner à Ponsonby"]],
    ["Waiheke Island", ["Ferry pour Waiheke Island", "Dégustation de vins", "Balade sur les plages"]],
    ["La nature", ["Excursion au mont Eden", "Plage de Piha", "Balade dans la forêt de Waitakere"]]
  ],
  "Wellington": [
    ["Le centre", ["Visite de Te Papa, musée national", "Balade sur le front de mer", "Dîner à Cuba Street"]],
    ["La nature", ["Montée au mont Victoria", "Jardin botanique", "Vue sur la baie"]],
    ["Wairarapa", ["Traversée vers la péninsule de Wairarapa", "Dégustation de vins", "Retour en fin de journée"]]
  ],
  "Queenstown": [
    ["Le lac", ["Balade au bord du lac Wakatipu", "Croisière sur le TSS Earnslaw", "Dîner en ville"]],
    ["Aventure", ["Jet boat sur la Shotover", "Skyline et luge", "Soirée à Arrowtown"]],
    ["Milford Sound", ["Excursion à Milford Sound", "Croisière dans le fjord", "Retour en fin de journée"]]
  ]
};

/* ===== Envies, coordonnées et données des nouvelles fonctions ===== */
const ENVIES = ["plage", "montagne", "ville", "gastro", "culture"];
const ENVIE_LABELS = {
  fr: { plage: "Plage", montagne: "Montagne", ville: "Ville", gastro: "Gastro", culture: "Culture" },
  en: { plage: "Beach", montagne: "Mountain", ville: "City", gastro: "Food", culture: "Culture" }
};
const TAG_DATA = {
  "Bruxelles": ["ville", "gastro", "culture"],
  "Paris": ["ville", "culture", "gastro"],
  "Lyon": ["ville", "gastro", "culture"],
  "Nice": ["plage", "ville", "gastro"],
  "Rome": ["ville", "culture", "gastro"],
  "Venise": ["culture", "ville"],
  "Florence": ["culture", "ville", "gastro"],
  "Barcelone": ["plage", "ville", "gastro", "culture"],
  "Madrid": ["ville", "culture", "gastro"],
  "Séville": ["culture", "ville", "gastro"],
  "Tokyo": ["ville", "gastro", "culture"],
  "Kyoto": ["culture", "ville", "gastro"],
  "Osaka": ["ville", "gastro"],
  "Bangkok": ["ville", "gastro", "culture"],
  "Chiang Mai": ["montagne", "culture", "gastro"],
  "Phuket": ["plage", "gastro"],
  "Hanoï": ["ville", "culture", "gastro"],
  "Ho Chi Minh": ["ville", "culture", "gastro"],
  "Hoi An": ["plage", "culture", "gastro"],
  "Mexico": ["ville", "culture", "gastro"],
  "Cancún": ["plage"],
  "Oaxaca": ["culture", "gastro"],
  "Montréal": ["ville", "culture", "gastro"],
  "Toronto": ["ville", "culture"],
  "Vancouver": ["montagne", "ville", "plage"],
  "Rio de Janeiro": ["plage", "ville", "culture"],
  "São Paulo": ["ville", "gastro", "culture"],
  "Salvador": ["plage", "culture", "gastro"],
  "Marrakech": ["ville", "culture", "gastro"],
  "Fès": ["culture", "ville", "gastro"],
  "Casablanca": ["ville", "plage", "culture"],
  "Le Caire": ["culture", "ville"],
  "Louxor": ["culture"],
  "Assouan": ["culture", "montagne"],
  "Le Cap": ["montagne", "plage", "gastro"],
  "Johannesburg": ["ville", "culture"],
  "Durban": ["plage", "ville"],
  "Sydney": ["plage", "ville", "culture"],
  "Melbourne": ["ville", "culture", "gastro"],
  "Brisbane": ["plage", "ville"],
  "Auckland": ["ville", "plage", "montagne"],
  "Wellington": ["ville", "culture", "gastro"],
  "Queenstown": ["montagne", "plage"]
};
const tagsOf = (city) => TAG_DATA[city] || [];

/* ===== Voyage complet de référence : Bruxelles (FR/EN) ===== */
const PLAN_DATA = {
  "Bruxelles": {
    i18n: {
      fr: {
        country: "Belgique",
        badge: "Coup de cœur",
        intro: "Trois jours au cœur de la capitale belge : Grand-Place, art nouveau, bande dessinée, bière et gastronomie.",
        guide: { hotels: "Où dormir", restos: "Où manger", acts: "À faire" },
        hotels: [
          { name: "Easyhotel Bruxelles Centre-ville", tier: "Économique", price: 70, priceLabel: "70 à 95 € par nuit", desc: "Emplacement imbattable à deux pas de la rue Neuve et des Galeries Royales Saint-Hubert, à moins de 10 minutes à pied de la Grand-Place. Chambres modernes, propres et minimalistes (environ 14 m²), excellents matelas à mémoire de forme, sans petit-déjeuner sur place ni réfrigérateur. Idéal pour un court séjour où l'on passe la majorité du temps dehors et où l'on veut un pied-à-terre sûr et central au meilleur tarif." },
          { name: "Hôtel nhow Brussels Bloom", tier: "Milieu de gamme · 4 étoiles", price: 100, priceLabel: "100 à 150 € par nuit", desc: "Atmosphère artistique unique : chaque étage et chacune des 305 chambres sont décorés comme une galerie d'art contemporain, avec des fresques peintes à la main. Juste en face du jardin botanique (Le Botanique) et du métro, grandes chambres lumineuses, salle de sport panoramique au 8e étage et buffet petit-déjeuner réputé avec un camion à gaufres belges fraîches. Conseil : demander une chambre en étage élevé ou éloignée des voies de tram de la rue Royale pour un calme absolu." },
          { name: "Hôtel Amigo", tier: "Luxe · 5 étoiles", price: 450, priceLabel: "450 à 650 € par nuit", desc: "L'adresse la plus prestigieuse du centre historique, à littéralement 50 mètres de la Grand-Place sur une rue pavée piétonne. Service cinq étoiles irréprochable, décoration élégante ponctuée de clins d'œil belges (lithographies de Magritte, illustrations de Tintin), célèbre bar à cocktails Magritte et restaurant italien réputé (Ristorante Bocconi). Parfait pour une escapade romantique ou une occasion spéciale ; pas de spa complet, seulement une salle de fitness." }
        ],
        restos: [
          { name: "Bia Mara", tier: "Petit budget", price: 20, priceLabel: "15 à 25 € par personne", desc: "Fish & chips revisité avec une panure panko ultra-croustillante, frites assaisonnées aux algues et grand choix de sauces maison (truffe-ail, tartare, chipotle). Options végétariennes, halal et sans gluten. La salle est étroite et vite remplie aux heures de pointe : venir un peu avant midi ou en début de soirée pour avoir une place assise sans attendre." },
          { name: "Fin de Siècle", tier: "Budget moyen", price: 30, priceLabel: "25 à 40 € par personne", desc: "Institution bruxelloise conviviale (cadre Art nouveau de 1890, grandes tables en bois) qui sert de généreux classiques belges inscrits à l'ardoise : carbonnades flamandes à la bière, lapin à la Kriek, stoemp-saucisses ou chicons farcis à la Chimay, avec une belle carte de bières locales. Aucune réservation : se présenter à l'entrée pour s'inscrire sur la liste d'attente." },
          { name: "Bozar Restaurant", tier: "Gastronomie · 2 étoiles Michelin", price: 150, priceLabel: "150 € et plus par personne", desc: "Au sein du Palais des Beaux-Arts, le chef Karen Torosyan travaille la haute gastronomie franco-belge (tourte en croûte signature, homard bleu au caviar, produits de saison d'exception) dans une atmosphère feutrée et détendue. Réserver plusieurs semaines à l'avance et prévoir une soirée complète (environ 3 à 4 h pour le grand menu dégustation)." }
        ],
        acts: [
          { name: "Grand-Place, Galeries Royales et Manneken-Pis", price: 0, priceLabel: "Gratuit · 24 h/24", desc: "Le cœur historique de Bruxelles : façades dorées de la Grand-Place, verrière monumentale des Galeries Royales Saint-Hubert (parfaite pour goûter des chocolats à l'abri de la pluie), statuette du Manneken-Pis à quelques minutes à pied. Accès gratuit toute l'année, 24 h/24. Passer de jour pour les détails architecturaux, puis à la tombée de la nuit pour les illuminations." },
          { name: "Atomium", price: 17, priceLabel: "environ 17 € par adulte", desc: "Panorama à 360° sur toute la ville depuis la sphère supérieure à 92 mètres, avec des installations lumineuses et sonores immersives dans les autres sphères. Ouvert tous les jours (10 h à 18 h), environ 17 € par adulte, billet incluant l'entrée au Design Museum Brussels juste à côté. Réserver son créneau en ligne pour éviter l'attente." },
          { name: "Belgian Beer World Experience (Palais de la Bourse)", price: 18, priceLabel: "environ 17 à 20 €, dégustation incluse", desc: "Dans l'ancien bâtiment néoclassique de la Bourse restauré, un parcours interactif sur le savoir-faire brassicole belge inscrit à l'UNESCO, qui se termine par une dégustation sur le rooftop panoramique avec vue sur les toits du centre. Du mardi au dimanche (10 h à 18 h, jusqu'à 19 h le week-end), environ 17 à 20 €, dégustation incluse." },
          { name: "Musée de la Bande Dessinée et Parcours BD", price: 14, priceLabel: "environ 14 € par adulte, gratuit avec la Brussels Card", desc: "La Belgique est le berceau de Tintin, des Schtroumpfs, de Spirou et de Lucky Luke. Musée logé dans un édifice Art nouveau signé Victor Horta, et plus de 60 fresques murales BD gratuites à chercher sur les façades du centre-ville. Du mardi au dimanche (10 h à 18 h), environ 14 € par adulte, gratuit avec la Brussels Card." },
          { name: "Parc du Cinquantenaire et Autoworld", price: 18, priceLabel: "parc en accès libre · Autoworld environ 18 € par adulte", desc: "Grand parc symétrique dominé par son Arc de Triomphe, idéal pour une promenade toute l'année. Sous les halles historiques, Autoworld expose plus de 250 véhicules d'époque, voitures royales et modèles de légende. Parc en accès libre ; Autoworld tous les jours (10 h à 17 h en semaine, 18 h le week-end), environ 18 € par adulte." }
        ],
        days: [
          ["Grand-Place, Galeries et Manneken-Pis", ["Grand-Place, Galeries Royales Saint-Hubert et Manneken-Pis", "Dîner chez Fin de Siècle : carbonnades flamandes ou lapin à la Kriek", "Balade illuminée dans le centre historique"]],
          ["Atomium et Cinquantenaire", ["Visite de l'Atomium et du Design Museum Brussels", "Déjeuner chez Bia Mara : fish & chips revisité", "Parc du Cinquantenaire et musée Autoworld"]],
          ["Bière, bande dessinée et gastronomie", ["Belgian Beer World à la Bourse et dégustation sur le rooftop", "Musée de la Bande Dessinée et parcours des fresques murales", "Dîner gastronomique au Bozar Restaurant"]],
        ]
      },
      en: {
        country: "Belgium",
        badge: "Featured",
        intro: "Three days in the heart of the Belgian capital: Grand-Place, Art Nouveau, comic strips, beer and gastronomy.",
        guide: { hotels: "Where to stay", restos: "Where to eat", acts: "Things to do" },
        hotels: [
          { name: "Easyhotel Brussels City Centre", tier: "Budget", price: 70, priceLabel: "€70 to €95 per night", desc: "Unbeatable location a few steps from rue Neuve and the Royal Saint-Hubert Galleries, less than 10 minutes on foot from the Grand-Place. Modern, clean and minimalist rooms (about 14 m²), excellent memory-foam mattresses, with no breakfast on site and no fridge. Ideal for a short stay spent mostly outdoors, with a safe and central base at the best price." },
          { name: "nhow Brussels Bloom hotel", tier: "Mid-range · 4 stars", price: 100, priceLabel: "€100 to €150 per night", desc: "A unique artistic atmosphere: each floor and each of the 305 rooms is decorated like a contemporary art gallery, with hand-painted murals. Right opposite the botanical garden (Le Botanique) and the metro, large bright rooms, a panoramic gym on the 8th floor and a famous breakfast buffet with a fresh Belgian waffle cart. Tip: ask for a high-floor room or one away from the tram tracks on rue Royale for total quiet." },
          { name: "Amigo Hotel", tier: "Luxury · 5 stars", price: 450, priceLabel: "€450 to €650 per night", desc: "The most prestigious address in the historic centre, literally 50 metres from the Grand-Place on a pedestrian cobbled street. Impeccable five-star service, elegant decor with Belgian touches (Magritte lithographs, Tintin illustrations), the famous Magritte cocktail bar and a renowned Italian restaurant (Ristorante Bocconi). Perfect for a romantic getaway or a special occasion; no full spa, only a fitness room." }
        ],
        restos: [
          { name: "Bia Mara", tier: "Budget", price: 20, priceLabel: "€15 to €25 per person", desc: "Revisited fish & chips with an ultra-crispy panko crust, seaweed-seasoned fries and a wide choice of homemade sauces (truffle-garlic, tartare, chipotle). Vegetarian, halal and gluten-free options. The room is narrow and fills up fast at peak times: come slightly before noon or early in the evening to get a seat without waiting." },
          { name: "Fin de Siècle", tier: "Mid-range", price: 30, priceLabel: "€25 to €40 per person", desc: "A friendly Brussels institution (1890 Art Nouveau setting, large wooden tables) serving generous Belgian classics written on the chalkboard: Flemish beef stew cooked in beer, rabbit with Kriek, stoemp and sausages or chicory wrapped in Chimay, with a fine list of local beers. No reservations: go to the entrance to join the waiting list." },
          { name: "Bozar Restaurant", tier: "Fine dining · 2 Michelin stars", price: 150, priceLabel: "€150 and more per person", desc: "Inside the Centre for Fine Arts, chef Karen Torosyan crafts haute Franco-Belgian cuisine (signature pithiviers, blue lobster with caviar, exceptional seasonal produce) in a hushed and relaxed atmosphere. Book several weeks ahead and plan a full evening (about 3 to 4 hours for the grand tasting menu)." }
        ],
        acts: [
          { name: "Grand-Place, Royal Galleries and Manneken-Pis", price: 0, priceLabel: "Free · 24/7", desc: "The historic heart of Brussels: the golden façades of the Grand-Place, the monumental glass roof of the Royal Saint-Hubert Galleries (perfect for tasting chocolates away from the rain) and the Manneken-Pis statue a few minutes on foot. Free access all year, 24/7. Go by day for the architectural details, then at dusk for the illuminations." },
          { name: "Atomium", price: 17, priceLabel: "about €17 per adult", desc: "A 360° panorama over the whole city from the upper sphere 92 metres high, with immersive light and sound installations in the other spheres. Open every day (10 am to 6 pm), about €17 per adult, ticket including entry to the Design Museum Brussels next door. Book your slot online to avoid the queue." },
          { name: "Belgian Beer World Experience (Stock Exchange)", price: 18, priceLabel: "about €17 to €20, tasting included", desc: "In the restored neoclassical Stock Exchange building, an interactive journey through Belgian brewing know-how listed by UNESCO, ending with a tasting on the panoramic rooftop overlooking the city centre roofs. Tuesday to Sunday (10 am to 6 pm, until 7 pm at weekends), about €17 to €20, tasting included." },
          { name: "Comic Strip Museum and Comic Book Route", price: 14, priceLabel: "about €14 per adult, free with the Brussels Card", desc: "Belgium is the birthplace of Tintin, the Smurfs, Spirou and Lucky Luke. A museum housed in an Art Nouveau building designed by Victor Horta, plus more than 60 free comic-strip murals to find on walls across the city centre. Tuesday to Sunday (10 am to 6 pm), about €14 per adult, free with the Brussels Card." },
          { name: "Cinquantenaire Park and Autoworld", price: 18, priceLabel: "park free · Autoworld about €18 per adult", desc: "A large symmetrical park dominated by its Triumphal Arch, ideal for a walk all year round. Under the historic halls, Autoworld displays more than 250 vintage vehicles, royal cars and legendary models. Park with free access; Autoworld every day (10 am to 5 pm on weekdays, 6 pm at weekends), about €18 per adult." }
        ],
        days: [
          ["Grand-Place, galleries and Manneken-Pis", ["Grand-Place, Royal Saint-Hubert Galleries and Manneken-Pis", "Dinner at Fin de Siècle: Flemish beef stew or rabbit with Kriek", "Illuminated walk through the historic centre"]],
          ["Atomium and Cinquantenaire", ["Visit the Atomium and the Design Museum Brussels", "Lunch at Bia Mara: revisited fish & chips", "Cinquantenaire Park and Autoworld museum"]],
          ["Beer, comics and gastronomy", ["Belgian Beer World at the Stock Exchange and rooftop tasting", "Comic Strip Museum and the comic-book mural trail", "Fine-dining dinner at Bozar Restaurant"]],
        ]
      }
    }
  },
  "Paris": {
    i18n: {
      fr: {
        country: "France",
        intro: "Trois jours dans la capitale française : l'île de la Cité, les grands musées, les jardins et le charme de Montmartre.",
        guide: { hotels: "Où dormir", restos: "Où manger", acts: "À faire" },
        hotels: [
          { name: "easyHotel Paris Nord Aubervilliers", tier: "Économique", price: 65, priceLabel: "65 à 100 € par nuit", desc: "Tarif imbattable pour la capitale, juste en face de la station de métro Front Populaire (ligne 12) qui rejoint le centre de Paris en 15 à 20 minutes. Chambres modernes, propres et très compactes (sans réfrigérateur ni bouilloire en chambre, mais avec climatisation et Wi-Fi gratuit), buffet petit-déjeuner disponible en supplément. Idéal pour un budget serré quand on passe ses journées à visiter et qu'on cherche un pied-à-terre fonctionnel relié directement au centre par le métro." },
          { name: "Hôtel Malte - Astotel", tier: "Milieu de gamme · 4 étoiles", price: 220, priceLabel: "220 à 320 € par nuit", desc: "Emplacement exceptionnel dans le 2e arrondissement, à moins de 10 minutes à pied du musée du Louvre, du Palais-Royal et de l'Opéra Garnier. Demeure du 17e siècle pleine de charme avec une cour intérieure paisible, minibar sans alcool réapprovisionné gratuitement chaque jour et goûter offert l'après-midi (valable aussi dans tous les établissements du groupe Astotel à Paris). Conseil : demander une chambre donnant sur la cour intérieure pour un calme absolu en plein cœur de la ville." },
          { name: "Le Meurice", tier: "Luxe · 5 étoiles Palace", price: 1800, priceLabel: "1 800 à 2 800 € par nuit", desc: "L'un des palaces historiques les plus prestigieux de Paris, rue de Rivoli juste en face du jardin des Tuileries, à quelques pas de la place Vendôme et du Louvre. Faste inspiré du 18e siècle twisté par le design surréaliste de Philippe Starck, spa Valmont, pâtisserie de Cédric Grolet et restaurant gastronomique deux étoiles d'Alain Ducasse. Parfait pour une célébration d'exception avec vue sur les monuments depuis les étages supérieurs." }
        ],
        restos: [
          { name: "L'As du Fallafel", tier: "Petit budget", price: 15, priceLabel: "10 à 20 € par personne", desc: "Institution de la rue des Rosiers, au cœur du Marais : la pita « Fallafel Spécial » avec boulettes de pois chiches croustillantes, aubergines frites fondantes, houmous, chou rouge mariné et sauce tahini est généreuse et savoureuse. Conseil : prendre le sandwich au comptoir à emporter (environ 10 €) plutôt qu'en salle, et le déguster sur un banc de la place des Vosges toute proche." },
          { name: "Bouillon Pigalle", tier: "Budget moyen", price: 25, priceLabel: "20 à 30 € par personne", desc: "L'ambiance électrique des bouillons parisiens traditionnels avec de grands classiques français faits maison à prix doux : œufs mayonnaise, soupe à l'oignon gratinée, bœuf bourguignon, confit de canard et profiteroles. Très prisé, file d'attente fréquente : se présenter dès 12 h 15 le midi ou vers 18 h 30 le soir pour réduire l'attente." },
          { name: "Le Cinq", tier: "Gastronomie · 3 étoiles Michelin", price: 300, priceLabel: "300 à 650 € et plus par personne", desc: "Au sein du Four Seasons Hotel George V, le chef Christian Le Squer propose une haute gastronomie française (bar de ligne au caviar, gratinée d'oignons à la parisienne, langoustines bretonnes) dans une salle majestueuse. Réserver plusieurs semaines à l'avance, prévoir une tenue élégante (veste recommandée) et environ 3 heures pour le menu dégustation." }
        ],
        acts: [
          { name: "Du musée du Louvre au jardin des Tuileries et à la place de la Concorde", price: 22, priceLabel: "Louvre environ 22 € par adulte · jardin en accès libre", desc: "L'axe historique royal de Paris : pyramide de verre et chefs-d'œuvre du Louvre (La Joconde, la Vénus de Milo), puis promenade dans les allées des Tuileries jusqu'à l'obélisque de la Concorde. Jardin en accès libre toute l'année ; Louvre environ 22 € par adulte, fermé le mardi, réservation d'un créneau en ligne indispensable." },
          { name: "Sommet de la Tour Eiffel", price: 14, priceLabel: "environ 14 à 35 € selon l'étage", desc: "Panorama spectaculaire sur tout Paris depuis 276 mètres, avec un plancher de verre vertigineux au premier étage. Ouverte tous les jours, environ 14 à 35 € selon l'étage et l'accès par escalier ou ascenseur. Réserver deux mois à l'avance sur le site officiel, et la voir scintiller depuis le Trocadéro à chaque début d'heure après la tombée de la nuit." },
          { name: "Butte Montmartre et Sacré-Cœur", price: 0, priceLabel: "Gratuit · tous les jours de 6 h 30 à 22 h 30", desc: "Le charme d'un village parisien avec ses ruelles pavées, les peintres de la place du Tertre et une vue panoramique gratuite sur les toits depuis le parvis de la basilique. Accès libre et gratuit tous les jours (6 h 30 à 22 h 30) ; funiculaire de Montmartre avec un ticket de métro standard pour éviter les 222 marches." },
          { name: "Musée d'Orsay", price: 16, priceLabel: "environ 16 € par adulte", desc: "Ancienne gare monumentale Beaux-Arts au bord de la Seine, avec la plus riche collection de peintures impressionnistes et post-impressionnistes au monde (Monet, Van Gogh, Renoir, Degas). Du mardi au dimanche (9 h 30 à 18 h, nocturne le jeudi jusqu'à 21 h 45), environ 16 € par adulte, sans manquer la vue à travers l'horloge géante du 5e étage." },
          { name: "Jardin du Luxembourg et Quartier Latin", price: 0, priceLabel: "Gratuit · tous les jours du lever au coucher du soleil", desc: "Jardin emblématique de la Rive Gauche autour du Sénat : chaises vertes, bassin octogonal avec ses petits voiliers en bois et fontaine Médicis, à quelques pas du Panthéon et des librairies du Quartier Latin. Accès gratuit tous les jours du lever au coucher du soleil." }
        ],
        days: [
          ["Paris historique", ["Balade sur l'île de la Cité et visite de Notre-Dame", "Déjeuner dans une brasserie du Quartier latin", "Coucher de soleil sur les quais de Seine"]],
          ["Musées et jardins", ["Matinée au musée du Louvre", "Pause au jardin des Tuileries", "Dîner dans le Marais"]],
          ["Montmartre et panorama", ["Ascension de la butte Montmartre", "Visite du Sacré-Cœur", "Vue sur Paris depuis le parvis"]],
        ]
      },
      en: {
        country: "France",
        intro: "Three days in the French capital: Île de la Cité, the great museums, the gardens and the charm of Montmartre.",
        guide: { hotels: "Where to stay", restos: "Where to eat", acts: "Things to do" },
        hotels: [
          { name: "easyHotel Paris Nord Aubervilliers", tier: "Budget", price: 65, priceLabel: "€65 to €100 per night", desc: "An unbeatable price for the capital, right opposite the Front Populaire metro station (line 12), which reaches central Paris in 15 to 20 minutes. Modern, clean and very compact rooms (no fridge or kettle in the room, but air conditioning and free Wi-Fi), with a breakfast buffet available at an extra charge. Ideal for a tight budget when you spend your days sightseeing and want a practical base connected directly to the centre by metro." },
          { name: "Hôtel Malte - Astotel", tier: "Mid-range · 4 stars", price: 220, priceLabel: "€220 to €320 per night", desc: "An exceptional location in the 2nd arrondissement, less than 10 minutes on foot from the Louvre museum, the Palais-Royal and the Opéra Garnier. A charming 17th-century residence with a peaceful inner courtyard, a free non-alcoholic minibar refilled daily and a complimentary afternoon snack (also valid in all Astotel group hotels in Paris). Tip: ask for a room overlooking the inner courtyard for total quiet in the heart of the city." },
          { name: "Le Meurice", tier: "Luxury · 5-star Palace", price: 1800, priceLabel: "€1,800 to €2,800 per night", desc: "One of the most prestigious historic palaces in Paris, on rue de Rivoli directly opposite the Tuileries Garden, a few steps from Place Vendôme and the Louvre. 18th-century splendour twisted by Philippe Starck's surrealist design, Valmont spa, Cédric Grolet pastry shop and Alain Ducasse's two-star gourmet restaurant. Perfect for an exceptional celebration with views over the monuments from the upper floors." }
        ],
        restos: [
          { name: "L'As du Fallafel", tier: "Budget", price: 15, priceLabel: "€10 to €20 per person", desc: "A rue des Rosiers institution in the heart of the Marais: the generous and tasty “Fallafel Spécial” pita with crispy chickpea balls, melting fried aubergines, hummus, marinated red cabbage and tahini sauce. Tip: take the sandwich to go from the counter (about €10) rather than eating in, and enjoy it on a bench in nearby Place des Vosges." },
          { name: "Bouillon Pigalle", tier: "Mid-range", price: 25, priceLabel: "€20 to €30 per person", desc: "The electric atmosphere of traditional Parisian bouillons with great homemade French classics at gentle prices: eggs mayonnaise, gratinated onion soup, beef bourguignon, duck confit and profiteroles. Very popular with frequent queues: arrive from 12:15 pm at lunch or around 6:30 pm in the evening to reduce the wait." },
          { name: "Le Cinq", tier: "Fine dining · 3 Michelin stars", price: 300, priceLabel: "€300 to €650 and more per person", desc: "Inside the Four Seasons Hotel George V, chef Christian Le Squer offers haute French cuisine (line-caught sea bass with caviar, Parisian-style onion gratinée, Breton langoustines) in a majestic dining room. Book several weeks ahead, plan elegant attire (jacket recommended) and about 3 hours for the tasting menu." }
        ],
        acts: [
          { name: "From the Louvre to the Tuileries Garden and Place de la Concorde", price: 22, priceLabel: "Louvre about €22 per adult · garden free", desc: "The historic royal axis of Paris: the glass pyramid and the Louvre masterpieces (the Mona Lisa, the Venus de Milo), then a walk along the Tuileries paths to the Concorde obelisk. Garden with free access all year; Louvre about €22 per adult, closed on Tuesdays, online time-slot booking essential." },
          { name: "Top of the Eiffel Tower", price: 14, priceLabel: "about €14 to €35 depending on the floor", desc: "A spectacular panorama over all Paris from 276 metres, with a dizzying glass floor on the first floor. Open every day, about €14 to €35 depending on the floor and whether you take the stairs or lift. Book two months ahead on the official website, and watch it sparkle from the Trocadéro at the start of every hour after nightfall." },
          { name: "Montmartre Hill and Sacré-Cœur", price: 0, priceLabel: "Free · every day from 6:30 am to 10:30 pm", desc: "The charm of a Parisian village with its cobbled lanes, the painters of Place du Tertre and a free panoramic view over the rooftops from the basilica forecourt. Free access every day (6:30 am to 10:30 pm); Montmartre funicular with a standard metro ticket to avoid the 222 steps." },
          { name: "Musée d'Orsay", price: 16, priceLabel: "about €16 per adult", desc: "A monumental Beaux-Arts former railway station on the banks of the Seine, with the world's richest collection of Impressionist and Post-Impressionist paintings (Monet, Van Gogh, Renoir, Degas). Tuesday to Sunday (9:30 am to 6 pm, late opening on Thursdays until 9:45 pm), about €16 per adult, and do not miss the view through the giant clock on the 5th floor." },
          { name: "Luxembourg Garden and Latin Quarter", price: 0, priceLabel: "Free · every day from sunrise to sunset", desc: "The emblematic Left Bank garden around the Senate: green chairs, an octagonal basin with small wooden sailboats and the Medici fountain, a few steps from the Panthéon and the Latin Quarter bookshops. Free access every day from sunrise to sunset." }
        ],
        days: [
          ["Historic Paris", ["Walk on the Île de la Cité and visit Notre-Dame", "Lunch in a Latin Quarter brasserie", "Sunset on the banks of the Seine"]],
          ["Museums and gardens", ["Morning at the Louvre museum", "Break in the Tuileries Garden", "Dinner in the Marais"]],
          ["Montmartre and panorama", ["Climb the Montmartre hill", "Visit the Sacré-Cœur basilica", "View over Paris from the forecourt"]],
        ]
      }
    }
  }
};

const planLangOf = (city) => {
  const p = PLAN_DATA[city];
  if (!p) return null;
  const lang = document.documentElement.lang === "en" ? "en" : "fr";
  return p.i18n[lang] || p.i18n.fr;
};
const itineraryFor = (city) => {
  const p = planLangOf(city);
  return (p && p.days) || ITINERAIRES[city] || [];
};
const countryLabel = (d) => {
  const p = planLangOf(d.city);
  return (p && p.country) || d.country;
};
const SEASON_CONTINENTS = {
  hiver: ["Afrique", "Océanie", "Amérique du Sud", "Asie"],
  printemps: ["Europe", "Asie"],
  ete: ["Europe", "Amérique du Nord"],
  automne: ["Amérique du Nord", "Amérique du Sud", "Afrique"]
};
const readLS = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
};
const writeLS = (key, value) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
};

/* ===== Checklist bagages, compte à rebours et notes ===== */
const PACKING_BASE = [
  ["passeport", "Passeport ou carte d'identité"],
  ["billets", "Billets et réservations"],
  ["chargeur", "Chargeur et batterie externe"],
  ["trousse", "Trousse de toilette"],
  ["medicaments", "Médicaments personnels"],
  ["gourde", "Gourde réutilisable"],
  ["parapluie", "Petit parapluie ou coupe-vent"]
];
const PACKING_TAGS = {
  plage: [["maillot", "Maillot de bain"], ["serviette", "Serviette de plage"], ["creme", "Crème solaire"], ["lunettes", "Lunettes de soleil et chapeau"], ["sandales", "Sandales"]],
  montagne: [["chaussures-rando", "Chaussures de randonnée"], ["veste", "Veste chaude et imperméable"], ["gourde-thermos", "Gourde isotherme"], ["frontale", "Lampe frontale"]],
  ville: [["chaussures-marche", "Chaussures de marche confortables"], ["sac-jour", "Petit sac de journée"], ["tenue-soir", "Une tenue pour le soir"]],
  gastro: [["tenue-chic", "Tenue un peu habillée pour les restaurants"], ["carnet-adresses", "Carnet pour noter les adresses"]],
  culture: [["appareil-photo", "Appareil photo ou téléphone chargé"], ["carnet", "Carnet et stylo"], ["adaptateur", "Adaptateur de prise si besoin"]]
};
const packingItems = (city, days) => {
  const d = Math.max(1, days || 3);
  const items = [];
  const tags = tagsOf(city);
  tags.forEach((t) => (PACKING_TAGS[t] || []).forEach(([id, label]) => items.push({ id: "tag:" + t + ":" + id, label })));
  items.push({ id: "q:tenues", label: "T-shirts / hauts x " + d });
  items.push({ id: "q:bas", label: "Bas et sous-vêtements x " + d });
  items.push({ id: "q:chaussettes", label: "Chaussettes x " + d });
  PACKING_BASE.forEach(([id, label]) => items.push({ id: "base:" + id, label }));
  return items;
};
const formatDateFR = (iso) => {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(document.documentElement.lang === "en" ? "en-GB" : "fr-FR", { day: "numeric", month: "long", year: "numeric" });
};
const daysFromSavedState = () => {
  const s = readLS("itinerip_state", null);
  if (s && s.dateIn && s.dateOut) {
    const diff = (new Date(s.dateOut) - new Date(s.dateIn)) / 86400000;
    if (diff > 0) return Math.round(diff) + 1;
  }
  if (s && s.dateIn) return 4;
  return 3;
};
const updateCountdown = () => {
  const inp = document.getElementById("detailDate");
  const el = document.getElementById("detailCountdown");
  if (!inp || !el) return;
  if (!inp.value) { el.textContent = ""; el.className = "countdown"; return; }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dep = new Date(inp.value + "T00:00:00");
  const diff = Math.round((dep - today) / 86400000);
  const en = document.documentElement.lang === "en";
  if (isNaN(diff)) { el.textContent = ""; return; }
  if (diff > 1) { el.textContent = (en ? "J-" : "J-") + diff + (en ? " days to go" : " avant le départ"); el.className = "countdown"; }
  else if (diff === 1) { el.textContent = en ? "Tomorrow! J-1" : "Demain ! J-1"; el.className = "countdown soon"; }
  else if (diff === 0) { el.textContent = en ? "Today! J-0" : "C'est aujourd'hui ! J-0"; el.className = "countdown today"; }
  else { el.textContent = en ? "Departure passed" : "Date de départ passée"; el.className = "countdown past"; }
};
const renderPacking = (city) => {
  const list = document.getElementById("packingList");
  if (!list) return;
  const days = daysFromSavedState();
  const checked = new Set(readLS("itinerip_packing", {})[city] || []);
  const items = packingItems(city, days);
  list.innerHTML = items.map((it) =>
    '<li><label class="pack-item"><input type="checkbox" data-pack="' + it.id + '"' + (checked.has(it.id) ? " checked" : "") + ' /><span>' + it.label + '</span></label></li>'
  ).join("");
  list.querySelectorAll("input[data-pack]").forEach((cb) => {
    cb.addEventListener("change", () => {
      const all = readLS("itinerip_packing", {});
      const set = new Set(all[city] || []);
      if (cb.checked) set.add(cb.dataset.pack); else set.delete(cb.dataset.pack);
      all[city] = [...set];
      writeLS("itinerip_packing", all);
    });
  });
};
const saveNote = (city, text) => {
  const all = readLS("itinerip_notes", {});
  if (text && text.trim()) all[city] = text;
  else delete all[city];
  writeLS("itinerip_notes", all);
};

const destCountEl = document.getElementById("destCount");
if (destCountEl) destCountEl.textContent = ALL_DESTS.length + "+";

/* ===== Destination detail modal ===== */
const detailModal = document.getElementById("detailModal");
let currentDetailCity = null;
const favRef = { set: new Set() };
try { favRef.set = new Set(JSON.parse(localStorage.getItem("itinerip_favorites") || "[]")); } catch (e) {}

const updateDetailFav = () => {
  const btn = document.getElementById("detailFav");
  if (!btn || !currentDetailCity) return;
  const isFav = favRef.set.has(currentDetailCity);
  btn.setAttribute("aria-pressed", isFav ? "true" : "false");
  btn.textContent = isFav ? "Retirer de mes envies" : "Ajouter à mes envies";
};

const openDetail = (city, trigger) => {
  if (!detailModal) return;
  const d = findDest(city);
  if (!d) return;
  currentDetailCity = city;
  const price = priceOf(city);
  const meta = detailModal.querySelector("#detailMeta");
  const title = detailModal.querySelector("#detailTitle");
  const intro = detailModal.querySelector("#detailIntro");
  const box = detailModal.querySelector("#detailItinerary");
  const info = planLangOf(city);
  const isEn = !!info && document.documentElement.lang === "en";
  if (meta) meta.textContent = (info ? info.country : d.country) + " · " + d.continent + " · " + (isEn ? "from " + price + " € / person (3 nights, flights excluded)" : "dès " + price + " € / personne (3 nuits, hors vol)");
  if (title) title.textContent = isEn ? "What to do in " + city + "?" : "Que faire à " + city + " ?";
  if (intro) intro.textContent = info ? info.intro : "Exemple d'itinéraire jour par jour pour un long week-end à " + city + ". Adaptez-le à votre rythme.";
  const plan = itineraryFor(city);
  if (box) {
    box.innerHTML = plan.map((day, i) =>
      '<div class="itinerary-day">' +
      '<h3><span class="day-tag">' + (isEn ? "Day " : "Jour ") + (i + 1) + '</span>' + day[0] + '</h3>' +
      '<ul>' + day[1].map((item) => "<li>" + item + "</li>").join("") + '</ul>' +
      '</div>'
    ).join("");
  }
  const guideEl = detailModal.querySelector("#detailGuide");
  if (guideEl) {
    if (!info) {
      guideEl.hidden = true;
      guideEl.innerHTML = "";
    } else {
      const guideItem = (x) => '<article class="guide-item"><h4>' + x.name + '</h4><p class="guide-meta">' + [x.tier, x.priceLabel].filter(Boolean).join(" · ") + '</p><p>' + x.desc + '</p></article>';
      guideEl.innerHTML =
        '<section class="guide-group"><h3>' + info.guide.hotels + '</h3><div class="guide-list">' + info.hotels.map(guideItem).join("") + '</div></section>' +
        '<section class="guide-group"><h3>' + info.guide.restos + '</h3><div class="guide-list">' + info.restos.map(guideItem).join("") + '</div></section>' +
        '<section class="guide-group"><h3>' + info.guide.acts + '</h3><div class="guide-list">' + info.acts.map(guideItem).join("") + '</div></section>';
      guideEl.hidden = false;
    }
  }
  updateDetailFav();
  const dateEl = document.getElementById("detailDate");
  if (dateEl) {
    const st = readLS("itinerip_state", null);
    dateEl.value = (st && st.dateIn) || dateEl.value || "";
  }
  renderPacking(city);
  updateCountdown();
  const noteEl = document.getElementById("detailNote");
  const savedEl = document.getElementById("noteSaved");
  if (noteEl) noteEl.value = readLS("itinerip_notes", {})[city] || "";
  if (savedEl) savedEl.textContent = "";
  detailModal.classList.add("open");
  detailModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  detailModal.querySelector(".modal-close")?.focus();
  detailModal._trigger = trigger || null;
};

const closeDetail = () => {
  if (!detailModal) return;
  detailModal.classList.remove("open");
  detailModal.setAttribute("aria-hidden", "true");
  if (!document.getElementById("destModal")?.classList.contains("open")) {
    document.body.style.overflow = "";
  }
  const t = detailModal._trigger;
  if (t && typeof t.focus === "function") t.focus();
};

if (detailModal) {
  detailModal.querySelectorAll("[data-detail-close]").forEach((el) => el.addEventListener("click", closeDetail));
  detailModal.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); closeDetail(); } });
  detailModal.querySelector("#detailFav")?.addEventListener("click", () => {
    if (!currentDetailCity) return;
    if (favRef.set.has(currentDetailCity)) favRef.set.delete(currentDetailCity);
    else favRef.set.add(currentDetailCity);
    try { localStorage.setItem("itinerip_favorites", JSON.stringify([...favRef.set])); } catch (e) {}
    updateDetailFav();
    window.__refreshFavorites?.();
  });
  detailModal.querySelector("#detailBook")?.addEventListener("click", () => {
    const city = currentDetailCity || "Paris";
    closeDetail();
    window.openModalFn?.({ currentTarget: null }, city);
  });
  detailModal.querySelector("#detailDate")?.addEventListener("change", (e) => {
    const s = readLS("itinerip_state", {}) || {};
    s.dateIn = e.target.value;
    if (currentDetailCity) s.dest = currentDetailCity;
    writeLS("itinerip_state", s);
    if (currentDetailCity) renderPacking(currentDetailCity);
    updateCountdown();
  });
  let noteTimer = null;
  detailModal.querySelector("#detailNote")?.addEventListener("input", (e) => {
    if (!currentDetailCity) return;
    saveNote(currentDetailCity, e.target.value);
    const savedEl = document.getElementById("noteSaved");
    if (savedEl) savedEl.textContent = "Note enregistrée";
    clearTimeout(noteTimer);
    noteTimer = setTimeout(() => { if (savedEl) savedEl.textContent = ""; }, 1600);
  });
}

/* ===== Booking modal ===== */
const modal = document.getElementById("destModal");
if (modal) {
  let step = 0;
  let maxUnlocked = 0;
  let lastTrigger = null;
  let currentDest = "Paris";
  const panels = [...modal.querySelectorAll(".step-panel")];
  const tabs = [...modal.querySelectorAll(".step-tab")];
  const optLists = [0, 1, 2].map((i) => modal.querySelector('.opt-list[data-opt-list="' + i + '"]'));
  const defaultOptHTML = optLists.map((l) => (l ? l.innerHTML : ""));
  const renderPlanOptions = (city) => {
    const p = PLAN_DATA[city];
    if (!p) {
      optLists.forEach((l, i) => { if (l) l.innerHTML = defaultOptHTML[i]; });
      return;
    }
    const info = planLangOf(city) || p.i18n.fr;
    const option = (type, name, extra, price, checked) =>
      '<label class="opt"><input type="' + (type === 0 ? "radio" : "checkbox") + '"' + (type === 0 ? ' name="hotel"' : "") + ' data-price="' + price + '"' + (checked ? " checked" : "") + ' /><span><strong>' + name + '</strong> — ' + extra + '</span></label>';
    if (optLists[0]) optLists[0].innerHTML = info.hotels.map((h, i) => option(0, h.name, h.tier + " · " + h.priceLabel, h.price, i === 0)).join("");
    if (optLists[1]) optLists[1].innerHTML = info.restos.map((r, i) => option(1, r.name, r.tier + " · " + r.priceLabel, r.price, i === 0)).join("");
    if (optLists[2]) optLists[2].innerHTML = info.acts.map((a, i) => option(1, a.name, a.priceLabel, a.price, i < 2)).join("");
  };
  const prevBtn = modal.querySelector("#prevBtn");
  const nextBtn = modal.querySelector("#nextBtn");
  const recap = modal.querySelector("#recap");
  const errorBox = modal.querySelector("#stepError");

  const validateStep = (n) => {
    if (n === 0) return !!modal.querySelector('input[name="hotel"]:checked');
    if (n === 1) return modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]:checked').length > 0;
    if (n === 2) return modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]:checked').length > 0;
    return true;
  };

  const updateTabs = () => {
    tabs.forEach((t, i) => {
      const locked = i > maxUnlocked;
      t.classList.toggle("locked", locked);
      t.disabled = locked;
      t.classList.toggle("done", i < step);
    });
  };

  const getSelection = () => {
    const hotel = modal.querySelector('input[name="hotel"]:checked');
    const hotelIdx = [...modal.querySelectorAll('input[name="hotel"]')].indexOf(hotel);
    const restoBoxes = [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]')];
    const actBoxes = [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]')];
    const restos = restoBoxes.filter((c) => c.checked);
    const acts = actBoxes.filter((c) => c.checked);
    return {
      hotel,
      hotelIdx,
      restos,
      acts,
      restosIdx: restos.map((c) => restoBoxes.indexOf(c)),
      actsIdx: acts.map((c) => actBoxes.indexOf(c))
    };
  };

  const getNights = () => {
    const di = modal.querySelector("#dateIn")?.value;
    const do_ = modal.querySelector("#dateOut")?.value;
    if (di && do_) {
      const diff = (new Date(do_) - new Date(di)) / (1000 * 60 * 60 * 24);
      if (diff > 0) return Math.round(diff);
    }
    return 3;
  };

  const getEstimate = () => {
    const sel = getSelection();
    const dataPrice = (el) => {
      const p = parseFloat(el?.dataset?.price);
      return Number.isFinite(p) ? p : null;
    };
    const m = sel.hotel?.parentElement?.textContent?.match(/(\d+)\s*€/);
    const hotelPrice = dataPrice(sel.hotel);
    const hotelNight = hotelPrice !== null ? hotelPrice : (m ? parseInt(m[1], 10) : 0);
    const nights = getNights();
    const restoDay = sel.restos.reduce((a, c) => a + (dataPrice(c) ?? 20), 0);
    const actDay = sel.acts.reduce((a, c) => a + (dataPrice(c) ?? 35), 0);
    const hotelTotal = hotelNight * nights;
    const restoTotal = restoDay * nights;
    const actTotal = actDay * nights;
    const perPerson = hotelTotal + restoTotal + actTotal;
    const total = perPerson * travelers;
    return { nights, perPerson, total, hotelNight, restoDay, actDay, hotelTotal, restoTotal, actTotal };
  };

  const renderBudgetBars = () => {
    const est = getEstimate();
    const en = document.documentElement.lang === "en";
    const rows = [
      [en ? "Hotel" : "Hôtel", est.hotelTotal, est.hotelNight, "hotel"],
      [en ? "Restaurants" : "Restaurants", est.restoTotal, est.restoDay, "resto"],
      [en ? "Activities" : "Activités", est.actTotal, est.actDay, "act"]
    ];
    const totalRow = rows.reduce((a, r) => a + r[1], 0) || 1;
    const html = '<h4 class="bars-title">' + (en ? "Budget per category (per person)" : "Répartition du budget (par personne)") + '</h4>' +
      rows.map(([label, amount, perDay, cls]) =>
        '<div class="bar-row">' +
        '<span class="bar-label">' + label + '</span>' +
        '<div class="bar-track"><span class="bar-fill bar-' + cls + '" style="width:' + Math.round((amount / totalRow) * 100) + '%"></span></div>' +
        '<span class="bar-value">' + amount + ' € <small>(' + Math.round(perDay) + ' €/' + (en ? "day" : "jour") + ')</small></span>' +
        '</div>'
      ).join("");
    ["recapBars", "confirmBars"].forEach((id) => {
      const el = modal.querySelector("#" + id);
      if (el) el.innerHTML = html;
    });
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const exportPng = () => {
    const sel = getSelection();
    const est = getEstimate();
    const di = modal.querySelector("#dateIn")?.value || "";
    const do_ = modal.querySelector("#dateOut")?.value || "";
    const cv = document.createElement("canvas");
    cv.width = 900; cv.height = 1200;
    const ctx = cv.getContext("2d");
    const sunset = ctx.createLinearGradient(0, 0, 900, 0);
    sunset.addColorStop(0, "#FF2E93");
    sunset.addColorStop(0.55, "#FF7A3D");
    sunset.addColorStop(1, "#FFD166");
    ctx.fillStyle = "#1A0B2E";
    ctx.fillRect(0, 0, 900, 1200);
    ctx.fillStyle = "#2B1055";
    ctx.fillRect(0, 0, 900, 150);
    ctx.fillStyle = sunset;
    ctx.fillRect(0, 150, 900, 8);
    ctx.fillStyle = "#FFF5FA";
    ctx.font = "700 46px Georgia, serif";
    ctx.fillText("Itinerip", 50, 74);
    ctx.font = "400 24px Arial, sans-serif";
    ctx.fillStyle = "#FFB3D1";
    ctx.fillText("Plan de voyage", 50, 112);
    ctx.fillStyle = sunset;
    ctx.fillRect(50, 178, 800, 4);
    ctx.fillStyle = sunset;
    ctx.font = "700 54px Georgia, serif";
    ctx.fillText(currentDest, 50, 258);
    ctx.font = "400 24px Arial, sans-serif";
    ctx.fillStyle = "#D9C2E8";
    const dates = di || do_ ? (di || "?") + " au " + (do_ || "?") : "Dates non précisées";
    ctx.fillText(dates + "  ·  " + travelers + (travelers > 1 ? " voyageurs" : " voyageur"), 50, 302);
    let y = 370;
    const section = (title, lines) => {
      ctx.fillStyle = "#FFD166";
      ctx.font = "700 20px Arial, sans-serif";
      ctx.fillText(title.toUpperCase(), 50, y);
      y += 34;
      ctx.fillStyle = "#FFF5FA";
      ctx.font = "400 22px Arial, sans-serif";
      lines.forEach((line) => {
        const words = line.split(" ");
        let cur = "";
        words.forEach((w) => {
          const test = cur ? cur + " " + w : w;
          if (ctx.measureText(test).width > 790 && cur) { ctx.fillText(cur, 50, y); y += 30; cur = w; }
          else cur = test;
        });
        if (cur) { ctx.fillText(cur, 50, y); y += 30; }
        y += 4;
      });
      y += 16;
    };
    section("Hôtel", [sel.hotel ? sel.hotel.parentElement.textContent.trim() : "—"]);
    section("Restaurants", [sel.restos.length ? sel.restos.map((c) => c.parentElement.textContent.trim()).join(", ") : "—"]);
    section("Activités", [sel.acts.length ? sel.acts.map((c) => c.parentElement.textContent.trim()).join(", ") : "—"]);
    const plan = itineraryFor(currentDest);
    if (plan.length && y < 860) {
      const itin = [];
      plan.forEach((day, i) => itin.push("Jour " + (i + 1) + " — " + day[0] + " : " + day[1].join(", ")));
      section("Itinéraire conseillé", itin);
    }
    ctx.fillStyle = "#4A2478";
    ctx.fillRect(50, 1020, 800, 2);
    ctx.fillStyle = "#FFF5FA";
    ctx.font = "700 30px Georgia, serif";
    ctx.fillText("Budget estimé : ~" + est.total + " €", 50, 1074);
    ctx.font = "400 20px Arial, sans-serif";
    ctx.fillStyle = "#D9C2E8";
    ctx.fillText(est.nights + " nuits · " + travelers + (travelers > 1 ? " voyageurs" : " voyageur") + " · ~" + est.perPerson + " €/personne · hors vol", 50, 1112);
    ctx.fillStyle = "#22D3C5";
    ctx.font = "600 16px Arial, sans-serif";
    ctx.fillText("itinerip.loouis.xyz", 50, 1160);
    cv.toBlob((blob) => {
      if (blob) downloadBlob(blob, "plan-itinerip-" + currentDest.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".png");
    }, "image/png");
  };

  const icsEscape = (s) => String(s || "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
  const icsDate = (d) => d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  const exportIcs = () => {
    const di = modal.querySelector("#dateIn")?.value;
    const start = di ? new Date(di + "T00:00:00") : new Date();
    if (isNaN(start)) start.setTime(Date.now());
    const plan = itineraryFor(currentDest);
    if (!plan.length) plan.push(["Découverte de " + currentDest, ["Journée libre pour explorer " + currentDest]]);
    const est = getEstimate();
    const now = new Date();
    const stamp = now.getUTCFullYear() + String(now.getUTCMonth() + 1).padStart(2, "0") + String(now.getUTCDate()).padStart(2, "0") + "T" + String(now.getUTCHours()).padStart(2, "0") + String(now.getUTCMinutes()).padStart(2, "0") + String(now.getUTCSeconds()).padStart(2, "0") + "Z";
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Itinerip//Plan de voyage//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
      "X-WR-CALNAME:" + icsEscape("Voyage à " + currentDest + " (Itinerip)")
    ];
    plan.forEach((day, i) => {
      const d1 = new Date(start.getTime() + i * 86400000);
      const d2 = new Date(d1.getTime() + 86400000);
      const title = "Jour " + (i + 1) + " — " + day[0] + " (" + currentDest + ")";
      const desc = day[1].join("\n") + "\n\nBudget estimé : ~" + est.total + " € (hors vol).";
      lines.push("BEGIN:VEVENT", "UID:itinerip-" + i + "-" + icsDate(d1) + "-" + currentDest.replace(/[^a-zA-Z0-9]/g, "") + "@itinerip.loouis.xyz", "DTSTAMP:" + stamp, "DTSTART;VALUE=DATE:" + icsDate(d1), "DTEND;VALUE=DATE:" + icsDate(d2), "SUMMARY:" + icsEscape(title), "DESCRIPTION:" + icsEscape(desc), "END:VEVENT");
    });
    lines.push("END:VCALENDAR");
    const blob = new Blob([lines.join("\r\n") + "\r\n"], { type: "text/calendar;charset=utf-8" });
    downloadBlob(blob, "sejour-" + currentDest.toLowerCase().replace(/[^a-z0-9]+/g, "-") + ".ics");
  };

  const recapHtml = () => {
    const sel = getSelection();
    const di = modal.querySelector("#dateIn")?.value || "";
    const do_ = modal.querySelector("#dateOut")?.value || "";
    const dates = di || do_ ? (di || "?") + " au " + (do_ || "?") : "Non précisées";
    return (
      '<div class="recap-row"><span class="recap-label">Destination</span><span class="recap-value">' + currentDest + '</span></div>' +
      '<div class="recap-row"><span class="recap-label">Dates</span><span class="recap-value">' + dates + '</span></div>' +
      '<div class="recap-row"><span class="recap-label">Voyageurs</span><span class="recap-value">' + travelers + (travelers > 1 ? " voyageurs" : " voyageur") + '</span></div>' +
      '<div class="recap-row"><span class="recap-label">Hôtel</span><span class="recap-value">' + (sel.hotel ? sel.hotel.parentElement.textContent.trim() : "—") + '</span></div>' +
      '<div class="recap-row"><span class="recap-label">Restaurants</span><span class="recap-value">' + (sel.restos.length ? sel.restos.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>' +
      '<div class="recap-row"><span class="recap-label">Activités</span><span class="recap-value">' + (sel.acts.length ? sel.acts.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + '</span></div>'
    );
  };

  const updateBudgetEstimate = () => {
    const el = modal.querySelector("#budgetEstimate");
    if (!el) return;
    const est = getEstimate();
    const sel = getSelection();
    if (sel.hotel && est.perPerson > 0) {
      el.textContent = "Budget estimé : ~" + est.total + " € pour " + travelers + (travelers > 1 ? " voyageurs" : " voyageur") +
        " et " + est.nights + " nuits (soit ~" + est.perPerson + " €/personne, hors vol)";
    } else {
      el.textContent = "";
    }
    renderBudgetBars();
  };

  const syncTravelerOutputs = () => {
    const a = document.getElementById("dbTravOut");
    const b = document.getElementById("modalTravOut");
    if (a) a.textContent = travelers;
    if (b) b.textContent = travelers;
    updateBudgetEstimate();
    window.__updateBudget?.();
  };
  window.__syncTravelerOutputs = syncTravelerOutputs;

  const showStep = (n) => {
    if (n > maxUnlocked) return;
    step = n;
    panels.forEach((p, i) => { p.hidden = i !== n; });
    tabs.forEach((t, i) => { t.classList.toggle("active", i === n); });
    const cv = modal.querySelector("#confirmView");
    if (cv) cv.hidden = true;
    const sb = modal.querySelector(".steps-bar");
    if (sb) sb.hidden = false;
    const ma = modal.querySelector(".modal-actions");
    if (ma) ma.hidden = false;
    const sp = modal.querySelector("#stepProgress");
    if (sp) sp.textContent = "Étape " + (n + 1) + " sur " + panels.length;
    if (prevBtn) prevBtn.hidden = n === 0;
    if (nextBtn) nextBtn.textContent = n === panels.length - 1 ? "Valider" : "Suivant";
    if (errorBox) errorBox.textContent = "";
    if (n === panels.length - 1 && recap) recap.innerHTML = recapHtml();
    updateBudgetEstimate();
    updateTabs();
  };

  const saveState = () => {
    try {
      const sel = getSelection();
      const state = {
        dest: currentDest,
        dateIn: modal.querySelector("#dateIn")?.value || "",
        dateOut: modal.querySelector("#dateOut")?.value || "",
        hotel: sel.hotelIdx,
        restos: [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]')].map((i) => i.checked),
        acts: [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]')].map((i) => i.checked),
        travelers
      };
      localStorage.setItem("itinerip_state", JSON.stringify(state));
    } catch (e) {}
  };

  const applyState = (s) => {
    if (!s) return;
    if (s.dest && findDest(s.dest)) currentDest = s.dest;
    const title = modal.querySelector("#modalTitle");
    if (title) title.textContent = "Préparer votre voyage à " + currentDest;
    const di = modal.querySelector("#dateIn");
    const do_ = modal.querySelector("#dateOut");
    if (s.dateIn && di) di.value = s.dateIn;
    if (s.dateOut && do_) do_.value = s.dateOut;
    if (typeof s.hotel === "number" && s.hotel >= 0) {
      modal.querySelectorAll('input[name="hotel"]').forEach((r, i) => { r.checked = i === s.hotel; });
    }
    if (Array.isArray(s.restos)) {
      const cbs = modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]');
      s.restos.forEach((v, i) => { if (cbs[i]) cbs[i].checked = !!v; });
    }
    if (Array.isArray(s.acts)) {
      const cbs = modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]');
      s.acts.forEach((v, i) => { if (cbs[i]) cbs[i].checked = !!v; });
    }
    if (typeof s.t === "number" || typeof s.travelers === "number") {
      const t = typeof s.t === "number" ? s.t : s.travelers;
      travelers = Math.min(MAX_TRAVELERS, Math.max(1, t));
      try { localStorage.setItem("itinerip_travelers", String(travelers)); } catch (e) {}
    }
    syncTravelerOutputs();
  };

  const loadState = () => {
    try {
      const raw = localStorage.getItem("itinerip_state");
      if (!raw) return;
      const s = JSON.parse(raw);
      // Do not overwrite the destination chosen from the card.
      const keepDest = currentDest;
      applyState({ ...s, dest: keepDest });
      maxUnlocked = 0;
      if (validateStep(0)) maxUnlocked = Math.min(1, panels.length - 1);
      if (maxUnlocked >= 1 && validateStep(1)) maxUnlocked = Math.min(2, panels.length - 1);
      if (maxUnlocked >= 2 && validateStep(2)) maxUnlocked = Math.min(3, panels.length - 1);
      updateTabs();
    } catch (e) {}
  };

  const buildConfirm = () => {
    const recapEl = modal.querySelector("#confirmRecap");
    if (recapEl) recapEl.innerHTML = recapHtml();
    const est = getEstimate();
    const bl = modal.querySelector("#budgetLine");
    if (bl) {
      bl.textContent = "Estimation : ~" + est.total + " € pour " + travelers + (travelers > 1 ? " voyageurs" : " voyageur") +
        " et " + est.nights + " nuits (soit ~" + est.perPerson + " €/personne, hors vol).";
    }
    renderBudgetBars();
  };

  const encodePlan = () => {
    const sel = getSelection();
    return b64urlEncode({
      d: currentDest,
      i: modal.querySelector("#dateIn")?.value || "",
      o: modal.querySelector("#dateOut")?.value || "",
      h: sel.hotelIdx,
      r: sel.restosIdx,
      a: sel.actsIdx,
      t: travelers
    });
  };

  const getPlanLink = () => {
    const base = location.href.split("#")[0];
    return base + "#plan=" + encodePlan();
  };

  const showConfirmView = () => {
    panels.forEach((p) => { p.hidden = true; });
    tabs.forEach((t) => t.classList.remove("active"));
    const cv = modal.querySelector("#confirmView");
    if (cv) cv.hidden = false;
    const sb = modal.querySelector(".steps-bar");
    if (sb) sb.hidden = true;
    const ma = modal.querySelector(".modal-actions");
    if (ma) ma.hidden = true;
    const sp = modal.querySelector("#stepProgress");
    if (sp) sp.textContent = "Terminé";
    if (errorBox) errorBox.textContent = "";
    buildConfirm();
    saveState();
    try { history.replaceState(null, "", location.pathname + location.search + "#plan=" + encodePlan()); } catch (e) {}
  };

  window.openModalFn = (e, dest) => {
    if (e && e.currentTarget) lastTrigger = e.currentTarget;
    currentDest = dest || "Paris";
    renderPlanOptions(currentDest);
    const title = modal.querySelector("#modalTitle");
    if (title) title.textContent = "Préparer votre voyage à " + currentDest;
    step = 0;
    maxUnlocked = 0;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    showStep(0);
    loadState();
    syncTravelerOutputs();
    tabs.forEach((t, i) => t.setAttribute("aria-label", "Étape " + (i + 1)));
    modal.querySelector(".modal-close")?.focus();
  };

  const closeModal = () => {
    if (lastTrigger && typeof lastTrigger.focus === "function") lastTrigger.focus();
    else if (document.activeElement) document.activeElement.blur();
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    if (!detailModal?.classList.contains("open")) document.body.style.overflow = "";
  };
  window.__closeBooking = closeModal;

  modal.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); closeModal(); return; }
    if (e.key === "Tab") {
      const focusables = [...modal.querySelectorAll('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && document.activeElement && document.activeElement.classList.contains("step-tab")) {
      e.preventDefault();
      const idx = tabs.indexOf(document.activeElement);
      let next = e.key === "ArrowRight" ? idx + 1 : idx - 1;
      while (next >= 0 && next < tabs.length && tabs[next].disabled) next += e.key === "ArrowRight" ? 1 : -1;
      if (next >= 0 && next < tabs.length && !tabs[next].disabled) tabs[next].focus();
    }
  });

  modal.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
  if (prevBtn) prevBtn.addEventListener("click", () => showStep(Math.max(0, step - 1)));
  if (nextBtn) nextBtn.addEventListener("click", () => {
    if (!validateStep(step)) {
      if (errorBox) errorBox.textContent = "Veuillez faire un choix avant de continuer.";
      return;
    }
    if (step === panels.length - 1) { showConfirmView(); return; }
    maxUnlocked = Math.max(maxUnlocked, step + 1);
    showStep(step + 1);
    saveState();
  });
  tabs.forEach((t) => t.addEventListener("click", () => {
    const n = Number(t.dataset.step);
    if (n <= maxUnlocked) showStep(n);
  }));
  modal.addEventListener("change", (e) => {
    if (!e.target.closest || !e.target.closest(".opt-list")) return;
    saveState();
    updateBudgetEstimate();
    const cv = modal.querySelector("#confirmView");
    if (cv && !cv.hidden) buildConfirm();
  });
  modal.querySelector("#dateIn")?.addEventListener("change", updateBudgetEstimate);
  modal.querySelector("#dateOut")?.addEventListener("change", updateBudgetEstimate);

  modal.querySelector("#modalTravMinus")?.addEventListener("click", () => {
    travelers = Math.max(1, travelers - 1);
    persistTravelers();
  });
  modal.querySelector("#modalTravPlus")?.addEventListener("click", () => {
    travelers = Math.min(MAX_TRAVELERS, travelers + 1);
    persistTravelers();
  });

  const downloadBtn = modal.querySelector("#downloadBtn");
  if (downloadBtn) downloadBtn.addEventListener("click", () => {
    const sel = getSelection();
    const di = modal.querySelector("#dateIn")?.value || "";
    const do_ = modal.querySelector("#dateOut")?.value || "";
    const est = getEstimate();
    const text = "Itinerip - Plan de voyage\n" +
      "Destination : " + currentDest + "\n" +
      "Dates : " + di + " au " + do_ + "\n" +
      "Voyageurs : " + travelers + "\n" +
      "Hôtel : " + (sel.hotel ? sel.hotel.parentElement.textContent.trim() : "—") + "\n" +
      "Restaurants : " + (sel.restos.length ? sel.restos.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + "\n" +
      "Activités : " + (sel.acts.length ? sel.acts.map((c) => c.parentElement.textContent.trim()).join(", ") : "—") + "\n" +
      "Budget estimé : ~" + est.total + " € (hors vol)\n";
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "plan-itinerip.txt";
    document.body.appendChild(a); a.click(); a.remove();
    URL.revokeObjectURL(url);
  });

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand("copy");
        ta.remove();
        return ok;
      } catch (err) {
        return false;
      }
    }
  };

  const copyBtn = modal.querySelector("#copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", async () => {
    const link = getPlanLink();
    const ok = await copyText(link);
    copyBtn.textContent = ok ? "Lien copié !" : "Copie impossible";
    if (!ok) alert("Lien : " + link);
    setTimeout(() => { copyBtn.textContent = "Copier le lien"; }, 1800);
  });

  const shareBtn = modal.querySelector("#shareBtn");
  if (shareBtn) shareBtn.addEventListener("click", async () => {
    const link = getPlanLink();
    if (navigator.share) {
      try {
        await navigator.share({ title: "Mon plan de voyage Itinerip à " + currentDest, text: "Voici mon plan de voyage à " + currentDest, url: link });
      } catch (e) {}
    } else {
      const ok = await copyText(link);
      shareBtn.textContent = ok ? "Lien copié !" : "Copie impossible";
      if (!ok) alert("Lien : " + link);
      setTimeout(() => { shareBtn.textContent = "Partager"; }, 1800);
    }
  });

  modal.querySelector("#printBtn")?.addEventListener("click", () => window.print());
  modal.querySelector("#pngBtn")?.addEventListener("click", exportPng);
  modal.querySelector("#icsBtn")?.addEventListener("click", exportIcs);

  document.addEventListener("keydown", (e) => {
    if (!modal.classList.contains("open")) return;
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key === "ArrowRight" && nextBtn && !nextBtn.hidden) nextBtn.click();
    if (e.key === "ArrowLeft" && prevBtn && !prevBtn.hidden) prevBtn.click();
  });

  /* Restore a shared plan from the URL fragment (#plan=...) */
  const restoreFromHash = () => {
    const m = location.hash.match(/^#plan=(.+)$/);
    if (!m) return false;
    try {
      const plan = b64urlDecode(m[1]);
      if (!plan || !plan.d) return false;
      lastTrigger = null;
      currentDest = findDest(plan.d) ? plan.d : "Paris";
      const title = modal.querySelector("#modalTitle");
      if (title) title.textContent = "Préparer votre voyage à " + currentDest;
      modal.classList.add("open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      maxUnlocked = panels.length - 1;
      applyState({
        dest: currentDest,
        dateIn: plan.i || "",
        dateOut: plan.o || "",
        hotel: typeof plan.h === "number" ? plan.h : 0,
        restos: [...modal.querySelectorAll('.step-panel[data-step="1"] input[type="checkbox"]')].map((_, i) => Array.isArray(plan.r) && plan.r.includes(i)),
        acts: [...modal.querySelectorAll('.step-panel[data-step="2"] input[type="checkbox"]')].map((_, i) => Array.isArray(plan.a) && plan.a.includes(i)),
        t: typeof plan.t === "number" ? plan.t : 2
      });
      showConfirmView();
      return true;
    } catch (e) {
      return false;
    }
  };
  if (!restoreFromHash()) {
    window.addEventListener("hashchange", () => {
      if (location.hash.startsWith("#plan=")) restoreFromHash();
    });
  }
  window.__applyState = applyState;
  window.__getSelection = getSelection;
  window.__updateBudgetEstimate = updateBudgetEstimate;
  window.__persistTravelers = persistTravelers;
}

function persistTravelers() {
  try { localStorage.setItem("itinerip_travelers", String(travelers)); } catch (e) {}
  window.__syncTravelerOutputs?.();
}

/* ===== Destination browser ===== */
const db = document.getElementById("destBrowser");
if (db) {
  const listEl = db.querySelector("#dbList");
  const searchEl = db.querySelector("#dbSearch");
  const filtersEl = db.querySelector("#dbFilters");
  const sortEl = db.querySelector("#dbSort");
  const budgetEl = db.querySelector("#dbBudget");
  const budgetOut = db.querySelector("#dbBudgetOut");
  const favToggleBtn = db.querySelector("#dbFavToggle");
  if (searchEl) searchEl.setAttribute("aria-label", "Rechercher une destination, un pays");

  const continents = ["Tous"].concat(Object.keys(DEST_DATA));
  let activeFilter = "Tous";
  const durationOptions = ["Tous", "Court", "Moyen", "Long"];
  let activeDuration = "Tous";
  const durationTier = (price) => (price < 500 ? "Court" : price < 650 ? "Moyen" : "Long");
  const typeOptions = ["Tous", "Culture", "Plage", "Aventure"];
  let activeType = "Tous";
  let maxBudget = 750;
  let showFavorites = false;
  const activeTags = new Set();
  const compareSet = new Set(readLS("itinerip_compare", []).filter((c) => findDest(c)));
  try {
    const p = new URLSearchParams(location.search);
    if (p.get("continent")) activeFilter = p.get("continent");
    if (p.get("duree")) activeDuration = p.get("duree");
    if (p.get("type")) activeType = p.get("type");
    if (p.get("q") && searchEl) searchEl.value = p.get("q");
    if (p.get("max")) {
      const v = parseInt(p.get("max"), 10);
      if (Number.isFinite(v)) maxBudget = Math.min(750, Math.max(390, v));
    }
    if (p.get("envies") === "1") showFavorites = true;
    if (p.get("envie")) p.get("envie").split(",").forEach((t) => { if (ENVIES.includes(t)) activeTags.add(t); });
  } catch (e) {}
  const typeFor = (continent) => (continent === "Europe" ? "Culture" : continent === "Amérique du Nord" || continent === "Amérique du Sud" || continent === "Océanie" ? "Plage" : "Aventure");
  const cityImages = {};
  let favorites = favRef.set;
  const CITY_IMAGE_FALLBACK = {
    "Phuket": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/60/Phuket_Aerial.jpg/330px-Phuket_Aerial.jpg",
    "Oaxaca": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bd/Oaxaqa_%2841%29.jpg/330px-Oaxaqa_%2841%29.jpg",
    "Queenstown": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/Queenstown_1_%288168013172%29.jpg/330px-Queenstown_1_%288168013172%29.jpg"
  };

  const updateBudgetLabel = () => {
    if (budgetEl) budgetEl.value = String(maxBudget);
    if (budgetOut) budgetOut.textContent = maxBudget >= 750 ? "Tous" : maxBudget + " €";
  };
  window.__updateBudget = updateBudgetLabel;

  const updateFavToggle = () => {
    if (!favToggleBtn) return;
    const lang = document.documentElement.lang === "en" ? "en" : "fr";
    favToggleBtn.textContent = (lang === "en" ? "My wishlist (" : "Mes envies (") + favorites.size + ")";
    favToggleBtn.setAttribute("aria-pressed", showFavorites ? "true" : "false");
    const navFav = document.getElementById("navFav");
    if (navFav) navFav.textContent = (lang === "en" ? "My wishlist (" : "Mes envies (") + favorites.size + ")";
  };
  window.__updateFavToggle = updateFavToggle;

  const tagsEl = db.querySelector("#dbTags");
  const compareBtn = db.querySelector("#dbCompareBtn");
  const langCode = () => (document.documentElement.lang === "en" ? "en" : "fr");
  const renderTags = () => {
    if (!tagsEl) return;
    const labels = ENVIE_LABELS[langCode()];
    tagsEl.innerHTML = "";
    ENVIES.forEach((tag) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "tag-chip";
      b.dataset.tag = tag;
      b.textContent = labels[tag];
      b.setAttribute("aria-pressed", activeTags.has(tag) ? "true" : "false");
      b.addEventListener("click", () => {
        if (activeTags.has(tag)) activeTags.delete(tag); else activeTags.add(tag);
        b.setAttribute("aria-pressed", activeTags.has(tag) ? "true" : "false");
        renderList();
      });
      tagsEl.appendChild(b);
    });
  };
  window.__renderTags = renderTags;

  const updateCompareBtn = () => {
    if (!compareBtn) return;
    const n = compareSet.size;
    compareBtn.textContent = (langCode() === "en" ? "Compare (" : "Comparer (") + n + ")";
    compareBtn.setAttribute("aria-pressed", n >= 2 ? "true" : "false");
    compareBtn.disabled = n < 2;
    compareBtn.title = n < 2 ? "Sélectionnez au moins 2 destinations" : "";
  };
  window.__updateCompareBtn = updateCompareBtn;
  const toggleCompare = (city) => {
    if (compareSet.has(city)) compareSet.delete(city); else compareSet.add(city);
    writeLS("itinerip_compare", [...compareSet]);
    updateCompareBtn();
    if (window.__renderCompare) window.__renderCompare();
  };

  const renderFilters = () => {
    if (!filtersEl) return;
    filtersEl.innerHTML = "";
    const select = document.createElement("select");
    select.className = "db-select";
    select.setAttribute("aria-label", "Filtres");
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Filtres";
    placeholder.disabled = true;
    placeholder.selected = true;
    select.appendChild(placeholder);

    const addGroup = (label, options, active) => {
      const group = document.createElement("optgroup");
      group.label = label;
      const key = label.toLowerCase();
      options.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = key + ":" + b;
        opt.textContent = "  " + b + (b === active && b !== "Tous" ? " ✓" : "");
        group.appendChild(opt);
      });
      group.dataset.key = label;
      select.appendChild(group);
    };

    addGroup("Continent", continents, activeFilter);
    addGroup("Durée", durationOptions, activeDuration);
    addGroup("Type", typeOptions, activeType);

    select.addEventListener("change", () => {
      const val = select.value;
      if (!val) return;
      const [group, value] = val.split(":");
      if (group === "continent") activeFilter = value;
      else if (group === "durée") activeDuration = value;
      else if (group === "type") activeType = value;
      renderList();
      renderFilters();
      const newSelect = filtersEl.querySelector("select");
      if (newSelect) newSelect.focus();
    });
    filtersEl.appendChild(select);
    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "db-reset";
    resetBtn.textContent = "Réinitialiser";
    resetBtn.setAttribute("aria-label", "Réinitialiser les filtres");
    resetBtn.addEventListener("click", () => {
      activeFilter = "Tous";
      activeDuration = "Tous";
      activeType = "Tous";
      maxBudget = 750;
      showFavorites = false;
      activeTags.clear();
      if (searchEl) searchEl.value = "";
      updateBudgetLabel();
      updateFavToggle();
      renderTags();
      renderList();
      renderFilters();
    });
    filtersEl.appendChild(resetBtn);
  };

  const placeholderSrc = (city) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160"><rect width="100%" height="100%" fill="#2B1055"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Epilogue, sans-serif" font-size="56" font-weight="600" fill="#FF2E93">' +
        city.charAt(0).toUpperCase() +
        '</text></svg>'
    );

  const syncURL = () => {
    try {
      const params = new URLSearchParams();
      if (activeFilter !== "Tous") params.set("continent", activeFilter);
      if (activeDuration !== "Tous") params.set("duree", activeDuration);
      if (activeType !== "Tous") params.set("type", activeType);
      if (maxBudget < 750) params.set("max", maxBudget);
      if (showFavorites) params.set("envies", "1");
      if (activeTags.size) params.set("envie", [...activeTags].join(","));
      const q = (searchEl?.value || "").trim();
      if (q) params.set("q", q);
      const qs = params.toString();
      history.replaceState(null, "", (qs ? "?" + qs : location.pathname) + location.hash);
    } catch (e) {}
  };

  const renderList = () => {
    const q = (searchEl.value || "").trim().toLowerCase();
    listEl.scrollTop = 0;
    listEl.innerHTML = "";
    if (showFavorites && favorites.size === 0) {
      const empty = document.createElement("div");
      empty.className = "db-empty db-empty-fav";
      empty.innerHTML = "<strong>Votre carnet d'envies est vide.</strong><span>Touchez le cœur d'une destination pour la retrouver ici, même après avoir fermé la page.</span>";
      listEl.appendChild(empty);
      updateFavToggle();
      syncURL();
      return;
    }
    const filtered = ALL_DESTS.filter((d) => {
      if (showFavorites && !favorites.has(d.city)) return false;
      if (activeFilter !== "Tous" && d.continent !== activeFilter) return false;
      const price = priceOf(d.city);
      if (price > maxBudget) return false;
      if (activeDuration !== "Tous" && durationTier(price) !== activeDuration) return false;
      if (activeType !== "Tous" && typeFor(d.continent) !== activeType) return false;
      if (activeTags.size && ![...activeTags].every((t) => tagsOf(d.city).includes(t))) return false;
      if (!q) return true;
      const pInfo = PLAN_DATA[d.city] ? PLAN_DATA[d.city].i18n : null;
      const aliases = pInfo ? " " + pInfo.en.country + " " + pInfo.fr.country : "";
      return (d.city + " " + d.country + " " + d.continent + aliases).toLowerCase().includes(q);
    });
    window.__filteredDests = filtered.slice();
    const featuredSet = new Set(["Bruxelles"]);
    const popularSet = new Set(["Paris", "Tokyo", "Rio de Janeiro", "Marrakech"]);
    const nouveauSet = new Set(["Hoi An", "Queenstown", "Oaxaca", "Assouan"]);
    const mode = sortEl ? sortEl.value : "default";
    if (mode === "price-asc") filtered.sort((a, b) => priceOf(a.city) - priceOf(b.city));
    else if (mode === "price-desc") filtered.sort((a, b) => priceOf(b.city) - priceOf(a.city));
    else if (mode === "popular") filtered.sort((a, b) => {
      const ra = popularSet.has(a.city) ? 0 : nouveauSet.has(a.city) ? 1 : 2;
      const rb = popularSet.has(b.city) ? 0 : nouveauSet.has(b.city) ? 1 : 2;
      return ra - rb;
    });
    if (filtered.length === 0) {
      const empty = document.createElement("p");
      empty.className = "db-empty";
      empty.textContent = showFavorites
        ? "Aucune envie ne correspond à ces filtres."
        : "Aucune destination trouvée dans ce budget. Essayez d'augmenter le montant ou de réinitialiser les filtres.";
      listEl.appendChild(empty);
      updateFavToggle();
      syncURL();
      return;
    }
    filtered.forEach((d) => {
      const card = document.createElement("article");
      const featured = featuredSet.has(d.city);
      card.className = "dest-card" + (featured ? " featured" : "");
      const price = priceOf(d.city);
      const popular = popularSet.has(d.city);
      const nouveau = nouveauSet.has(d.city);
      let badge = "";
      if (featured) badge = document.documentElement.lang === "en" ? "Featured" : "Coup de cœur";
      else if (popular) badge = "Populaire";
      else if (nouveau) badge = "Nouveau";
      const isFav = favorites.has(d.city);
      card.innerHTML =
        (badge ? '<span class="dest-badge' + (featured ? " featured" : "") + '">' + badge + '</span>' : '') +
        '<img class="dest-img" alt="' + d.city + '" loading="lazy" decoding="async" src="' + (cityImages[d.city] || placeholderSrc(d.city)) + '">' +
        '<div class="dest-body">' +
        '<h3>' + d.city + '</h3>' +
        '<p>' + countryLabel(d) + ' · ' + d.continent + '</p>' +
        '<span class="price">dès ' + price + ' €</span>' +
        '<p class="price-detail">par personne · 3 nuits · vol non inclus</p>' +
        '<button type="button" class="fav-btn" data-city="' + d.city + '" aria-label="' + (isFav ? 'Retirer ' + d.city + ' des favoris' : 'Ajouter ' + d.city + ' aux favoris') + '" aria-pressed="' + (isFav ? 'true' : 'false') + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-heart"/></svg></button>' +
        '<div class="dest-actions">' +
        '<button type="button" class="btn btn-ghost btn-small compare-btn" data-city="' + d.city + '" aria-pressed="' + (compareSet.has(d.city) ? 'true' : 'false') + '">' + (compareSet.has(d.city) ? '✓ Comparer' : 'Comparer') + '</button>' +
        '<button type="button" class="btn btn-ghost btn-small dest-detail" data-dest="' + d.city + '" aria-label="Voir l\'exemple d\'itinéraire à ' + d.city + '">Voir l\'itinéraire</button>' +
        '<button type="button" class="btn btn-primary dest-open" data-dest="' + d.city + '" aria-label="Préparer ce voyage à ' + d.city + '">Préparer ce voyage</button>' +
        '</div>' +
        '</div>';
      listEl.appendChild(card);
    });
    listEl.querySelectorAll(".dest-open").forEach((b) => {
      b.addEventListener("click", () => {
        window.openModalFn({ currentTarget: b }, b.dataset.dest);
      });
    });
    listEl.querySelectorAll(".dest-detail").forEach((b) => {
      b.addEventListener("click", () => openDetail(b.dataset.dest, b));
    });
    listEl.querySelectorAll(".compare-btn").forEach((b) => {
      b.addEventListener("click", () => {
        toggleCompare(b.dataset.city);
        b.setAttribute("aria-pressed", compareSet.has(b.dataset.city) ? "true" : "false");
        b.textContent = compareSet.has(b.dataset.city) ? "✓ Comparer" : "Comparer";
      });
    });
    listEl.querySelectorAll(".fav-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const city = b.dataset.city;
        const pressed = !favorites.has(city);
        if (pressed) favorites.add(city);
        else favorites.delete(city);
        try { localStorage.setItem("itinerip_favorites", JSON.stringify([...favorites])); } catch (e) {}
        b.setAttribute("aria-pressed", pressed ? "true" : "false");
        b.setAttribute("aria-label", (pressed ? "Retirer " : "Ajouter ") + city + (pressed ? " des favoris" : " aux favoris"));
        updateFavToggle();
        if (showFavorites) renderList();
      });
    });
    listEl.querySelectorAll(".dest-card").forEach((card) => imgObserver.observe(card));
    updateFavToggle();
    syncURL();
  };

  const loadImage = (img, city) => {
    if (city in cityImages) {
      if (cityImages[city] && img.src !== cityImages[city]) img.src = cityImages[city];
      return;
    }
    if (CITY_IMAGE_FALLBACK[city]) {
      cityImages[city] = CITY_IMAGE_FALLBACK[city];
      if (img.src !== cityImages[city]) img.src = cityImages[city];
      return;
    }
    cityImages[city] = null;
    fetch("https://fr.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(city))
      .then((r) => r.json())
      .then((j) => {
        const src = j?.thumbnail?.source || null;
        cityImages[city] = src;
        if (src) img.src = src;
      })
      .catch(() => { cityImages[city] = null; });
  };

  const imgObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const img = entry.target.querySelector(".dest-img");
      const city = img?.alt;
      if (img && city) loadImage(img, city);
      imgObserver.unobserve(entry.target);
    });
  }, { root: listEl, threshold: 0.1 });

  searchEl.addEventListener("input", renderList);
  if (sortEl) sortEl.addEventListener("change", renderList);

  if (budgetEl) {
    budgetEl.addEventListener("input", () => {
      maxBudget = parseInt(budgetEl.value, 10) || 750;
      updateBudgetLabel();
      renderList();
    });
  }
  db.querySelector("#dbTravMinus")?.addEventListener("click", () => {
    travelers = Math.max(1, travelers - 1);
    persistTravelers();
  });
  db.querySelector("#dbTravPlus")?.addEventListener("click", () => {
    travelers = Math.min(MAX_TRAVELERS, travelers + 1);
    persistTravelers();
  });
  favToggleBtn?.addEventListener("click", () => {
    showFavorites = !showFavorites;
    renderList();
    if (showFavorites && favorites.size === 0) db.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("navFav")?.addEventListener("click", () => {
    showFavorites = true;
    renderList();
  });
  compareBtn?.addEventListener("click", () => {
    if (compareSet.size >= 2) window.__openCompare?.();
  });
  db.querySelector("#dbRoulette")?.addEventListener("click", () => window.__rollDestination?.());

  window.__refreshFavorites = () => {
    favorites = favRef.set;
    renderList();
  };
  window.__renderCompare = () => {
    listEl.querySelectorAll(".compare-btn").forEach((b) => {
      const on = compareSet.has(b.dataset.city);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.textContent = on ? "✓ Comparer" : "Comparer";
    });
    updateCompareBtn();
  };
  window.__getCompare = () => [...compareSet];
  window.__toggleCompare = toggleCompare;

  updateBudgetLabel();
  updateFavToggle();
  updateCompareBtn();
  renderTags();
  renderFilters();
  renderList();
  window.__syncTravelerOutputs?.();
}

/* ===== Quiz : quelle destination pour toi ? ===== */
(function initQuiz() {
  const qm = document.getElementById("quizModal");
  if (!qm) return;
  const body = qm.querySelector("#quizBody");
  const resultEl = qm.querySelector("#quizResult");
  const actions = qm.querySelector("#quizActions");
  const stepEl = qm.querySelector("#quizStep");
  const introEl = qm.querySelector("#quizIntro");
  const ficheBtn = qm.querySelector("#quizFiche");
  const restartBtn = qm.querySelector("#quizRestart");
  let qIndex = 0;
  let answers = {};
  let recommended = null;

  const quizData = () => {
    const en = document.documentElement.lang === "en";
    return en ? [
      { key: "envie", question: "What mood are you dreaming of?", options: [["plage", "Beach & relaxation"], ["montagne", "Mountains & fresh air"], ["ville", "City & energy"], ["gastro", "Food & gastronomy"], ["culture", "Culture & history"]] },
      { key: "budget", question: "Max budget per person (3 nights, flights excluded)?", options: [["450", "Up to €450"], ["550", "Up to €550"], ["650", "Up to €650"], ["750", "Up to €750"]] },
      { key: "duree", question: "How long do you want to go?", options: [["Court", "A long weekend (3 days)"], ["Moyen", "One week"], ["Long", "Two weeks or more"]] },
      { key: "saison", question: "When do you want to travel?", options: [["printemps", "Spring"], ["ete", "Summer"], ["automne", "Autumn"], ["hiver", "Winter"]] }
    ] : [
      { key: "envie", question: "Quelle ambiance te fait rêver ?", options: [["plage", "Plage & farniente"], ["montagne", "Montagne & grand air"], ["ville", "Ville & énergie"], ["gastro", "Gastronomie"], ["culture", "Culture & histoire"]] },
      { key: "budget", question: "Quel budget max par personne (3 nuits, hors vol) ?", options: [["450", "Jusqu'à 450 €"], ["550", "Jusqu'à 550 €"], ["650", "Jusqu'à 650 €"], ["750", "Jusqu'à 750 €"]] },
      { key: "duree", question: "Combien de temps veux-tu partir ?", options: [["Court", "Un long week-end (3 jours)"], ["Moyen", "Une semaine"], ["Long", "Deux semaines et plus"]] },
      { key: "saison", question: "Quand veux-tu partir ?", options: [["printemps", "Printemps"], ["ete", "Été"], ["automne", "Automne"], ["hiver", "Hiver"]] }
    ];
  };

  const durationTierOf = (price) => (price < 500 ? "Court" : price < 650 ? "Moyen" : "Long");
  const scoreDest = (d) => {
    const price = priceOf(d.city);
    let score = 0;
    if (tagsOf(d.city).includes(answers.envie)) score += 4;
    if (price <= parseInt(answers.budget, 10)) score += 3; else score -= 3;
    if (durationTierOf(price) === answers.duree) score += 2;
    if ((SEASON_CONTINENTS[answers.saison] || []).includes(d.continent)) score += 2;
    return score;
  };

  const renderQuestion = () => {
    const data = quizData();
    qIndex = Math.min(qIndex, data.length - 1);
    const q = data[qIndex];
    const en = document.documentElement.lang === "en";
    stepEl.textContent = (en ? "Question " : "Question ") + (qIndex + 1) + " / " + data.length;
    body.innerHTML = '<h3 class="quiz-q">' + q.question + '</h3><div class="quiz-options">' +
      q.options.map(([val, label]) => '<button type="button" class="quiz-opt" data-val="' + val + '">' + label + '</button>').join("") +
      '</div>';
    body.hidden = false;
    resultEl.hidden = true;
    actions.hidden = true;
    if (introEl) introEl.hidden = false;
    body.querySelectorAll(".quiz-opt").forEach((b) => {
      b.addEventListener("click", () => {
        answers[q.key] = b.dataset.val;
        qIndex += 1;
        if (qIndex < quizData().length) renderQuestion(); else renderResult();
      });
    });
  };

  const renderResult = () => {
    const en = document.documentElement.lang === "en";
    const ranked = ALL_DESTS.map((d) => ({ d, s: scoreDest(d) })).sort((a, b) => b.s - a.s || (PLAN_DATA[b.d.city] ? 1 : 0) - (PLAN_DATA[a.d.city] ? 1 : 0) || priceOf(a.d.city) - priceOf(b.d.city));
    const best = ranked[0].d;
    recommended = best.city;
    const price = priceOf(best.city);
    const day1 = itineraryFor(best.city)[0];
    const labels = ENVIE_LABELS[en ? "en" : "fr"];
    stepEl.textContent = en ? "Result" : "Résultat";
    if (introEl) introEl.hidden = true;
    body.hidden = true;
    resultEl.hidden = false;
    resultEl.innerHTML =
      '<p class="quiz-kicker">' + (en ? "We recommend" : "On te recommande") + '</p>' +
      '<p class="quiz-city">' + best.city + '</p>' +
      '<p class="quiz-meta">' + countryLabel(best) + ' · ' + best.continent + ' · dès ' + price + ' € / ' + (en ? "person" : "personne") + '</p>' +
      '<div class="quiz-tags">' + tagsOf(best.city).map((t) => '<span class="tag-badge">' + labels[t] + '</span>').join("") + '</div>' +
      (day1 ? '<p class="quiz-day"><strong>' + (en ? "Day 1" : "Jour 1") + ' — ' + day1[0] + '</strong><br/>' + day1[1].join(" · ") + '</p>' : '');
    actions.hidden = false;
  };

  window.openQuiz = () => {
    qIndex = 0;
    answers = {};
    recommended = null;
    qm.classList.add("open");
    qm.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    renderQuestion();
    qm.querySelector(".modal-close")?.focus();
  };
  const closeQuiz = () => {
    qm.classList.remove("open");
    qm.setAttribute("aria-hidden", "true");
    if (!document.getElementById("destModal")?.classList.contains("open") && !detailModal?.classList.contains("open")) document.body.style.overflow = "";
  };
  document.getElementById("quizOpen")?.addEventListener("click", window.openQuiz);
  qm.querySelectorAll("[data-quiz-close]").forEach((el) => el.addEventListener("click", closeQuiz));
  qm.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); closeQuiz(); } });
  restartBtn?.addEventListener("click", () => { qIndex = 0; answers = {}; recommended = null; renderQuestion(); });
  ficheBtn?.addEventListener("click", () => {
    if (!recommended) return;
    const city = recommended;
    closeQuiz();
    openDetail(city, null);
  });
  window.restartQuizIfOpen = () => { if (qm.classList.contains("open") && resultEl.hidden) renderQuestion(); };
})();

/* ===== Comparateur ===== */
(function initCompare() {
  const cm = document.getElementById("compareModal");
  if (!cm) return;
  const body = cm.querySelector("#compareBody");
  const close = () => {
    cm.classList.remove("open");
    cm.setAttribute("aria-hidden", "true");
    if (!document.getElementById("destModal")?.classList.contains("open") && !detailModal?.classList.contains("open")) document.body.style.overflow = "";
  };
  const render = () => {
    if (!body) return;
    const cities = window.__getCompare ? window.__getCompare() : [];
    const en = document.documentElement.lang === "en";
    const labels = ENVIE_LABELS[en ? "en" : "fr"];
    if (!cities.length) {
      body.innerHTML = '<p class="db-empty">' + (en ? "No destination selected." : "Aucune destination sélectionnée.") + '</p>';
      return;
    }
    body.innerHTML = '<div class="compare-grid" style="grid-template-columns:repeat(' + cities.length + ',minmax(190px,1fr))">' +
      cities.map((city) => {
        const d = findDest(city);
        const price = priceOf(city);
        const plan = itineraryFor(city);
        const acts = plan.reduce((a, day) => a + day[1].length, 0);
        return '<article class="compare-card">' +
          '<button type="button" class="compare-remove" data-city="' + city + '" aria-label="Retirer ' + city + '">×</button>' +
          '<h3>' + city + '</h3>' +
          '<p class="compare-country">' + (d ? countryLabel(d) + ' · ' + d.continent : '') + '</p>' +
          '<dl>' +
          '<dt>' + (en ? "Price" : "Prix") + '</dt><dd><strong>' + price + ' €</strong> / ' + (en ? "person, 3 nights" : "pers., 3 nuits") + '</dd>' +
          '<dt>' + (en ? "Duration" : "Durée") + '</dt><dd>' + (en ? "3 days / 3 nights" : "3 jours / 3 nuits") + '</dd>' +
          '<dt>' + (en ? "Activities" : "Activités") + '</dt><dd>' + acts + (en ? " activities: " : " activités : ") + plan.map((p) => p[0]).join(", ") + '</dd>' +
          '<dt>' + (en ? "Categories" : "Catégories") + '</dt><dd>' + tagsOf(city).map((t) => '<span class="tag-badge">' + labels[t] + '</span>').join(" ") + '</dd>' +
          '</dl>' +
          '<div class="compare-actions">' +
          '<button type="button" class="btn btn-ghost btn-small compare-fiche" data-city="' + city + '">' + (en ? "View sheet" : "Voir la fiche") + '</button>' +
          '<button type="button" class="btn btn-primary btn-small compare-book" data-city="' + city + '">' + (en ? "Prepare" : "Préparer") + '</button>' +
          '</div></article>';
      }).join("") + '</div>';
    body.querySelectorAll(".compare-remove").forEach((b) => b.addEventListener("click", () => {
      window.__toggleCompare?.(b.dataset.city);
      render();
    }));
    body.querySelectorAll(".compare-fiche").forEach((b) => b.addEventListener("click", () => {
      close();
      openDetail(b.dataset.city, null);
    }));
    body.querySelectorAll(".compare-book").forEach((b) => b.addEventListener("click", () => {
      close();
      window.openModalFn?.({ currentTarget: null }, b.dataset.city);
    }));
  };
  window.__openCompare = () => {
    cm.classList.add("open");
    cm.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    render();
    cm.querySelector(".modal-close")?.focus();
  };
  cm.querySelectorAll("[data-compare-close]").forEach((el) => el.addEventListener("click", close));
  cm.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } });
  cm.querySelector("#compareClear")?.addEventListener("click", () => {
    (window.__getCompare ? window.__getCompare() : []).forEach((c) => window.__toggleCompare?.(c));
    render();
  });
})();

/* ===== Roulette / tirage au sort ===== */
(function initRoulette() {
  const rm = document.getElementById("rouletteModal");
  if (!rm) return;
  const nameEl = rm.querySelector("#rouletteName");
  const actions = rm.querySelector("#rouletteActions");
  const detailBtn = rm.querySelector("#rouletteDetail");
  const spinBtn = rm.querySelector("#rouletteSpin");
  let pick = null;
  let timer = null;
  let stopTimer = null;
  const close = () => {
    clearInterval(timer); clearTimeout(stopTimer);
    rm.classList.remove("open");
    rm.setAttribute("aria-hidden", "true");
    if (!document.getElementById("destModal")?.classList.contains("open") && !detailModal?.classList.contains("open")) document.body.style.overflow = "";
  };
  const spin = () => {
    clearInterval(timer); clearTimeout(stopTimer);
    const pool = window.__filteredDests || ALL_DESTS;
    const en = document.documentElement.lang === "en";
    actions.hidden = true;
    if (!pool.length) {
      pick = null;
      nameEl.className = "roulette-name result";
      nameEl.textContent = en ? "No destination with these filters." : "Aucune destination avec ces filtres.";
      return;
    }
    const final = pool[Math.floor(Math.random() * pool.length)];
    pick = final;
    nameEl.className = "roulette-name spinning";
    let i = 0;
    timer = setInterval(() => {
      const c = pool[(i * 3 + Math.floor(Math.random() * pool.length)) % pool.length];
      nameEl.textContent = c.city;
      i++;
    }, 70);
    stopTimer = setTimeout(() => {
      clearInterval(timer);
      nameEl.className = "roulette-name result";
      nameEl.textContent = final.city + " — " + final.country;
      actions.hidden = false;
    }, 1500);
  };
  window.__rollDestination = () => {
    rm.classList.add("open");
    rm.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    spin();
    rm.querySelector(".modal-close")?.focus();
  };
  rm.querySelectorAll("[data-roulette-close]").forEach((el) => el.addEventListener("click", close));
  rm.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.preventDefault(); close(); } });
  spinBtn?.addEventListener("click", spin);
  detailBtn?.addEventListener("click", () => {
    if (!pick) return;
    const city = pick.city;
    close();
    openDetail(city, null);
  });
})();

/* ===== i18n ===== */
const langToggle = document.querySelector(".lang-toggle");
const translations = {
  fr: {
    heroTitle: "Voyagez sans planifier.<br/>Nous préparons l'itinéraire.",
    heroSub: "Itinerip crée des plans de voyage jour par jour : logements, visites, transports et bonnes adresses. Vous n'avez qu'à partir.",
    heroCta1: "Réserver un voyage",
    heroCta2: "Comment ça marche",
    statDest: "destinations",
    statNote: "note voyageurs",
    statTime: "pour réserver",
    destTitle: "Destinations populaires",
    destSub: "Des itinéraires testés et approuvés par nos voyageurs.",
    searchPlaceholder: "Rechercher une destination, un pays...",
    sortDefault: "Tri : par défaut",
    sortAsc: "Prix croissant",
    sortDesc: "Prix décroissant",
    sortPopular: "Popularité",
    budgetLabel: "Budget max par personne",
    travelersLabel: "Voyageurs",
    favToggle: "Mes envies (0)",
    navDest: "Destinations",
    navFav: "Mes envies (0)",
    navHow: "Comment ça marche",
    navFaq: "FAQ",
    navContact: "Contact",
    howTitle: "Comment ça marche",
    howSub: "En trois étapes simples.",
    how1Title: "Choisissez",
    how1Text: "Sélectionnez une destination.",
    how2Title: "Recevez",
    how2Text: "Recevez votre itinéraire complet par email sous 24 heures.",
    how3Title: "Voyagez",
    how3Text: "Profitez de votre voyage, le plan est entre vos mains.",
    testiTitle: "Ce que disent nos voyageurs",
    testi1: "« Un plan clair et précis. On a gagné un temps fou. »",
    testi2: "« Les bonnes adresses valent à elles seules le détour. »",
    testi3: "« Simple, rapide, efficace. Je recommande. »",
    contactTitle: "Prêt à partir ?",
    contactSub: "Recevez votre premier plan de voyage dès aujourd'hui.",
    contactBtn: "Commencer",
    aboutTitle: "À propos",
    aboutSub: "Itinerip crée des plans de voyage jour par jour. Billets, hôtels et transports restent à la charge du voyageur.",
    faqTitle: "Questions fréquentes",
    faqSub: "Tout ce qu'il faut savoir avant de préparer votre voyage avec Itinerip.",
    faqQ1: "Qu'est-ce qu'Itinerip ?",
    faqA1: "Itinerip est un site de plans de voyage jour par jour. Vous choisissez une destination, puis un hôtel, des restaurants et des activités. Le site prépare un récapitulatif prêt à partir.",
    faqQ2: "Les plans de voyage sont-ils gratuits ?",
    faqA2: "Oui. Les plans sont gratuits. Les billets, les hôtels et les transports restent à votre charge. Aucun paiement n'est demandé sur le site.",
    faqQ3: "Comment recevoir mon itinéraire ?",
    faqA3: "Après avoir validé vos choix, vous pouvez télécharger le plan, l'imprimer ou copier un lien. Le lien contient tout votre plan et se rouvre dans le navigateur.",
    faqQ4: "Puis-je partager mon plan avec mes compagnons de voyage ?",
    faqA4: "Oui. Le bouton Partager envoie le lien du plan. Le lien contient la destination, les dates, l'hôtel, les restaurants, les activités et le nombre de voyageurs.",
    faqQ5: "Mes favoris sont-ils conservés ?",
    faqA5: "Oui. Vos envies sont enregistrées dans votre navigateur. Elles restent disponibles après un rechargement de la page, sans compte.",
    faqQ6: "Comment contacter Itinerip ?",
    faqA6: "Écrivez à itinerip@loouis.xyz. Nous répondons sous 24 heures ouvrées.",
    guidesTitle: "Guides de voyage",
    guidesSub: "Nos conseils pour préparer un itinéraire réussi, sans stress.",
    guide1Title: "Comment préparer un itinéraire de 3 jours",
    guide1Excerpt: "Trois jours suffisent pour découvrir une ville. Voici une méthode simple pour équilibrer visites, repas et temps libre.",
    guide1Body: "Commencez par choisir un quartier par jour pour limiter les trajets. Réservez les visites incontournables le matin, quand les files d'attente sont plus courtes. Gardez une demi-journée libre pour flâner et suivre vos envies. Le soir, réservez une table près de votre hôtel pour finir la journée sans stress.",
    guide2Title: "Quel budget prévoir pour un city-trip",
    guide2Excerpt: "Vol, hôtel, repas et activités : les postes à compter avant de partir.",
    guide2Body: "Comptez d'abord le vol et l'hôtel, qui pèsent le plus dans le budget. Ajoutez ensuite les repas, les transports sur place et les activités. Prévoyez une marge d'environ 15 % pour les imprévus. Utilisez le filtre de budget d'Itinerip pour ne voir que les destinations qui tiennent dans votre enveloppe par personne.",
    guide3Title: "Voyager léger et bien organisé",
    guide3Excerpt: "Une liste courte, un sac adapté et quelques réflexes suffisent pour partir serein.",
    guide3Body: "Emportez une tenue par jour, une veste polyvalente et des chaussures déjà portées. Gardez vos documents importants en copie numérique et hors ligne. Téléchargez votre plan Itinerip ou imprimez-le avant le départ. Enfin, laissez un peu de place dans le sac pour les souvenirs.",
    guideMore: "Lire le guide",
    legalTitle: "Mentions légales",
    legalSub: "Informations sur l'éditeur, l'hébergement, les données personnelles et les conditions d'utilisation du site Itinerip.",
    footerText: "© 2026 Itinerip. Tous droits réservés.",
    footerLegal: "Mentions légales",
    footerPrivacy: "Confidentialité",
    quizCta: "Quelle destination pour toi ?",
    quizTitle: "Quelle destination pour toi ?",
    quizIntro: "Quatre questions, une destination recommandée selon vos envies.",
    compareBtn: "Comparer (0)",
    compareTitle: "Comparateur de destinations",
    compareIntro: "Prix, durée, activités et catégories côte à côte.",
    rouletteBtn: "Tirage au sort",
    rouletteTitle: "Tirage au sort",
    rouletteHint: "Une destination au hasard parmi celles qui correspondent à vos filtres.",
    packingTitle: "Checklist bagages",
    departureLabel: "Date de départ",
    notesTitle: "Ma note de voyage",
    notesPlaceholder: "Vos idées, adresses, souvenirs...",
    backHome: "← Retour à l'accueil",
    privacyTitle: "Politique de confidentialité",
    privacySub: "Ce que le site enregistre dans votre navigateur, pourquoi, et comment tout effacer."
  },
  en: {
    heroTitle: "Travel without planning.<br/>We prepare the itinerary.",
    heroSub: "Itinerip creates day-by-day travel plans: lodging, visits, transport and good addresses. You just go.",
    heroCta1: "Book a trip",
    heroCta2: "How it works",
    statDest: "destinations",
    statNote: "traveler rating",
    statTime: "to book",
    destTitle: "Popular destinations",
    destSub: "Itineraries tested and approved by our travelers.",
    searchPlaceholder: "Search a destination, a country...",
    sortDefault: "Sort: default",
    sortAsc: "Price: low to high",
    sortDesc: "Price: high to low",
    sortPopular: "Popularity",
    budgetLabel: "Max budget per person",
    travelersLabel: "Travelers",
    favToggle: "My wishlist (0)",
    navDest: "Destinations",
    navFav: "My wishlist (0)",
    navHow: "How it works",
    navFaq: "FAQ",
    navContact: "Contact",
    howTitle: "How it works",
    howSub: "In three simple steps.",
    how1Title: "Choose",
    how1Text: "Pick a destination.",
    how2Title: "Receive",
    how2Text: "Receive your full itinerary by email within 24 hours.",
    how3Title: "Travel",
    how3Text: "Enjoy your trip, the plan is in your hands.",
    testiTitle: "What our travelers say",
    testi1: "“A clear and precise plan. We saved so much time.”",
    testi2: "“The good addresses alone are worth the trip.”",
    testi3: "“Simple, fast, effective. I recommend it.”",
    contactTitle: "Ready to go?",
    contactSub: "Get your first travel plan today.",
    contactBtn: "Get started",
    aboutTitle: "About",
    aboutSub: "Itinerip creates day-by-day travel plans. Tickets, hotels and transport remain the traveler's responsibility.",
    faqTitle: "Frequently asked questions",
    faqSub: "Everything you need to know before preparing your trip with Itinerip.",
    faqQ1: "What is Itinerip?",
    faqA1: "Itinerip is a day-by-day travel plan website. You choose a destination, then a hotel, restaurants and activities. The site prepares a recap ready to go.",
    faqQ2: "Are travel plans free?",
    faqA2: "Yes. Plans are free. Tickets, hotels and transport remain your responsibility. No payment is requested on the site.",
    faqQ3: "How do I receive my itinerary?",
    faqA3: "Once you validate your choices, you can download the plan, print it or copy a link. The link contains your whole plan and reopens in the browser.",
    faqQ4: "Can I share my plan with my travel companions?",
    faqA4: "Yes. The Share button sends the plan link. The link contains the destination, dates, hotel, restaurants, activities and number of travelers.",
    faqQ5: "Are my favorites saved?",
    faqA5: "Yes. Your wishlist is saved in your browser. It stays available after reloading the page, with no account.",
    faqQ6: "How do I contact Itinerip?",
    faqA6: "Write to itinerip@loouis.xyz. We reply within 24 business hours.",
    guidesTitle: "Travel guides",
    guidesSub: "Our tips to prepare a successful itinerary, stress-free.",
    guide1Title: "How to prepare a 3-day itinerary",
    guide1Excerpt: "Three days are enough to discover a city. Here is a simple method to balance visits, meals and free time.",
    guide1Body: "Start by choosing one neighborhood per day to limit travel. Book must-see visits in the morning, when queues are shorter. Keep half a day free to wander and follow your mood. In the evening, book a table near your hotel to end the day without stress.",
    guide2Title: "What budget for a city break",
    guide2Excerpt: "Flight, hotel, meals and activities: the costs to count before you leave.",
    guide2Body: "First count the flight and the hotel, which weigh the most in the budget. Then add meals, local transport and activities. Keep a margin of about 15% for the unexpected. Use the Itinerip budget filter to see only destinations that fit your per-person budget.",
    guide3Title: "Travel light and stay organized",
    guide3Excerpt: "A short list, a suitable bag and a few habits are enough to leave with peace of mind.",
    guide3Body: "Pack one outfit per day, a versatile jacket and shoes you have already worn. Keep copies of important documents, digital and offline. Download your Itinerip plan or print it before leaving. Finally, leave some room in your bag for souvenirs.",
    guideMore: "Read the guide",
    legalTitle: "Legal notice",
    legalSub: "Information about the publisher, hosting, personal data and terms of use of the Itinerip website.",
    footerText: "© 2026 Itinerip. All rights reserved.",
    footerLegal: "Legal notice",
    footerPrivacy: "Privacy",
    quizCta: "Which destination is for you?",
    quizTitle: "Which destination is for you?",
    quizIntro: "Four questions, one destination recommended for your mood.",
    compareBtn: "Compare (0)",
    compareTitle: "Destination comparator",
    compareIntro: "Price, duration, activities and categories side by side.",
    rouletteBtn: "Random pick",
    rouletteTitle: "Random pick",
    rouletteHint: "A random destination among those that match your filters.",
    packingTitle: "Packing checklist",
    departureLabel: "Departure date",
    notesTitle: "My travel note",
    notesPlaceholder: "Your ideas, addresses, memories...",
    backHome: "← Back to home",
    privacyTitle: "Privacy policy",
    privacySub: "What the website saves in your browser, why, and how to erase everything."
  }
};
const applyLang = (lang) => {
  const dict = translations[lang] || translations.fr;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const text = dict[el.dataset.i18n];
    if (text !== undefined) el.innerHTML = text;
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    const text = dict[el.dataset.i18nPlaceholder];
    if (text !== undefined) el.setAttribute("placeholder", text);
  });
  document.querySelectorAll("[data-lang-block]").forEach((el) => {
    el.hidden = el.getAttribute("lang") !== lang;
  });
  document.documentElement.lang = lang;
  if (langToggle) langToggle.textContent = lang.toUpperCase();
  window.__updateFavToggle?.();
  window.__renderTags?.();
  window.__updateCompareBtn?.();
  window.restartQuizIfOpen?.();
  updateCountdown();
  try { localStorage.setItem("itinerip_lang", lang); } catch (e) {}
};
applyLang(localStorage.getItem("itinerip_lang") || "fr");
if (langToggle) {
  langToggle.addEventListener("click", () => {
    const next = document.documentElement.lang === "en" ? "fr" : "en";
    applyLang(next);
  });
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}
