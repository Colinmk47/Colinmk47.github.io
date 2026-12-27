#!/usr/bin/env bash
# Einmalig in der Google Cloud Shell ausführen. Erlaubt der GitHub Action dieses Projekts,
# die App auf Firebase Hosting hochzuladen. Ohne Schlüssel, ohne Zahlungsdaten, mehrfach ausführbar.
set -euo pipefail
PROJECT=gym-tagebuch-7f063
REPO_ID=1514253461   # github.com/Colinmk47/Colinmk47.github.io
SA=github-hosting@$PROJECT.iam.gserviceaccount.com
trap '[ $? = 0 ] || { echo; echo "NICHT FERTIG. Mach bitte einen Screenshot von diesem Fenster."; }' EXIT
g() { gcloud --project="$PROJECT" --quiet "$@"; }
retry() { local i; for i in 1 2 3 4 5 6; do "$@" > /dev/null && return 0; sleep 5; done; return 1; }

echo "1/4 Dienste einschalten (dauert bis zu einer Minute)"
g services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com cloudresourcemanager.googleapis.com firebasehosting.googleapis.com
NUM=$(g projects describe "$PROJECT" --format='value(projectNumber)')

echo "2/4 Eigenes Konto nur fürs Hochladen anlegen"
g iam service-accounts describe "$SA" > /dev/null 2>&1 || g iam service-accounts create github-hosting --display-name="GitHub: App hochladen"
for ROLE in roles/firebasehosting.admin roles/firebase.viewer roles/serviceusage.apiKeysViewer; do
  retry g projects add-iam-policy-binding "$PROJECT" --member="serviceAccount:$SA" --role="$ROLE" --condition=None
done

echo "3/4 GitHub verbinden"
g iam workload-identity-pools describe github --location=global > /dev/null 2>&1 || g iam workload-identity-pools create github --location=global --display-name="GitHub"
retry g iam workload-identity-pools describe github --location=global
g iam workload-identity-pools providers describe github --location=global --workload-identity-pool=github > /dev/null 2>&1 || \
  g iam workload-identity-pools providers create-oidc github --location=global --workload-identity-pool=github \
    --issuer-uri="https://token.actions.githubusercontent.com" \
    --attribute-mapping="google.subject=assertion.sub,attribute.repository_id=assertion.repository_id" \
    --attribute-condition="assertion.repository_id == '$REPO_ID' && assertion.ref == 'refs/heads/main'"

echo "4/4 Hochladen erlauben, nur für dieses eine GitHub-Projekt"
retry g iam service-accounts add-iam-policy-binding "$SA" --role=roles/iam.workloadIdentityUser \
  --member="principalSet://iam.googleapis.com/projects/$NUM/locations/global/workloadIdentityPools/github/attribute.repository_id/$REPO_ID"

echo
echo "FERTIG. Schreib Claude jetzt: fertig"
