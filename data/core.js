/* Loaded first: empty container that data/*.js fill, plus the builder used by home.js */
var GUIDES = {};
function buildCountriesData(legacy) {
    var out = {};
    var known = {};
    var oldByName = {};
    Object.keys(legacy).forEach(function (k) { legacy[k].forEach(function (c) { oldByName[c.name] = c; }); });
    oldByName["Czechia"] = oldByName["Czech Republic"];
    Object.keys(GUIDES).forEach(function (k) {
        out[k] = GUIDES[k].map(function (g) {
            known[g.n] = true;
            return { name: g.n, capital: g.cap, code: g.cc, region: g.r, guide: g, attractions: [], old: oldByName[g.n] || null };
        });
    });
    // Territories from the old list that are not countries (Puerto Rico, Aruba, Guam...)
    Object.keys(legacy).forEach(function (k) {
        legacy[k].forEach(function (c) {
            if (known[c.name] || c.name === "Czech Republic") return;
            var copy = Object.assign({}, c, { region: "Territories and dependencies" });
            (out[k] = out[k] || []).push(copy);
        });
    });
    return out;
}
