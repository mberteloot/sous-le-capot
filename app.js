// Sous le capot — trois missions sur capteurs, actionneurs, chaînes d’information et d’énergie (5e).
// HTML + CSS + JS sans bibliothèque : marche aussi en ouvrant index.html depuis le disque.
// Rien n’est envoyé sur Internet : travail dans localStorage + fichier de sauvegarde téléchargé.
(function () {
  'use strict';

  var D = window.SLC_DATA;
  var APP_ID = 'sous-le-capot-5e';
  var CLE = 'sous-le-capot-5e';
  var RAPIDE = !!window.SLC_RAPIDE; // tests automatiques : délais raccourcis

  var vue = document.getElementById('vue');
  var minuteurs = [];
  var arrets = [];

  function nettoyerVue() {
    minuteurs.forEach(clearTimeout); minuteurs = [];
    arrets.forEach(function (f) { try { f(); } catch (e) { /* rien */ } }); arrets = [];
  }
  function plusTard(fn, ms) { var id = setTimeout(fn, RAPIDE ? Math.min(ms, 15) : ms); minuteurs.push(id); return id; }
  function $(sel, racine) { return (racine || document).querySelector(sel); }
  function $$(sel, racine) { return Array.prototype.slice.call((racine || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function maintenant() { return new Date().toISOString(); }
  function icone(nom, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 48 48" aria-hidden="true">' + (D.icones[nom] || '') + '</svg>'; }
  function parId(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }

  // ------------------------------------------------------------------ état et enregistrement
  function etatVide() {
    return {
      app: APP_ID, version: 2, cree: maintenant(), maj: null, dernierEvt: null,
      eleve: { prenom: '', classe: '' },
      m1: { rep: {}, fini: false, indices: 0, debut: null, fin: null },
      m2: { places: {}, premier: {}, ordre: { seq: [], essais: 0, premierOk: null, ok: false }, fini: false, debut: null, fin: null },
      m3: {
        etape: 'a',
        a: { places: {}, premier: {}, verifs: 0, ok: false },
        b: { choix: {}, premier: {}, verifs: 0, ok: false },
        c: { choix: {}, premier: {}, verifs: 0, ok: false },
        fini: false, debut: null, fin: null
      },
      traces: []
    };
  }
  function estObjet(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function completer(modele, obj) {
    if (!estObjet(obj)) return modele;
    Object.keys(modele).forEach(function (k) {
      var m = modele[k];
      if (estObjet(m)) obj[k] = completer(m, obj[k]);
      else if (Array.isArray(m)) { if (!Array.isArray(obj[k])) obj[k] = m; }
      else if (obj[k] === undefined) obj[k] = m;
    });
    return obj;
  }

  // Sceau d’intégrité : empreinte du travail recalculée à chaque enregistrement. Une sauvegarde
  // (navigateur ou fichier .json) retouchée à la main n’a plus le bon sceau : le bilan l’affiche.
  // Ce n’est pas de la cryptographie (tout le code est lisible), mais cela suffit contre les
  // retouches faites dans l’inspecteur ou dans le fichier.
  var GRAIN = [115, 108, 99, 53, 101, 45, 55, 113, 51, 107, 120, 57].map(function (c) { return String.fromCharCode(c); }).join('');
  function empreinte(txt) { // cyrb53
    var h1 = 0xdeadbeef ^ 53, h2 = 0x41c6ce57 ^ 53;
    for (var i = 0; i < txt.length; i++) {
      var c = txt.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  function sceller(o) {
    var copie = {};
    Object.keys(o).forEach(function (k) { if (k !== 'sceau') copie[k] = o[k]; });
    return empreinte(GRAIN + JSON.stringify(copie) + GRAIN);
  }
  function sceauValide(o) { return typeof o.sceau === 'string' && o.sceau === sceller(o); }
  function marquerAltere(source) {
    if (etat.altere) return;
    etat.altere = { date: maintenant(), source: source };
    trace('APP', 'alteration_detectee', source);
  }

  var stockageOk = true;
  var altereAuChargement = false;
  function charger() {
    try {
      var t = localStorage.getItem(CLE);
      if (!t) return null;
      var o = JSON.parse(t);
      if (!o || o.app !== APP_ID) return null;
      altereAuChargement = !sceauValide(o);
      return completer(etatVide(), o);
    } catch (e) { return null; }
  }
  var etat = charger() || etatVide();
  if (altereAuChargement) { marquerAltere('navigateur'); sauver(); }

  function sauver() {
    etat.maj = maintenant();
    etat.sceau = sceller(etat);
    try { localStorage.setItem(CLE, JSON.stringify(etat)); stockageOk = true; } catch (e) { stockageOk = false; }
    afficherStatut();
    majNav();
  }
  function afficherStatut() {
    var s = $('#statut');
    if (!s) return;
    if (!stockageOk) { s.className = 'statut ko'; s.textContent = 'Pas d’enregistrement auto : clique sur Sauvegarder'; return; }
    if (!etat.maj) { s.className = 'statut'; s.textContent = ''; return; }
    var d = new Date(etat.maj);
    s.className = 'statut ok';
    s.textContent = 'Enregistré ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // Journal d’événements au format commun (décision « traces d’apprentissage », wiki 2026-10-15)
  function trace(element, evenement, resultat, detail) {
    var t = Date.now();
    var duree = etat.dernierEvt ? Math.max(0, Math.round((t - etat.dernierEvt) / 1000)) : 0;
    etat.dernierEvt = t;
    etat.traces.push({
      horodatage: new Date(t).toISOString(), classe: etat.eleve.classe, activite_id: APP_ID,
      element_id: element, evenement: evenement, resultat: resultat || '',
      duree_s: Math.min(duree, 3600), detail: detail ? JSON.stringify(detail) : ''
    });
    if (etat.traces.length > 3000) etat.traces.splice(0, etat.traces.length - 3000);
  }

  function slug(s) {
    return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 30);
  }
  function telecharger() {
    trace('APP', 'sauvegarde_fichier');
    sauver();
    var nom = 'sous-le-capot_' + (slug(etat.eleve.prenom) || 'eleve') + (etat.eleve.classe ? '_' + slug(etat.eleve.classe) : '') + '.json';
    try {
      var blob = new Blob([JSON.stringify(etat, null, 1)], { type: 'application/json' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url; a.download = nom;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
      toast('Sauvegarde téléchargée : ' + nom + '. Range-la dans ton Drive ou rends-la sur Classroom.');
    } catch (e) {
      toast('Le téléchargement a échoué. Préviens ton professeur.', true);
    }
  }
  function aDuTravail() {
    return Object.keys(etat.m1.rep).length > 0 || Object.keys(etat.m2.premier).length > 0 ||
      Object.keys(etat.m3.a.premier).length > 0 || Object.keys(etat.m3.a.places).length > 0;
  }
  var inputFichier = $('#fichier');
  inputFichier.addEventListener('change', function () {
    var f = inputFichier.files && inputFichier.files[0];
    if (!f) return;
    var lecteur = new FileReader();
    lecteur.onload = function () {
      var o = null;
      try { o = JSON.parse(lecteur.result); } catch (e) { o = null; }
      if (!o || o.app !== APP_ID) { toast('Ce fichier n’est pas une sauvegarde de « Sous le capot ».', true); return; }
      if (aDuTravail() && !window.confirm('Remplacer le travail présent sur cet ordinateur par celui du fichier ?')) return;
      var fichierAltere = !sceauValide(o);
      etat = completer(etatVide(), o);
      trace('APP', 'reprise_fichier');
      if (fichierAltere) marquerAltere('fichier');
      sauver();
      if (fichierAltere) toast('Ce fichier a été modifié en dehors du site : ce sera indiqué sur ton bilan.', true);
      else toast('Sauvegarde chargée. Content de te revoir, ' + etat.eleve.prenom + ' !');
      if (location.hash === '#accueil' || !location.hash) route(); else location.hash = '#accueil';
    };
    lecteur.onerror = function () { toast('Impossible de lire ce fichier.', true); };
    lecteur.readAsText(f);
    inputFichier.value = '';
  });
  $('#btn-telecharger').addEventListener('click', telecharger);

  var toastMinuteur = null;
  function toast(txt, erreur) {
    var t = $('#toast');
    t.textContent = txt;
    t.className = 'toast visible' + (erreur ? ' erreur' : '');
    clearTimeout(toastMinuteur);
    toastMinuteur = setTimeout(function () { t.className = 'toast'; }, 4800);
  }

  // ------------------------------------------------------------------ avancement et navigation
  function avancement(n) {
    if (n === 1) {
      var f1 = D.m1.cartes.filter(function (c) { var r = etat.m1.rep[c.id]; return r && r.ok; }).length;
      return f1 / D.m1.cartes.length;
    }
    if (n === 2) {
      if (etat.m2.fini) return 1;
      var f2 = Object.keys(etat.m2.places).length + (etat.m2.ordre.ok ? 1 : 0);
      return f2 / (D.m2.composants.length + 2);
    }
    var m = etat.m3;
    if (m.fini) return 1;
    return ((m.a.ok ? 1 : 0) + (m.b.ok ? 1 : 0) + (m.c.ok ? 1 : 0)) / 4;
  }
  function majNav(active) {
    $$('#nav a').forEach(function (a) {
      var v = a.getAttribute('data-v');
      if (active) a.classList.toggle('actif', v === active);
      var n = v.charAt(0) === 'm' ? Number(v.charAt(1)) : 0;
      if (n) {
        var p = avancement(n);
        a.classList.toggle('fait', p >= 1);
        a.classList.toggle('encours', p > 0 && p < 1);
      }
    });
    var eleve = !!etat.eleve.prenom;
    $('#nav').classList.toggle('cache', !eleve);
    $('#btn-telecharger').hidden = !eleve;
  }

  var VUES = { accueil: vueAccueil, m1: vueM1, m2: vueM2, m3: vueM3, bilan: vueBilan };
  function route() {
    nettoyerVue();
    var v = (location.hash || '#accueil').slice(1);
    if (!VUES[v]) v = 'accueil';
    if (v !== 'accueil' && !etat.eleve.prenom) v = 'accueil';
    document.body.setAttribute('data-vue', v);
    VUES[v]();
    majNav(v);
    afficherStatut();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
  window.addEventListener('hashchange', route);

  function barres(n) {
    return '<span class="barres" aria-label="difficulté ' + n + ' sur 3"><i class="on"></i><i class="' + (n > 1 ? 'on' : '') + '"></i><i class="' + (n > 2 ? 'on' : '') + '"></i></span>';
  }

  // ------------------------------------------------------------------ accueil
  var MISSIONS = {
    1: { icone: 'lidar', quoi: 'Capteur ou actionneur ? Trie 12 composants venus de 7 objets high-tech.' },
    2: { icone: 'robot', quoi: 'Place les composants d’un robot aspirateur dans ses deux chaînes, puis sauve-le de l’escalier.' },
    3: { icone: 'drone', quoi: 'Construis les chaînes d’un drone livreur, trouve les formes d’énergie et lance la livraison au-dessus de Hong Kong.' }
  };
  function carteMission(n) {
    var M = D['m' + n], p = avancement(n);
    var libelle = p >= 1 ? 'Revoir' : (p > 0 ? 'Continuer' : 'Commencer');
    var statut = p >= 1 ? '<span class="tag tag-ok">Terminée</span>' : (p > 0 ? '<span class="tag">En cours</span>' : '');
    return '<article class="mission m' + n + (p >= 1 ? ' finie' : '') + '">' +
      '<div class="mission-haut"><span class="mission-num">0' + n + '</span>' + statut + '</div>' +
      '<div class="mission-icone">' + icone(MISSIONS[n].icone) + '</div>' +
      '<h2>' + esc(M.titre) + '</h2>' +
      '<p class="mission-objet">' + esc(M.objet) + '</p>' +
      '<p class="mission-quoi">' + esc(MISSIONS[n].quoi) + '</p>' +
      '<div class="mission-niveau">Difficulté ' + barres(n) + '</div>' +
      '<div class="mission-bas"><div class="jauge"><b style="width:' + Math.round(p * 100) + '%"></b></div>' +
      '<a class="btn btn-plein" href="#m' + n + '">' + libelle + '</a></div>' +
      '</article>';
  }
  function orbite() {
    var sat = [
      { ic: 'camera', a: -90, sens: 'in' }, { ic: 'moteur', a: -30, sens: 'out' }, { ic: 'micro', a: 30, sens: 'in' },
      { ic: 'hautparleur', a: 90, sens: 'out' }, { ic: 'lidar', a: 150, sens: 'in' }, { ic: 'helice', a: 210, sens: 'out' }
    ];
    var r = 150, c = 200, html = '';
    sat.forEach(function (s, i) {
      var x = c + r * Math.cos(s.a * Math.PI / 180), y = c + r * Math.sin(s.a * Math.PI / 180);
      var chemin = s.sens === 'in' ? 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + ' L200 200' : 'M200 200 L' + x.toFixed(1) + ' ' + y.toFixed(1);
      html += '<line x1="200" y1="200" x2="' + x.toFixed(1) + '" y2="' + y.toFixed(1) + '" class="rayon ' + s.sens + '"/>' +
        '<circle r="4" class="impulsion ' + s.sens + '"><animateMotion dur="2.4s" begin="' + (i * 0.4) + 's" repeatCount="indefinite" path="' + chemin + '"/></circle>' +
        '<g transform="translate(' + (x - 26).toFixed(1) + ' ' + (y - 26).toFixed(1) + ')"><g class="contre"><rect width="52" height="52" rx="16" class="sat-fond ' + s.sens + '"/>' +
        '<svg x="10" y="10" width="32" height="32" viewBox="0 0 48 48" class="sat-ic">' + D.icones[s.ic] + '</svg></g></g>';
    });
    return '<svg class="orbite" viewBox="0 0 400 400" aria-hidden="true">' +
      '<circle cx="200" cy="200" r="150" class="anneau"/><circle cx="200" cy="200" r="96" class="anneau a2"/>' +
      '<g class="tourne">' + html + '</g>' +
      '<g class="coeur"><rect x="160" y="160" width="80" height="80" rx="22"/><svg x="174" y="174" width="52" height="52" viewBox="0 0 48 48">' + D.icones.puce + '</svg></g>' +
      '</svg>' +
      '<div class="orbite-legende"><span class="l-info">capteurs → information</span><span class="l-energie">énergie → actionneurs</span></div>';
  }
  function vueAccueil() {
    var id = etat.eleve.prenom;
    var identite = id
      ? '<div class="bonjour"><p>Salut <b>' + esc(id) + '</b>' + (etat.eleve.classe ? ' <span class="classe">' + esc(etat.eleve.classe) + '</span>' : '') +
        ' ! Ton travail est là, reprends où tu en étais.</p><button type="button" class="lien" id="pas-moi">Ce n’est pas moi</button></div>'
      : '<form class="identite" id="identite" autocomplete="off">' +
        '<label><span>Prénom</span><input id="in-prenom" maxlength="30" required placeholder="Ton prénom"></label>' +
        '<label class="petit"><span>Classe</span><input id="in-classe" maxlength="10" placeholder="5A"></label>' +
        '<button class="btn btn-plein" type="submit">C’est parti</button>' +
        '</form><p class="aide-identite">Déjà commencé sur un autre ordinateur ? <button type="button" class="lien" id="reprendre-haut">Reprends ta sauvegarde</button></p>';
    vue.innerHTML =
      '<section class="hero">' +
        '<div class="hero-texte">' +
          '<p class="surtitre">Technologie · 5e · 3 missions</p>' +
          '<h1>Ouvre les objets <span class="degrade">high-tech</span>, regarde ce qui se passe à l’intérieur.</h1>' +
          '<p class="chapo">Montres, drones, robots : ils perçoivent le monde, décident, puis agissent. Découvre comment, mission après mission.</p>' +
          identite +
        '</div>' +
        '<div class="hero-visuel">' + orbite() + '</div>' +
      '</section>' +
      '<section class="missions' + (id ? '' : ' verrou') + '">' + [1, 2, 3].map(carteMission).join('') + '</section>' +
      '<section class="panneau panneau-sauvegarde">' +
        '<div class="ps-icone">' + icone('batterie') + '</div>' +
        '<div class="ps-texte"><h2>Ton travail est enregistré</h2>' +
        '<p>À chaque réponse, ton travail est enregistré dans ce navigateur. Pour le garder en sécurité ou le continuer sur un autre ordinateur, <b>télécharge ta sauvegarde</b> et range-la dans ton Drive. À la fin, imprime ton bilan en PDF pour le rendre sur Classroom.</p></div>' +
        '<div class="ps-actions">' +
          (id ? '<button type="button" class="btn btn-plein" id="ps-telecharger">Télécharger ma sauvegarde</button>' : '') +
          '<button type="button" class="btn" id="ps-reprendre">Reprendre une sauvegarde</button>' +
        '</div>' +
      '</section>';

    var form = $('#identite');
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var p = $('#in-prenom').value.trim().replace(/\s+/g, ' ');
        var c = $('#in-classe').value.trim().toUpperCase().replace(/\s+/g, '');
        if (!p) { $('#in-prenom').focus(); return; }
        etat.eleve.prenom = p.slice(0, 30);
        etat.eleve.classe = c.slice(0, 10);
        trace('APP', 'ouverture', '', { premiere: true });
        sauver();
        route();
        toast('Bienvenue ' + etat.eleve.prenom + ' ! Commence par la mission 1.');
      });
      $('#in-prenom').focus();
    }
    var pasMoi = $('#pas-moi');
    if (pasMoi) pasMoi.addEventListener('click', function () {
      if (!window.confirm('Effacer le travail de ' + etat.eleve.prenom + ' sur cet ordinateur ? (Pense d’abord à télécharger sa sauvegarde si besoin.)')) return;
      etat = etatVide();
      try { localStorage.removeItem(CLE); } catch (e) { /* rien */ }
      etat.maj = null;
      route();
    });
    ['#ps-reprendre', '#reprendre-haut'].forEach(function (s) {
      var b = $(s); if (b) b.addEventListener('click', function () { inputFichier.click(); });
    });
    var pt = $('#ps-telecharger'); if (pt) pt.addEventListener('click', telecharger);
  }

  function enteteMission(n, consigne) {
    var M = D['m' + n];
    return '<section class="entete-mission m' + n + '">' +
      '<div class="em-titre"><p class="surtitre">Mission ' + n + ' · difficulté ' + barres(n) + '</p>' +
      '<h1>' + esc(M.titre) + '</h1><p class="em-objet">' + icone(MISSIONS[n].icone) + esc(M.objet) + '</p></div>' +
      '<p class="consigne">' + consigne + '</p></section>';
  }
  function finMission(n) {
    var m = etat['m' + n];
    if (m.fini) return;
    m.fini = true; m.fin = maintenant();
    trace('M' + n, 'fin_mission', 'ok');
    sauver();
    plusTard(function () { toast('Mission ' + n + ' terminée ! Pense à télécharger ta sauvegarde.'); }, 400);
  }
  function retour(el, type, html) {
    if (!el) return;
    el.className = 'retour visible ' + type;
    el.innerHTML = html;
  }

  // ------------------------------------------------------------------ mission 1 : tri express
  function vueM1() {
    var m = etat.m1;
    if (!m.debut) m.debut = maintenant();
    trace('M1', 'ouverture');
    sauver();
    vue.innerHTML = enteteMission(1,
      'Chaque carte montre un composant d’un objet high-tech. S’il <b>prélève une information</b>, c’est un <b class="t-info">capteur</b>. ' +
      'S’il <b>agit</b> (mouvement, son, chaleur, lumière), c’est un <b class="t-energie">actionneur</b>. ' +
      'Fais glisser la carte du bon côté, ou clique sur un côté (flèches ← → du clavier).') +
      '<div class="pastilles" id="pastilles"></div>' +
      '<section class="arene" id="arene">' +
        '<button type="button" class="zone zone-capteur" data-choix="capteur"><span class="zone-fleche">←</span><span class="zone-titre">Capteur</span><span class="zone-sous">il perçoit une information</span></button>' +
        '<div class="pile" id="pile"></div>' +
        '<button type="button" class="zone zone-actionneur" data-choix="actionneur"><span class="zone-fleche">→</span><span class="zone-titre">Actionneur</span><span class="zone-sous">il agit sur le monde</span></button>' +
      '</section>' +
      '<div class="retour" id="retour" aria-live="polite"></div>' +
      '<div id="m1-fin"></div>';

    var arene = $('#arene'), pile = $('#pile'), zoneRetour = $('#retour');
    var verrou = false;

    function courante() {
      for (var i = 0; i < D.m1.cartes.length; i++) {
        var r = m.rep[D.m1.cartes[i].id];
        if (!r || !r.ok) return D.m1.cartes[i];
      }
      return null;
    }
    function dessinerPastilles() {
      var cour = courante();
      $('#pastilles').innerHTML = D.m1.cartes.map(function (c) {
        var r = m.rep[c.id], cls = '';
        if (r && r.ok) cls = r.premierOk ? 'ok' : 'moyen';
        else if (cour && c.id === cour.id) cls = 'actuelle';
        return '<i class="' + cls + '"></i>';
      }).join('');
    }
    function dessinerPile() {
      dessinerPastilles();
      var c = courante();
      if (!c) { pile.innerHTML = ''; arene.classList.add('vide'); dessinerFin(); return; }
      var reste = D.m1.cartes.filter(function (x) { var r = m.rep[x.id]; return !r || !r.ok; }).length;
      pile.innerHTML =
        (reste > 2 ? '<div class="carte fantome f2"></div>' : '') +
        (reste > 1 ? '<div class="carte fantome f1"></div>' : '') +
        '<article class="carte entree" id="carte" tabindex="0" aria-label="' + esc(c.nom) + '">' +
          '<div class="carte-objet">' + esc(c.objet) + '</div>' +
          '<div class="carte-icone">' + icone(c.icone) + '</div>' +
          '<h2>' + esc(c.nom) + '</h2>' +
          '<p class="carte-quoi">' + esc(c.quoi) + '</p>' +
          '<button type="button" class="lien lien-indice" id="btn-indice">Besoin d’un indice ?</button>' +
          '<p class="indice" id="indice" hidden>' + esc(c.indice) + '</p>' +
        '</article>';
      var carte = $('#carte');
      $('#btn-indice').addEventListener('click', function (e) {
        e.stopPropagation();
        var ind = $('#indice');
        if (!ind.hidden) return;
        ind.hidden = false; this.hidden = true;
        m.indices++;
        trace('M1-' + c.id, 'indice_vu');
        sauver();
      });
      brancherGlisser(carte);
    }
    function brancherGlisser(carte) {
      var x0 = null, dx = 0;
      carte.addEventListener('pointerdown', function (e) {
        if (verrou || e.target.closest('button')) return;
        x0 = e.clientX; dx = 0;
        try { carte.setPointerCapture(e.pointerId); } catch (err) { /* rien */ }
        carte.classList.add('glisse');
      });
      carte.addEventListener('pointermove', function (e) {
        if (x0 === null) return;
        dx = e.clientX - x0;
        carte.style.transform = 'translateX(' + dx + 'px) rotate(' + (dx / 16) + 'deg)';
        arene.classList.toggle('vise-capteur', dx < -60);
        arene.classList.toggle('vise-actionneur', dx > 60);
      });
      function lacher() {
        if (x0 === null) return;
        x0 = null;
        carte.classList.remove('glisse');
        arene.classList.remove('vise-capteur', 'vise-actionneur');
        if (Math.abs(dx) > 110) choisir(dx < 0 ? 'capteur' : 'actionneur');
        else carte.style.transform = '';
      }
      carte.addEventListener('pointerup', lacher);
      carte.addEventListener('pointercancel', lacher);
    }
    function choisir(choix) {
      if (verrou) return;
      var c = courante();
      if (!c) return;
      var ok = choix === c.type;
      var r = m.rep[c.id];
      if (!r) r = m.rep[c.id] = { premier: choix, premierOk: ok, essais: 0, ok: false };
      r.essais++;
      trace('M1-' + c.id, 'validation', ok ? 'ok' : 'ko', { choix: choix, essai: r.essais });
      var carte = $('#carte');
      var zone = $('.zone-' + choix, arene);
      zone.classList.remove('flash-ok', 'flash-ko'); void zone.offsetWidth;
      if (ok) {
        r.ok = true;
        sauver();
        verrou = true;
        zone.classList.add('flash-ok');
        carte.classList.remove('entree');
        carte.style.transform = '';
        carte.classList.add(choix === 'capteur' ? 'part-gauche' : 'part-droite');
        var derniere = !courante();
        retour(zoneRetour, 'ok',
          '<div class="retour-tete"><span class="puce-ok">✓</span><b>' + (r.essais === 1 ? 'Bien vu !' : 'C’est ça !') + '</b> ' +
          esc(c.nom) + ' (' + esc(c.objet.toLowerCase()) + ') est un <b class="t-' + (c.type === 'capteur' ? 'info' : 'energie') + '">' + c.type + '</b>.</div>' +
          '<p>' + esc(c.explication) + '</p>' +
          '<button type="button" class="btn btn-plein" id="suivante">' + (derniere ? 'Voir mon résultat' : 'Carte suivante →') + '</button>');
        var suiv = $('#suivante');
        suiv.addEventListener('click', suivante);
        plusTard(function () { suiv.focus({ preventScroll: true }); }, 50);
        dessinerPastilles();
      } else {
        sauver();
        zone.classList.add('flash-ko');
        carte.style.transform = '';
        carte.classList.remove('secoue', 'entree'); void carte.offsetWidth; carte.classList.add('secoue');
        retour(zoneRetour, 'ko',
          '<div class="retour-tete"><span class="puce-ko">✗</span><b>Pas tout à fait…</b></div>' +
          '<p>Demande-toi : est-ce que ce composant <b>prélève une information</b> sur son environnement ou sur l’utilisateur ? ' +
          'Ou est-ce qu’il <b>produit une action</b> : mouvement, son, chaleur, lumière ? Réessaie' +
          (r.essais === 1 ? ', et n’hésite pas à demander un indice.' : '.') + '</p>');
      }
    }
    function suivante() {
      verrou = false;
      zoneRetour.className = 'retour';
      zoneRetour.innerHTML = '';
      dessinerPile();
      var c = $('#carte'); if (c) c.focus({ preventScroll: true });
    }
    function dessinerFin() {
      finMission(1);
      var premier = D.m1.cartes.filter(function (c) { return m.rep[c.id] && m.rep[c.id].premierOk; }).length;
      function colonne(type) {
        return D.m1.cartes.filter(function (c) { return c.type === type; }).map(function (c) {
          var bon = m.rep[c.id] && m.rep[c.id].premierOk;
          return '<li>' + icone(c.icone) + '<span><b>' + esc(c.nom) + '</b><small>' + esc(c.objet) + '</small></span><em class="' + (bon ? 'ok' : 'moyen') + '">' + (bon ? '✓' : '2e essai') + '</em></li>';
        }).join('');
      }
      $('#m1-fin').innerHTML =
        '<section class="panneau fin m1">' +
          '<div class="fin-tete"><div><p class="surtitre">Mission 1 terminée</p><h2>Du premier coup : <span class="gros">' + premier + '</span> / ' + D.m1.cartes.length + '</h2></div>' +
          '<div class="fin-actions"><a class="btn btn-plein" href="#m2">Mission 2 →</a><button type="button" class="btn" id="rejouer1">Rejouer</button></div></div>' +
          '<div class="tri-final"><div class="tri-col info"><h3>Capteurs</h3><ul>' + colonne('capteur') + '</ul></div>' +
          '<div class="tri-col energie"><h3>Actionneurs</h3><ul>' + colonne('actionneur') + '</ul></div></div>' +
          '<div class="retenir"><h3>À retenir</h3>' +
          '<p>Un <b class="t-info">capteur</b> prélève une information sur son environnement ou sur l’utilisateur (lumière, son, distance, mouvement, toucher…) et la transforme en signal électrique.</p>' +
          '<p>Un <b class="t-energie">actionneur</b> transforme une énergie (souvent électrique) pour agir : faire bouger, chauffer, éclairer, produire un son…</p></div>' +
        '</section>';
      $('#rejouer1').addEventListener('click', function () {
        if (!window.confirm('Rejouer la mission 1 ? Tes réponses seront effacées et ton bilan recalculé.')) return;
        etat.m1 = completer(etatVide().m1, { debut: maintenant() });
        trace('M1', 'rejouer');
        sauver();
        route();
      });
    }

    $$('.zone', arene).forEach(function (z) {
      z.addEventListener('click', function () { choisir(z.getAttribute('data-choix')); });
    });
    function clavier(e) {
      if (e.target && /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
      if (e.key === 'ArrowLeft') { e.preventDefault(); choisir('capteur'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); choisir('actionneur'); }
    }
    document.addEventListener('keydown', clavier);
    arrets.push(function () { document.removeEventListener('keydown', clavier); });
    dessinerPile();
  }

  // ------------------------------------------------------------------ schéma des deux chaînes (missions 2 et 3)
  function schema(action) {
    function bloc(k) {
      var b = D.blocs[k];
      return '<div class="bloc bloc-' + b.chaine + '" data-bloc="' + k + '" tabindex="0" role="button" aria-label="Bloc ' + b.nom + '">' +
        '<div class="bloc-nom">' + b.nom + '</div><div class="bloc-role">' + b.role + '</div>' +
        '<div class="bloc-depot" id="depot-' + k + '"></div></div>';
    }
    function fl(cls) { return '<div class="fleche ' + cls + '" aria-hidden="true"><span></span></div>'; }
    return '<div class="schema" id="schema">' +
      '<div class="fond-chaine fond-info"></div><div class="fond-chaine fond-energie"></div>' +
      '<div class="chaine-titre titre-info">Chaîne d’information</div>' +
      bloc('acquerir') + fl('fi1') + bloc('traiter') + fl('fi2') + bloc('communiquer') +
      '<div class="ordres" aria-hidden="true"><span>ordres</span></div>' +
      '<div class="chaine-titre titre-energie">Chaîne d’énergie</div>' +
      bloc('alimenter') + fl('fe1') + bloc('distribuer') + fl('fe2') + bloc('convertir') + fl('fe3') + bloc('transmettre') + fl('fe4') +
      '<div class="action-finale">' + esc(action) + '</div>' +
      '</div>';
  }
  function puceComposant(c, cls) {
    return '<button type="button" class="comp ' + (cls || '') + '" data-id="' + c.id + '" draggable="true">' + icone(c.icone) + '<span>' + esc(c.nom) + '</span></button>';
  }
  // Clic sur un composant puis sur un bloc, ou glisser-déposer à la souris.
  function brancherPlacement(racine, rappels) {
    racine.addEventListener('click', function (e) {
      var comp = e.target.closest('.comp');
      var bloc = e.target.closest('.bloc');
      // Un composant est déjà choisi et on clique sur un autre composant posé dans un bloc : c’est le bloc qui est visé.
      var choisi = rappels.courante();
      if (comp && bloc && choisi && choisi !== comp.getAttribute('data-id')) { rappels.bloc(bloc.getAttribute('data-bloc')); return; }
      if (comp && racine.contains(comp) && !comp.classList.contains('fige')) { rappels.selection(comp.getAttribute('data-id')); return; }
      if (bloc) { rappels.bloc(bloc.getAttribute('data-bloc')); return; }
      if (e.target.closest('.bac')) rappels.bac();
    });
    racine.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('bloc')) {
        e.preventDefault(); rappels.bloc(e.target.getAttribute('data-bloc'));
      }
    });
    racine.addEventListener('dragstart', function (e) {
      var comp = e.target.closest && e.target.closest('.comp');
      if (!comp || comp.classList.contains('fige')) { e.preventDefault(); return; }
      e.dataTransfer.setData('text/plain', comp.getAttribute('data-id'));
      e.dataTransfer.effectAllowed = 'move';
      comp.classList.add('en-vol');
    });
    racine.addEventListener('dragend', function (e) {
      var comp = e.target.closest && e.target.closest('.comp'); if (comp) comp.classList.remove('en-vol');
      $$('.survol', racine).forEach(function (x) { x.classList.remove('survol'); });
    });
    racine.addEventListener('dragover', function (e) {
      var cible = e.target.closest('.bloc') || e.target.closest('.bac');
      if (!cible) return;
      e.preventDefault();
      $$('.survol', racine).forEach(function (x) { if (x !== cible) x.classList.remove('survol'); });
      cible.classList.add('survol');
    });
    racine.addEventListener('drop', function (e) {
      var id = e.dataTransfer.getData('text/plain');
      var bloc = e.target.closest('.bloc'), bac = e.target.closest('.bac');
      $$('.survol', racine).forEach(function (x) { x.classList.remove('survol'); });
      if (!id || (!bloc && !bac)) return;
      e.preventDefault();
      if (bloc) rappels.deposer(id, bloc.getAttribute('data-bloc'));
      else rappels.deposerBac(id);
    });
  }
  function flashBloc(cle, type) {
    var b = $('.bloc[data-bloc="' + cle + '"]');
    if (!b) return;
    b.classList.remove('flash-ok', 'flash-ko'); void b.offsetWidth; b.classList.add('flash-' + type);
  }

  // ------------------------------------------------------------------ mission 2 : robot aspirateur
  function vueM2() {
    var m = etat.m2;
    if (!m.debut) m.debut = maintenant();
    trace('M2', 'ouverture');
    sauver();
    vue.innerHTML = enteteMission(2,
      'Ce robot fait le ménage tout seul. Il a une <b class="t-info">chaîne d’information</b> pour percevoir et décider, et une <b class="t-energie">chaîne d’énergie</b> pour se déplacer. ' +
      '<b>Clique sur un composant</b>, puis <b>sur le bloc</b> où il travaille (tu peux aussi le faire glisser). Chaque réponse est vérifiée tout de suite.') +
      '<div class="scene-cadre">' + sceneRobot() + '<div class="scene-legende" id="legende"><i></i><span>Patrouille en cours…</span></div></div>' +
      '<section class="etape" id="m2-etape1"><h2 class="etape-titre"><span>1</span>Range les 8 composants dans les chaînes</h2>' +
        '<div class="bac" id="bac" aria-label="Composants à placer"></div>' + schema(D.m2.action) +
        '<div class="retour" id="retour" aria-live="polite"></div></section>' +
      '<section class="etape" id="m2-etape2" hidden></section>' +
      '<div id="m2-fin"></div>';

    var robot = demarrerRobot();
    var selection = null;
    var zoneRetour = $('#retour');

    function attendus(bloc) { return D.m2.composants.filter(function (c) { return c.bloc === bloc; }).length; }
    function tousPlaces() { return D.m2.composants.every(function (c) { return m.places[c.id]; }); }
    function dessiner() {
      var libres = D.m2.composants.filter(function (c) { return !m.places[c.id]; });
      $('#bac').innerHTML = libres.length
        ? libres.map(function (c) { return puceComposant(c, c.id === selection ? 'sel' : ''); }).join('')
        : '<p class="bac-vide">Tous les composants sont à leur place.</p>';
      Object.keys(D.blocs).forEach(function (k) {
        var dedans = D.m2.composants.filter(function (c) { return m.places[c.id] === k; });
        var vides = Math.max(0, attendus(k) - dedans.length);
        $('#depot-' + k).innerHTML = dedans.map(function (c) { return puceComposant(c, 'fige'); }).join('') +
          new Array(vides + 1).join('<span class="emplacement"></span>');
      });
      $('#schema').classList.toggle('choix-en-cours', !!selection);
    }
    function tenter(id, bloc) {
      var c = parId(D.m2.composants, id);
      if (!c || m.places[id]) return;
      var ok = c.bloc === bloc;
      if (!(id in m.premier)) m.premier[id] = ok;
      trace('M2-' + id, 'validation', ok ? 'ok' : 'ko', { bloc: bloc });
      selection = null;
      if (ok) {
        m.places[id] = bloc;
        sauver();
        dessiner();
        flashBloc(bloc, 'ok');
        retour(zoneRetour, 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>' + esc(c.nom) + '</b> → ' + D.blocs[bloc].nom + '</div><p>' + esc(c.explication) + '</p>');
        if (tousPlaces()) plusTard(function () { afficherEtape2(true); }, 700);
      } else {
        sauver();
        dessiner();
        flashBloc(bloc, 'ko');
        var memeChaine = D.blocs[bloc].chaine === D.blocs[c.bloc].chaine;
        retour(zoneRetour, 'ko', '<div class="retour-tete"><span class="puce-ko">✗</span><b>' + esc(c.nom) + '</b> ne va pas dans « ' + D.blocs[bloc].nom + ' ».</div><p>' +
          (memeChaine
            ? 'Tu es dans la bonne chaîne ! Relis le rôle écrit dans chaque bloc : que fait vraiment ce composant ?'
            : 'Ce composant appartient à l’autre chaîne. Est-ce qu’il s’occupe d’<b class="t-info">information</b> ou d’<b class="t-energie">énergie</b> ?') + '</p>');
      }
    }
    brancherPlacement($('#m2-etape1'), {
      courante: function () { return selection; },
      selection: function (id) { selection = selection === id ? null : id; dessiner(); },
      bloc: function (k) {
        if (!selection) { retour(zoneRetour, 'info', '<p>Clique d’abord sur un composant du bac, puis sur ce bloc.</p>'); return; }
        tenter(selection, k);
      },
      bac: function () { selection = null; dessiner(); },
      deposer: function (id, k) { tenter(id, k); },
      deposerBac: function () { /* déjà dans le bac */ }
    });
    dessiner();

    // ----- étape 2 : remettre la réaction du robot dans l’ordre
    function afficherEtape2(defiler) {
      var s = $('#m2-etape2');
      s.hidden = false;
      var o = m.ordre;
      s.innerHTML = '<h2 class="etape-titre"><span>2</span>Alerte escalier !</h2>' +
        '<p class="consigne-etape">' + esc(D.m2.ordre.consigne) + ' Clique sur les étapes dans l’ordre où elles se produisent.</p>' +
        '<div class="ordre"><div class="ordre-props" id="props"></div><ol class="ordre-suite" id="suite"></ol></div>' +
        '<div class="actions-etape"><button type="button" class="btn btn-plein" id="verif-ordre">Vérifier l’ordre</button>' +
        '<button type="button" class="btn" id="vider-ordre">Tout reprendre</button></div>' +
        '<div class="retour" id="retour2" aria-live="polite"></div>';
      var marques = {};
      function dessinerOrdre() {
        var props = D.m2.ordre.etapes.filter(function (e) { return o.seq.indexOf(e.id) < 0; });
        $('#props').innerHTML = o.ok ? '' : (props.map(function (e) {
          return '<button type="button" class="etape-carte" data-id="' + e.id + '">' + esc(e.texte) + '</button>';
        }).join('') || '<p class="bac-vide">Toutes les étapes sont placées.</p>');
        var html = '';
        for (var i = 0; i < 4; i++) {
          var id = o.seq[i], e = id ? parId(D.m2.ordre.etapes, id) : null;
          html += '<li class="' + (e ? 'rempli ' : '') + (marques[i] || '') + '">' + (e ? '<button type="button" class="etape-placee" data-i="' + i + '"' + (o.ok ? ' disabled' : '') + '>' + esc(e.texte) + '</button>' : '<span>…</span>') + '</li>';
        }
        $('#suite').innerHTML = html;
        $('#verif-ordre').disabled = o.ok || o.seq.length < 4;
        $('#vider-ordre').hidden = o.ok;
      }
      $('#props').addEventListener('click', function (e) {
        var b = e.target.closest('.etape-carte'); if (!b || o.seq.length >= 4) return;
        o.seq.push(b.getAttribute('data-id')); marques = {}; sauver(); dessinerOrdre();
      });
      $('#suite').addEventListener('click', function (e) {
        var b = e.target.closest('.etape-placee'); if (!b || o.ok) return;
        o.seq.splice(Number(b.getAttribute('data-i')), 1); marques = {}; sauver(); dessinerOrdre();
      });
      $('#vider-ordre').addEventListener('click', function () { o.seq = []; marques = {}; sauver(); dessinerOrdre(); });
      $('#verif-ordre').addEventListener('click', function () {
        var sol = D.m2.ordre.solution, faux = 0;
        marques = {};
        for (var i = 0; i < 4; i++) { var bon = o.seq[i] === sol[i]; marques[i] = bon ? 'ok' : 'ko'; if (!bon) faux++; }
        o.essais++;
        if (o.premierOk === null) o.premierOk = faux === 0;
        trace('M2-ordre', 'validation', faux ? 'ko' : 'ok', { essai: o.essais, faux: faux });
        if (!faux) {
          o.ok = true;
          sauver(); dessinerOrdre();
          retour($('#retour2'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Parfait !</b></div><p>L’information part du capteur, la carte électronique décide, puis l’énergie est envoyée aux moteurs : le robot recule à temps.</p>');
          afficherFin(true);
        } else {
          sauver(); dessinerOrdre();
          retour($('#retour2'), 'ko', '<div class="retour-tete"><span class="puce-ko">✗</span><b>' + faux + ' étape' + (faux > 1 ? 's' : '') + ' mal placée' + (faux > 1 ? 's' : '') + '.</b></div>' +
            '<p>Suis le chemin dans le schéma : d’abord on <b class="t-info">perçoit</b>, ensuite on <b class="t-info">décide</b>, puis on <b class="t-energie">dose l’énergie</b> et enfin on <b class="t-energie">agit</b>. Clique sur une étape placée pour la retirer.</p>');
        }
      });
      dessinerOrdre();
      if (defiler) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    // ----- fin : simulation complète
    function afficherFin(nouvelle) {
      var premier = D.m2.composants.filter(function (c) { return m.premier[c.id]; }).length;
      $('#m2-fin').innerHTML =
        '<section class="panneau fin m2">' +
          '<div class="fin-tete"><div><p class="surtitre">Mission 2 réussie</p><h2>Du premier coup : <span class="gros">' + premier + '</span> / ' + D.m2.composants.length + ' composants' +
          (m.ordre.premierOk ? ', et l’ordre juste ✓' : '') + '</h2></div>' +
          '<div class="fin-actions"><button type="button" class="btn btn-plein" id="simuler">▶ Lancer la simulation</button><a class="btn" href="#m3">Mission 3 →</a><button type="button" class="btn btn-discret" id="rejouer2">Rejouer</button></div></div>' +
          '<div class="retenir"><h3>À retenir</h3>' +
          '<p>La <b class="t-info">chaîne d’information</b> <b>acquiert</b> les informations (capteurs), les <b>traite</b> (microcontrôleur) et <b>communique</b> avec l’utilisateur ou d’autres appareils.</p>' +
          '<p>La <b class="t-energie">chaîne d’énergie</b> <b>alimente</b> (batterie), <b>distribue</b> l’énergie selon les <b>ordres</b> reçus de la chaîne d’information, la <b>convertit</b> (moteurs, actionneurs) et la <b>transmet</b> jusqu’à l’action.</p></div>' +
        '</section>';
      $('#simuler').addEventListener('click', simuler);
      $('#rejouer2').addEventListener('click', function () {
        if (!window.confirm('Rejouer la mission 2 ? Tes réponses seront effacées et ton bilan recalculé.')) return;
        etat.m2 = completer(etatVide().m2, { debut: maintenant() });
        trace('M2', 'rejouer');
        sauver();
        route();
      });
      if (nouvelle) {
        finMission(2);
        plusTard(function () { $('#m2-fin').scrollIntoView({ behavior: 'smooth', block: 'start' }); plusTard(simuler, 700); }, 600);
      }
    }
    function allumer(blocs, texte, chaine) {
      $$('.bloc.vif').forEach(function (b) { b.classList.remove('vif'); });
      blocs.forEach(function (k) { var b = $('.bloc[data-bloc="' + k + '"]'); if (b) b.classList.add('vif'); });
      var l = $('#legende');
      l.className = 'scene-legende ' + (chaine || '');
      $('span', l).textContent = texte;
    }
    function simuler() {
      trace('M2', 'simulation');
      sauver();
      $('.scene-cadre').scrollIntoView({ behavior: 'smooth', block: 'start' });
      $('#schema').classList.add('vivant');
      robot.scenario([
        { x: 470, y: 150, debut: function () { allumer(['alimenter', 'distribuer', 'convertir', 'transmettre'], 'Le robot avance vers l’escalier…', 'energie'); } },
        { x: 549, y: 150, lent: true },
        { pause: 1300, debut: function () { robot.infrarouge(true); allumer(['acquerir'], 'Capteurs de chute : du vide sous l’avant !', 'info'); } },
        { pause: 1300, debut: function () { allumer(['traiter'], 'Carte électronique : je dois reculer.', 'info'); } },
        { pause: 1300, debut: function () { $('#schema').classList.add('ordres-actifs'); allumer(['distribuer'], 'Carte de commande : courant inversé dans les moteurs.', 'energie'); } },
        { x: 440, y: 150, recul: true, debut: function () { allumer(['convertir', 'transmettre'], 'Moteurs et roues : le robot recule. Sauvé !', 'energie'); } },
        { pause: 900, debut: function () { robot.infrarouge(false); allumer(['communiquer'], 'Module Wi-Fi : « Zone dangereuse évitée » envoyé au smartphone.', 'info'); } },
        { pause: 1600, fin: function () { $('#schema').classList.remove('ordres-actifs'); allumer([], 'Patrouille en cours…', ''); } }
      ]);
    }

    if (tousPlaces()) afficherEtape2(false);
    if (m.ordre.ok) afficherFin(false);
  }

  // Salon vu de dessus + robot piloté image par image
  function sceneRobot() {
    var poussieres = '';
    for (var i = 0; i < 34; i++) {
      var x = 30 + ((i * 97) % 520), y = 70 + ((i * 53) % 170);
      poussieres += '<circle cx="' + x + '" cy="' + y + '" r="' + (1.6 + (i % 3) * 0.7) + '" class="poussiere"/>';
    }
    return '<svg class="scene scene-robot" viewBox="0 0 640 260" role="img" aria-label="Salon vu de dessus : un robot aspirateur fait le ménage près d’un escalier">' +
      '<defs><pattern id="parquet" width="64" height="32" patternUnits="userSpaceOnUse"><rect width="64" height="32" fill="#151C3F"/><path d="M0 16H64M0 0H64M32 0V16M8 16V32M56 16V32" stroke="#1D2654" stroke-width="2"/></pattern>' +
      '<radialGradient id="g-lidar" cx="0" cy="0.5" r="1"><stop offset="0" stop-color="#2EE6FF" stop-opacity=".55"/><stop offset="1" stop-color="#2EE6FF" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="640" height="260" rx="18" fill="url(#parquet)"/>' +
      '<rect x="200" y="100" width="190" height="104" rx="16" class="tapis"/>' +
      '<rect x="40" y="14" width="210" height="36" rx="12" class="meuble"/><rect x="48" y="20" width="60" height="24" rx="8" class="coussin"/><rect x="114" y="20" width="60" height="24" rx="8" class="coussin"/><rect x="180" y="20" width="60" height="24" rx="8" class="coussin"/>' +
      '<rect x="330" y="14" width="140" height="30" rx="8" class="meuble"/>' +
      '<circle cx="22" cy="236" r="14" class="plante"/><circle cx="16" cy="230" r="8" class="plante2"/>' +
      '<g class="escalier"><rect x="566" y="64" width="74" height="166" class="vide"/><path d="M566 64V230M584 64V230M602 64V230M620 64V230"/><text x="603" y="250" text-anchor="middle">escalier</text></g>' +
      '<g id="poussieres">' + poussieres + '</g>' +
      '<g id="robot" transform="translate(90 130)">' +
        '<circle r="21" class="robot-corps"/>' +
        '<g id="robot-ir" opacity="0"><path d="M18 -10 L44 -16 M20 0 L48 0 M18 10 L44 16" class="ir"/></g>' +
        '<g class="lidar-faisceau"><path d="M0 0 L130 -22 A132 132 0 0 1 130 22 Z" fill="url(#g-lidar)"/></g>' +
        '<path d="M15 -14 A20.5 20.5 0 0 1 15 14" class="robot-pare-chocs"/>' +
        '<circle r="7.5" class="robot-tourelle"/><circle r="2.5" cx="0" cy="0" class="robot-oeil"/>' +
      '</g></svg>';
  }
  function demarrerRobot() {
    var svg = $('.scene-robot');
    var robot = $('#robot', svg), ir = $('#robot-ir', svg);
    var dust = $$('.poussiere', svg).map(function (c) { return { el: c, x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), t: 0 }; });
    var R = { x: 90, y: 130, a: 0 };
    var tournee = [[300, 130], [500, 130], [500, 215], [120, 215], [120, 75], [480, 75], [480, 175], [200, 175], [90, 130]];
    var idx = 0, file = [];
    var raf = null, avant = null;
    function norm(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
    function suivant() { var p = tournee[idx]; idx = (idx + 1) % tournee.length; return { x: p[0], y: p[1] }; }
    function image(t) {
      var dt = avant ? Math.min(0.05, (t - avant) / 1000) : 0.016;
      avant = t;
      if (!file.length) file.push(suivant());
      var c = file[0];
      if (c.debut) { var f = c.debut; c.debut = null; f(); }
      if (c.pause !== undefined) {
        if (c.reste === undefined) c.reste = c.pause;
        c.reste -= dt * 1000;
        if (c.reste <= 0) { file.shift(); if (c.fin) c.fin(); }
      } else {
        var dx = c.x - R.x, dy = c.y - R.y, d = Math.hypot(dx, dy);
        if (d < 1.5) { file.shift(); if (c.fin) c.fin(); }
        else if (c.recul) { var vr = Math.min(d, 60 * dt); R.x += dx / d * vr; R.y += dy / d * vr; }
        else {
          var cap = Math.atan2(dy, dx), ecart = norm(cap - R.a), rot = 3.4 * dt;
          if (Math.abs(ecart) > 0.04) R.a += Math.max(-rot, Math.min(rot, ecart));
          else { R.a = cap; var v = Math.min(d, (c.lent ? 34 : 90) * dt); R.x += dx / d * v; R.y += dy / d * v; }
        }
      }
      robot.setAttribute('transform', 'translate(' + R.x.toFixed(1) + ' ' + R.y.toFixed(1) + ') rotate(' + (R.a * 180 / Math.PI).toFixed(1) + ')');
      var now = t;
      dust.forEach(function (p) {
        if (!p.t && Math.hypot(p.x - R.x, p.y - R.y) < 19) { p.t = now; p.el.classList.add('aspiree'); }
        else if (p.t && now - p.t > 9000) { p.t = 0; p.el.classList.remove('aspiree'); }
      });
      raf = requestAnimationFrame(image);
    }
    raf = requestAnimationFrame(image);
    arrets.push(function () { cancelAnimationFrame(raf); });
    return {
      scenario: function (liste) { file = liste.slice(); ir.setAttribute('opacity', '0'); },
      infrarouge: function (on) { ir.setAttribute('opacity', on ? '1' : '0'); }
    };
  }

  // ------------------------------------------------------------------ mission 3 : drone livreur
  var ETAPES3 = [
    { k: 'a', nom: 'Chaînes', titre: 'Range les 9 composants du drone' },
    { k: 'b', nom: 'Énergies', titre: 'Suis l’énergie de la batterie jusqu’à l’air' },
    { k: 'c', nom: 'Fonctions', titre: 'Associe chaque fonction à sa solution technique' },
    { k: 'd', nom: 'Décollage', titre: 'Lance la livraison' }
  ];
  function etapeOuverte(k) {
    var m = etat.m3;
    return k === 'a' || (k === 'b' && m.a.ok) || (k === 'c' && m.b.ok) || (k === 'd' && m.c.ok);
  }
  function vueM3() {
    var m = etat.m3;
    if (!m.debut) m.debut = maintenant();
    trace('M3', 'ouverture');
    sauver();
    vue.innerHTML = enteteMission(3,
      'Ce drone livre des colis au-dessus de Hong Kong, sans pilote. Il ne décollera que si tout est juste ! ' +
      'Cette fois, <b>tu vérifies quand tu veux</b> : les erreurs ne sont plus signalées une par une, et on ne te dit pas combien de composants vont dans chaque bloc.') +
      '<div class="scene-cadre scene-cadre-drone">' + sceneDrone() + '<div class="journal-vol"><h3>Journal de vol</h3><ol id="journal"><li class="attente">En attente du décollage…</li></ol></div></div>' +
      '<nav class="etapes-nav" id="etapes-nav" aria-label="Étapes de la mission"></nav>' +
      '<section class="etape" id="m3-corps"></section>';
    var drone = demarrerDrone();

    function dessinerNav() {
      $('#etapes-nav').innerHTML = ETAPES3.map(function (e, i) {
        var fait = e.k === 'd' ? m.fini : m[e.k].ok;
        var ouvert = etapeOuverte(e.k);
        return '<button type="button" class="etape-onglet' + (m.etape === e.k ? ' actif' : '') + (fait ? ' fait' : '') + '" data-k="' + e.k + '"' + (ouvert ? '' : ' disabled') + '>' +
          '<span class="n">' + (fait ? '✓' : (i + 1)) + '</span>' + e.nom + '</button>';
      }).join('');
    }
    $('#etapes-nav').addEventListener('click', function (e) {
      var b = e.target.closest('.etape-onglet');
      if (!b || b.disabled) return;
      aller(b.getAttribute('data-k'), false);
    });
    function aller(k, defiler) {
      m.etape = k;
      sauver();
      dessinerNav();
      // conteneur neuf à chaque étape : aucun écouteur de l'étape précédente ne survit
      var ancien = $('#m3-corps'), neuf = ancien.cloneNode(false);
      ancien.parentNode.replaceChild(neuf, ancien);
      neuf.addEventListener('click', clicAller);
      ({ a: etapeA, b: etapeB, c: etapeC, d: etapeD })[k]();
      if (defiler) $('#etapes-nav').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    function titreEtape(k) {
      var i = 0; while (ETAPES3[i].k !== k) i++;
      return '<h2 class="etape-titre"><span>' + (i + 1) + '</span>' + ETAPES3[i].titre + '</h2>';
    }
    function boutonSuite(k, texte) {
      return '<button type="button" class="btn btn-plein" data-aller="' + k + '">' + texte + '</button>';
    }
    function clicAller(e) {
      var b = e.target.closest('[data-aller]');
      if (b) aller(b.getAttribute('data-aller'), true);
    }

    // ----- A : placer les composants, vérification groupée
    function etapeA() {
      var A = m.a, selection = null, rates = {};
      var corps = $('#m3-corps');
      corps.innerHTML = titreEtape('a') +
        '<div class="bac" id="bac" aria-label="Composants à placer"></div>' + schema(D.m3.action) +
        '<div class="actions-etape"><button type="button" class="btn btn-plein" id="verifA">Vérifier mes chaînes</button><span class="compteur" id="compteurA"></span></div>' +
        '<div class="retour" id="retourA" aria-live="polite"></div>';
      function dessiner() {
        var libres = D.m3.composants.filter(function (c) { return !A.places[c.id]; });
        $('#bac').innerHTML = libres.length
          ? libres.map(function (c) { return puceComposant(c, (c.id === selection ? 'sel ' : '') + (rates[c.id] ? 'rate' : '')); }).join('')
          : '<p class="bac-vide">' + (A.ok ? 'Chaînes validées.' : 'Tout est placé : vérifie quand tu es prêt.') + '</p>';
        Object.keys(D.blocs).forEach(function (k) {
          $('#depot-' + k).innerHTML = D.m3.composants.filter(function (c) { return A.places[c.id] === k; })
            .map(function (c) { return puceComposant(c, (A.ok ? 'fige ' : '') + (c.id === selection ? 'sel' : '')); }).join('');
        });
        var n = Object.keys(A.places).length;
        $('#verifA').disabled = A.ok || n < D.m3.composants.length;
        $('#verifA').hidden = A.ok;
        $('#compteurA').textContent = A.ok ? '' : n + ' / ' + D.m3.composants.length + ' placés';
        $('#schema').classList.toggle('choix-en-cours', !!selection);
        $('#schema').classList.toggle('vivant', A.ok);
      }
      function poser(id, k) {
        if (A.ok) return;
        A.places[id] = k; selection = null; delete rates[id];
        sauver(); dessiner();
      }
      brancherPlacement(corps, {
        courante: function () { return selection; },
        selection: function (id) { selection = selection === id ? null : id; dessiner(); },
        bloc: function (k) {
          if (!selection) { retour($('#retourA'), 'info', '<p>Clique d’abord sur un composant, puis sur un bloc. Tu peux déplacer un composant déjà placé de la même façon.</p>'); return; }
          poser(selection, k);
        },
        bac: function () { if (selection && A.places[selection]) { delete A.places[selection]; sauver(); } selection = null; dessiner(); },
        deposer: poser,
        deposerBac: function (id) { if (A.ok) return; delete A.places[id]; selection = null; sauver(); dessiner(); }
      });
      $('#verifA').addEventListener('click', function () {
        var ko = [];
        D.m3.composants.forEach(function (c) {
          var ok = A.places[c.id] === c.bloc;
          if (!(c.id in A.premier)) A.premier[c.id] = ok;
          if (!ok) ko.push(c.id);
        });
        A.verifs++;
        trace('M3-A', 'validation', ko.length ? 'ko' : 'ok', { verif: A.verifs, ko: ko });
        rates = {};
        ko.forEach(function (id) { delete A.places[id]; rates[id] = true; });
        if (!ko.length) {
          A.ok = true;
          sauver(); dessiner(); dessinerNav();
          retour($('#retourA'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Les deux chaînes sont justes !</b></div>' +
            '<ul class="explications">' + D.m3.composants.map(function (c) { return '<li>' + icone(c.icone) + '<span><b>' + esc(c.nom) + '</b> (' + D.blocs[c.bloc].nom.toLowerCase() + ') : ' + esc(c.explication) + '</span></li>'; }).join('') + '</ul>' +
            boutonSuite('b', 'Étape suivante : les énergies →'));
        } else {
          sauver(); dessiner();
          var bien = D.m3.composants.length - ko.length;
          retour($('#retourA'), 'ko', '<div class="retour-tete"><span class="puce-ko">✗</span><b>' + bien + ' / ' + D.m3.composants.length + ' bien placés.</b></div>' +
            '<p>Les composants mal placés sont revenus dans le bac (entourés en rouge). Pour chacun, demande-toi : information ou énergie ? Puis : quel est son rôle exact ?</p>');
        }
      });
      dessiner();
      if (A.ok) retour($('#retourA'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Chaînes validées.</b></div>' + boutonSuite('b', 'Étape suivante : les énergies →'));
    }

    // ----- B : nature des énergies
    function etapeB() {
      var B = m.b, marques = {};
      var Q = {}; D.m3.energies.questions.forEach(function (q) { Q[q.id] = q; });
      function sel(id) {
        var q = Q[id];
        return '<label class="choix-energie ' + (marques[id] || '') + '" data-q="' + id + '"><span class="ce-texte">' + esc(q.texte) + '</span>' +
          '<select data-q="' + id + '"' + (B.ok ? ' disabled' : '') + '><option value="">— choisir —</option>' +
          D.m3.energies.options.map(function (o) { return '<option' + (B.choix[id] === o ? ' selected' : '') + '>' + o + '</option>'; }).join('') +
          '</select></label>';
      }
      function blocE(ic, nom, fonction, extra) {
        return '<div class="fe-bloc">' + icone(ic) + '<b>' + nom + '</b><span class="fe-fonction">' + fonction + '</span>' + (extra || '') + '</div>';
      }
      function fleche(id) { return '<div class="fe-fleche" data-type="' + (B.ok ? Q[id].bonne : '') + '"><i></i>' + sel(id) + '</div>'; }
      var corps = $('#m3-corps');
      function dessiner() {
        corps.innerHTML = titreEtape('b') +
          '<p class="consigne-etape">Pour chaque flèche, choisis la forme d’énergie. Rappel : les formes d’énergie sont <b>chimique, électrique, mécanique, thermique, lumineuse, sonore</b>.</p>' +
          '<div class="flux-energie' + (B.ok ? ' vivant' : '') + '">' +
            blocE('batterie', 'Batterie LiPo', 'Alimenter', sel('e1')) + fleche('e2') +
            blocE('commande', 'Variateurs', 'Distribuer') + fleche('e3') +
            blocE('moteur', '4 moteurs', 'Convertir', '<div class="fe-perte">' + sel('e6') + '</div>') + fleche('e4') +
            blocE('helice', '4 hélices', 'Transmettre') + fleche('e5') +
            '<div class="fe-fin">L’air est poussé vers le bas : <b>le drone vole</b></div>' +
          '</div>' +
          '<div class="actions-etape"><button type="button" class="btn btn-plein" id="verifB"' + (B.ok ? ' hidden' : '') + '>Vérifier les énergies</button></div>' +
          '<div class="retour" id="retourB" aria-live="polite"></div>';
        majBouton();
      }
      function majBouton() {
        var b = $('#verifB'); if (!b) return;
        b.disabled = D.m3.energies.questions.some(function (q) { return !B.choix[q.id]; });
      }
      corps.onchange = function (e) {
        var s = e.target.closest('select[data-q]'); if (!s) return;
        B.choix[s.getAttribute('data-q')] = s.value;
        var l = s.closest('.choix-energie'); l.classList.remove('ok', 'ko'); delete marques[s.getAttribute('data-q')];
        sauver(); majBouton();
      };
      corps.onclick = function (e) {
        if (!e.target.closest('#verifB')) return;
        var ko = [];
        D.m3.energies.questions.forEach(function (q) {
          var ok = B.choix[q.id] === q.bonne;
          if (!(q.id in B.premier)) B.premier[q.id] = ok;
          marques[q.id] = ok ? 'ok' : 'ko';
          if (!ok) ko.push(q.id);
        });
        B.verifs++;
        trace('M3-B', 'validation', ko.length ? 'ko' : 'ok', { verif: B.verifs, ko: ko });
        if (!ko.length) {
          B.ok = true; sauver(); dessiner(); dessinerNav();
          retour($('#retourB'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Bravo, l’énergie circule !</b></div>' +
            '<p>L’énergie <b>chimique</b> de la batterie devient <b>électrique</b>, les variateurs la dosent sans la transformer, les moteurs la convertissent en énergie <b>mécanique</b>. Une partie se perd en chaleur (énergie <b>thermique</b>) : c’est pour cela que les moteurs chauffent.</p>' +
            boutonSuite('c', 'Étape suivante : les fonctions →'));
        } else {
          sauver(); dessiner();
          retour($('#retourB'), 'ko', '<div class="retour-tete"><span class="puce-ko">✗</span><b>' + (D.m3.energies.questions.length - ko.length) + ' / ' + D.m3.energies.questions.length + ' justes.</b> Les réponses à revoir sont en rouge.</div>' +
            '<ul class="aides">' + ko.map(function (id) { return '<li><b>' + esc(Q[id].texte) + '</b> : ' + esc(Q[id].aide) + '</li>'; }).join('') + '</ul>');
        }
      };
      dessiner();
      if (B.ok) retour($('#retourB'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Énergies validées.</b></div>' + boutonSuite('c', 'Étape suivante : les fonctions →'));
    }

    // ----- C : fonctions techniques et solutions techniques
    function etapeC() {
      var C = m.c, marques = {};
      var corps = $('#m3-corps');
      function dessiner() {
        corps.innerHTML = titreEtape('c') +
          '<p class="consigne-etape">Une <b>fonction technique</b> dit ce que le drone doit faire. Une <b>solution technique</b> est le composant qui le permet. Attention : deux solutions ne servent pas sur ce drone.</p>' +
          '<div class="fonctions">' +
            '<div class="fonctions-tete"><span>Fonction technique : le drone doit…</span><span>Solution technique</span></div>' +
            D.m3.fonctions.questions.map(function (q) {
              return '<label class="fonction-ligne ' + (marques[q.id] || '') + '"><span class="fl-texte">' + esc(q.texte) + '</span>' +
                '<select data-q="' + q.id + '"' + (C.ok ? ' disabled' : '') + '><option value="">— choisir —</option>' +
                D.m3.fonctions.options.map(function (o) { return '<option' + (C.choix[q.id] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') +
                '</select></label>';
            }).join('') +
          '</div>' +
          '<div class="actions-etape"><button type="button" class="btn btn-plein" id="verifC"' + (C.ok ? ' hidden' : '') + '>Vérifier</button></div>' +
          '<div class="retour" id="retourC" aria-live="polite"></div>';
        majBouton();
      }
      function majBouton() {
        var b = $('#verifC'); if (!b) return;
        b.disabled = D.m3.fonctions.questions.some(function (q) { return !C.choix[q.id]; });
      }
      corps.onchange = function (e) {
        var s = e.target.closest('select[data-q]'); if (!s) return;
        C.choix[s.getAttribute('data-q')] = s.value;
        s.closest('.fonction-ligne').classList.remove('ok', 'ko'); delete marques[s.getAttribute('data-q')];
        sauver(); majBouton();
      };
      corps.onclick = function (e) {
        if (!e.target.closest('#verifC')) return;
        var ko = [];
        D.m3.fonctions.questions.forEach(function (q) {
          var ok = C.choix[q.id] === q.bonne;
          if (!(q.id in C.premier)) C.premier[q.id] = ok;
          marques[q.id] = ok ? 'ok' : 'ko';
          if (!ok) ko.push(q.id);
        });
        C.verifs++;
        trace('M3-C', 'validation', ko.length ? 'ko' : 'ok', { verif: C.verifs, ko: ko });
        if (!ko.length) {
          C.ok = true; sauver(); dessiner(); dessinerNav();
          retour($('#retourC'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Toutes les fonctions ont leur solution.</b></div>' +
            '<p>Le panneau solaire et le haut-parleur n’équipent pas ce drone : un panneau assez grand serait trop lourd, et le client est prévenu par message.</p>' +
            boutonSuite('d', 'Dernière étape : le décollage →'));
        } else {
          sauver(); dessiner();
          retour($('#retourC'), 'ko', '<div class="retour-tete"><span class="puce-ko">✗</span><b>' + (D.m3.fonctions.questions.length - ko.length) + ' / ' + D.m3.fonctions.questions.length + ' justes.</b></div>' +
            '<p>Les lignes en rouge sont à revoir. Relis les explications de l’étape 1 : que fait chaque composant ?</p>');
        }
      };
      dessiner();
      if (C.ok) retour($('#retourC'), 'ok', '<div class="retour-tete"><span class="puce-ok">✓</span><b>Fonctions validées.</b></div>' + boutonSuite('d', 'Dernière étape : le décollage →'));
    }

    // ----- D : la livraison
    function etapeD() {
      var corps = $('#m3-corps');
      var a = D.m3.composants.filter(function (c) { return m.a.premier[c.id]; }).length;
      var b = D.m3.energies.questions.filter(function (q) { return m.b.premier[q.id]; }).length;
      var c = D.m3.fonctions.questions.filter(function (q) { return m.c.premier[q.id]; }).length;
      corps.innerHTML = titreEtape('d') +
        '<div class="decollage"><p>Chaînes, énergies, fonctions : <b>tout est prêt</b>. Lance la livraison et regarde le journal de vol : chaque ligne vient de la <b class="t-info">chaîne d’information</b> ou de la <b class="t-energie">chaîne d’énergie</b>.</p>' +
        '<button type="button" class="btn btn-plein btn-geant" id="lancer">▶ Lancer la livraison</button></div>' +
        '<div id="m3-fin"></div>';
      function bilan() {
        $('#m3-fin').innerHTML =
          '<section class="panneau fin m3">' +
            '<div class="fin-tete"><div><p class="surtitre">Mission 3 réussie</p><h2>Du premier coup : chaînes <span class="gros">' + a + '</span>/' + D.m3.composants.length +
            ', énergies <span class="gros">' + b + '</span>/' + D.m3.energies.questions.length + ', fonctions <span class="gros">' + c + '</span>/' + D.m3.fonctions.questions.length + '</h2></div>' +
            '<div class="fin-actions"><a class="btn btn-plein" href="#bilan">Voir mon bilan</a><button type="button" class="btn btn-discret" id="rejouer3">Rejouer</button></div></div>' +
            '<div class="retenir"><h3>À retenir</h3>' +
            '<p>Dans la chaîne d’énergie, chaque constituant reçoit une énergie et en fournit une : la <b>batterie</b> stocke de l’énergie <b>chimique</b> et fournit de l’énergie <b>électrique</b>, le <b>moteur</b> convertit l’énergie électrique en énergie <b>mécanique</b> (avec des pertes <b>thermiques</b>).</p>' +
            '<p>Pour chaque <b>fonction technique</b> (ce que l’objet doit faire), les concepteurs choisissent une <b>solution technique</b> (le composant qui le fait).</p></div>' +
          '</section>';
        $('#rejouer3').addEventListener('click', function () {
          if (!window.confirm('Rejouer la mission 3 ? Tes réponses seront effacées et ton bilan recalculé.')) return;
          etat.m3 = completer(etatVide().m3, { debut: maintenant() });
          trace('M3', 'rejouer');
          sauver();
          route();
        });
      }
      $('#lancer').addEventListener('click', function () {
        var bouton = this;
        bouton.disabled = true;
        trace('M3', 'simulation');
        sauver();
        $('.scene-cadre-drone').scrollIntoView({ behavior: 'smooth', block: 'start' });
        drone.livrer(function () {
          bouton.disabled = false;
          bouton.textContent = '↻ Revoir le vol';
          if (!m.fini) { finMission(3); dessinerNav(); }
          bilan();
        });
      });
      if (m.fini) bilan();
    }

    dessinerNav();
    var k = etapeOuverte(m.etape) ? m.etape : 'a';
    aller(k, false);
  }

  // Ville au crépuscule, grue, drone et colis
  function sceneDrone() {
    var tours = '', fenetres = '';
    var bat = [[96, 120, 34], [134, 150, 26], [164, 96, 30], [200, 132, 22], [226, 70, 36], [268, 112, 24], [298, 150, 30], [372, 104, 28], [404, 136, 34], [442, 84, 30], [476, 122, 26], [506, 150, 22]];
    bat.forEach(function (b, i) {
      var x = b[0], y = b[1], w = b[2];
      tours += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + (232 - y) + '" class="tour t' + (i % 3) + '"/>';
      for (var yy = y + 8; yy < 222; yy += 12) {
        for (var xx = x + 5; xx < x + w - 5; xx += 8) {
          if (((xx * 7 + yy * 3 + i) % 5) < 2) fenetres += '<rect x="' + xx + '" y="' + yy + '" width="3" height="4"/>';
        }
      }
    });
    return '<svg class="scene scene-drone" viewBox="0 0 640 280" role="img" aria-label="Ville au bord de la mer au crépuscule, avec une grue, un toit de départ et le jardin du client">' +
      '<defs><linearGradient id="g-ciel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1240"/><stop offset=".55" stop-color="#3A1E6B"/><stop offset="1" stop-color="#FF6F91"/></linearGradient>' +
      '<linearGradient id="g-mer" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#28306E"/><stop offset="1" stop-color="#0C1236"/></linearGradient></defs>' +
      '<rect width="640" height="280" rx="18" fill="url(#g-ciel)"/>' +
      '<circle cx="560" cy="62" r="26" class="lune"/>' +
      '<path d="M0 200 L70 150 L120 176 L190 122 L260 168 L330 140 L420 172 L500 128 L580 160 L640 140 V240 H0Z" class="colline"/>' +
      tours + '<g class="fenetres">' + fenetres + '</g>' +
      '<g class="grue"><path d="M330 84V232M322 232H338"/><path d="M290 84H410M330 84L300 70M330 84L360 70M330 70V84"/><path d="M398 84V112" class="cable"/><rect x="392" y="112" width="12" height="9"/></g>' +
      '<rect x="40" y="200" width="70" height="32" class="toit"/><ellipse cx="75" cy="200" rx="26" ry="5" class="pad"/>' +
      '<g class="maison"><rect x="534" y="196" width="76" height="36" class="jardin"/><path d="M548 196V178L566 166L584 178V196Z"/><circle cx="596" cy="190" r="9" class="arbre"/></g>' +
      '<rect y="232" width="640" height="48" fill="url(#g-mer)"/><path d="M40 248H90M150 258H230M300 246H340M420 262H500M560 250H610" class="reflet"/>' +
      '<g id="colis" transform="translate(75 204)"><rect x="-7" y="-6" width="14" height="12" rx="2" class="colis"/><path d="M-7 0H7M0 -6V6" class="colis-ruban"/></g>' +
      '<g id="drone" transform="translate(75 192)">' +
        '<g id="ondes" opacity="0"><path d="M30 -8a14 14 0 0 1 0 16M38 -14a24 24 0 0 1 0 28M46 -20a34 34 0 0 1 0 40" class="onde"/></g>' +
        '<path d="M-22 -4H22" class="bras"/><rect x="-10" y="-8" width="20" height="10" rx="4" class="corps"/>' +
        '<rect x="-26" y="-7" width="8" height="4" rx="1" class="moteur-d"/><rect x="18" y="-7" width="8" height="4" rx="1" class="moteur-d"/>' +
        '<ellipse cx="-22" cy="-9" rx="12" ry="2" class="rotor"/><ellipse cx="22" cy="-9" rx="12" ry="2" class="rotor"/>' +
        '<circle cx="6" cy="-3" r="1.6" class="voyant"/>' +
      '</g>' +
      '<g class="hud"><rect x="16" y="14" width="150" height="30" rx="9"/><text x="28" y="34" id="hud-txt">Batterie 100 %</text><rect x="126" y="24" width="28" height="10" rx="2" class="hud-cadre"/><rect x="128" y="26" width="24" height="6" rx="1" id="hud-jauge"/></g>' +
      '</svg>';
  }
  function demarrerDrone() {
    var svg = $('.scene-drone');
    var drone = $('#drone', svg), colis = $('#colis', svg), ondes = $('#ondes', svg);
    var hudTxt = $('#hud-txt', svg), hudJauge = $('#hud-jauge', svg);
    var cles = [[0, 75, 192], [1.6, 75, 112], [4.2, 246, 112], [5.0, 246, 112], [6.0, 266, 50], [8.4, 470, 50], [10.0, 566, 166], [10.4, 566, 166], [11.6, 566, 150], [12.4, 566, 150]];
    var LARGAGE = 10.4, FIN = 12.4;
    var raf = null, t0 = null, enVol = false, rappelFin = null, journalFait = {};
    function lisse(u) { return u * u * (3 - 2 * u); }
    function position(t) {
      for (var i = 1; i < cles.length; i++) {
        if (t <= cles[i][0]) {
          var a = cles[i - 1], b = cles[i], u = lisse((t - a[0]) / Math.max(0.001, b[0] - a[0]));
          return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u, vx: (b[1] - a[1]) / Math.max(0.001, b[0] - a[0]) };
        }
      }
      var z = cles[cles.length - 1]; return { x: z[1], y: z[2], vx: 0 };
    }
    function poser(x, y, inclinaison) {
      drone.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + inclinaison.toFixed(1) + ')');
    }
    function batterie(p) {
      hudTxt.textContent = 'Batterie ' + p + ' %';
      hudJauge.setAttribute('width', (24 * p / 100).toFixed(1));
      hudJauge.setAttribute('class', p < 80 ? 'bas' : '');
    }
    function journal(txt, chaine) {
      var ol = $('#journal'); if (!ol) return;
      var att = $('.attente', ol); if (att) att.remove();
      var li = document.createElement('li');
      li.className = chaine;
      li.innerHTML = '<i></i>' + esc(txt);
      ol.appendChild(li);
      ol.scrollTop = ol.scrollHeight;
    }
    function image(t) {
      if (!enVol) {
        poser(75, 192, 0);
      } else {
        if (t0 === null) t0 = t;
        var s = (t - t0) / 1000 * (RAPIDE ? 40 : 1);
        var p = position(Math.min(s, FIN));
        poser(p.x, p.y + Math.sin(s * 5) * 1.2, Math.max(-12, Math.min(12, p.vx / 14)));
        if (s < LARGAGE) colis.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + (p.y + 12).toFixed(1) + ')');
        else {
          var chute = Math.min(1, (s - LARGAGE) / 0.6);
          colis.setAttribute('transform', 'translate(566 ' + (178 + (214 - 178) * chute * chute).toFixed(1) + ')');
        }
        ondes.setAttribute('opacity', s > 3.6 && s < 5.2 ? '1' : '0');
        batterie(Math.round(100 - 24 * Math.min(1, s / FIN)));
        D.m3.journal.forEach(function (j, i) { if (s >= j.t && !journalFait[i]) { journalFait[i] = true; journal(j.txt, j.chaine); } });
        if (s >= FIN) {
          enVol = false; svg.classList.remove('vol');
          var f = rappelFin; rappelFin = null;
          if (f) f();
          raf = requestAnimationFrame(imageFin);
          return;
        }
      }
      raf = requestAnimationFrame(image);
    }
    function imageFin() { raf = requestAnimationFrame(imageFin); } // reste au-dessus du jardin
    raf = requestAnimationFrame(image);
    arrets.push(function () { cancelAnimationFrame(raf); });
    return {
      livrer: function (fin) {
        cancelAnimationFrame(raf);
        t0 = null; enVol = true; rappelFin = fin; journalFait = {};
        var ol = $('#journal'); if (ol) ol.innerHTML = '';
        colis.setAttribute('transform', 'translate(75 204)');
        svg.classList.add('vol');
        raf = requestAnimationFrame(image);
      }
    };
  }

  // ------------------------------------------------------------------ bilan
  var NIVEAUX = {
    1: { nom: 'Maîtrise insuffisante', coul: '#F4CCCC' },
    2: { nom: 'Maîtrise fragile', coul: '#FFF2CC' },
    3: { nom: 'Maîtrise satisfaisante', coul: '#B6D7A8' },
    4: { nom: 'Très bonne maîtrise', coul: '#6AA84F' }
  };
  function calculerReperes() {
    var R = {};
    Object.keys(D.reperes).forEach(function (k) { R[k] = { ok: 0, n: 0, tot: 0 }; });
    function compte(code, val) {
      R[code].tot++;
      if (val === true || val === false) { R[code].n++; if (val) R[code].ok++; }
    }
    function chaine(bloc) { return D.blocs[bloc].chaine === 'info' ? 'SFC31' : 'SFC12'; }
    function lu(obj, id) { return Object.prototype.hasOwnProperty.call(obj, id) ? obj[id] : null; }
    D.m1.cartes.forEach(function (c) { var r = etat.m1.rep[c.id]; compte(c.type === 'capteur' ? 'SFC31' : 'SFC12', r ? r.premierOk : null); });
    D.m2.composants.forEach(function (c) { compte(chaine(c.bloc), lu(etat.m2.premier, c.id)); });
    compte('SFC31', etat.m2.ordre.premierOk);
    D.m3.composants.forEach(function (c) { compte(chaine(c.bloc), lu(etat.m3.a.premier, c.id)); });
    D.m3.energies.questions.forEach(function (q) { compte('SFC13', lu(etat.m3.b.premier, q.id)); });
    D.m3.fonctions.questions.forEach(function (q) { compte('SFC11', lu(etat.m3.c.premier, q.id)); });
    return R;
  }
  function niveau(r) {
    if (!r.n || r.n < r.tot / 2) return 0;
    var t = r.ok / r.n;
    return t >= 0.9 ? 4 : t >= 0.7 ? 3 : t >= 0.5 ? 2 : 1;
  }
  function tempsActif(prefixe) {
    var s = 0;
    etat.traces.forEach(function (t) { if (t.element_id.indexOf(prefixe) === 0) s += Math.min(t.duree_s || 0, 300); });
    return s;
  }
  function duree(s) { var mn = Math.round(s / 60); return mn < 1 ? '< 1 min' : mn + ' min'; }
  function vueBilan() {
    trace('APP', 'bilan_vu');
    sauver();
    dessinerBilan();
    // Protection contre les retouches dans l’inspecteur : toute modification du bilan qui ne vient
    // pas du site le fait redessiner à partir du travail enregistré (et laisse une trace).
    var gardien = new MutationObserver(function () {
      gardien.disconnect();
      trace('APP', 'bilan_retouche');
      sauver();
      dessinerBilan();
      surveiller();
    });
    function surveiller() { gardien.observe(vue, { childList: true, subtree: true, characterData: true, attributes: true }); }
    function avantImpression() { gardien.disconnect(); dessinerBilan(); surveiller(); }
    surveiller();
    window.addEventListener('beforeprint', avantImpression);
    arrets.push(function () { gardien.disconnect(); window.removeEventListener('beforeprint', avantImpression); });
  }
  function dessinerBilan() {
    var R = calculerReperes();
    var d = new Date();
    var lignesReperes = Object.keys(D.reperes).map(function (code) {
      var r = R[code], nv = niveau(r);
      var pastille = nv
        ? '<span class="niveau" style="background:' + NIVEAUX[nv].coul + ' !important">' + NIVEAUX[nv].nom + '</span>'
        : '<span class="niveau vide">Pas encore assez de réponses</span>';
      return '<tr><td class="code">5e-' + code + '</td><td>' + esc(D.reperes[code]) + '</td><td class="nb">' + r.ok + ' / ' + r.n + (r.n < r.tot ? ' <small>(' + r.tot + ' prévues)</small>' : '') + '</td><td>' + pastille + '</td></tr>';
    }).join('');
    var m1p = D.m1.cartes.filter(function (c) { return etat.m1.rep[c.id] && etat.m1.rep[c.id].premierOk; }).length;
    var m2p = D.m2.composants.filter(function (c) { return etat.m2.premier[c.id]; }).length;
    var m3p = D.m3.composants.filter(function (c) { return etat.m3.a.premier[c.id]; }).length +
      D.m3.energies.questions.filter(function (q) { return etat.m3.b.premier[q.id]; }).length +
      D.m3.fonctions.questions.filter(function (q) { return etat.m3.c.premier[q.id]; }).length;
    function ligneMission(n, premier, total, extra) {
      var p = avancement(n);
      return '<tr><td><b>Mission ' + n + '</b> · ' + esc(D['m' + n].titre) + '</td>' +
        '<td>' + (p >= 1 ? '<span class="tag tag-ok">Terminée</span>' : (p > 0 ? '<span class="tag">En cours (' + Math.round(p * 100) + ' %)</span>' : '<span class="tag tag-vide">Pas commencée</span>')) + '</td>' +
        '<td class="nb">' + premier + ' / ' + total + '</td><td>' + extra + '</td><td class="nb">' + duree(tempsActif('M' + n)) + '</td></tr>';
    }
    vue.innerHTML =
      '<section class="bilan">' +
        '<div class="bilan-tete"><div><p class="surtitre">Sous le capot · Technologie 5e</p><h1>Bilan de ' + esc(etat.eleve.prenom) + '</h1>' +
        '<p class="bilan-meta">' + (etat.eleve.classe ? 'Classe ' + esc(etat.eleve.classe) + ' · ' : '') + 'le ' + d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) + ' à ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + '</p></div>' +
        '<div class="bilan-actions"><button type="button" class="btn btn-plein" id="imprimer">Imprimer / PDF</button><button type="button" class="btn" id="b-telecharger">Télécharger ma sauvegarde</button></div></div>' +
        (etat.altere ? '<div class="alerte-alteration" role="alert" style="display:block !important;visibility:visible !important;opacity:1 !important">' +
          '<b>Attention : ce travail a été modifié en dehors du site</b> (' + (etat.altere.source === 'fichier' ? 'fichier de sauvegarde' : 'données du navigateur') +
          ', détecté le ' + new Date(etat.altere.date).toLocaleDateString('fr-FR') + '). Les résultats ci-dessous ne sont pas fiables.</div>' : '') +
        '<h2>Mes missions</h2>' +
        '<table class="tableau"><thead><tr><th>Mission</th><th>État</th><th>Réussi du 1er coup</th><th>Détail</th><th>Temps</th></tr></thead><tbody>' +
          ligneMission(1, m1p, D.m1.cartes.length, etat.m1.indices + ' indice' + (etat.m1.indices > 1 ? 's' : '') + ' utilisé' + (etat.m1.indices > 1 ? 's' : '')) +
          ligneMission(2, m2p, D.m2.composants.length, 'Ordre de l’escalier : ' + (etat.m2.ordre.premierOk === null ? '—' : etat.m2.ordre.premierOk ? 'juste du 1er coup' : 'trouvé en ' + etat.m2.ordre.essais + ' essais')) +
          ligneMission(3, m3p, D.m3.composants.length + D.m3.energies.questions.length + D.m3.fonctions.questions.length, 'Vérifications : ' + etat.m3.a.verifs + ' · ' + etat.m3.b.verifs + ' · ' + etat.m3.c.verifs) +
        '</tbody></table>' +
        '<h2>Mes compétences</h2>' +
        '<table class="tableau reperes"><thead><tr><th>Repère</th><th>Ce que je dois savoir faire</th><th>Réussi du 1er coup</th><th>Niveau</th></tr></thead><tbody>' + lignesReperes + '</tbody></table>' +
        '<p class="note">Niveaux indicatifs, calculés sur tes réponses du premier coup. Ton professeur garde le dernier mot.</p>' +
        '<div class="panneau rendre"><h3>Rendre mon travail</h3><ol>' +
          '<li>Clique sur <b>Imprimer / PDF</b> et choisis « Enregistrer au format PDF ».</li>' +
          '<li>Dépose ce PDF dans le devoir Classroom (ou ta sauvegarde .json si ton professeur la demande).</li></ol></div>' +
      '</section>';
    $('#imprimer').addEventListener('click', function () { trace('APP', 'impression'); sauver(); window.print(); });
    $('#b-telecharger').addEventListener('click', telecharger);
  }

  // Accès pour les tests automatiques (outils/tester.js) seulement : jamais exposé aux élèves,
  // sinon la console permettrait de modifier le travail sans casser le sceau.
  if (window.SLC_RAPIDE !== undefined) {
    window.SLC = { etat: function () { return JSON.parse(JSON.stringify(etat)); }, calculerReperes: calculerReperes, niveau: niveau };
  }

  route();
})();
