# 365 Log

Trainingstagebuch als Web-App für den Home-Bildschirm. Läuft auch ohne Internet.

Installieren am iPhone: Seite in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**.

## Login

`config.js` enthält die Firebase-Konfiguration. Steht dort `null`, läuft die App ohne Login und speichert nur auf dem Gerät. Die Zugriffsregeln stehen in `firestore.rules` und müssen in der Firebase-Konsole veröffentlicht sein.

`GYM_INVITE` in `config.js` ist der Prüfwert des Einladungscodes für neue Konten. Die App prüft ihn im Browser. Ganz sperren lassen sich neue Konten nur in der Firebase-Konsole.

`firebase.js` ist gebaut aus `tools/firebase-src.js` (Firebase 13.5.1):

    npm i firebase@13.5.1 esbuild
    npx esbuild tools/firebase-src.js --bundle --minify --format=esm --target=safari16 --legal-comments=none --outfile=firebase.js

Lokal starten: `python3 -m http.server`.

## Online stellen

Jede Änderung auf `main` geht per GitHub Action (`.github/workflows/hosting.yml`) auf Firebase Hosting. Die Erlaubnis dafür richtet `tools/setup.sh` einmalig in der Google Cloud Shell ein, ohne Schlüssel.
