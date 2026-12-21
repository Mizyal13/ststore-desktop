UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'stgulir://gulir/apps/gulir/oidc-callback')
WHERE id = 'st-apps' AND NOT ('stgulir://gulir/apps/gulir/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'strana://rana/apps/rana/oidc-callback')
WHERE id = 'st-apps' AND NOT ('strana://rana/apps/rana/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'stutas://utas/apps/utas/oidc-callback')
WHERE id = 'st-apps' AND NOT ('stutas://utas/apps/utas/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'sthadir://hadir/apps/hadir/oidc-callback')
WHERE id = 'st-apps' AND NOT ('sthadir://hadir/apps/hadir/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'stlapak://lapak/apps/lapak/oidc-callback')
WHERE id = 'st-apps' AND NOT ('stlapak://lapak/apps/lapak/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'stmailapp://stmail/apps/stmail/oidc-callback')
WHERE id = 'st-apps' AND NOT ('stmailapp://stmail/apps/stmail/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'stbrowser://stbrowser/apps/stbrowser/oidc-callback')
WHERE id = 'st-apps' AND NOT ('stbrowser://stbrowser/apps/stbrowser/oidc-callback' = ANY(redirect_uris));

UPDATE oauth_clients
SET redirect_uris = array_append(redirect_uris, 'ststore://ststore/auth/callback')
WHERE id = 'ststore' AND NOT ('ststore://ststore/auth/callback' = ANY(redirect_uris));

SELECT id, redirect_uris FROM oauth_clients WHERE id IN ('st-apps', 'ststore') ORDER BY id;
