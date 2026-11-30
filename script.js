// ============================================================
// 0. Réglages communs (mêmes couleurs que style.css)
// ============================================================
const C = { bleu: "#2f5a7a", bleuClair: "#6a8fae", orange: "#d9562b", gris: "#7a7a73", encre: "#2b2b29" };
// Remplissages « crayon » : hachures définies dans index.html (angles différents par couleur)
const HACHURE = { bleu: "url(#h-bleu)", orange: "url(#h-orange)", clair: "url(#h-clair)", gris: "url(#h-gris)" };
const COUL = { bleu: C.bleu, orange: C.orange, clair: C.bleuClair, gris: C.gris };
// Habille une forme : hachures + contour de crayon (contour masqué au départ pour les barres qui vont grandir)
function crayonner(sel, cle, epaisseur, visible) {
  return sel.attr("fill", HACHURE[cle]).attr("stroke", COUL[cle]).attr("stroke-width", epaisseur || 1.5)
    .attr("stroke-opacity", visible ? 1 : 0).classed("trait-crayon", true);
}
const reduit = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const dur = reduit ? 0 : 700;

const fr0 = v => v.toLocaleString("fr-FR");
const fr1 = v => v.toLocaleString("fr-FR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signe = v => (v < 0 ? "−" : "+") + fr1(Math.abs(v)) + " %";

// Découpe un texte en lignes de max n caractères (légendes SVG)
function ecrire(parent, x, y, texte, max, classe, interligne) {
  const mots = texte.split(" "), lignes = [];
  let cur = "";
  mots.forEach(m => {
    if ((cur + " " + m).trim().length > max) { if (cur) lignes.push(cur); cur = m; }
    else cur = (cur + " " + m).trim();
  });
  if (cur) lignes.push(cur);
  const t = parent.append("text").attr("class", classe).attr("x", x).attr("y", y).attr("text-anchor", "middle");
  lignes.forEach((l, i) => t.append("tspan").attr("x", x).attr("dy", i ? (interligne || 12) : 0).text(l));
  return t;
}

// ============================================================
// 1. Fiches d'identité (même gabarit partout)
// ============================================================
function ficheHtml(p) {
  const etiq = p.etiquette ? `<span class="fiche-etiquette">${p.etiquette}</span>` : "";
  const champs = p.champs.map(([k, v, badge]) =>
    `<dt data-champ="${k}">${k}</dt><dd data-champ="${k}">${v}${badge ? ` <span class="badge">${badge}</span>` : ""}</dd>`).join("");
  return `<div class="fiche fiche--${p.type}" data-who="${p.id}">
    <div class="fiche-tete"><span class="pastille">${p.initiale}</span>
      <span class="fiche-id">${etiq}<span class="fiche-nom">${p.nom}</span></span></div>
    <dl>${champs}</dl></div>`;
}
// Version compacte : identité + 2 premiers champs (rappel quand la même personne reparle)
function bandeauHtml(p) {
  const champs = p.champs.slice(0, 2).map(([k, v]) => `<span><b>${k} :</b> ${v}</span>`).join("");
  return `<div class="bandeau"><span class="pastille pastille--${p.type}">${p.initiale}</span>
    <span class="bandeau-id">${p.etiquette ? `<span class="fiche-etiquette">${p.etiquette}</span>` : ""}<span class="fiche-nom">${p.nom}</span></span>
    <span class="bandeau-champs">${champs}</span></div>`;
}

const elTrio = document.querySelector("#trio");
const elFicheUnique = document.querySelector("#fiche-unique");
elTrio.innerHTML = ["nathalie", "valentine", "gautier"].map(id => ficheHtml(personnes[id])).join("");

// Fiches côté texte : placées dans l'étape de la personne qui parle
document.querySelectorAll(".fiche-inline").forEach(el => {
  const p = personnes[el.dataset.personne];
  el.innerHTML = el.dataset.mode === "pleine" ? ficheHtml(p) : bandeauHtml(p);
});

function focusTrio(qui) {
  elTrio.classList.toggle("solo", !!qui);
  elTrio.querySelectorAll(".fiche").forEach(c => {
    const actif = !qui || c.dataset.who === qui;
    c.classList.toggle("masque", !actif);
    c.classList.toggle("focus", !!qui && actif);
  });
}
// Surbrillance d'un champ de fiche quand on survole la valeur dans le texte
const gFiches = {
  surligner(k) {
    const [qui, champ] = k.split("|");
    this.reset();
    elTrio.querySelectorAll(`.fiche[data-who="${qui}"] [data-champ="${champ}"]`).forEach(n => n.classList.add("surligne-champ"));
  },
  reset() { elTrio.querySelectorAll(".surligne-champ").forEach(n => n.classList.remove("surligne-champ")); }
};

// ============================================================
// 2. Zones visuelles + transitions
// ============================================================
const zones = {
  trio: document.querySelector("#v-trio"), fiche: document.querySelector("#v-fiche"),
  depart: document.querySelector("#v-depart"), stagiaires: document.querySelector("#v-stagiaires"),
  academies: document.querySelector("#v-academies"), anciennete: document.querySelector("#v-anciennete"),
  waffle: document.querySelector("#v-waffle"), bulles: document.querySelector("#v-bulles")
};
const badgeZoom = document.querySelector("#badge-zoom");
let animations = [], minuteurs = [];

function annulerTransitions() {
  animations.forEach(a => a.cancel()); animations = [];
  minuteurs.forEach(clearTimeout); minuteurs = [];
  Object.values(zones).forEach(z => { z.classList.remove("sortant"); z.style.transformOrigin = ""; });
  badgeZoom.hidden = true;
}
function montrer(nom) {
  annulerTransitions();
  Object.entries(zones).forEach(([k, el]) => el.classList.toggle("visible", k === nom));
}

// ============================================================
// 3. Graphique 1 : départs volontaires (simple, puis empilé)
// ============================================================
const gDepart = (function () {
  const m = { haut: 24, droite: 10, bas: 50, gauche: 48 };
  const W = 720, H = 440, wI = W - m.gauche - m.droite, hI = H - m.haut - m.bas;
  const svg = d3.select("#chart-depart").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img").attr("aria-label", "Histogramme des départs volontaires d’enseignants, 2008-2009 à 2022-2023");
  const g = svg.append("g").attr("transform", `translate(${m.gauche},${m.haut})`);
  const x = d3.scaleBand().domain(departs.map(d => d.annee)).range([0, wI]).padding(0.2);
  const y = d3.scaleLinear().domain([0, 3000]).range([hI, 0]);

  g.append("g").attr("class", "axe").attr("transform", `translate(0,${hI})`).call(d3.axisBottom(x))
    .selectAll("text").attr("transform", "rotate(-45)").style("text-anchor", "end");
  g.append("g").attr("class", "axe").call(d3.axisLeft(y).ticks(6).tickFormat(fr0));

  const base = g.selectAll(".base").data(departs).join("rect").attr("class", "base").call(crayonner, "bleu")
    .attr("x", d => x(d.annee)).attr("width", x.bandwidth()).attr("y", hI).attr("height", 0);
  const haut = g.selectAll(".haut").data(departs).join("rect").attr("class", "haut").call(crayonner, "orange")
    .attr("x", d => x(d.annee)).attr("width", x.bandwidth()).attr("y", hI).attr("height", 0);
  const etiq = g.selectAll(".etiquette").data(departs).join("text").attr("class", "etiquette")
    .attr("x", d => x(d.annee) + x.bandwidth() / 2).attr("y", hI).attr("opacity", 0).text(d => fr0(d.total));
  const titre = document.querySelector("#titre-depart"), note = document.querySelector("#note-depart");

  return {
    total() {
      titre.textContent = "Les départs volontaires d’enseignants ont été multipliés par plus de 6 entre 2008-2009 et 2022-2023";
      note.textContent = "";
      base.transition().duration(dur).attr("y", d => y(d.total)).attr("height", d => hI - y(d.total)).attr("stroke-opacity", 1);
      haut.transition().duration(dur).attr("y", d => y(d.total)).attr("height", 0).attr("stroke-opacity", 0);
      etiq.transition().duration(dur).attr("y", d => y(d.total) - 6).attr("opacity", 1);
    },
    split() {
      titre.textContent = "Départs volontaires : démissions (bleu) et ruptures conventionnelles (orange)";
      note.textContent = "Dans le fichier, les ruptures conventionnelles apparaissent à partir de 2019-2020 (0 auparavant). Ces chiffres décrivent une évolution, ils n’en donnent pas la cause.";
      base.transition().duration(dur).attr("y", d => y(d.demissions)).attr("height", d => hI - y(d.demissions)).attr("stroke-opacity", 1);
      haut.transition().duration(dur).attr("y", d => y(d.total)).attr("height", d => y(d.demissions) - y(d.total)).attr("stroke-opacity", d => d.ruptures > 0 ? 1 : 0);
      etiq.transition().duration(dur).attr("y", d => y(d.total) - 6).attr("opacity", 1);
    },
    // Survol d'un chiffre du texte : la barre correspondante ressort
    surligner(annee) {
      base.classed("estompe", d => d.annee !== annee).classed("surligne", d => d.annee === annee);
      haut.classed("estompe", d => d.annee !== annee);
      etiq.classed("estompe", d => d.annee !== annee).classed("etiquette-forte", d => d.annee === annee);
    },
    reset() {
      [base, haut, etiq].forEach(s => s.classed("estompe", false));
      base.classed("surligne", false); etiq.classed("etiquette-forte", false);
    }
  };
})();

// ============================================================
// 4. Graphique 2 : stagiaires (barres + courbe du taux)
// ============================================================
const gStag = (function () {
  const m = { haut: 22, droite: 14, bas: 58, gauche: 56 };
  const W = 720, hB = 220, ecart = 40, hL = 120;
  const H = m.haut + hB + ecart + hL + m.bas, wI = W - m.gauche - m.droite;
  const svg = d3.select("#chart-stagiaires").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img").attr("aria-label", "Démissions de stagiaires du second degré : effectifs et taux pour 1 000 stagiaires, 2008-2009 à 2024-2025");
  const x = d3.scaleBand().domain(stagiaires.map(d => d.annee)).range([0, wI]).padding(0.2);
  const yB = d3.scaleLinear().domain([0, 400]).range([hB, 0]);
  const yL = d3.scaleLinear().domain([0, 40]).range([hL, 0]);
  const gB = svg.append("g").attr("transform", `translate(${m.gauche},${m.haut})`);
  const gL = svg.append("g").attr("transform", `translate(${m.gauche},${m.haut + hB + ecart})`);

  gB.append("g").attr("class", "axe").call(d3.axisLeft(yB).ticks(4).tickFormat(fr0));
  gL.append("g").attr("class", "axe").call(d3.axisLeft(yL).ticks(4));
  gL.append("g").attr("class", "axe").attr("transform", `translate(0,${hL})`).call(d3.axisBottom(x))
    .selectAll("text").attr("transform", "rotate(-45)").style("text-anchor", "end");
  svg.append("text").attr("class", "titre-axe").attr("text-anchor", "middle")
    .attr("transform", `translate(12,${m.haut + hB / 2}) rotate(-90)`).text("Démissions de stagiaires");
  svg.append("text").attr("class", "titre-axe").attr("text-anchor", "middle")
    .attr("transform", `translate(12,${m.haut + hB + ecart + hL / 2}) rotate(-90)`).text("Pour 1 000 stagiaires");

  const bars = gB.selectAll("rect").data(stagiaires).join("rect")
    .attr("x", d => x(d.annee)).attr("width", x.bandwidth()).call(crayonner, "orange")
    .attr("fill-opacity", d => d.confirme ? 1 : 0.45)
    .attr("stroke-dasharray", d => d.confirme ? null : "3,2").attr("y", hB).attr("height", 0);
  const barLab = gB.selectAll("text.etiquette").data(stagiaires).join("text").attr("class", "etiquette")
    .attr("x", d => x(d.annee) + x.bandwidth() / 2).attr("y", hB).attr("opacity", 0).text(d => fr0(d.demissions));
  const cx = d => x(d.annee) + x.bandwidth() / 2;
  const trace = gL.append("path").datum(stagiaires).attr("d", d3.line().x(cx).y(d => yL(d.taux)))
    .attr("fill", "none").attr("stroke", C.bleu).attr("stroke-width", 2).classed("trait-crayon", true);
  const pts = gL.selectAll("circle").data(stagiaires).join("circle").attr("cx", cx).attr("cy", d => yL(d.taux))
    .attr("r", 3.5).attr("stroke", C.bleu).attr("stroke-width", 2).attr("fill", d => d.confirme ? C.bleu : "#fff").attr("opacity", 0);
  const ptLab = gL.selectAll("text.etiquette").data(stagiaires).join("text").attr("class", "etiquette")
    .attr("x", cx).attr("y", d => yL(d.taux) - 8).attr("opacity", 0).text(d => fr1(d.taux));

  return {
    afficher() {
      bars.interrupt().attr("y", hB).attr("height", 0).attr("stroke-opacity", 0);
      barLab.interrupt().attr("y", hB).attr("opacity", 0);
      bars.transition().duration(dur).attr("y", d => yB(d.demissions)).attr("height", d => hB - yB(d.demissions)).attr("stroke-opacity", 1);
      barLab.transition().duration(dur).attr("y", d => yB(d.demissions) - 5).attr("opacity", 1);
      const L = trace.node().getTotalLength();
      trace.interrupt().attr("stroke-dasharray", L).attr("stroke-dashoffset", L)
        .transition().delay(dur * 0.6).duration(dur * 1.5).ease(d3.easeLinear).attr("stroke-dashoffset", 0);
      pts.interrupt().attr("opacity", 0).transition().delay(dur * 1.4).duration(dur / 2).attr("opacity", 1);
      ptLab.interrupt().attr("opacity", 0).transition().delay(dur * 1.4).duration(dur / 2).attr("opacity", 1);
    }
  };
})();

// ============================================================
// 5. Graphique 3 : académies
// ============================================================
const gAcad = (function () {
  const W = 720, H = 310;
  const svg = d3.select("#chart-academies").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img").attr("aria-label", "Solde entre académies et part de nouveaux fonctionnaires pour Créteil, Versailles, Grenoble, Rennes et Bordeaux");
  const noms = academies.map(d => d.nom);
  const y = d3.scaleBand().domain(noms).range([64, 254]).padding(0.28);
  const xA = d3.scaleLinear().domain([-6, 2.5]).range([110, 360]);
  const xB = d3.scaleLinear().domain([0, 28]).range([450, 700]);

  const cats = svg.append("g").selectAll("text").data(noms).join("text").attr("class", "cat")
    .attr("x", 100).attr("y", d => y(d) + y.bandwidth() / 2 + 4).text(d => d);

  const gA = svg.append("g");
  gA.append("text").attr("class", "titre-panneau").attr("x", 110).attr("y", 34).text("Solde départs-arrivées (%)");
  gA.append("line").attr("x1", xA(0)).attr("x2", xA(0)).attr("y1", 56).attr("y2", 262).attr("stroke", "#9aa5ad");
  const barsA = gA.selectAll("rect").data(academies).join("rect").attr("y", d => y(d.nom)).attr("height", y.bandwidth())
    .attr("fill", d => d.solde < 0 ? HACHURE.orange : HACHURE.bleu).attr("stroke", d => d.solde < 0 ? C.orange : C.bleu).attr("stroke-width", 1.5).attr("stroke-opacity", 0).classed("trait-crayon", true).attr("x", xA(0)).attr("width", 0);
  const labA = gA.selectAll("text.etiquette").data(academies).join("text").attr("class", "etiquette")
    .attr("y", d => y(d.nom) + y.bandwidth() / 2 + 4).attr("opacity", 0)
    .style("text-anchor", d => d.solde < 0 ? "end" : "start")
    .attr("x", d => d.solde < 0 ? xA(d.solde) - 5 : xA(d.solde) + 5).text(d => signe(d.solde));

  const gB = svg.append("g").attr("opacity", 0);
  gB.append("text").attr("class", "titre-panneau").attr("x", 450).attr("y", 34).text("Nouveaux fonctionnaires (%)");
  gB.append("line").attr("x1", xB(0)).attr("x2", xB(0)).attr("y1", 56).attr("y2", 262).attr("stroke", "#9aa5ad");
  const barsB = gB.selectAll("rect").data(academies).join("rect").attr("x", xB(0)).attr("y", d => y(d.nom))
    .attr("height", y.bandwidth()).call(crayonner, "clair").attr("width", 0);
  const labB = gB.selectAll("text.etiquette").data(academies).join("text").attr("class", "etiquette")
    .style("text-anchor", "start").attr("y", d => y(d.nom) + y.bandwidth() / 2 + 4)
    .attr("x", d => xB(d.nouveaux) + 5).attr("opacity", 0).text(d => fr1(d.nouveaux) + " %");
  gB.append("line").attr("x1", xB(franceNouveaux)).attr("x2", xB(franceNouveaux)).attr("y1", 56).attr("y2", 262)
    .attr("stroke", C.orange).attr("stroke-dasharray", "4,3");
  gB.append("text").attr("class", "etiquette").attr("x", xB(franceNouveaux)).attr("y", 282)
    .text("France entière : " + fr1(franceNouveaux) + " %");

  return {
    complet() {
      gA.interrupt().attr("opacity", 1);
      barsA.interrupt().attr("x", xA(0)).attr("width", 0).attr("stroke-opacity", 0);
      labA.interrupt().attr("opacity", 0);
      barsA.transition().duration(dur).attr("x", d => d.solde < 0 ? xA(d.solde) : xA(0)).attr("width", d => Math.abs(xA(d.solde) - xA(0))).attr("stroke-opacity", 1);
      labA.transition().delay(dur * 0.5).duration(dur / 2).attr("opacity", 1);
      gB.interrupt().attr("opacity", 0).transition().delay(dur * 1.3).duration(dur / 2).attr("opacity", 1);
      barsB.interrupt().attr("width", 0).attr("stroke-opacity", 0).transition().delay(dur * 1.3).duration(dur).attr("width", d => xB(d.nouveaux) - xB(0)).attr("stroke-opacity", 1);
      labB.interrupt().attr("opacity", 0).transition().delay(dur * 1.8).duration(dur / 2).attr("opacity", 1);
    },
    surligner(nom) {
      cats.classed("estompe", d => d !== nom);
      [barsA, labA, barsB, labB].forEach(s => s.classed("estompe", d => d.nom !== nom));
      barsA.classed("surligne", d => d.nom === nom); barsB.classed("surligne", d => d.nom === nom);
    },
    reset() {
      cats.classed("estompe", false);
      [barsA, labA, barsB, labB].forEach(s => s.classed("estompe", false));
      barsA.classed("surligne", false); barsB.classed("surligne", false);
    }
  };
})();

// ============================================================
// 6. Graphique 4 : départs selon l'ancienneté (deux courbes)
// ============================================================
const gAnc = (function () {
  const m = { haut: 34, droite: 20, bas: 56, gauche: 52 };
  const W = 720, H = 400, wI = W - m.gauche - m.droite, hI = H - m.haut - m.bas;
  const svg = d3.select("#chart-anciennete").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img").attr("aria-label", "Départs volontaires par ancienneté : titulaires de 5 ans et plus, et stagiaires et titulaires de moins de 5 ans, 2008-2009 à 2023-2024");
  const g = svg.append("g").attr("transform", `translate(${m.gauche},${m.haut})`);
  const x = d3.scalePoint().domain(anciennete.map(d => d.annee)).range([0, wI]);
  const y = d3.scaleLinear().domain([0, 1600]).range([hI, 0]);
  g.append("g").attr("class", "axe").attr("transform", `translate(0,${hI})`).call(d3.axisBottom(x))
    .selectAll("text").attr("transform", "rotate(-45)").style("text-anchor", "end");
  g.append("g").attr("class", "axe").call(d3.axisLeft(y).ticks(8).tickFormat(fr0));
  svg.append("text").attr("class", "titre-axe").attr("text-anchor", "middle")
    .attr("transform", `translate(12,${m.haut + hI / 2}) rotate(-90)`).text("Nombre de départs volontaires");

  const series = [
    { nom: "Titulaires de 5 ans et plus", couleur: C.bleu, tiret: null, val: d => d.tit5plus },
    { nom: "Stagiaires et titulaires de moins de 5 ans", couleur: C.orange, tiret: "6,4", val: d => d.jeunes }
  ];
  series.forEach((s, i) => {
    const lx = m.gauche + i * 230, ly = 10;
    svg.append("line").attr("x1", lx).attr("x2", lx + 26).attr("y1", ly).attr("y2", ly)
      .attr("stroke", s.couleur).attr("stroke-width", 2).attr("stroke-dasharray", s.tiret);
    svg.append("text").attr("class", "legende-svg").attr("x", lx + 32).attr("y", ly + 4).text(s.nom);
  });

  // Bande de surbrillance (derrière les courbes) : sert au zoom et au survol d'une année dans le texte
  const bande = g.append("rect").attr("y", 0).attr("height", hI).attr("width", 34).attr("rx", 4)
    .attr("fill", C.orange).attr("opacity", 0).style("pointer-events", "none");

  const objets = series.map(s => {
    const ligne = d3.line().x(d => x(d.annee)).y(d => y(s.val(d)));
    const path = g.append("path").datum(anciennete).attr("d", ligne).attr("fill", "none")
      .attr("stroke", s.couleur).attr("stroke-width", 2.2).attr("stroke-dasharray", s.tiret).classed("trait-crayon", true);
    const pts = g.selectAll(null).data(anciennete).join("circle").attr("cx", d => x(d.annee)).attr("cy", d => y(s.val(d)))
      .attr("r", 3.2).attr("fill", s.couleur).attr("opacity", 0);
    const dernier = anciennete[anciennete.length - 1];
    const fin = g.append("text").attr("class", "etiquette").attr("x", x(dernier.annee)).attr("y", y(s.val(dernier)) - 9)
      .style("text-anchor", "end").attr("opacity", 0).text(fr0(s.val(dernier)));
    return { path, pts, fin, tiret: s.tiret };
  });
  const anneaux = series.map(() => g.append("circle").attr("r", 8).attr("fill", "none").attr("stroke", C.encre)
    .attr("stroke-width", 2).attr("opacity", 0).style("pointer-events", "none"));

  return {
    afficher(instantane) {
      objets.forEach((o, i) => {
        if (instantane) {
          o.path.interrupt().attr("opacity", 1).attr("stroke-dasharray", o.tiret).attr("stroke-dashoffset", 0);
          o.pts.interrupt().attr("opacity", 1); o.fin.interrupt().attr("opacity", 1);
          return;
        }
        const L = o.path.node().getTotalLength();
        if (o.tiret) { o.path.interrupt().attr("opacity", 0).transition().delay(i * dur * 0.4).duration(dur * 1.5).attr("opacity", 1); }
        else { o.path.interrupt().attr("opacity", 1).attr("stroke-dasharray", L).attr("stroke-dashoffset", L)
          .transition().duration(dur * 1.8).ease(d3.easeLinear).attr("stroke-dashoffset", 0); }
        o.pts.interrupt().attr("opacity", 0).transition().delay(dur * 1.6).duration(dur / 2).attr("opacity", 1);
        o.fin.interrupt().attr("opacity", 0).transition().delay(dur * 1.9).duration(dur / 2).attr("opacity", 1);
      });
    },
    surligner(annee) {
      const d = anciennete.find(q => q.annee === annee);
      bande.attr("x", x(annee) - 17).attr("opacity", 0.16);
      anneaux[0].attr("cx", x(annee)).attr("cy", y(d.tit5plus)).attr("opacity", 1);
      anneaux[1].attr("cx", x(annee)).attr("cy", y(d.jeunes)).attr("opacity", 1);
    },
    reset() { bande.attr("opacity", 0); anneaux.forEach(a => a.attr("opacity", 0)); },
    noeudBande() { return bande.node(); }
  };
})();

// ============================================================
// 7. Graphique 5 : pictogramme 100 cases (zoom sur 2023-2024)
// ============================================================
const gWaffle = (function () {
  const W = 720, H = 330;
  const svg = d3.select("#chart-waffle").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "img").attr("aria-label", "Sur 100 départs volontaires en 2023-2024 : 59 de titulaires de 5 ans et plus, 22 de stagiaires, 19 de titulaires de moins de 5 ans");
  const r = repartition2324;
  const n1 = Math.round(r.tit5plus), n2 = Math.round(r.stag), n3 = Math.round(r.tit5moins);
  const cases = d3.range(100).map(i => ({ i, type: i < n1 ? "tit5plus" : i < n1 + n2 ? "stag" : "tit5moins" }));
  const pas = 30, taille = 25, x0 = 20, y0 = 20;
  const px = d => x0 + (d.i % 10) * pas, py = d => y0 + Math.floor(d.i / 10) * pas;

  const gc = svg.append("g");
  const items = cases.map(d => {
    if (d.type === "tit5plus") {
      return gc.append("rect").datum(d).attr("x", px(d)).attr("y", py(d)).attr("width", taille).attr("height", taille).attr("rx", 3).call(crayonner, "bleu", 1.4, true);
    }
    return gc.append("circle").datum(d).attr("cx", px(d) + taille / 2).attr("cy", py(d) + taille / 2).attr("r", taille / 2 - 1)
      .attr("fill", d.type === "stag" ? HACHURE.orange : "none").attr("stroke", C.orange).attr("stroke-width", 1.6).classed("trait-crayon", true);
  });
  items.forEach(s => s.attr("opacity", 0));

  const xt = 350;
  const texte = svg.append("g").attr("opacity", 0);
  texte.append("rect").attr("x", xt).attr("y", 30).attr("width", 18).attr("height", 18).attr("rx", 3).call(crayonner, "bleu", 1.2, true);
  texte.append("text").attr("class", "gros-chiffre").attr("x", xt + 30).attr("y", 52).attr("fill", C.encre).text(n1 + " %");
  texte.append("text").attr("class", "petit-texte").attr("x", xt + 30).attr("y", 72).text("titulaires avec 5 ans ou plus");
  texte.append("line").attr("x1", xt).attr("x2", xt).attr("y1", 100).attr("y2", 270).attr("stroke", C.orange).attr("stroke-width", 2);
  texte.append("text").attr("class", "legende-svg").attr("x", xt + 14).attr("y", 118).text((n2 + n3) + " % de jeunes profs, dont :");
  texte.append("circle").attr("cx", xt + 23).attr("cy", 150).attr("r", 8).attr("fill", HACHURE.orange).attr("stroke", C.orange).attr("stroke-width", 1.4);
  texte.append("text").attr("class", "moyen-chiffre").attr("x", xt + 40).attr("y", 160).attr("fill", C.encre).text(n2 + " %");
  texte.append("text").attr("class", "petit-texte").attr("x", xt + 40).attr("y", 180).text("stagiaires");
  texte.append("circle").attr("cx", xt + 23).attr("cy", 214).attr("r", 8).attr("fill", "none").attr("stroke", C.orange).attr("stroke-width", 1.6);
  texte.append("text").attr("class", "moyen-chiffre").attr("x", xt + 40).attr("y", 224).attr("fill", C.encre).text(n3 + " %");
  texte.append("text").attr("class", "petit-texte").attr("x", xt + 40).attr("y", 244).text("titulaires de moins de 5 ans");

  return {
    preparer() { items.forEach(s => s.interrupt().attr("opacity", 0)); texte.interrupt().attr("opacity", 0); },
    afficher(retard) {
      const r0 = retard || 0;
      items.forEach(s => s.interrupt().attr("opacity", 0));
      items.forEach((s, i) => s.transition().delay(r0 + i * (reduit ? 0 : 14)).duration(reduit ? 0 : 200).attr("opacity", 1));
      texte.interrupt().attr("opacity", 0).transition().delay(r0 + (reduit ? 0 : 900)).duration(dur).attr("opacity", 1);
    },
    surligner(type) { items.forEach(s => s.classed("estompe", s.datum().type !== type)); },
    reset() { items.forEach(s => s.classed("estompe", false)); }
  };
})();

// ============================================================
// 8. Graphique 6 : bulles des promesses salariales
//    Survol d'une bulle : citation exacte de la page IFRAP
// ============================================================
const gBulles = (function () {
  const W = 720, H = 450;
  const svg = d3.select("#chart-bulles").append("svg").attr("viewBox", `0 0 ${W} ${H}`)
    .attr("role", "group").attr("aria-label", "Promesses salariales des candidats : pourcentages, montants en euros, revalorisation sans chiffre");
  const panneaux = [
    { x: 0,   w: 372, titre: "Hausse chiffrée en pourcentage", sous: "Surface proportionnelle à la hausse annoncée" },
    { x: 382, w: 210, titre: "Hausse en euros nets par mois", sous: "Surface proportionnelle au montant" },
    { x: 602, w: 118, titre: "Revalorisation, sans chiffre", sous: "" }
  ];
  panneaux.forEach(p => {
    svg.append("rect").attr("class", "panneau-fond").attr("x", p.x).attr("y", 0).attr("width", p.w).attr("height", H).attr("rx", 10);
    ecrire(svg, p.x + p.w / 2, 26, p.titre, p.w > 150 ? 32 : 16, "titre-panneau", 14);
    if (p.sous) ecrire(svg, p.x + p.w / 2, 46, p.sous, p.w > 300 ? 60 : 34, "petit-texte", 11);
  });
  const rPct = d3.scaleSqrt().domain([0, 20]).range([0, 44]);
  const rEur = d3.scaleSqrt().domain([0, 500]).range([0, 46]);

  const detail = document.querySelector("#detail-candidat");
  let survole = null, epingle = null;
  const interactifs = [];

  function montrerDetail(cle) {
    detail.classList.toggle("vide", !cle);       // sans bulle survolée : panneau invisible (l'espace reste réservé, la page ne saute pas)
    if (!cle) { detail.innerHTML = ""; return; }
    const p = programmes[cle];
    const texte = p.citation ? `<em class="citation">“${p.proposition}”</em>` : p.proposition;
    detail.innerHTML = `<strong>${p.complet}</strong><p>${p.libelle} : ${texte}</p>`;
  }
  function majSelection() {
    const actif = survole || epingle;
    interactifs.forEach(o => o.g.classed("estompe", !!actif && o.cle !== actif));
    montrerDetail(actif);
  }
  function nouveauGroupe(cle) {
    const g = svg.append("g").attr("class", "bulle-groupe").attr("opacity", 0);
    const bascule = () => { epingle = (epingle === cle) ? null : cle; majSelection(); };
    g.attr("tabindex", 0).attr("role", "button").attr("aria-label", programmes[cle].complet + " : afficher la proposition")
      .on("mouseenter focus", () => { survole = cle; majSelection(); })
      .on("mouseleave blur", () => { survole = null; majSelection(); })
      .on("click", bascule)
      .on("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bascule(); } });
    interactifs.push({ g, cle });
    return g;
  }

  // Panneau 1 : pourcentages (4 colonnes x 2 lignes, ordre alphabétique)
  const colX = [46, 140, 233, 326], ligneY = [135, 315];
  hausses.forEach((h, i) => {
    const cx = colX[i % 4], cy = ligneY[Math.floor(i / 4)], r = rPct(h.valeur);
    const g = nouveauGroupe(h.nom);
    g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r).call(crayonner, "clair", 1.6, true).attr("stroke-dasharray", h.nom === "De Villepin" ? "4,3" : null);
    g.append("text").attr("class", "bulle-nom").attr("x", cx).attr("y", cy - 10).text(h.nom);
    g.append("text").attr("class", "bulle-valeur").attr("x", cx).attr("y", cy + 6).text(h.texte);
    g.append("text").attr("class", "bulle-sous").attr("x", cx).attr("y", cy + 18).text(h.sous);
    if (h.detail) ecrire(g, cx, cy + r + 16, h.detail, 16, "bulle-detail", 11);
  });

  // Panneau 2 : montants en euros
  const colEur = { Attal: 437, Retailleau: 537 }, ligneEur = [160, 330];
  ["Attal", "Retailleau"].forEach(nom => {
    svg.append("text").attr("class", "titre-panneau").attr("x", colEur[nom]).attr("y", 100).attr("text-anchor", "middle").text(nom);
  });
  montants.forEach(mt => {
    const cx = colEur[mt.nom], cy = ligneEur[mt.ligne], r = rEur(mt.valeur);
    const g = nouveauGroupe(mt.nom);
    const cle = mt.stade === "début de carrière" ? "orange" : mt.stade === "non précisé" ? "gris" : "bleu";
    g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", r).call(crayonner, cle, 1.6, true);
    g.append("text").attr("class", "bulle-valeur").style("font-size", "12.5px").attr("x", cx).attr("y", cy + 5)
      .text((mt.ligne === 0 ? "+" : "") + mt.valeur + " €");
    ecrire(g, cx, cy + r + 16, mt.stade === "non précisé" ? "stade de carrière non précisé" : mt.stade, 16, "bulle-detail", 11);
  });

  // Panneau 3 : sans chiffre
  sansChiffre.filter(s => s.afficher).forEach((s, i) => {
    const cx = 661, cy = 160 + i * 150;
    const g = nouveauGroupe(s.nom);
    g.append("circle").attr("cx", cx).attr("cy", cy).attr("r", 42).attr("fill", "none").attr("stroke", C.bleuClair)
      .attr("stroke-dasharray", "4,3").attr("stroke-width", 1.8).classed("trait-crayon", true).style("pointer-events", "all");
    ecrire(g, cx, cy + 4, s.nom, 12, "titre-panneau", 12);
    ecrire(g, cx, cy + 66, s.texte, 17, "bulle-detail", 11);
  });
  ecrire(svg, 661, H - 44, "Bulle de taille identique : aucune valeur à représenter", 18, "petit-texte", 11);
  montrerDetail(null);

  return {
    afficher() {
      interactifs.forEach((o, i) => o.g.interrupt().attr("opacity", 0).transition().delay(i * (reduit ? 0 : 90)).duration(dur / 2).attr("opacity", 1));
    }
  };
})();

// ============================================================
// 9. Transition « zoom » : le pictogramme est un agrandissement du dernier point de la courbe
// ============================================================
function origineZoom(zone) {
  const rb = gAnc.noeudBande().getBoundingClientRect(), rz = zone.getBoundingClientRect();
  const px = ((rb.left + rb.width / 2 - rz.left) / rz.width) * 100;
  const py = ((rb.top + rb.height / 2 - rz.top) / rz.height) * 100;
  return `${px}% ${py}%`;
}
function zoomAvant() {
  annulerTransitions();
  const sortant = zones.anciennete, entrant = zones.waffle;
  sortant.classList.add("visible", "sortant"); entrant.classList.add("visible");
  gAnc.afficher(true); gAnc.surligner("2023-2024");
  const o = origineZoom(sortant);
  sortant.style.transformOrigin = o; entrant.style.transformOrigin = o;
  gWaffle.preparer();
  badgeZoom.hidden = false;
  animations.push(badgeZoom.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: 2400, fill: "forwards" }));
  animations.push(sortant.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(6)", opacity: 0 }],
    { duration: 1000, delay: 900, easing: "cubic-bezier(.55,0,.9,.5)", fill: "forwards" }));
  animations.push(entrant.animate([{ transform: "scale(.15)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
    { duration: 1000, delay: 1250, easing: "cubic-bezier(.1,.5,.35,1)", fill: "both" }));
  gWaffle.afficher(1900);
  minuteurs.push(setTimeout(() => { sortant.classList.remove("visible", "sortant"); gAnc.reset(); }, 2300));
}
function zoomArriere() {
  annulerTransitions();
  const sortant = zones.waffle, entrant = zones.anciennete;
  sortant.classList.add("visible", "sortant"); entrant.classList.add("visible");
  gAnc.afficher(true); gAnc.surligner("2023-2024");
  const o = origineZoom(entrant);
  sortant.style.transformOrigin = o; entrant.style.transformOrigin = o;
  animations.push(sortant.animate([{ transform: "scale(1)", opacity: 1 }, { transform: "scale(.15)", opacity: 0 }],
    { duration: 700, easing: "ease-in", fill: "forwards" }));
  animations.push(entrant.animate([{ transform: "scale(6)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }],
    { duration: 900, delay: 350, easing: "ease-out", fill: "both" }));
  minuteurs.push(setTimeout(() => { sortant.classList.remove("visible", "sortant"); gAnc.reset(); }, 1400));
}

// ============================================================
// 10. Les « vues » appelées par chaque étape (attribut data-vue)
// ============================================================
let derniereVue = "";
const vues = {
  "trio":         (f) => { montrer("trio"); focusTrio(f); },
  "fiche":        (f) => { montrer("fiche"); elFicheUnique.innerHTML = ficheHtml(personnes[f]); },
  "depart-total": ()  => { montrer("depart"); gDepart.total(); },
  "depart-split": ()  => { montrer("depart"); gDepart.split(); },
  "stagiaires":   ()  => { montrer("stagiaires"); gStag.afficher(); },
  "academies":    ()  => { montrer("academies"); gAcad.complet(); },
  "anciennete":   ()  => {
    if (derniereVue === "waffle" && !reduit) zoomArriere();
    else { montrer("anciennete"); gAnc.afficher(); }
  },
  "waffle":       ()  => {
    if (derniereVue === "anciennete" && !reduit) zoomAvant();
    else { montrer("waffle"); gWaffle.afficher(0); }
  },
  "bulles":       ()  => { montrer("bulles"); gBulles.afficher(); }
};

// ============================================================
// 11. Chiffres du texte liés aux graphiques (survol, focus ou toucher)
// ============================================================
const surligneurs = { depart: gDepart, waffle: gWaffle, anciennete: gAnc, academies: gAcad, fiche: gFiches };
let lienEpingle = null;
function viderEpingle() {
  if (!lienEpingle) return;
  lienEpingle.classList.remove("actif"); surligneurs[lienEpingle.dataset.v].reset(); lienEpingle = null;
}
document.querySelectorAll(".lien").forEach(el => {
  const cible = surligneurs[el.dataset.v];
  if (!cible) return;
  el.tabIndex = 0;
  const allumer = () => cible.surligner(el.dataset.k);
  const eteindre = () => { if (lienEpingle !== el) cible.reset(); };
  el.addEventListener("mouseenter", allumer); el.addEventListener("mouseleave", eteindre);
  el.addEventListener("focus", allumer);      el.addEventListener("blur", eteindre);
  el.addEventListener("click", () => {      // toucher : garde la surbrillance jusqu'au prochain toucher
    if (lienEpingle === el) { viderEpingle(); return; }
    viderEpingle(); lienEpingle = el; el.classList.add("actif"); allumer();
  });
});

// ============================================================
// 12. Scrollama : l'étape qui couvre le milieu de l'écran est active
// ============================================================
const steps = document.querySelectorAll(".step");
const TYPES = { temoignage: "Témoignage", analyse: "Analyse", commentaire: "Commentaire" };
steps.forEach(st => {      // enveloppe le contenu : la barre suit le texte, et l'étiquette dit qui parle
  const w = document.createElement("div"); w.className = "step-contenu";
  const type = st.dataset.type;
  if (type && TYPES[type]) {
    const puce = document.createElement("span"); puce.className = "type-chip";
    const nom = st.dataset.qui && personnes[st.dataset.qui] ? " · " + personnes[st.dataset.qui].nom : "";
    puce.textContent = TYPES[type] + nom;
    w.appendChild(puce);
  }
  while (st.firstChild) w.appendChild(st.firstChild);
  st.appendChild(w);
});
const scroller = scrollama();
scroller
  .setup({ step: ".step", offset: window.matchMedia("(max-width: 860px)").matches ? 0.75 : 0.5 })
  .onStepEnter(({ element }) => {
    steps.forEach(s => s.classList.remove("is-active"));
    element.classList.add("is-active");
    const d = element.dataset;
    viderEpingle();
    if (d.vue !== derniereVue || d.vue === "trio" || d.vue === "fiche") {
      if (vues[d.vue]) vues[d.vue](d.focus || "");
      derniereVue = d.vue;
    }
  });
window.addEventListener("resize", scroller.resize);
vues["trio"]("");
