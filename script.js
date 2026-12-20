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
  if (themeToggle) {
    const label = t === "dark" ? "Mode clair" : "Mode sombre";
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
  }
};
applyTheme(localStorage.getItem("theme") || "light");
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
const priceOf = (city) => 390 + ([...city].reduce((a, c) => a + c.charCodeAt(0), 0) % 360);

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
  if (meta) meta.textContent = d.country + " · " + d.continent + " · dès " + price + " € / personne (3 nuits, hors vol)";
  if (title) title.textContent = "Que faire à " + city + " ?";
  if (intro) intro.textContent = "Exemple d'itinéraire jour par jour pour un long week-end à " + city + ". Adaptez-le à votre rythme.";
  const plan = ITINERAIRES[city] || [];
  if (box) {
    box.innerHTML = plan.map((day, i) =>
      '<div class="itinerary-day">' +
      '<h3><span class="day-tag">Jour ' + (i + 1) + '</span>' + day[0] + '</h3>' +
      '<ul>' + day[1].map((item) => "<li>" + item + "</li>").join("") + '</ul>' +
      '</div>'
    ).join("");
  }
  updateDetailFav();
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
    const m = sel.hotel?.parentElement?.textContent?.match(/(\d+)\s*€/);
    const hotelNight = m ? parseInt(m[1], 10) : 0;
    const nights = getNights();
    const perPerson = hotelNight * nights + sel.acts.length * 35 + sel.restos.length * 20;
    const total = perPerson * travelers;
    return { nights, perPerson, total };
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
  modal.querySelectorAll("input").forEach((inp) => inp.addEventListener("change", () => {
    saveState();
    updateBudgetEstimate();
    const cv = modal.querySelector("#confirmView");
    if (cv && !cv.hidden) buildConfirm();
  }));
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
      if (searchEl) searchEl.value = "";
      updateBudgetLabel();
      updateFavToggle();
      renderList();
      renderFilters();
    });
    filtersEl.appendChild(resetBtn);
  };

  const placeholderSrc = (city) =>
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160"><rect width="100%" height="100%" fill="#E5D3B3"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Epilogue, sans-serif" font-size="56" font-weight="600" fill="#2C2A29">' +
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
      if (!q) return true;
      return (d.city + " " + d.country + " " + d.continent).toLowerCase().includes(q);
    });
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
      card.className = "dest-card";
      const price = priceOf(d.city);
      const popular = popularSet.has(d.city);
      const nouveau = nouveauSet.has(d.city);
      let badge = "";
      if (popular) badge = "Populaire";
      else if (nouveau) badge = "Nouveau";
      const isFav = favorites.has(d.city);
      card.innerHTML =
        (badge ? '<span class="dest-badge">' + badge + '</span>' : '') +
        '<img class="dest-img" alt="' + d.city + '" loading="lazy" decoding="async" src="' + (cityImages[d.city] || placeholderSrc(d.city)) + '">' +
        '<div class="dest-body">' +
        '<h3>' + d.city + '</h3>' +
        '<p>' + d.country + ' · ' + d.continent + '</p>' +
        '<span class="price">dès ' + price + ' €</span>' +
        '<p class="price-detail">par personne · 3 nuits · vol non inclus</p>' +
        '<button type="button" class="fav-btn" data-city="' + d.city + '" aria-label="' + (isFav ? 'Retirer ' + d.city + ' des favoris' : 'Ajouter ' + d.city + ' aux favoris') + '" aria-pressed="' + (isFav ? 'true' : 'false') + '"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><use href="#i-heart"/></svg></button>' +
        '<div class="dest-actions">' +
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

  window.__refreshFavorites = () => {
    favorites = favRef.set;
    renderList();
  };

  updateBudgetLabel();
  updateFavToggle();
  renderFilters();
  renderList();
  window.__syncTravelerOutputs?.();
}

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
    footerPrivacy: "Confidentialité"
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
    footerPrivacy: "Privacy"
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
