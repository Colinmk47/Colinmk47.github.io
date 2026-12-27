# Mein Gym-Tagebuch

Trainingstagebuch als Web-App für den Home-Bildschirm. Läuft auch ohne Internet.

Installieren am iPhone: Seite in Safari öffnen, **Teilen**, **Zum Home-Bildschirm**.

## Login

`config.js` enthält die Firebase-Konfiguration. Steht dort `null`, läuft die App ohne Login und speichert nur auf dem Gerät. Die Zugriffsregeln stehen in `firestore.rules` und müssen in der Firebase-Konsole veröffentlicht sein.

`firebase.js` ist gebaut aus `tools/firebase-src.js` (Firebase 13.5.1):

    npm i firebase@13.5.1 esbuild
    npx esbuild tools/firebase-src.js --bundle --minify --format=esm --target=safari16 --legal-comments=none --outfile=firebase.js

Lokal starten: `python3 -m http.server`.
