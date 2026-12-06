/* ==========================================================================
   mibaso – gemeinsame Installationshilfe für alle Apps
   Quelle: https://mibaso.de/installieren.js  (Repo „start“)

   Einbinden in jeder App (eine Zeile, am Ende von <body>):
     <script src="https://mibaso.de/installieren.js" defer
             data-app="Flora Mibaso" data-farbe="#2F4F3E"></script>

   Der Knopf erscheint dort, wo ein Platzhalter steht:
     <div data-mibaso-install></div>
   Fehlt der Platzhalter, schwebt ein kleiner Knopf unten rechts.

   Läuft die Seite bereits als installierte App, passiert gar nichts.
   Volle Anleitung ohne Knopf (für mibaso.de/installieren/):
     <div data-mibaso-install-seite></div>

   Wichtig: Installiert wird immer die Seite, auf der man gerade ist.
   Deshalb steht die Anleitung IN jeder App und nicht nur auf mibaso.de.
   Änderungen an den Texten nur hier – alle Apps holen sich diese Datei.
   ========================================================================== */
(function () {
  'use strict';

  var skript = document.currentScript;
  var dat = function (n) { return skript && skript.getAttribute('data-' + n); };

  var alsApp = (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
               window.navigator.standalone === true;

  // ---- Gerät erkennen ---------------------------------------------------
  var ua = navigator.userAgent || '';
  var istIOS = /iPhone|iPad|iPod/.test(ua) ||
               (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);   // iPad mit iPadOS
  var istAndroid = /Android/.test(ua);
  var istMac = !istIOS && /Macintosh|Mac OS X/.test(ua);
  var istWindows = /Windows/.test(ua);
  var istFirefox = /Firefox|FxiOS/.test(ua);
  var istSamsung = /SamsungBrowser/.test(ua);
  var istAppBrowser = /FBAN|FBAV|Instagram|WhatsApp|Line\//.test(ua) ||
                      (istIOS && !/Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS/.test(ua));

  var geraet = istAndroid ? 'android' : istIOS ? 'ios' : istMac ? 'mac' : istWindows ? 'windows' : 'android';

  // ---- Name und Farbe der App -------------------------------------------
  var appName = dat('app') || (document.title || 'diese Seite').split(/[–|·-]/)[0].trim();
  var farbe = dat('farbe') || '#1F4E79';

  // ---- Direkt-Installation (Chrome, Edge, Samsung) ----------------------
  var angebot = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    angebot = e;
    document.querySelectorAll('.mbi-jetzt').forEach(function (b) { b.hidden = false; });
  });
  window.addEventListener('appinstalled', function () { schliessen(); entferneKnoepfe(); });

  // ---- Texte ------------------------------------------------------------
  var b = function (t) { return '<b>' + t + '</b>'; };
  var ABSCHNITTE = {
    android: {
      titel: 'Android-Handy und -Tablet',
      unter: 'mit Chrome',
      schritte: [
        'Tippe oben rechts auf die ' + b('drei Punkte ⋮') + '.',
        'Tippe auf ' + b('„App installieren“') + ' oder ' + b('„Zum Startbildschirm hinzufügen“') + '.',
        'Tippe auf ' + b('„Installieren“') + '. Das neue Symbol liegt danach bei deinen anderen Apps.'
      ],
      extra: b('Samsung-Browser „Internet“:') + ' Menü ' + b('≡') + ' unten rechts → ' +
             b('„Seite hinzufügen zu“') + ' → ' + b('„Startbildschirm“') + '.'
    },
    ios: {
      titel: 'iPhone und iPad',
      unter: 'mit Safari',
      vorab: 'Kommst du aus WhatsApp, Mail oder einer anderen App? Dann öffne die Seite zuerst über ' +
             b('Teilen-Symbol') + ' oder ' + b('drei Punkte') + ' mit ' + b('„In Safari öffnen“') + '.',
      schritte: [
        'Suche das ' + b('Teilen-Symbol') + ' – ein Quadrat mit Pfeil nach oben ' + teilenSymbol() +
          '. Es sitzt ' + b('oben') + ' neben der Adresszeile oder ' + b('unten') +
          ' am Bildschirmrand. Bei neueren iPhones steckt es hinter den ' + b('drei Punkten ···') + '.',
        'Tippe auf das Teilen-Symbol – und im kleinen Menü, das sich öffnet, ' + b('gleich noch einmal') +
          ' auf das Teilen-Symbol. Erst dann erscheint die vollständige Liste.',
        'Wische in der Liste nach oben und tippe auf ' + b('„Zum Home-Bildschirm“') + '.',
        'Tippe oben rechts auf ' + b('„Hinzufügen“') + '.'
      ]
    },
    windows: {
      titel: 'Windows-Computer',
      unter: 'mit Chrome oder Edge',
      schritte: [
        'Klicke oben rechts in der Adresszeile auf das kleine Symbol ' + b('Bildschirm mit Pfeil') +
          ' und dann auf ' + b('„Installieren“') + '.',
        b('Kein Symbol zu sehen?') + ' Drei Punkte oben rechts → ' + b('„Streamen, speichern und teilen“') +
          ' → ' + b('„Seite als App installieren“') + ' (Edge: ' + b('„Apps“') + ' → ' +
          b('„Diese Website als App installieren“') + ').'
      ]
    },
    mac: {
      titel: 'Mac',
      unter: 'mit Safari – oder mit Chrome und Edge wie unter Windows',
      schritte: [
        'Klicke oben in der Menüleiste auf ' + b('„Ablage“') + ' und dann auf ' + b('„Zum Dock hinzufügen“') +
          ' (ab macOS Sonoma).',
        'Klicke auf ' + b('„Hinzufügen“') + '. Die App liegt jetzt im Dock und im Ordner „Programme“.'
      ]
    }
  };
  var REIHENFOLGE = ['android', 'ios', 'windows', 'mac'];

  function teilenSymbol() {
    return '<svg class="mbi-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4" ' +
      'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M6 11H5v10h14V11h-1" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function abschnittHTML(key, offen) {
    var a = ABSCHNITTE[key];
    var h = '<details class="mbi-abschnitt"' + (offen ? ' open' : '') + '><summary>' + a.titel +
            ' <span>' + a.unter + '</span></summary>';
    if (a.vorab) h += '<p class="mbi-vorab">' + a.vorab + '</p>';
    h += '<ol>' + a.schritte.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>';
    if (a.extra) h += '<p class="mbi-extra">' + a.extra + '</p>';
    return h + '</details>';
  }

  function anleitungHTML(mitHinweisen) {
    var reihe = [geraet].concat(REIHENFOLGE.filter(function (k) { return k !== geraet; }));
    var h = '';
    if (mitHinweisen && istFirefox && !istIOS) {
      h += '<p class="mbi-warn">Mit Firefox klappt das Installieren meist nicht. Öffne die Seite in ' +
           'Chrome, Edge oder Safari.</p>';
    }
    if (mitHinweisen && istAppBrowser && !istIOS) {
      h += '<p class="mbi-warn">Du bist gerade in einer anderen App (z. B. WhatsApp). Öffne die Seite ' +
           'zuerst im Browser – meist über die drei Punkte und „Im Browser öffnen“.</p>';
    }
    reihe.forEach(function (k, i) {
      if (i === 1) h += '<p class="mbi-andere">Andere Geräte</p>';
      h += abschnittHTML(k, i === 0);
    });
    h += '<p class="mbi-fuss">Danach hat ' + esc(appName) + ' ein eigenes Symbol, öffnet sich in einem ' +
         'eigenen Fenster und läuft oft auch ohne Internet. Entfernen geht wie bei jeder anderen App.</p>';
    return h;
  }

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  // ---- Stil -------------------------------------------------------------
  function stil() {
    if (document.getElementById('mbi-stil')) return;
    var css =
      '.mbi-knopf{display:inline-flex;align-items:center;gap:7px;cursor:pointer;font:inherit;' +
        'font-size:14px;line-height:1.2;padding:7px 14px;border-radius:999px;background:#fff;' +
        'color:var(--mbi-farbe);border:1.5px solid var(--mbi-farbe);box-shadow:0 1px 3px rgba(0,0,0,.08)}' +
      '.mbi-knopf:hover{background:var(--mbi-farbe);color:#fff}' +
      '.mbi-knopf svg{width:16px;height:16px;flex:none}' +
      '.mbi-schwebend{position:fixed;right:14px;bottom:max(14px,calc(env(safe-area-inset-bottom) + 10px));' +
        'z-index:9998}' +
      '.mbi-schwebend .mbi-zu{margin-left:4px;font-size:16px;line-height:1;opacity:.6;padding:0 2px}' +
      '.mbi-hinter{position:fixed;inset:0;z-index:9999;background:rgba(20,20,20,.45);display:flex;' +
        'align-items:flex-end;justify-content:center}' +
      '@media(min-width:640px){.mbi-hinter{align-items:center}}' +
      '.mbi-dialog{background:#FBF8F1;color:#2E2A24;width:100%;max-width:560px;max-height:88vh;' +
        'overflow:auto;border-radius:18px 18px 0 0;padding:20px 20px max(20px,env(safe-area-inset-bottom));' +
        'box-shadow:0 -4px 30px rgba(0,0,0,.25);font-family:-apple-system,"Segoe UI",Roboto,sans-serif;' +
        'font-size:15.5px;line-height:1.5;text-align:left}' +
      '@media(min-width:640px){.mbi-dialog{border-radius:18px}}' +
      '.mbi-dialog h2{font-family:Georgia,serif;font-weight:bold;color:var(--mbi-farbe);font-size:21px;' +
        'margin:0 34px 4px 0;line-height:1.25}' +
      '.mbi-dialog .mbi-lead{margin:0 0 14px;color:#5b554b;font-size:14.5px}' +
      '.mbi-x{position:absolute;right:14px;top:12px;border:0;background:none;font-size:26px;line-height:1;' +
        'cursor:pointer;color:#777;padding:4px 8px}' +
      '.mbi-jetzt{display:block;width:100%;margin:4px 0 16px;padding:13px;border:0;border-radius:12px;' +
        'background:var(--mbi-farbe);color:#fff;font:inherit;font-weight:bold;font-size:16px;cursor:pointer}' +
      '.mbi-jetzt[hidden]{display:none}' +
      '.mbi-abschnitt{border:1px solid #E2DCCD;border-radius:12px;background:#fff;margin:0 0 10px;' +
        'padding:0 14px}' +
      '.mbi-abschnitt summary{cursor:pointer;font-family:Georgia,serif;font-weight:bold;' +
        'color:var(--mbi-farbe);padding:12px 0;font-size:16.5px;list-style:revert}' +
      '.mbi-abschnitt summary span{font-family:inherit;font-weight:normal;font-style:italic;' +
        'color:#7a7366;font-size:13.5px;margin-left:4px}' +
      '.mbi-abschnitt ol{margin:0 0 12px;padding-left:22px}' +
      '.mbi-abschnitt li{margin:0 0 7px}' +
      '.mbi-abschnitt b{color:#1d1a15}' +
      '.mbi-vorab,.mbi-extra{font-size:14px;color:#5b554b;margin:0 0 10px}' +
      '.mbi-andere{margin:16px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.06em;' +
        'color:#8a8273}' +
      '.mbi-warn{background:#F8E5DF;border-left:4px solid #A8442E;padding:9px 12px;border-radius:6px;' +
        'font-size:14px;margin:0 0 12px}' +
      '.mbi-fuss{font-size:13.5px;color:#7a7366;margin:14px 0 4px}' +
      '.mbi-weg{display:inline-block;margin-top:6px;font-size:13px;color:#8a8273;background:none;border:0;' +
        'text-decoration:underline;cursor:pointer;padding:0;font-family:inherit}' +
      '.mbi-ico{width:1.05em;height:1.05em;vertical-align:-.15em;display:inline-block}' +
      '.mbi-seite{--mbi-farbe:' + farbe + ';font-size:16px;line-height:1.55;text-align:left}';
    var s = document.createElement('style');
    s.id = 'mbi-stil';
    s.textContent = css;
    document.head.appendChild(s);
  }

  // ---- Dialog -----------------------------------------------------------
  var hinter = null, vorherFokus = null;

  function oeffnen() {
    if (hinter) return;
    vorherFokus = document.activeElement;
    hinter = document.createElement('div');
    hinter.className = 'mbi-hinter';
    hinter.style.setProperty('--mbi-farbe', farbe);
    hinter.innerHTML =
      '<div class="mbi-dialog" role="dialog" aria-modal="true" aria-labelledby="mbi-titel" style="position:relative">' +
        '<button class="mbi-x" type="button" aria-label="Schließen">×</button>' +
        '<h2 id="mbi-titel">' + esc(appName) + ' als App installieren</h2>' +
        '<p class="mbi-lead">Ganz ohne App Store, kostenlos und ohne Anmeldung.</p>' +
        '<button class="mbi-jetzt" type="button"' + (angebot ? '' : ' hidden') + '>Jetzt installieren</button>' +
        anleitungHTML(true) +
        (platzhalterGibtEs() ? '' : '<button class="mbi-weg" type="button">Knopf nicht mehr anzeigen</button>') +
      '</div>';
    document.body.appendChild(hinter);
    hinter.addEventListener('click', function (e) { if (e.target === hinter) schliessen(); });
    hinter.querySelector('.mbi-x').addEventListener('click', schliessen);
    hinter.querySelector('.mbi-jetzt').addEventListener('click', direkt);
    var weg = hinter.querySelector('.mbi-weg');
    if (weg) weg.addEventListener('click', function () { merke(); schliessen(); entferneKnoepfe(); });
    document.addEventListener('keydown', taste);
    hinter.querySelector('.mbi-x').focus();
  }

  function schliessen() {
    if (!hinter) return;
    hinter.remove();
    hinter = null;
    document.removeEventListener('keydown', taste);
    if (vorherFokus && vorherFokus.focus) vorherFokus.focus();
  }

  function taste(e) { if (e.key === 'Escape') schliessen(); }

  function direkt() {
    if (!angebot) return;
    angebot.prompt();
    angebot.userChoice.then(function (w) {
      if (w && w.outcome === 'accepted') { schliessen(); entferneKnoepfe(); }
      angebot = null;
    });
  }

  // ---- Knopf ------------------------------------------------------------
  var SCHLUESSEL = 'mibaso-install-ausgeblendet';
  function merke() { try { localStorage.setItem(SCHLUESSEL, '1'); } catch (e) {} }
  function ausgeblendet() { try { return localStorage.getItem(SCHLUESSEL) === '1'; } catch (e) { return false; } }
  function platzhalterGibtEs() { return !!document.querySelector('[data-mibaso-install]'); }

  function knopfHTML() {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5" ' +
      'fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v6M9.5 11.5 12 14l2.5-2.5" fill="none" ' +
      'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<span>Als App installieren</span>';
  }

  var knoepfe = [];
  function entferneKnoepfe() { knoepfe.forEach(function (k) { k.remove(); }); knoepfe = []; }

  function knopfBauen() {
    var plaetze = document.querySelectorAll('[data-mibaso-install]');
    if (plaetze.length) {
      plaetze.forEach(function (p) {
        var k = document.createElement('button');
        k.type = 'button';
        k.className = 'mbi-knopf';
        k.style.setProperty('--mbi-farbe', farbe);
        k.innerHTML = knopfHTML();
        k.addEventListener('click', oeffnen);
        p.appendChild(k);
        knoepfe.push(k);
      });
      return;
    }
    if (ausgeblendet()) return;
    var k = document.createElement('button');
    k.type = 'button';
    k.className = 'mbi-knopf mbi-schwebend';
    k.style.setProperty('--mbi-farbe', farbe);
    k.innerHTML = knopfHTML() + '<span class="mbi-zu" aria-label="Ausblenden" title="Ausblenden">×</span>';
    k.addEventListener('click', function (e) {
      if (e.target.classList.contains('mbi-zu')) { merke(); entferneKnoepfe(); return; }
      oeffnen();
    });
    document.body.appendChild(k);
    knoepfe.push(k);
  }

  // ---- Volle Seite (mibaso.de/installieren/) ----------------------------
  function seiteBauen() {
    document.querySelectorAll('[data-mibaso-install-seite]').forEach(function (p) {
      p.classList.add('mbi-seite');
      p.innerHTML = anleitungHTML(true);
    });
  }

  // ---- Start ------------------------------------------------------------
  function los() {
    stil();
    seiteBauen();
    if (alsApp) {
      document.documentElement.classList.add('als-app');
      return;
    }
    if (!document.querySelector('[data-mibaso-install-seite]')) knopfBauen();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', los);
  else los();

  window.mibasoInstallieren = { oeffnen: oeffnen };
})();
