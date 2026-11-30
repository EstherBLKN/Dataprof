// ============================================================
// DONNÉES — une seule source de vérité pour tous les graphiques
// Chaque jeu de données indique son fichier, sa feuille et ses cellules.
// confirme:false = valeur lue uniquement sur le PDF, absente du Projet.
// ============================================================

// ---------- GRAPHIQUE 1 : départs volontaires, toute ancienneté ----------
// HCSP-2025-NA_154-Données_graphiques.xlsx — feuille « Figure 3 »
// C5:Q5 années · C6:Q6 démissions · C7:Q7 ruptures conventionnelles · C8:Q8 total
const departs = [
  { annee: "2008-2009", demissions:  364, ruptures:   0 },
  { annee: "2009-2010", demissions:  436, ruptures:   0 },
  { annee: "2010-2011", demissions:  560, ruptures:   0 },
  { annee: "2011-2012", demissions:  504, ruptures:   0 },
  { annee: "2012-2013", demissions:  399, ruptures:   0 },
  { annee: "2013-2014", demissions:  523, ruptures:   0 },
  { annee: "2014-2015", demissions:  804, ruptures:   0 },
  { annee: "2015-2016", demissions: 1002, ruptures:   0 },
  { annee: "2016-2017", demissions: 1232, ruptures:   0 },
  { annee: "2017-2018", demissions: 1417, ruptures:   0 },
  { annee: "2018-2019", demissions: 1664, ruptures:   0 },
  { annee: "2019-2020", demissions: 1462, ruptures: 136 },
  { annee: "2020-2021", demissions: 1602, ruptures: 828 },
  { annee: "2021-2022", demissions: 1974, ruptures: 862 },
  { annee: "2022-2023", demissions: 1625, ruptures: 848 }
];
const totauxHCSP = [364,436,560,504,399,523,804,1002,1232,1417,1664,1598,2430,2836,2473]; // ligne 8
departs.forEach(d => { d.total = d.demissions + d.ruptures; });

// ---------- GRAPHIQUE 2 : démissions de stagiaires du second degré ----------
// Tableau_maitre_demissions_enseignants.xlsx — feuille « Données 2nd degré »
// effectifs : F11:F26 · taux pour 1 000 : G11:G26 (arrondis à 1 décimale comme le PDF).
// L'année « 2008 » du fichier = campagne 2008-2009. Le taux est calculé en interne
// (colonne H = effectif « calculé »). 2024-2025 : valeur PDF uniquement (DEPP, Panorama
// 2025-2026, fig. 11.5) → confirme:false.
const stagiaires = [
  { annee: "2008-2009", demissions:  70, taux: 11.5, confirme: true },
  { annee: "2009-2010", demissions:  77, taux: 12.0, confirme: true },
  { annee: "2010-2011", demissions:  95, taux: 13.0, confirme: true },
  { annee: "2011-2012", demissions:  63, taux:  9.1, confirme: true },
  { annee: "2012-2013", demissions:  50, taux:  7.1, confirme: true },
  { annee: "2013-2014", demissions:  94, taux:  8.8, confirme: true },
  { annee: "2014-2015", demissions: 209, taux: 12.7, confirme: true },
  { annee: "2015-2016", demissions: 221, taux: 18.1, confirme: true },
  { annee: "2016-2017", demissions: 238, taux: 20.0, confirme: true },
  { annee: "2017-2018", demissions: 301, taux: 25.4, confirme: true },
  { annee: "2018-2019", demissions: 337, taux: 29.6, confirme: true },
  { annee: "2019-2020", demissions: 277, taux: 26.7, confirme: true },
  { annee: "2020-2021", demissions: 286, taux: 28.2, confirme: true },
  { annee: "2021-2022", demissions: 387, taux: 37.6, confirme: true },
  { annee: "2022-2023", demissions: 215, taux: 25.2, confirme: true },
  { annee: "2023-2024", demissions: 234, taux: 26.8, confirme: true },
  { annee: "2024-2025", demissions: 225, taux: 25.4, confirme: true }
];
const tauxTableauMaitre = [11.48,11.95,13.04,9.14,7.14,8.78,12.65,18.11,20.01,25.36,29.61,26.69,28.21,37.6,25.19,26.8];

// ---------- GRAPHIQUE 3 : académies ----------
// « nouveaux » : depp-ni-2026-37-donneesxlsx-519787.xlsx, feuille « Figure 3 », colonne C
//   (Créteil C67, Versailles C66, Grenoble C44, Rennes C36, Bordeaux C38, France C61) → vérifié.
// « solde » : valeurs lues sur le PDF (DEPP, Panorama 2025), absentes du Projet.
const academies = [
  { nom: "Créteil",    solde: -3.8, nouveaux: 22.2 },
  { nom: "Versailles", solde: -3.1, nouveaux: 22.2 },
  { nom: "Grenoble",   solde:  0.7, nouveaux:  6.8 },
  { nom: "Rennes",     solde:  1.6, nouveaux:  4.5 },
  { nom: "Bordeaux",   solde:  1.7, nouveaux:  5.3 }
];
const franceNouveaux = 10.6;

// ---------- GRAPHIQUES 4 et 5 : départs volontaires par ancienneté ----------
// Evolution_démissions_deep_-_11_3.csv (DEPP, Panels BSA, tableau 11.3)
// Lignes « Effectifs » : stagiaires / titulaires < 5 ans / titulaires 5 ans et +.
// ⚠ 2021-2022 et 2022-2023 : ce fichier (2 859 ; 2 489) diffère du HCSP (2 836 ; 2 473)
//   car il a été mis à jour avec des données plus récentes (note du fichier).
const anciennete = [
  { annee: "2008-2009", stag: 144, tit5moins:  95, tit5plus:  125 },
  { annee: "2009-2010", stag: 138, tit5moins:  62, tit5plus:  236 },
  { annee: "2010-2011", stag: 164, tit5moins:  69, tit5plus:  327 },
  { annee: "2011-2012", stag:  83, tit5moins:  73, tit5plus:  348 },
  { annee: "2012-2013", stag:  92, tit5moins:  51, tit5plus:  256 },
  { annee: "2013-2014", stag: 176, tit5moins:  52, tit5plus:  295 },
  { annee: "2014-2015", stag: 466, tit5moins:  77, tit5plus:  261 },
  { annee: "2015-2016", stag: 565, tit5moins: 158, tit5plus:  279 },
  { annee: "2016-2017", stag: 634, tit5moins: 228, tit5plus:  370 },
  { annee: "2017-2018", stag: 703, tit5moins: 306, tit5plus:  408 },
  { annee: "2018-2019", stag: 760, tit5moins: 405, tit5plus:  499 },
  { annee: "2019-2020", stag: 639, tit5moins: 422, tit5plus:  537 },
  { annee: "2020-2021", stag: 753, tit5moins: 474, tit5plus: 1203 },
  { annee: "2021-2022", stag: 784, tit5moins: 598, tit5plus: 1477 },
  { annee: "2022-2023", stag: 482, tit5moins: 546, tit5plus: 1461 },
  { annee: "2023-2024", stag: 520, tit5moins: 458, tit5plus: 1388 }
];
const totauxCSV = [364,436,560,504,399,523,804,1002,1232,1417,1664,1598,2430,2859,2489,2366];
anciennete.forEach(d => { d.jeunes = d.stag + d.tit5moins; d.total = d.jeunes + d.tit5plus; });

// Répartition 2023-2024 (même fichier, colonnes « Répartition », en %)
const repartition2324 = { tit5plus: 58.7, stag: 22.0, tit5moins: 19.4, total: 2366 };

// ---------- GRAPHIQUE 6 : promesses salariales des candidats ----------
// Source affichée : « Recensement multiple, Fondation IFRAP, sites et programmes officiels, déclarations publiques ».
// Chiffres modifiés selon les consignes de la dernière version du PDF :
//   Glucksmann : +10 % pour tous, coût de 6 milliards d'euros · Mélenchon : +20 % dès la première année · Le Pen : aucun chiffre.
// Pourcentages (ordre alphabétique, 4 colonnes x 2 lignes)
const hausses = [
  { nom: "De Villepin",   valeur: 10, texte: "+10 %", sous: "au moins",           detail: "pour les métiers pédagogiques (durée non précisée)" },
  { nom: "Dupont-Aignan", valeur: 15, texte: "+15 %", sous: "en 4 ans",           detail: "" },
  { nom: "Glucksmann",    valeur: 10, texte: "+10 %", sous: "pour tous",          detail: "coût : 6 milliards d’euros" },
  { nom: "Lisnard",       valeur: 20, texte: "+20 %", sous: "sur le quinquennat", detail: "" },
  { nom: "Mélenchon",     valeur: 20, texte: "+20 %", sous: "dès la 1re année",   detail: "" },
  { nom: "Philippe",      valeur: 20, texte: "+20 %", sous: "sur un quinquennat", detail: "pour atteindre au moins la moyenne européenne" },
  { nom: "Tondelier",     valeur: 15, texte: "+15 %", sous: "en 5 ans",           detail: "" }
];
// Montants nets par mois (IFRAP, feuille « Salaires des enseignants », colonnes H, I, J)
const montants = [
  { nom: "Attal",      stade: "non précisé",        valeur: 200, ligne: 0 },
  { nom: "Attal",      stade: "milieu de carrière", valeur: 500, ligne: 1 },
  { nom: "Retailleau", stade: "début de carrière",  valeur: 135, ligne: 0 },
  { nom: "Retailleau", stade: "cœur de carrière",   valeur: 300, ligne: 1 }
];
// Sans chiffre (Zemmour : mettre afficher:true pour l'ajouter ; adapter alors le titre du graphique)
const sansChiffre = [
  { nom: "Le Pen",  texte: "Aucun chiffre", afficher: true },
  { nom: "Zemmour", texte: "Progression de carrière accélérée et primes d’excellence", afficher: false }
];
// Texte affiché au survol d'une bulle.
// citation:true = texte exact de la page IFRAP (feuille « Salaires des enseignants », colonne B) ;
// citation:false = chiffre issu du recensement multiple, sans guillemets.
const programmes = {
  "De Villepin":   { complet: "Dominique de Villepin", libelle: "Recensement multiple", citation: false, proposition: "+10 % au moins pour les métiers pédagogiques (durée non précisée)." },
  "Dupont-Aignan": { complet: "Nicolas Dupont-Aignan", libelle: "Page IFRAP", citation: true, proposition: "Augmenter de 15 % en 4 ans les salaires nets des professeurs." },
  "Glucksmann":    { complet: "Raphaël Glucksmann", libelle: "Recensement multiple", citation: false, proposition: "+10 % pour tous, pour un coût de 6 milliards d’euros." },
  "Lisnard":       { complet: "David Lisnard", libelle: "Page IFRAP", citation: true, proposition: "Augmenter de 20% les rémunérations des professeurs sur le quinquennat." },
  "Mélenchon":     { complet: "Jean-Luc Mélenchon", libelle: "Recensement multiple", citation: false, proposition: "+20 % dès la première année." },
  "Philippe":      { complet: "Édouard Philippe", libelle: "Page IFRAP", citation: true, proposition: "Augmenter de 20 % en moyenne le salaire des enseignants sur un quinquennat pour le ramener au moins au niveau de la moyenne européenne." },
  "Tondelier":     { complet: "Marine Tondelier", libelle: "Page IFRAP", citation: true, proposition: "Revaloriser le traitement des enseignants de 15 % en 5 ans." },
  "Attal":         { complet: "Gabriel Attal", libelle: "Page IFRAP", citation: true, proposition: "Augmenter le salaire des professeurs et des personnels tels que les AESH : ▸ +200 € nets/ mois pour les professeurs ; ▸ 500 € nets/ mois pour les professeurs en milieu de carrière." },
  "Retailleau":    { complet: "Bruno Retailleau", libelle: "Page IFRAP", citation: true, proposition: "Revaloriser les salaires des professeurs. ▸ +135 €/mois net en début de carrière, +300 €/mois net au cœur de la carrière financés sans nouveaux impôts." },
  "Le Pen":        { complet: "Marine Le Pen", libelle: "Recensement multiple", citation: false, proposition: "Aucun chiffre." },
  "Zemmour":       { complet: "Éric Zemmour", libelle: "Page IFRAP", citation: true, proposition: "Revaloriser les salaires des enseignants en accélérant la progression des carrières et en attribuant des Primes d’Excellence Professorale fondées sur la qualité de la transmission du savoir évaluée grâce à de plus fréquentes inspections." }
};

// ---------- FICHES D'IDENTITÉ (une par personne citée) ----------
// Champs : [libellé, valeur, badge éventuel]
const personnes = {
  nathalie: { id: "nathalie", type: "temoignage", nom: "Nathalie", initiale: "N", etiquette: "", champs: [
    ["Âge", "52 ans"], ["Profession", "Ancienne enseignante en lettres modernes"],
    ["Ancienneté", "5 ans puis", "démission"], ["Académie", "Bordeaux"] ] },
  valentine: { id: "valentine", type: "temoignage", nom: "Valentine", initiale: "V", etiquette: "", champs: [
    ["Âge", "27 ans"], ["Profession", "Enseignante d’histoire-géographie"], ["Ancienneté", "5 ans"],
    ["Académie de stage", "Grenoble"], ["Académie de titularisation", "Créteil"], ["Académie actuelle", "Grenoble"] ] },
  gautier: { id: "gautier", type: "temoignage", nom: "Gautier", initiale: "G", etiquette: "", champs: [
    ["Âge", "29 ans"], ["Profession", "Enseignant en lycée hôtelier"], ["Ancienneté", "2 ans"],
    ["Académie de stage", "Rennes"], ["Académie de titularisation", "Versailles"], ["Académie actuelle", "Versailles"] ] },
  perier: { id: "perier", type: "analyse", nom: "Pierre Périer", initiale: "P", etiquette: "Chercheur", champs: [
    ["Profession", "Sociologue"], ["Poste", "Professeur en sciences de l’éducation"], ["Université", "Rennes 2"],
    ["Laboratoire", "CREAD"], ["Publication", "« Choix, non-choix et démission du métier d’enseignant » (2025)"] ] },
  paul: { id: "paul", type: "analyse", nom: "Aude Paul", initiale: "A", etiquette: "Syndicaliste", champs: [
    ["Syndicat", "Sgen-CFDT"], ["Fonction", "Membre de la commission exécutive"], ["Profession", "Enseignante"] ] },
  charbonnier: { id: "charbonnier", type: "analyse", nom: "Éric Charbonnier", initiale: "É", etiquette: "Expert", champs: [
    ["Profession", "Économiste"], ["Organisation", "OCDE"], ["Direction", "Éducation et compétences"],
    ["Co-auteur du rapport", "« Regards sur l’éducation » publié chaque année par l’OCDE"] ] }
};

// ---------- CONTRÔLES AUTOMATIQUES (alertes dans la console, touche F12) ----------
(function verification() {
  departs.forEach((d, i) => { if (d.total !== totauxHCSP[i]) console.warn("Graphique 1 — écart " + d.annee); });
  tauxTableauMaitre.forEach((t, i) => { if (Math.abs(t - stagiaires[i].taux) > 0.06) console.warn("Graphique 2 — écart de taux " + stagiaires[i].annee); });
  anciennete.forEach((d, i) => { if (d.total !== totauxCSV[i]) console.warn("Graphique 4 — écart de total " + d.annee); });
  const r = repartition2324;
  if (Math.round(r.tit5plus) + Math.round(r.stag) + Math.round(r.tit5moins) !== 100) console.warn("Pictogramme — les arrondis ne font pas 100");
  // Première année à partir de laquelle les titulaires de 5 ans et + dépassent les débutants SANS RETOUR en arrière
  let dernierRetard = -1;
  anciennete.forEach((d, i) => { if (d.tit5plus <= d.jeunes) dernierRetard = i; });
  console.info("Titulaires 5 ans et + durablement devant les débutants à partir de : " + anciennete[dernierRetard + 1].annee);
})();
