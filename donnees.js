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
  { annee: "2024-2025", demissions: 225, taux: 25.4, confirme: false }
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

// ---------- GRAPHIQUE 6 : promesses salariales des candidats (interactif) ----------
// IFRAP_education_presidentielle_2027.xlsx — feuille « Salaires des enseignants »
// (collecte du 6 novembre 2026, source secondaire : à vérifier dans les programmes officiels).
// « brute » et « duree » = colonnes D et E de la feuille ; « rythme » et « cumul5 » sont
// recalculés ici avec les formules de la feuille : rythme = (1 + hausse)^(1/durée) − 1 ;
// cumul5 = (1 + rythme)^5 − 1 (hausses nominales, « quinquennat » compté pour 5 ans).
const hausses = [
  { nom: "De Villepin",   valeur: 10,   texte: "+10 %",       sous: "au moins",           detail: "pour les métiers pédagogiques (durée non précisée)", confirme: false, annonce: "au moins +10 % pour les métiers pédagogiques (durée non précisée)", brute: 0.10, duree: null },
  { nom: "Dupont-Aignan", valeur: 15,   texte: "+15 %",       sous: "en 4 ans",           detail: "",                                                   annonce: "+15 % en 4 ans",           brute: 0.15, duree: 4 },
  { nom: "Le Pen",        valeur: 15.9, texte: "+3 %",        sous: "par an",             detail: "≈ +15,9 % sur 5 ans (calcul des auteurs)", calcule: true, annonce: "+3 % par an",       brute: 0.03, duree: 1 },
  { nom: "Lisnard",       valeur: 20,   texte: "+20 %",       sous: "sur le quinquennat", detail: "",                                                   annonce: "+20 % sur le quinquennat", brute: 0.20, duree: 5 },
  { nom: "Philippe",      valeur: 20,   texte: "+20 %",       sous: "sur un quinquennat", detail: "pour atteindre au moins la moyenne européenne",      annonce: "+20 % en moyenne sur un quinquennat", brute: 0.20, duree: 5 },
  { nom: "Tondelier",     valeur: 15,   texte: "+15 %",       sous: "en 5 ans",           detail: "",                                                   annonce: "+15 % en 5 ans",           brute: 0.15, duree: 5 }
];
hausses.forEach(h => {
  if (h.duree) { h.rythme = Math.pow(1 + h.brute, 1 / h.duree) - 1; h.cumul5 = Math.pow(1 + h.rythme, 5) - 1; }
  else { h.rythme = null; h.cumul5 = null; }
});
// Valeurs de la feuille IFRAP, colonnes F et G, pour contrôle (Dupont-Aignan, Le Pen, Lisnard, Philippe, Tondelier)
const controleRythme = [0.0355580763416221, 0.03, 0.0371372893366482, 0.0371372893366482, 0.0283467221002136];
const controleCumul  = [0.190891787792866, 0.1592740743, 0.2, 0.2, 0.15];

// Montants nets par mois (colonnes H, I, J de la feuille)
const montants = [
  { nom: "Attal",      stade: "non précisé",        valeur: 200, ligne: 0 },
  { nom: "Attal",      stade: "milieu de carrière", valeur: 500, ligne: 1 },
  { nom: "Retailleau", stade: "début de carrière",  valeur: 135, ligne: 0 },
  { nom: "Retailleau", stade: "cœur de carrière",   valeur: 300, ligne: 1 }
];
// Sans chiffre. Mélenchon (point d'indice) et Zemmour (primes) ont aussi une mesure salariale
// sans chiffre dans le fichier IFRAP, mais la figure du PDF ne montre que Glucksmann.
// Mettre afficher:true pour les ajouter (et adapter le titre « un ne chiffre pas »).
const sansChiffre = [
  { nom: "Glucksmann", texte: "Revalorisation du salaire de tous les enseignants, continue et planifiée sur 5 ans", afficher: true },
  { nom: "Mélenchon",  texte: "Rattrapage du gel du point d’indice depuis 2010", afficher: false },
  { nom: "Zemmour",    texte: "Progression de carrière accélérée et primes d’excellence", afficher: false }
];

// Texte de la page IFRAP (colonne B de la feuille) affiché au survol d'une bulle
const programmes = {
  "De Villepin":   { complet: "Dominique de Villepin", proposition: "+10 % au moins pour les métiers pédagogiques (durée non précisée).", remarque: "Mesure lue sur le PDF : absente du fichier IFRAP du Projet, à confirmer.", confirme: false },
  "Dupont-Aignan": { complet: "Nicolas Dupont-Aignan", proposition: "Augmenter de 15 % en 4 ans les salaires nets des professeurs.", remarque: "Salaires nets. Horizon de 4 ans, inférieur au quinquennat." },
  "Le Pen":        { complet: "Marine Le Pen", proposition: "Revalorisation des professeurs du primaire au lycée de 3% par an chaque année du quinquennat.", remarque: "Le cumul sur 5 ans (≈ 15,9 %) est un calcul, pas une donnée de la page." },
  "Lisnard":       { complet: "David Lisnard", proposition: "Augmenter de 20% les rémunérations des professeurs sur le quinquennat.", remarque: "« Quinquennat » compté pour 5 ans." },
  "Philippe":      { complet: "Édouard Philippe", proposition: "Augmenter de 20 % en moyenne le salaire des enseignants sur un quinquennat pour le ramener au moins au niveau de la moyenne européenne.", remarque: "Hausse « en moyenne » : la répartition entre débuts et fins de carrière n’est pas précisée." },
  "Tondelier":     { complet: "Marine Tondelier", proposition: "Revaloriser le traitement des enseignants de 15 % en 5 ans.", remarque: "Libellé : « traitement » des enseignants." },
  "Attal":         { complet: "Gabriel Attal", proposition: "Augmenter le salaire des professeurs et des personnels tels que les AESH : ▸ +200 € nets/ mois pour les professeurs ; ▸ 500 € nets/ mois pour les professeurs en milieu de carrière.", remarque: "La page indique +200 € « pour les professeurs » sans préciser le stade de carrière ; à vérifier dans le programme officiel." },
  "Retailleau":    { complet: "Bruno Retailleau", proposition: "Revaloriser les salaires des professeurs. ▸ +135 €/mois net en début de carrière, +300 €/mois net au cœur de la carrière financés sans nouveaux impôts.", remarque: "Seul candidat à chiffrer explicitement le début de carrière." },
  "Glucksmann":    { complet: "Raphaël Glucksmann", proposition: "Revaloriser le salaire de tous les enseignants de manière continue et planifiée sur 5 ans.", remarque: "Aucun montant ni pourcentage sur la page IFRAP." },
  "Mélenchon":     { complet: "Jean-Luc Mélenchon", proposition: "Rattraper le gel du point d’indice depuis 2010 et revaloriser les grilles salariales en engageant une négociation avec les organisations syndicales et mettre fin au Pacte enseignant.", remarque: "Aucun montant." },
  "Zemmour":       { complet: "Éric Zemmour", proposition: "Revaloriser les salaires des enseignants en accélérant la progression des carrières et en attribuant des Primes d’Excellence Professorale fondées sur la qualité de la transmission du savoir évaluée grâce à de plus fréquentes inspections.", remarque: "Aucun montant." }
};

// ---------- FICHES D'IDENTITÉ (une par personne citée) ----------
// Champs : [libellé, valeur, badge éventuel]
const personnes = {
  nathalie: { id: "nathalie", nom: "Nathalie", initiale: "N", etiquette: "", champs: [
    ["Âge", "52 ans"], ["Profession", "Ancienne enseignante en lettres modernes"],
    ["Ancienneté", "5 ans puis", "démission"], ["Académie", "Bordeaux"] ] },
  valentine: { id: "valentine", nom: "Valentine", initiale: "V", etiquette: "", champs: [
    ["Âge", "27 ans"], ["Profession", "Enseignante d’histoire-géographie"], ["Ancienneté", "5 ans"],
    ["Académie de stage", "Grenoble"], ["Académie de titularisation", "Créteil"], ["Académie actuelle", "Grenoble"] ] },
  gautier: { id: "gautier", nom: "Gautier", initiale: "G", etiquette: "", champs: [
    ["Âge", "29 ans"], ["Profession", "Enseignant en lycée hôtelier"], ["Ancienneté", "2 ans"],
    ["Académie de stage", "Rennes"], ["Académie de titularisation", "Versailles"], ["Académie actuelle", "Versailles"] ] },
  perier: { id: "perier", nom: "Pierre Périer", initiale: "P", etiquette: "Chercheur", champs: [
    ["Profession", "Sociologue"], ["Poste", "Professeur en sciences de l’éducation"], ["Université", "Rennes 2"],
    ["Laboratoire", "CREAD"], ["Publication", "« Choix, non-choix et démission du métier d’enseignant » (2025)"] ] },
  paul: { id: "paul", nom: "Aude Paul", initiale: "A", etiquette: "Syndicaliste", champs: [
    ["Syndicat", "Sgen-CFDT"], ["Fonction", "Membre de la commission exécutive"], ["Profession", "Enseignante"] ] },
  charbonnier: { id: "charbonnier", nom: "Éric Charbonnier", initiale: "É", etiquette: "Expert", champs: [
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
  const calcules = hausses.filter(h => h.duree);
  calcules.forEach((h, k) => {
    if (Math.abs(h.rythme - controleRythme[k]) > 1e-9 || Math.abs(h.cumul5 - controleCumul[k]) > 1e-9)
      console.warn("Graphique 6 — écart de calcul pour " + h.nom);
  });
  // Première année à partir de laquelle les titulaires de 5 ans et + dépassent les débutants SANS RETOUR en arrière
  let dernierRetard = -1;
  anciennete.forEach((d, i) => { if (d.tit5plus <= d.jeunes) dernierRetard = i; });
  console.info("Titulaires 5 ans et + durablement devant les débutants à partir de : " + anciennete[dernierRetard + 1].annee);
})();
