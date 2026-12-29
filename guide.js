/* World Travel Guide: continent pages, Wikivoyage-style country guides, city photos and lightbox.
   Loaded after home.js. Data lives in data/*.js. */
window.GUIDE_MODE = true;
/* Loads the holiday and border data by itself, so home.html does not have to list them. */
(function () {
    ["data/holidays.js", "data/borders.js"].forEach(function (src) {
        var name = src.indexOf("holidays") > -1 ? "HOLIDAYS" : "BORDERS";
        if (typeof window[name] !== "undefined") return;
        var t = document.createElement("script");
        t.src = src + "?v=25";
        document.head.appendChild(t);
    });
})();

var CONTINENT_INTRO = {
    Africa: "Africa is the wellspring of the human race. The second largest continent in the world in both area and population, it offers the visitor a unique blend of natural wonders, renowned prehistoric sites, numerous and often sprawling remains of several of the world's greatest ancient civilisations, vibrant cultures, remote villages, and modern cities. Africa has shorelines on the Indian Ocean to the southeast, the Atlantic Ocean to the west, the Red Sea to the northeast, the Gulf of Aden slightly further south, and the Mediterranean Sea to the north. This huge continent is more than 8,000 km (5,000 mi) across north-south and 7,500 km (4,800 mi) east-west with some islands even further out and contains many vastly different peoples, religions, and cultures. Africa has more than 50 sovereign countries, the most of any continent.",
    Asia: "Asia is the largest and most populous continent on Earth, stretching from the Mediterranean and the Caucasus in the west to the Pacific Ocean in the east, and from the Arctic in the north to the tropical islands of Southeast Asia. It holds the world's highest mountains, vast deserts and steppe, monsoon rainforests and thousands of islands, along with some of the planet's oldest civilisations and biggest cities. Travellers can trek in the Himalayas, follow the old Silk Road through domed cities, explore ancient temples, relax on tropical beaches, or eat their way through some of the world's greatest cuisines. Asia is also home to an enormous variety of languages, religions and traditions, so no two countries feel alike.",
    Europe: "Europe is a compact continent packed with history, culture and variety. Within a few hours' journey you can move from Arctic fjords and Alpine peaks to Mediterranean beaches, from Roman ruins and medieval castles to modern design capitals. It has some of the world's most visited cities, great railways and roads, a deep tradition of food, wine and beer, and dozens of languages. Many European countries share open borders and, in many cases, a common currency, which makes multi-country trips easy. From the north of Scandinavia to the southern islands of Greece and Malta, Europe offers something for every kind of traveller.",
    NorthAmerica: "North America stretches from the Arctic tundra of Canada and Alaska, through the United States and Mexico, to the narrow land bridge of Central America and the islands of the Caribbean. It holds some of the world's great national parks, huge cities, ancient Maya and Aztec ruins, long coastlines on three oceans and an enormous range of climates. Travellers can ski in the Rockies, road-trip across the plains, dive on Caribbean reefs, hike volcanoes in Central America or explore the street food of Mexico. The continent also blends Indigenous, European, African and Asian cultures in a way that makes every region distinct.",
    SouthAmerica: "South America is a continent of extremes, home to the Amazon rainforest, the Andes (the world's longest mountain range), the Atacama Desert, Patagonian glaciers and long Atlantic and Pacific coastlines. It holds the remains of the Inca Empire, colourful colonial towns, vibrant cities and some of the planet's richest wildlife, including the Galápagos Islands. Portuguese is spoken in Brazil and Spanish in most other countries, alongside many Indigenous languages such as Quechua, Aymara and Guaraní. From tango in Buenos Aires to Carnival in Rio and trekking to Machu Picchu, South America rewards curious travellers.",
    Oceania: "Oceania covers Australia, New Zealand and thousands of islands scattered across the Pacific Ocean, grouped into Melanesia, Micronesia and Polynesia. It offers coral reefs and tropical beaches, volcanoes and rainforests, vast outback deserts, fjords and glaciers, and some of the world's most welcoming island cultures. Australia and New Zealand are known for wildlife, wine and outdoor adventure, while smaller island nations such as Fiji, Samoa, Tonga and Palau are known for diving, sailing and village traditions. Distances are huge, so flights and boat trips are a big part of any journey here.",
    Antarctica: ""
};
var CONTINENT_BEST = {
    Africa: "Africa is so large that the best time depends on where you go. Southern and East African safaris are best in the dry season, roughly May to October, when animals gather at waterholes, the grass is short and roads are easier. North Africa is best in spring and autumn (March to May and September to November), before the summer heat. West and Central Africa are best in the drier months from November to February.",
    Asia: "Asia has many climates, so choose by region. East and Central Asia are best from April to June and September to October, when the weather is mild. South and Southeast Asia are best in the cooler, drier months from November to February. The Himalayas are best in spring and autumn when skies are clear, and the Middle East is best from October to April, before the summer heat.",
    Europe: "May to June and September to October are the best months for most of Europe: the weather is mild and the crowds are smaller. July and August are best for beaches and the far north, but they are also the busiest and most expensive. December to March suits skiing and Christmas markets, and September to March is the season for the northern lights in the far north.",
    NorthAmerica: "It depends on the region. Canada and the northern United States are best from June to September for hiking and national parks, and from December to March for skiing. The southern United States and Mexico are best in spring and autumn, to avoid extreme heat. Central America and the Caribbean are best in the dry season, from December to April, and it is wise to avoid the hurricane season (June to November).",
    SouthAmerica: "The Andes and Machu Picchu are best in the dry season, from May to September. Patagonia is best in the southern summer, from December to March. The Amazon is easiest in the drier months from June to November. Rio and the Brazilian coast are hot and lively from December to March (Carnival), and milder from April to June. The Galápagos Islands can be visited all year, with different wildlife in each season.",
    Oceania: "Australia and New Zealand are best in the southern summer, from December to February, for beaches and hiking, and in spring and autumn (September to November and March to May) for milder weather. Tropical northern Australia and the Pacific islands are best in the dry season, from May to October, avoiding the cyclone season from November to April."
};

// Destination-specific photo searches are configured below in DESTINATION_PHOTO_QUERIES.

function gEsc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (m) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m];
    });
}

var openCountryName = null;

/* ---------------- continent page ---------------- */
var _origRenderContinent = renderContinent;
renderContinent = function (key) {
    _origRenderContinent(key);
    var countries = countriesData[key];
    var label = continentLabels[key];
    openCountryName = null;
    if (key !== "Antarctica") {
        var n = countries.length;
        var names = countries.map(function (c) { return c.name; }).join(", ");
        var m1 = document.getElementById("topMarquee");
        if (m1) m1.textContent = "\uD83C\uDF0D All " + n + " " + label + " countries: " + names;
        var m2 = document.getElementById("countryMarquee");
        if (m2) m2.textContent = "\uD83C\uDF1F " + label + " countries \uD83C\uDF1F " + countries.map(function (c) { return c.name; }).join(" | ");
    }
    wireClicks(countries);
    showContinentPage(key);
};

function wireClicks(countries) {
    var byName = {};
    countries.forEach(function (c) { byName[c.name] = c; });
    document.querySelectorAll("#countryOl li, #cityUl li, #countryTableBody tr").forEach(function (el) {
        el.style.cursor = "pointer";
        el.onclick = function () { openCountry(el.dataset.country, true); };
    });
    var toc = document.getElementById("tocCountryList");
    if (toc) toc.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function (e) {
            e.preventDefault();
            openCountry(a.parentNode.dataset.country, true);
        });
    });
}

function showContinentPage(key) {
    var content = document.getElementById("countrySections");
    if (!content) return;
    openCountryName = null;
    var label = continentLabels[key];
    var countries = countriesData[key] || [];
    if (key === "Antarctica") { content.innerHTML = antarcticaHtml(); return; }
    var groups = [], idx = {};
    countries.forEach(function (c) {
        var r = c.region || "Countries";
        if (!(r in idx)) { idx[r] = groups.length; groups.push({ r: r, list: [] }); }
        groups[idx[r]].list.push(c);
    });
    var html = '<section class="continent-page" id="continentPage"><h2 class="cp-title">' + gEsc(label) + "</h2>" +
        '<p class="cp-intro">' + gEsc(CONTINENT_INTRO[key]) + "</p>" +
        '<h3 class="cp-best">Best time to visit ' + gEsc(label) + '</h3><p class="cp-intro">' + gEsc(CONTINENT_BEST[key]) + "</p>" +
        continentTalkHtml(key) +
        '<p class="cp-count">' + countries.length + " countries and territories. Tap one to open its travel guide.</p>";
    groups.forEach(function (g) {
        html += '<h3 class="cp-region">' + gEsc(g.r) + "</h3>" + (REGION_NOTE[g.r] ? '<p class="cp-regnote">' + gEsc(REGION_NOTE[g.r]) + "</p>" : "") + '<div class="cp-grid">';
        g.list.forEach(function (c) {
            var tag = c.guide ? c.guide.i.split(". ")[0].replace(/\.$/, "") + "." : (c.blurb || "");
            html += '<button class="cp-card" data-country="' + gEsc(c.name) + '" id="' + slugify(c.name) + '">' +
                '<img class="cp-flag" loading="lazy" src="https://flagcdn.com/w160/' + c.code + '.png" alt="' + gEsc(c.name) + ' flag">' +
                '<span class="cp-name">' + gEsc(c.name) + '</span>' +
                '<span class="cp-cap">Capital: ' + gEsc(c.capital) + "</span>" +
                '<span class="cp-tag">' + gEsc(tag) + "</span></button>";
        });
        html += "</div>";
    });
    html += "</section>";
    content.innerHTML = html;
    content.querySelectorAll(".cp-card").forEach(function (b) {
        b.addEventListener("click", function () { openCountry(b.dataset.country, true); });
    });
}

/* ---------------- country guide ---------------- */
function openCountry(name, push) {
    var key = currentContinent, countries = countriesData[key] || [];
    var c = countries.filter(function (x) { return x.name === name; })[0];
    if (!c) return;
    var content = document.getElementById("countrySections");
    openCountryName = name;
    content.innerHTML = c.guide ? guideHtml(c, key) : legacyHtml(c, key);
    var sec = content.querySelector("section");
    sec.querySelector(".guide-back").addEventListener("click", function () {
        if (history.state && history.state.country) history.back(); else { showContinentPage(key); scrollToContent(); }
    });
    if (c.name === "Zimbabwe") sec.appendChild(buildVictoriaFallsSlider());
    if (c.guide) lazyCityPhotos(sec, c);
    var tocClose = document.getElementById("tocOverlay");
    if (tocClose) tocClose.click();
    if (push) { try { history.pushState({ country: name, continent: key }, ""); } catch (e) {} }
    scrollToContent();
}
function scrollToContent() {
    var el = document.getElementById("countrySections");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}
window.addEventListener("popstate", function (e) {
    if (e.state && e.state.country && currentContinent) openCountry(e.state.country, false);
    else if (currentContinent && openCountryName) { showContinentPage(currentContinent); scrollToContent(); }
});

function oldSummary(name, capital, label, blurb, vibe, attrs, bestTime) {
    var a1 = attrs[0], a2 = attrs[1] || attrs[0];
    return [
        name + " is a destination in " + label + ", with " + capital + " serving as its capital city.",
        blurb,
        "The country is best known for its " + vibe + ", which give it a distinct travel appeal.",
        "Among its top highlights are " + a1 + " and " + a2 + ", both popular with visitors exploring the region.",
        "The best time to visit is generally " + bestTime + ".",
        "Whether you're drawn to nature, history, or local culture, " + name + " offers a memorable experience for every kind of traveler."
    ].join(" ");
}
function countrySummary(c, label) {
    var o = c.old, x = GSUM[c.name];
    if (o && o.blurb) {
        var at = (o.attractions || []).map(function (a) { return a.split(" \u2013 ")[0]; });
        return oldSummary(c.name, c.capital, label, o.blurb, o.vibe, at, o.bestTime);
    }
    if (x) return oldSummary(c.name, c.capital, label, x.b, x.v, x.a, x.t);
    return c.guide ? c.guide.i : "";
}
function bestTimeOf(c) {
    var o = c.old, x = GSUM[c.name];
    return (o && o.bestTime) || (x && x.t) || "";
}
function row(k, v) { return "<tr><th>" + k + "</th><td>" + v + "</td></tr>"; }
function langList(s) {
    var items = String(s || "").split(/,\s+/).filter(Boolean);
    return items.length ? '<ul class="guide-list talk-list"' + (items.length > 5 ? ' style="columns:2;column-gap:20px"' : "") + ">" + items.map(function (x) { return "<li>" + gEsc(x) + "</li>"; }).join("") + "</ul>" : "";
}
// "Talk" section: official languages, other widely spoken languages and a tip (data/languages.js)
function talkHtml(name, fallback) {
    var t = (typeof TALK !== "undefined" && TALK[name]) || null;
    if (!t) return fallback ? "<h3>Talk</h3><p>" + gEsc(fallback) + "</p>" : "";
    var n = String(t.o).split(/,\s+/).length;
    var h = "<h3>Talk</h3>";
    h += '<p class="guide-hint">' + (n > 1 ? gEsc(name) + " has " + n + " official or national languages." : "The official language of " + gEsc(name) + " is " + gEsc(t.o) + ".") + "</p>";
    if (n > 1) h += "<h4>Official languages</h4>" + langList(t.o);
    if (t.w) h += "<h4>Also widely spoken</h4>" + langList(t.w);
    if (t.t) h += "<p>" + gEsc(t.t) + "</p>";
    return h;
}
function continentTalkHtml(key) {
    var t = (typeof TALK_CONTINENT !== "undefined" && TALK_CONTINENT[key]) || null;
    if (!t) return "";
    return '<h3 class="cp-best">Talk</h3><p class="cp-intro">' + gEsc(t.intro) + "</p>" +
        '<ul class="guide-list talk-list" style="max-width:800px;margin:8px auto;text-align:left">' +
        t.list.map(function (x) { return "<li><b>" + gEsc(x[0]) + "</b> \u2013 " + gEsc(x[1]) + "</li>"; }).join("") + "</ul>";
}


/* ---------------- borders and public holidays (data/borders.js, data/holidays.js) ---------------- */
var MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function dataFor(obj, name) {
    if (typeof window[obj] === "undefined") return undefined;
    var d = window[obj], al = window.HOLIDAY_ALIASES || {};
    return d[name] !== undefined ? d[name] : d[al[name]];
}
function bordersHtml(name) {
    var b = dataFor("BORDERS", name);
    if (b === undefined) return "";
    return '<p class="guide-borders"><b>Borders:</b> ' + (b ? "shares a land border with " + gEsc(b) + "." : "no land borders (island or remote territory).") + "</p>";
}
function holidaysHtml(name) {
    var list = dataFor("HOLIDAYS", name);
    if (!list || !list.length) return "<h3>Holidays</h3><p class=\"guide-hint\">Holiday list for " + gEsc(name) + " is coming soon.</p>";
    var fixed = [], moving = [];
    list.forEach(function (x) { (/^\d\d-\d\d$/.test(x[0]) ? fixed : moving).push(x); });
    fixed.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    var h = "<h3>Holidays</h3><ul class=\"guide-list holiday-list\">";
    fixed.concat(moving).forEach(function (x) {
        var d = x[0], m = /^(\d\d)-(\d\d)$/.exec(d);
        if (m) d = parseInt(m[2], 10) + " " + MONTHS[parseInt(m[1], 10) - 1];
        h += "<li><b>" + gEsc(d) + "</b> \u2013 " + gEsc(x[1]) + ": " + gEsc(x[2]) + "</li>";
    });
    return h + '</ul><p class="guide-hint">Public holiday dates can change. Banks, shops and transport may close or run reduced services, so book ahead and check official sources.</p>';
}

function sectionP(title, text) { return text ? "<h3>" + title + "</h3><p>" + gEsc(text) + "</p>" : ""; }

/* ---------------- Cities (all places of about 15,000 people or more) and Sleep (Budget / Mid-range / Splurge) ---------------- */
var cityListCache = {};
function gNorm(s) { try { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) { return String(s).toLowerCase(); } }
function fmtPop(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function cityListFor(g) {
    var data = (typeof CITIES !== "undefined" && CITIES[g.cc]) || [];
    var pop = {};
    data.forEach(function (x) { pop[gNorm(x[0])] = x[1]; });
    var seen = {}, list = [];
    (g.c || []).forEach(function (x) { seen[gNorm(x[0])] = 1; list.push({ n: x[0], note: x[1], pop: pop[gNorm(x[0])] }); });
    if (g.cap && !seen[gNorm(g.cap)]) { seen[gNorm(g.cap)] = 1; list.push({ n: g.cap, note: "Capital", pop: pop[gNorm(g.cap)] }); }
    data.forEach(function (x) { var k = gNorm(x[0]); if (seen[k]) return; seen[k] = 1; list.push({ n: x[0], pop: x[1] }); });
    return list;
}
function cityLi(x) {
    var tail = x.note ? " \u2013 " + gEsc(x.note) + (x.pop ? " (" + fmtPop(x.pop) + " people)" : "") : (x.pop ? " \u2013 " + fmtPop(x.pop) + " people" : "");
    return "<li><b>" + gEsc(x.n) + "</b>" + tail + "</li>";
}
function citiesHtml(g) {
    var list = cityListFor(g), SHOW = 10;
    if (!list.length) return "";
    cityListCache[g.cc] = list;
    var h = "<h3>Cities</h3><ol class=\"guide-list city-list\">" + list.slice(0, SHOW).map(cityLi).join("") + "</ol>";
    if (list.length > SHOW) {
        h += '<details class="city-more" data-cc="' + gEsc(g.cc) + '"><summary>Show all ' + list.length + ' cities</summary>' +
            '<input type="search" class="city-search" placeholder="Search cities" aria-label="Search cities">' +
            '<ul class="guide-list city-all"></ul><p class="guide-hint city-note"></p></details>';
    }
    return h;
}
(function () {
    var SHOW = 10, MAXR = 250;
    function fill(d, q) {
        var rest = (cityListCache[d.getAttribute("data-cc")] || []).slice(SHOW);
        var nq = gNorm(q || "").trim();
        var m = nq ? rest.filter(function (x) { return gNorm(x.n).indexOf(nq) > -1; }) : rest;
        d.querySelector(".city-all").innerHTML = m.slice(0, MAXR).map(cityLi).join("");
        d.querySelector(".city-note").textContent = m.length > MAXR ? "Showing the first " + MAXR + " of " + m.length + ". Type in the search box to find a city." : (nq && !m.length ? "No city found." : "");
    }
    document.addEventListener("toggle", function (e) {
        var d = e.target;
        if (d && d.classList && d.classList.contains("city-more") && d.open && !d.getAttribute("data-ready")) { d.setAttribute("data-ready", "1"); fill(d, ""); }
    }, true);
    document.addEventListener("input", function (e) {
        var t = e.target;
        if (t && t.classList && t.classList.contains("city-search") && t.closest) fill(t.closest(".city-more"), t.value);
    });
})();
/* Compare accommodation: search links on four booking sites (plain links, no tracking or affiliate codes) */
function compareStayHtml(place) {
    var q = encodeURIComponent(place);
    var sites = [
        ["Airbnb", "https://www.airbnb.com/s/" + q + "/homes"],
        ["Booking.com", "https://www.booking.com/searchresults.html?ss=" + q],
        ["Hostelworld", "https://www.hostelworld.com/s?q=" + q],
        ["Agoda", "https://www.agoda.com/search?textToSearch=" + q]
    ];
    return '<p class="guide-hint">Compare prices and book (opens the website):</p><div class="compare-links">' +
        sites.map(function (s) { return '<a class="compare-btn" href="' + s[1] + '" target="_blank" rel="noopener noreferrer">' + s[0] + "</a>"; }).join("") +
        "</div>";
}
function sleepHtml(g) {
    var S = typeof SLEEP_INFO !== "undefined" ? SLEEP_INFO : null;
    var tier = S && S.tier[g.cc], ty = S && S.types[S.style[g.cc]];
    if (!S || !tier || !ty) return (g.sleep ? sectionP("Sleep", g.sleep) : "<h3>Sleep</h3>") + compareStayHtml(g.n);
    var p = S.prices[tier], tip = S.tip[g.cc] || g.sleep || "";
    return "<h3>Sleep</h3><ul class=\"guide-list sleep-list\">" +
        "<li><b>Budget</b> \u2013 " + gEsc(p.b) + " a night: " + gEsc(ty.b) + ".</li>" +
        "<li><b>Mid-range</b> \u2013 " + gEsc(p.m) + " a night: " + gEsc(ty.m) + ".</li>" +
        "<li><b>Splurge</b> \u2013 " + gEsc(p.s) + " a night: " + gEsc(ty.s) + ".</li></ul>" +
        (tip ? "<p>" + gEsc(tip) + "</p>" : "") +
        '<p class="guide-hint">Rough prices for a double room per night in US dollars (a dorm bed in the budget range). They change with the city and the season, so check before you book. More places to stay: <a href="https://en.wikivoyage.org/wiki/Special:Search?go=Go&search=' + encodeURIComponent(g.n) + '" target="_blank" rel="noopener noreferrer">Wikivoyage</a>.</p>' +
        compareStayHtml(g.n);
}

/* ---------------- Next destination: the 5 nearest countries (data/nearby.js), tap to open that guide ---------------- */
var ccIndexCache = null;
function ccIndex() {
    if (ccIndexCache) return ccIndexCache;
    var idx = {};
    Object.keys(countriesData || {}).forEach(function (key) {
        (countriesData[key] || []).forEach(function (c) { if (c.code && !idx[c.code]) idx[c.code] = { name: c.name, key: key, capital: c.capital }; });
    });
    return (ccIndexCache = idx);
}
function nextDestinationHtml(cc, name) {
    var list = typeof NEARBY !== "undefined" && NEARBY[cc];
    if (!list || !list.length) return "";
    var idx = ccIndex(), borders = dataFor("BORDERS", name) || "";
    var items = list.map(function (code) { return idx[code]; }).filter(Boolean);
    if (!items.length) return "";
    var h = "<h3>Next destination</h3><p class=\"guide-hint\">Five countries close to " + gEsc(name) + ". Tap one to open its travel guide.</p><div class=\"next-grid\">";
    list.forEach(function (code) {
        var x = idx[code]; if (!x) return;
        var tag = borders.indexOf(x.name) > -1 ? "Shares a border" : "Nearby";
        h += '<button type="button" class="next-card" data-next="' + gEsc(x.name) + '" data-cont="' + gEsc(x.key) + '">' +
            '<img class="cp-flag" loading="lazy" src="https://flagcdn.com/w160/' + gEsc(code) + '.png" alt="' + gEsc(x.name) + ' flag">' +
            '<span class="cp-name">' + gEsc(x.name) + '</span><span class="cp-cap">Capital: ' + gEsc(x.capital) + '</span><span class="cp-tag">' + tag + "</span></button>";
    });
    return h + "</div>";
}
document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".next-card") : null;
    if (!b) return;
    var name = b.getAttribute("data-next"), key = b.getAttribute("data-cont");
    if (key && key !== currentContinent) chooseContinent(key, true);
    openCountry(name, true);
});

/* ---------------- Religion: pie chart + legend + short text (data/religion.js) ---------------- */
var REL_GROUPS = [
    ["Christianity", "#2e86de"], ["Islam", "#27ae60"], ["No religion", "#95a5a6"], ["Hinduism", "#f39c12"],
    ["Buddhism", "#f1c40f"], ["Folk and other religions", "#9b59b6"], ["Judaism", "#1abc9c"]
];
function relPct(v) { return v < 0.1 ? "<0.1" : v.toFixed(1); }
function relPie(items, label) {
    var a = -Math.PI / 2, out = "";
    items.forEach(function (it) {
        var f = it.v / 100;
        if (f <= 0) return;
        if (f >= 0.9995) { out += '<circle cx="100" cy="100" r="92" fill="' + it.color + '"/>'; return; }
        var a2 = a + f * 2 * Math.PI;
        out += '<path d="M100 100 L' + (100 + 92 * Math.cos(a)).toFixed(2) + " " + (100 + 92 * Math.sin(a)).toFixed(2) +
            " A92 92 0 " + (f > 0.5 ? 1 : 0) + " 1 " + (100 + 92 * Math.cos(a2)).toFixed(2) + " " + (100 + 92 * Math.sin(a2)).toFixed(2) +
            ' Z" fill="' + it.color + '"/>';
        a = a2;
    });
    return '<svg class="rel-pie" viewBox="0 0 200 200" role="img" aria-label="' + gEsc(label) + '">' + out + "</svg>";
}
function religionHtml(cc, name) {
    var r = typeof RELIGION !== "undefined" && RELIGION[cc];
    if (!r) return "";
    var items = [], sum = 0;
    r.forEach(function (v, i) { if (v > 0) { items.push({ label: REL_GROUPS[i][0], color: REL_GROUPS[i][1], v: v }); sum += v; } });
    if (!items.length) return "";
    if (sum > 100 || (sum > 98.5 && sum < 100)) { items.forEach(function (it) { it.v = it.v * 100 / sum; }); sum = 100; }
    items.sort(function (a, b) { return b.v - a.v; });
    var rest = 100 - sum;
    if (rest >= 1.5) items.push({ label: "Not stated or other", color: "#cfd4d8", v: rest, rest: true });
    var real = items.filter(function (x) { return !x.rest; });
    var top = real[0];
    var txt = top.label === "No religion"
        ? "The largest group in " + name + " is people with no religion (" + relPct(top.v) + "%)."
        : (top.v >= 90 ? "Nearly everyone in " + name + " follows " : "The most common religion in " + name + " is ") + top.label + " (" + relPct(top.v) + "%).";
    var next = real.slice(1).filter(function (x) { return x.v >= 1; }).slice(0, 3);
    if (next.length) {
        txt += " Next come " + next.map(function (x) { return (x.label === "No religion" ? "people with no religion" : x.label) + " (" + relPct(x.v) + "%)"; })
            .join(", ").replace(/, ([^,]*)$/, next.length > 1 ? " and $1" : ", $1") + ".";
    }
    var h = "<h3>Religion</h3>" +
        '<div class="rel-wrap">' + relPie(items, "Religion in " + name) +
        '<div class="rel-side"><p class="rel-cap">Religion in ' + gEsc(name) + " (about 2020)</p><ul class=\"rel-legend\">" +
        items.filter(function (x) { return x.v >= 0.05; }).map(function (x) {
            return '<li><span class="rel-dot" style="background:' + x.color + '"></span>' + gEsc(x.label) + " (" + relPct(x.v) + "%)</li>";
        }).join("") + "</ul></div></div>" +
        "<p>" + gEsc(txt) + " When you visit places of worship, dress modestly, take your shoes off where asked and ask before taking photos.</p>" +
        '<p class="guide-hint">Source: Pew Research Center estimates (about 2020) and national censuses, as collected by Wikipedia.</p>';
    return h;
}

/* ---------------- Cheap flights: pick your country, then compare prices on other websites ---------------- */
function airCode(s) { var m = /\(([A-Z]{3})\)/.exec(s || ""); return m ? m[1] : ""; }
var flyOriginsCache = null;
function flyOrigins() {
    if (flyOriginsCache) return flyOriginsCache;
    var out = [], seen = {};
    Object.keys(countriesData || {}).forEach(function (k) {
        (countriesData[k] || []).forEach(function (c) {
            if (!c.guide || seen[c.name]) return;
            var code = airCode((c.guide.air || [])[0]);
            if (!code) return;
            seen[c.name] = 1; out.push({ name: c.name, cc: c.code, iata: code });
        });
    });
    out.sort(function (a, b) { return a.name < b.name ? -1 : 1; });
    return (flyOriginsCache = out);
}
function flyDefaultOrigin() {
    try { var s = localStorage.getItem("wtg_fly_from"); if (s) return s; } catch (e) {}
    var m = /[-_]([A-Za-z]{2})$/.exec(navigator.language || "");
    if (m) { var cc = m[1].toLowerCase(), o = flyOrigins().filter(function (x) { return x.cc === cc; })[0]; if (o) return o.name; }
    return "";
}
function flyLinksHtml(fromName, fromIata, destName, destIata) {
    if (!fromName) return '<p class="guide-hint">Choose your country above to see the price comparison buttons.</p>';
    if (fromName === destName) return '<p class="guide-hint">You chose the same country. Pick the country you are flying from.</p>';
    var q = encodeURIComponent("Flights from " + fromName + " to " + destName);
    var links = [["Google Flights", "https://www.google.com/travel/flights?q=" + q]];
    if (fromIata && destIata) {
        links.push(["Skyscanner", "https://www.skyscanner.net/transport/flights/" + fromIata.toLowerCase() + "/" + destIata.toLowerCase() + "/"]);
        links.push(["Kayak", "https://www.kayak.com/flights/" + fromIata + "-" + destIata]);
        links.push(["Momondo", "https://www.momondo.com/flight-search/" + fromIata + "-" + destIata]);
    }
    return '<div class="compare-links">' + links.map(function (l) {
        return '<a class="compare-btn" href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + l[0] + "</a>";
    }).join("") + "</div>";
}
function flightsHtml(destName, destIata) {
    var cur = flyDefaultOrigin();
    var opts = '<option value="">Choose your country</option>' + flyOrigins().map(function (o) {
        return '<option value="' + gEsc(o.name) + '" data-iata="' + o.iata + '"' + (o.name === cur ? " selected" : "") + ">" + gEsc(o.name) + "</option>";
    }).join("");
    var from = flyOrigins().filter(function (o) { return o.name === cur; })[0];
    return "<h4>Cheap flights</h4>" +
        '<p class="guide-hint">Compare prices from your country to ' + gEsc(destName) + " (opens the website):</p>" +
        '<div class="fly-box" data-dest="' + gEsc(destName) + '" data-iata="' + gEsc(destIata) + '">' +
        '<label class="fly-label">Fly from <select class="fly-select" aria-label="Country you fly from">' + opts + "</select></label>" +
        '<div class="fly-links">' + flyLinksHtml(from ? from.name : "", from ? from.iata : "", destName, destIata) + "</div></div>";
}
document.addEventListener("change", function (e) {
    var sel = e.target && e.target.classList && e.target.classList.contains("fly-select") ? e.target : null;
    if (!sel) return;
    var box = sel.closest(".fly-box"), opt = sel.options[sel.selectedIndex];
    try { localStorage.setItem("wtg_fly_from", sel.value); } catch (er) {}
    box.querySelector(".fly-links").innerHTML = flyLinksHtml(sel.value, opt ? opt.getAttribute("data-iata") || "" : "", box.getAttribute("data-dest"), box.getAttribute("data-iata"));
});

function guideHtml(c, key) {
    var g = c.guide, label = continentLabels[key];
    var h = '<section class="guide" data-country="' + gEsc(g.n) + '" id="' + slugify(g.n) + '">' +
        '<button class="guide-back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back to ' + gEsc(label) + "</button>" +
        '<h2 class="guide-title">' + gEsc(g.n) + "</h2>" +
        '<div class="guide-top"><img class="flag-img" src="https://flagcdn.com/w320/' + g.cc + '.png" alt="' + gEsc(g.n) + ' flag"><p class="guide-intro">' + gEsc(countrySummary(c, label)) + "</p></div>" + bordersHtml(g.n);
    var regs = g.reg || (typeof GREG !== "undefined" && GREG[g.n]);
    if (regs) {
        h += "<h3>Regions</h3><ul class=\"guide-list region-list\">" + regs.map(function (r) { return "<li><b>" + gEsc(r[0]) + "</b> \u2013 " + gEsc(r[1]) + "</li>"; }).join("") + "</ul>";
    }
    h += citiesHtml(g);
    if (g.o) h += "<h3>Other destinations</h3><ol class=\"guide-list\">" + g.o.map(function (x) { return "<li><b>" + gEsc(x[0]) + "</b> \u2013 " + gEsc(x[1]) + "</li>"; }).join("") + "</ol>";
    h += '<h3>Photos</h3><p class="guide-hint">Tap a photo to open it full size.</p><div class="cp-cities"></div>';
    h += "<h3>Understand</h3><table class=\"guide-facts\">" +
        row("Capital", gEsc(g.cap)) + row("Currency", gEsc(g.cur)) + (typeof TALK !== "undefined" && TALK[g.n] ? "" : row("Languages spoken", gEsc(g.lang))) +
        row("Calling code", gEsc(g.call)) + row("Driving side", gEsc(g.drive)) + row("Best time to visit", gEsc(bestTimeOf(c))) + "</table>";
    h += talkHtml(g.n, g.lang);
    h += religionHtml(g.cc, g.n);
    h += holidaysHtml(g.n);
    h += "<h3>Get in</h3><h4>By plane</h4><ul class=\"guide-list\">" + g.air.map(function (a) { return "<li>" + gEsc(a) + "</li>"; }).join("") + "</ul>" +
        "<h4>By car, bus, train or boat</h4><p>" + gEsc(g.land) + "</p>" +
        '<p class="guide-hint">Check visa rules before you go: <a href="https://visaindex.com" target="_blank" rel="noopener noreferrer">Travel Visa Info</a>.</p>';
    h += flightsHtml(g.n, airCode((g.air || [])[0]));
    h += sectionP("See", g.see) + sectionP("Do", g.dx) + sectionP("Eat and drink", g.eat) + sleepHtml(g) + sectionP("Stay safe", g.safe);
    h += nextDestinationHtml(g.cc, g.n);
    h += '<p class="guide-foot">Short summary only. Always check current government travel advice, health and entry rules before you travel. Destination photos are selected from Unsplash. City lists and distances use GeoNames data (CC BY 4.0).</p></section>';
    return h;
}

function legacyHtml(c, key) {
    var label = continentLabels[key];
    var a1 = (c.attractions[0] || "").split(" \u2013 ")[0], a2 = (c.attractions[1] || c.attractions[0] || "").split(" \u2013 ")[0];
    return '<section class="guide" data-country="' + gEsc(c.name) + '" id="' + slugify(c.name) + '">' +
        '<button class="guide-back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Back to ' + gEsc(label) + "</button>" +
        '<h2 class="guide-title">' + gEsc(c.name) + "</h2>" +
        '<div class="guide-top"><img class="flag-img" src="https://flagcdn.com/w320/' + c.code + '.png" alt="' + gEsc(c.name) + ' flag">' +
        "<p class=\"guide-intro\">" + gEsc(oldSummary(c.name, c.capital, label, c.blurb || "", c.vibe || "scenery and culture", [a1, a2], c.bestTime || "the drier, milder months")) + "</p></div>" + bordersHtml(c.name) +
        "<h3>Top places to visit</h3><ol class=\"guide-list\">" + c.attractions.map(function (a) { return "<li>" + gEsc(a) + "</li>"; }).join("") + "</ol>" +
        (a1 ? "<p class=\"guide-hint\">Highlights: " + gEsc(a1) + (a2 && a2 !== a1 ? " and " + gEsc(a2) : "") + ".</p>" : "") + citiesHtml({ cc: c.code, n: c.name, cap: c.capital, c: [] }) + sleepHtml({ cc: c.code, n: c.name, sleep: "" }) + talkHtml(c.name, "") + religionHtml(c.code, c.name) + holidaysHtml(c.name) + "<h3>Get in</h3>" + flightsHtml(c.name, "") + nextDestinationHtml(c.code, c.name) + "</section>";
}

/* ---------------- destination photos: Pexels / Unsplash ----------------
   Add free API keys below to load relevant, destination-specific photographs.
   Pexels: https://www.pexels.com/api/  |  Unsplash: https://unsplash.com/developers
   Commons is deliberately not used because its broad categories can return unrelated files.
*/
var TRAVEL_PHOTO_KEYS = {
    unsplash: "CvIRtXBvI_MdUDCpEtVaZeZzOGLLZFA9COeb7eK8r_M"
};
var BAD_TITLE = /map|flag|logo|coat|seal|locator|diagram|plan|chart|stamp|banknote|coin|portrait|poster|emblem|signature|passport|\\.svg|\\.png|\\.gif|\\.tif/i;
function cpCacheGet(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
function cpCacheSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
var cpSeenImages = Object.create(null);
var DESTINATION_PHOTO_QUERIES = {
    "Zimbabwe|Victoria Falls": "Victoria Falls waterfall Zambezi Zimbabwe",
    "Zimbabwe|Mutare": "Mutare Zimbabwe Eastern Highlands mountains",
    "Ecuador|Galápagos": "Galapagos Islands Ecuador wildlife coastline",
    "Canada|Toronto": "Toronto skyline waterfront Canada",
    "Argentina|Ushuaia": "Ushuaia Tierra del Fuego Argentina mountains sea lions",
    "Brazil|Foz do Iguaçu": "Iguazu Falls Foz do Iguacu Brazil waterfall"
};
// Hand-picked Unsplash photos for destinations where the location has been verified.
// Keep these curated images ahead of search results to avoid unrelated matches.
var CURATED_UNSPLASH_PHOTOS = {
    "Zimbabwe|Victoria Falls": [
        { id: "photo-1618811308896-d279d72fdf4d", caption: "Victoria Falls — waterfalls on brown rocky cliffs during sunset", source: "https://unsplash.com/photos/waterfalls-on-brown-rocky-mountain-during-sunset-QHH3WH1ZBsk" },
        { id: "photo-1674573606969-0b0403e6fce1", caption: "Victoria Falls — waterfall viewed from a distance", source: "https://unsplash.com/photos/a-view-of-a-waterfall-from-a-distance-nsm-gUKDMeQ" },
        { id: "photo-1759163375433-cb67e640093d", caption: "Victoria Falls — golden sunlight and sunset over the falls", source: "https://unsplash.com/photos/golden-sunlight-illuminates-a-powerful-waterfall-cascading-down-rocks-5cgFvr33iLA" }
    ],
    "Zimbabwe|Harare": [
        { id: "photo-1575285272212-d52e915d01c7", caption: "Harare — city skyline at night", source: "https://unsplash.com/s/photos/harare" },
        { id: "photo-1662831328199-eb872a4ced96", caption: "Harare — skyline and palm trees", source: "https://unsplash.com/photos/a-group-of-palm-trees-OAqjZgcwalk" },
        { id: "photo-1659023646763-a95ae4be77b0", caption: "Harare — city building on a winter day", source: "https://unsplash.com/photos/a-building-with-a-lot-of-windows-uiMVkWV2VVg" }
    ],
    "Zimbabwe|Bulawayo": [
        { id: "photo-1721869717195-7b0322a428a5", caption: "Bulawayo — city centre", source: "https://unsplash.com/s/photos/bulawayo" },
        { id: "photo-1721869717117-c252a344813d", caption: "Bulawayo — downtown buildings", source: "https://unsplash.com/ko/%EC%82%AC%EC%A7%84/%EC%A3%BC%EC%B0%A8%EC%9E%A5-%EC%98%86%EC%97%90-%EC%9E%88%EB%8A%94-%EC%BB%A4%EB%8B%A4%EB%9E%80-%EB%85%B8%EB%9E%80%EC%83%89-%EA%B1%B4%EB%AC%BC-wp9e16TdxBw" },
        { id: "photo-1721402495729-aadf26e9e042", caption: "Bulawayo — street and buildings", source: "https://unsplash.com/ko/%EC%82%AC%EC%A7%84/%EA%B1%B4%EB%AC%BC-%EC%95%9E%EC%97%90-%EC%9E%90%EB%8F%99%EC%B0%A8%EA%B0%80-%EC%A3%BC%EC%B0%A8%EB%90%98%EC%96%B4-%EC%9E%88%EB%8A%94-%EA%B1%B0%EB%A6%AC%EC%9D%98-%EB%AA%A8%EC%8A%B5-MdKSczxB43A" }
    ],
    "Ecuador|Galápagos Islands": [
        { id: "photo-1706957614198-8d2e5f0ed6ea", caption: "Galápagos Islands — sandy beach and blue water", source: "https://unsplash.com/photos/an-island-with-a-sandy-beach-and-blue-water-LJIjXgutX4g" },
        { id: "photo-1709053927514-35877fa158ee", caption: "Galápagos Islands — dramatic coastal rock formation", source: "https://unsplash.com/photos/a-large-rock-formation-in-the-middle-of-a-body-of-water-wfw6J3aFh4A" },
        { id: "photo-1748114736321-e20e4df00f28", caption: "Galápagos wildlife — blue-footed booby", source: "https://unsplash.com/photos/a-blue-footed-booby-stands-on-a-rocky-shore-DMhMHaZYp0s" }
    ],
    "Argentina|Ushuaia": [
        { id: "photo-1652743920719-307f6333be00", caption: "Ushuaia — snow-covered mountain in the distance", source: "https://unsplash.com/photos/a-snow-covered-mountain-is-in-the-distance-rwu8Ohvr25U" },
        { id: "photo-1727876242321-adfd8fc68669", caption: "Ushuaia — Beagle Channel and snowy mountains", source: "https://unsplash.com/photos/a-large-body-of-water-with-mountains-in-the-background-2DUdiqOiim4" },
        { id: "photo-1782333052673-030dbb932bdf", caption: "Ushuaia — sea lions on the rocky shore", source: "https://unsplash.com/photos/sea-lions-resting-on-rocks-with-mountains-in-the-background-QzGZHiUuQoo" }
    ],
    "Brazil|Foz do Iguaçu": [
        { id: "photo-1728181458757-451899ae2c03", caption: "Iguazu Falls — view from a bridge", source: "https://unsplash.com/photos/a-view-of-a-waterfall-from-a-bridge-eAEG9lf3EFs" },
        { id: "photo-1650581090929-107aecc2719d", caption: "Iguazu Falls — waterfall and cliff", source: "https://unsplash.com/photos/a-waterfall-and-a-cliff-4-upWM3Dfrg" },
        { id: "photo-1604626676599-e21a94462216", caption: "Iguazu Falls — waterfalls in the middle of the forest", source: "https://unsplash.com/photos/water-falls-in-the-middle-of-the-forest-PYS7Y4Gwrr0" }
    ]
};
// "Bridgetown and the South Coast" -> "Bridgetown": long area names return 0 results on Unsplash
function cityCore(city) {
    var core = String(city).split(/\s+(?:and|&)\s+|\s*[\/,(\u2013\u2014]\s*|\s+-\s+/i)[0].trim();
    return core || String(city);
}
function photoQuery(country, city) {
    return DESTINATION_PHOTO_QUERIES[country + "|" + city] || (cityCore(city) + " " + country);
}
function photoSource(src, full, caption, source) {
    if (!src || cpSeenImages[full || src]) return null;
    cpSeenImages[full || src] = true;
    return { src: src, full: full || src, caption: caption, source: source };
}
async function pexelsPhotos(query, label) {
    if (!TRAVEL_PHOTO_KEYS.pexels) return [];
    var url = "https://api.pexels.com/v1/search?per_page=12&orientation=landscape&query=" + encodeURIComponent(query);
    var r = await fetch(url, { headers: { Authorization: TRAVEL_PHOTO_KEYS.pexels } });
    if (!r.ok) throw new Error("Pexels API " + r.status);
    var j = await r.json();
    return (j.photos || []).map(function (p) {
        return photoSource(p.src && (p.src.large || p.src.large2x), p.src && (p.src.large2x || p.src.large),
            label + " • Pexels: " + (p.alt || "Travel photograph"), p.url);
    }).filter(Boolean).slice(0, 2);
}
var cpUnsplashProblem = 0; // last Unsplash HTTP problem seen on this page (401, 403, 429...)
function cpBlockedUntil() { try { return Number(localStorage.getItem("cp_unsplash_block") || 0); } catch (e) { return 0; } }
async function unsplashPhotos(query, label, limit, perPage) {
    if (!TRAVEL_PHOTO_KEYS.unsplash) return [];
    if (Date.now() < cpBlockedUntil()) { cpUnsplashProblem = 429; return []; }
    var url = "https://api.unsplash.com/search/photos?per_page=" + (perPage || 12) + "&orientation=landscape&content_filter=high&order_by=relevant&query=" + encodeURIComponent(query);
    var r = await fetch(url, { headers: { Authorization: "Client-ID " + TRAVEL_PHOTO_KEYS.unsplash } });
    if (!r.ok) {
        cpUnsplashProblem = r.status;
        // 403/429 = hourly limit used up: stop calling for 15 minutes so the page does not hammer the API
        if (r.status === 403 || r.status === 429) { try { localStorage.setItem("cp_unsplash_block", String(Date.now() + 15 * 60 * 1000)); } catch (e) {} }
        throw new Error("Unsplash API " + r.status);
    }
    cpUnsplashProblem = 0;
    var j = await r.json();
    return (j.results || []).map(function (p) {
        var by = p.user && p.user.name ? "Photo by " + p.user.name + " on Unsplash" : "Unsplash";
        var link = p.links && p.links.html ? p.links.html + "?utm_source=world_travel_guide&utm_medium=referral" : "";
        return photoSource(p.urls && (p.urls.regular || p.urls.small),
            p.urls && (p.urls.raw ? p.urls.raw + (p.urls.raw.indexOf("?") > -1 ? "&" : "?") + "auto=format&fit=crop&w=1800&q=85" : (p.urls.regular || p.urls.small)),
            label + " \u2022 " + by, link);
    }).filter(Boolean).slice(0, limit || 3);
}
// Photos saved by tools/build-photos.mjs into data/photos.js (no API calls needed)
function bakedPhotos(country, city, label, need) {
    var list = (window.BAKED_PHOTOS && window.BAKED_PHOTOS[country + "|" + city]) || [];
    var out = [];
    list.forEach(function (b) {
        if (out.length >= need || !b || !b.raw) return;
        var url = b.raw + (b.raw.indexOf("?") > -1 ? "&" : "?") + "auto=format&fit=crop&w=1800&q=85";
        var where = b.scope === "country" ? country : label;
        var item = photoSource(url, url, where + " \u2022 " + (b.by ? "Photo by " + b.by + " on Unsplash" : "Unsplash"), b.link || "");
        if (item) out.push(item);
    });
    return out;
}
function cpNoPhotosMessage() {
    if (cpUnsplashProblem === 401) return "Unsplash rejected the Access Key (error 401). Check TRAVEL_PHOTO_KEYS.unsplash in guide.js.";
    if (cpUnsplashProblem === 403 || cpUnsplashProblem === 429) return "The Unsplash hourly limit is used up, so live photos pause for a while. Run tools/build-photos.mjs once to save all photos in the project (see README.txt).";
    if (!TRAVEL_PHOTO_KEYS.unsplash) return "No photos saved for this city yet. Run tools/build-photos.mjs (see README.txt) or add an Unsplash Access Key in guide.js.";
    if (typeof navigator !== "undefined" && navigator.onLine === false) return "You are offline and this city's photos were not saved yet. Open it once while online and it will work offline next time.";
    return "No matching photos found for this city.";
}
async function wikipediaArticlePhoto(title, label) {
    var url = "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
        "&prop=pageimages&piprop=thumbnail|original&pithumbsize=1400&titles=" + encodeURIComponent(title);
    var r = await fetch(url);
    if (!r.ok) throw new Error("Wikipedia API " + r.status);
    var j = await r.json();
    var pages = Object.values((j.query && j.query.pages) || {});
    var page = pages.find(function (x) { return x.thumbnail && x.thumbnail.source; });
    if (!page) return null;
    var src = page.thumbnail.source;
    if (!src || /\.svg(?:$|\?)/i.test(src)) return null;
    return photoSource(page.thumbnail.source, src, label + " • Wikipedia: " + page.title,
        "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_")));
}
var cpCountryPool = Object.create(null); // one shared "Country travel" search per country
async function cityPhotos(country, city) {
    var key = "cp11_unsplash_only_" + country + "|" + city;
    var targetCount = (CURATED_UNSPLASH_PHOTOS[country + "|" + city] || []).length || 3;
    var cached = cpCacheGet(key) || cpCacheGet("cp12_unsplash_only_" + country + "|" + city);
    var cachedOk = cached && cached.length && cached.every(function (p) { return p.src; });
    // photo lists saved by older versions pointed full-screen view at huge originals: use the saved picture instead
    if (cachedOk) cached.forEach(function (p) { if (p.full && p.full !== p.src && /images\.unsplash\.com|pexels\.com|upload\.wikimedia\.org/.test(p.full) && !/[?&]w=1800/.test(p.full)) p.full = p.src; });
    if (cachedOk && (cached.length >= targetCount || navigator.onLine === false)) return cached;
    var label = city + ", " + country, query = photoQuery(country, city), photos = [];
    var curated = CURATED_UNSPLASH_PHOTOS[country + "|" + city] || [];
    curated.forEach(function (p) {
        var url = "https://images.unsplash.com/" + p.id + "?auto=format&fit=crop&w=1800&q=85";
        var item = photoSource(url, url, label + " • Unsplash: " + p.caption, p.source);
        if (item) photos.push(item);
    });
    // Photos saved in data/photos.js (built by tools/build-photos.mjs): no API request needed
    if (photos.length < targetCount) {
        bakedPhotos(country, city, label, targetCount - photos.length).forEach(function (p) { photos.push(p); });
    }
    // Live Unsplash search (last resort: Demo keys allow only 50 requests per hour for the whole site)
    // Ladder: "City Country" -> "City travel" -> one shared pool of country photos (1 request per country)
    if (photos.length < targetCount) {
        var addAll = function (list) {
            list.forEach(function (p) {
                if (photos.length < targetCount && !photos.some(function (x) { return x.src === p.src; })) photos.push(p);
            });
        };
        try {
            addAll(await unsplashPhotos(query, label, targetCount, 12));
            if (photos.length < targetCount && !DESTINATION_PHOTO_QUERIES[country + "|" + city]) {
                var core = cityCore(city);
                if (core.toLowerCase() !== country.toLowerCase()) addAll(await unsplashPhotos(core + " travel", label, targetCount, 12));
            }
            if (photos.length < targetCount) {
                if (!cpCountryPool[country]) cpCountryPool[country] = unsplashPhotos(country + " travel", country, 30, 30).catch(function (e) { delete cpCountryPool[country]; throw e; });
                addAll(await cpCountryPool[country]);
            }
        } catch (e) { console.warn("Unsplash photo search:", e); }
    }
    if (photos.length >= targetCount) cpCacheSet(key, photos);
    // live search failed or came back short: keep showing the photos saved earlier
    if (cachedOk && photos.length < cached.length) return cached;
    return photos.slice(0, targetCount);
}
function lazyCityPhotos(sec, c) {
    var g = c.guide, box = sec.querySelector(".cp-cities");
    var n = g.np || 3;
    g.c.slice(0, n).forEach(function (city) {
        var wrap = document.createElement("div");
        wrap.className = "cp-city";
        wrap.innerHTML = "<h4>" + gEsc(city[0]) + '</h4><div class="cp-imgs"><div class="cp-ph">Loading destination photos...</div></div>';
        box.appendChild(wrap);
        var load = function () {
            cityPhotos(g.n, city[0]).then(function (photos) {
                var holder = wrap.querySelector(".cp-imgs");
                if (!photos.length) {
                    holder.innerHTML = '<div class="cp-ph">' + gEsc(cpNoPhotosMessage()) + '</div>';
                    return;
                }
                holder.innerHTML = "";
                holder.classList.toggle("cp-imgs-3", photos.length >= 3);
                photos.forEach(function (p, i) {
                    var fig = document.createElement("figure"); fig.className = "cp-img";
                    var img = document.createElement("img"); img.loading = "lazy"; img.referrerPolicy = "no-referrer";
                    img.alt = p.caption + " (" + (i + 1) + "/" + photos.length + ")";
                    img.dataset.full = p.full || p.src;
                    img.onerror = function () { this.onerror = null; this.closest("figure").classList.add("cp-img-error"); this.alt = "Photo unavailable"; };
                    img.src = p.src;
                    var cap = document.createElement("figcaption"); cap.textContent = p.caption;
                    fig.appendChild(img); fig.appendChild(cap);
                    if (p.source) {
                        var credit = document.createElement("a"); credit.href = p.source; credit.target = "_blank";
                        credit.rel = "noopener noreferrer"; credit.className = "cp-source"; credit.textContent = "View original photo";
                        fig.appendChild(credit);
                    }
                    holder.appendChild(fig);
                });
            }).catch(function (e) { console.warn("Destination photos:", e); wrap.querySelector(".cp-imgs").innerHTML = '<div class="cp-ph">Could not load destination photos.</div>'; });
        };
        if ("IntersectionObserver" in window) {
            var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "300px" });
            io.observe(wrap);
        } else load();
    });
}

/* ---------------- lightbox: tap a photo to open it full size; swipe to slide; download button; hold 3 s or right-click for the menu ---------------- */
(function () {
    var lb = document.createElement("div");
    lb.id = "lightbox"; lb.className = "lb"; lb.hidden = true;
    lb.innerHTML = '<button class="lb-close" aria-label="Close photo">&times;</button>' +
        '<button class="lb-dl" aria-label="Download photo" title="Download photo"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 3v11.2M12 14.2l-4.4-4.4M12 14.2l4.4-4.4M4.5 17.5v1.8A1.7 1.7 0 0 0 6.2 21h11.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
        '<button class="lb-nav lb-prev" aria-label="Previous photo">&#8592;</button>' +
        '<img class="lb-img" alt="" draggable="false"><div class="lb-cap"></div>' +
        '<button class="lb-nav lb-next" aria-label="Next photo">&#8594;</button>' +
        '<div class="lb-hold"></div>' +
        '<div class="lb-menu" hidden><button type="button" class="lb-menu-dl">Download photo</button><button type="button" class="lb-menu-x">Cancel</button></div>' +
        '<div class="lb-toast" hidden></div>';
    document.body.appendChild(lb);
    var imgEl = lb.querySelector(".lb-img"), capEl = lb.querySelector(".lb-cap");
    var holdBar = lb.querySelector(".lb-hold"), menu = lb.querySelector(".lb-menu"), toastEl = lb.querySelector(".lb-toast");
    var group = [], at = 0, hinted = false;

    /* ----- showing photos (dir: 1 = next, -1 = previous, for the slide animation) ----- */
    function show(i, dir) {
        at = (i + group.length) % group.length;
        var el = group[at];
        var thumb = el.currentSrc || el.src;
        imgEl.onerror = function () { this.onerror = null; if (this.src !== thumb) this.src = thumb; };
        imgEl.src = el.dataset.full || thumb;
        imgEl.alt = el.alt || "";
        capEl.textContent = (el.alt || "") + (group.length > 1 ? "  \u2022  " + (at + 1) + " / " + group.length : "");
        if (dir && imgEl.animate) {
            imgEl.animate([{ transform: "translateX(" + (dir * 70) + "px)", opacity: 0 }, { transform: "translateX(0)", opacity: 1 }], { duration: 240, easing: "ease-out" });
        }
    }
    function open(el) {
        var root = el.closest(".image-gallery, .vf-slider, .cp-cities") || el.parentNode;
        group = Array.prototype.slice.call(root.querySelectorAll("img")).filter(function (x) { return x.src && x.src.indexOf("data:image/svg") !== 0; });
        var i = group.indexOf(el);
        if (i < 0) { group = [el]; i = 0; }
        lb.hidden = false;
        document.body.style.overflow = "hidden";
        if (typeof stopGalleryAutoplay === "function") stopGalleryAutoplay();
        show(i);
        if (!hinted) { hinted = true; toast(group.length > 1 ? "Swipe to change photo. Hold the photo for 3 seconds to download." : "Hold the photo for 3 seconds to download."); }
    }
    function close() {
        cancelHold(); hideMenu();
        lb.hidden = true; imgEl.src = "";
        document.body.style.overflow = "";
        if (typeof startGalleryAutoplay === "function" && document.querySelector(".image-gallery .image-container")) startGalleryAutoplay();
    }

    /* ----- small messages ----- */
    var toastT = null;
    function toast(msg) {
        toastEl.textContent = msg; toastEl.hidden = false;
        clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 3200);
    }

    /* ----- download / save to phone ----- */
    function fileBase() {
        var s = (imgEl.alt || "photo").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-").slice(0, 60);
        return s || "photo";
    }
    function openPicture() {
        var u = imgEl.currentSrc || imgEl.src;
        if (u && u.indexOf("http") === 0) window.open(u, "_blank", "noopener");
        else toast("Could not save this photo.");
    }
    // base = photo name, n = its number in the slider, total = how many photos (e.g. 16 of 47); fixed when the button is pressed
    function saveBlob(blob, base, n, total) {
        var mime = blob.type || "image/jpeg";
        var ext = /png/.test(mime) ? "png" : /webp/.test(mime) ? "webp" : /gif/.test(mime) ? "gif" : "jpg";
        var tag = total > 1 ? "-" + n + "-of-" + total : "";
        var label = total > 1 ? "photo " + n + " of " + total : "photo";
        var name = base + tag + "." + ext;
        if (window.AndroidSaver && typeof window.AndroidSaver.save === "function") {
            // Android app: the app writes the picture into the phone's gallery (Pictures / World Travel Guide)
            var fr = new FileReader();
            fr.onload = function () {
                var ok = false;
                try { ok = window.AndroidSaver.save(String(fr.result).split(",")[1] || "", name, mime); } catch (e) { ok = false; }
                if (ok) toast("Saved " + label + " to your gallery (Pictures / World Travel Guide)."); else { toast("Could not save. Opening the photo instead."); openPicture(); }
            };
            fr.onerror = openPicture;
            fr.readAsDataURL(blob);
            return;
        }
        var a = document.createElement("a");
        a.href = URL.createObjectURL(blob); a.download = name;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
        toast("Downloaded " + label + ".");
    }
    function download() {
        var url = imgEl.currentSrc || imgEl.src;
        if (!url) return;
        var base = fileBase(), n = at + 1, total = group.length; // the photo on screen right now
        toast("Saving photo " + n + (total > 1 ? " of " + total : "") + "...");
        fetch(url, url.indexOf("http") === 0 ? { mode: "cors", credentials: "omit" } : {})
            .then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
            .then(function (b) { saveBlob(b, base, n, total); })
            .catch(openPicture); // could not read it (no internet or blocked): open the picture itself
    }

    /* ----- menu (hold 3 seconds on the photo, or right-click) ----- */
    var menuAt = 0;
    function showMenu(x, y) {
        menu.hidden = false; menuAt = Date.now();
        if (typeof x === "number") {
            menu.className = "lb-menu at-cursor";
            menu.style.left = Math.max(8, Math.min(x, window.innerWidth - 200)) + "px";
            menu.style.top = Math.max(8, Math.min(y, window.innerHeight - 120)) + "px";
        } else {
            menu.className = "lb-menu"; menu.style.left = ""; menu.style.top = "";
        }
    }
    function hideMenu() { menu.hidden = true; }
    menu.querySelector(".lb-menu-dl").addEventListener("click", function (e) { e.stopPropagation(); if (Date.now() - menuAt < 450) return; hideMenu(); download(); });
    menu.querySelector(".lb-menu-x").addEventListener("click", function (e) { e.stopPropagation(); if (Date.now() - menuAt < 450) return; hideMenu(); });
    lb.addEventListener("contextmenu", function (e) {
        if (e.target !== imgEl) return;
        e.preventDefault();
        if (fingerDown) return; // on a phone the 3 second hold opens the menu, not the quick press
        showMenu(e.clientX, e.clientY);
    });

    /* ----- touch: swipe to change photo, hold 3 seconds for the menu ----- */
    var sx = 0, sy = 0, st = 0, fingerDown = false, holdUsed = false, holdT = null, barT = null;
    function cancelHold() {
        clearTimeout(holdT); clearTimeout(barT); holdT = barT = null;
        holdBar.style.transition = "none"; holdBar.style.width = "0"; holdBar.style.opacity = "0";
    }
    function startHold() {
        cancelHold();
        barT = setTimeout(function () {
            holdBar.style.opacity = "1"; void holdBar.offsetWidth;
            holdBar.style.transition = "width 2.6s linear"; holdBar.style.width = "100%";
        }, 400);
        holdT = setTimeout(function () {
            holdUsed = true; cancelHold();
            if (navigator.vibrate) { try { navigator.vibrate(40); } catch (e) {} }
            showMenu();
        }, 3000);
    }
    lb.addEventListener("touchstart", function (e) {
        if (e.target.closest(".lb-menu, .lb-close, .lb-dl, .lb-nav")) return;
        if (e.touches.length !== 1) { cancelHold(); return; }
        fingerDown = true; holdUsed = false;
        var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
        hideMenu();
        if (e.target === imgEl) startHold();
    }, { passive: true });
    lb.addEventListener("touchmove", function (e) {
        var t = e.touches[0];
        if (Math.abs(t.clientX - sx) > 12 || Math.abs(t.clientY - sy) > 12) cancelHold();
    }, { passive: true });
    lb.addEventListener("touchend", function (e) {
        var wasHold = holdUsed;
        cancelHold();
        setTimeout(function () { fingerDown = false; }, 600);
        if (wasHold || !e.changedTouches.length || !st) return;
        var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
        if (group.length > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5 && Date.now() - st < 900) {
            show(at + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
        }
        st = 0;
    }, { passive: true });
    lb.addEventListener("touchcancel", function () { cancelHold(); fingerDown = false; }, { passive: true });

    /* ----- buttons and keys ----- */
    document.addEventListener("click", function (e) {
        var t = e.target;
        if (t.tagName === "IMG" && t.closest(".image-container, .vf-slide, .cp-img") && !t.closest("#lightbox")) { open(t); }
    });
    lb.querySelector(".lb-close").addEventListener("click", close);
    lb.querySelector(".lb-dl").addEventListener("click", function (e) { e.stopPropagation(); download(); });
    lb.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); show(at - 1, -1); });
    lb.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); show(at + 1, 1); });
    lb.addEventListener("click", function (e) {
        if (!menu.hidden && !e.target.closest(".lb-menu")) { hideMenu(); return; }
        if (e.target === lb) close();
    });
    document.addEventListener("keydown", function (e) {
        if (lb.hidden) return;
        if (e.key === "Escape") { if (!menu.hidden) hideMenu(); else close(); }
        else if (e.key === "ArrowLeft") show(at - 1, -1);
        else if (e.key === "ArrowRight") show(at + 1, 1);
    });
})();

// If a guide is open and the user starts searching, go back to the country cards so the filter works.
document.addEventListener("DOMContentLoaded", function () {
    var s = document.getElementById("countrySearch");
    if (s) s.addEventListener("input", function () {
        if (openCountryName && currentContinent) showContinentPage(currentContinent);
    }, true);
});

/* ---------------- world map in the continent picker ---------------- */
document.addEventListener("click", function (e) {
    var g = e.target.closest && e.target.closest(".map-cont");
    if (g) chooseContinent(g.dataset.continent);
});
document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("map-cont")) {
        e.preventDefault();
        chooseContinent(e.target.dataset.continent);
    }
});


/* ---------------- Antarctica ---------------- */
function antarcticaHtml() {
    var site = (typeof ANTARCTICA_SITE_URL !== "undefined") ? ANTARCTICA_SITE_URL : "#";
    return '<section class="guide" data-country="Antarctica" id="Antarctica">' +
    '<h2 class="guide-title">Antarctica</h2>' +
    '<div class="guide-top"><img class="flag-img" src="https://flagcdn.com/w320/aq.png" alt="Antarctica flag"><p class="guide-intro">' +
    "Antarctica is the coldest, windiest and driest continent on Earth, a vast frozen wilderness of ice sheets, mountains, penguins, seals and whales. No one lives here permanently, only scientists and support staff at research stations. It is not like other continents divided into countries: no country owns it, and there is no embassy, no visa and no passport stamp. Instead it is protected by the Antarctic Treaty, an agreement signed by many countries to keep Antarctica peaceful, scientific and free for everyone. You do not need a visa, but you do need permission: you can only visit with an approved tour company or research expedition, and you must follow strict rules to protect the ice, animals and environment." +
    "</p></div>" +
    "<h3>Understand</h3><table class=\"guide-facts\">" +
      row("Capital", "None") + row("Currency", "None; bring US dollars or euros for your ship or tour") +
      row("Languages spoken", "None native; English is used on most tours") + row("Calling code", "+672") +
      row("Best time to visit", "November to March, the Antarctic summer, when the weather is mildest, daylight is almost endless and wildlife is active") + "</table>" +
    continentTalkHtml("Antarctica").replace('class="cp-best"', "") + "<h3>Best time to visit</h3><ul class=\"guide-list\">" +
      "<li><b>November</b> \u2013 pristine snow and sea ice, penguins courting and nesting, the fewest crowds.</li>" +
      "<li><b>December to January</b> \u2013 the warmest weather (around 0 to 5\u00B0C on the Peninsula), nearly 24 hours of daylight and newly hatched penguin chicks. It is the busiest and most expensive period.</li>" +
      "<li><b>February to March</b> \u2013 the best time for whale watching, with larger chicks fledging, more open water for kayaking and fewer visitors.</li>" +
      "<li><b>April to October</b> \u2013 winter, dark and frozen. Tourist ships do not sail; only research stations stay open.</li></ul>" +
    "<h3>Get in</h3><h4>By ship</h4><p>Most Antarctic Peninsula cruises sail from Ushuaia, Argentina, crossing the Drake Passage in about two days each way. This is the roughest part of the trip, but it is also part of the adventure. Some cruises leave from Punta Arenas (Chile), the Falkland Islands or South Georgia. Longer voyages to the Ross Sea and East Antarctica sail on icebreakers from Hobart (Australia), Bluff or Lyttelton (New Zealand) or Cape Town (South Africa) and can take several weeks. Choose an operator that is a member of IAATO, the association of responsible Antarctic tour companies.</p>" +
    "<h4>By plane</h4><p>There are no scheduled commercial flights to Antarctica. Fly-cruise trips fly from Punta Arenas, Chile, to King George Island in the South Shetland Islands and join a ship there, skipping the Drake Passage. Private expeditions to the South Pole and Mount Vinson fly from Punta Arenas to the Union Glacier camp. National research programmes fly scientists from places such as Cape Town, Hobart and Christchurch. Occasional sightseeing flights fly over the ice from Australia. There are no roads, railways or public transport on the continent.</p>" +
    "<h3>See</h3><p>The Lemaire Channel, Paradise Bay, Deception Island, Port Lockroy, Neko Harbour and, on longer trips, South Georgia with its huge king penguin colonies.</p>" +
    "<h3>Do</h3><p>Zodiac cruises among icebergs, kayaking, penguin and seal watching, whale watching, camping overnight on the ice, a polar plunge and photography.</p>" +
    "<h3>Eat and sleep</h3><p>Meals and cabins are on your ship. On fly-in expeditions you stay in tented camps such as Union Glacier.</p>" +
    "<h3>Stay safe</h3><p>Take seasickness tablets for the Drake Passage, dress in warm layers, and buy travel insurance that covers medical evacuation. Follow your guides, keep at least 5 metres from wildlife, never feed animals, clean your boots to avoid carrying seeds or germs and take all rubbish with you.</p>" +
    '<p class="antarctica-more">For more information about Antarctica, please visit my other website.<br><br><a href="' + site + '" target="_blank" rel="noopener noreferrer">Visit my Antarctica website</a></p>' +
    "</section>";
}
