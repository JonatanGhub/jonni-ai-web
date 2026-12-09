#!/usr/bin/env bash
# Deploy jonni-ai.com to the VPS.
# Set VPS_SSH to your SSH target or ~/.ssh/config alias (e.g. VPS_SSH=user@your-server ./deploy.sh).
# Atomic: new release dir + symlink switch. Rollback at the bottom.
set -euo pipefail
: "${VPS_SSH:?Set VPS_SSH to the SSH target/alias of the VPS}"
cd "$(dirname "$0")"
SITE=jonni-ai-site_20261209_124503.tgz; API=contact-api_20261209_124503.tgz; REL=20261209_124503
scp -q "$SITE" "$API" jonni-ai.com.conf.next jonni-ai-zones.conf $VPS_SSH:/tmp/
ssh $VPS_SSH "SITE=$SITE API=$API REL=$REL bash -s" <<'REMOTE'
set -euo pipefail
# 1) static site -> new release dir
mkdir -p /var/www/jonni-ai.com/releases/$REL
tar xzf /tmp/$SITE -C /var/www/jonni-ai.com/releases/$REL && chmod -R a+rX /var/www/jonni-ai.com/releases/$REL
# 2) contact API (127.0.0.1:3020) + chat API (127.0.0.1:3021, needs /opt/jonni-contact/chat.env with GROQ_API_KEY, root 600, never in the package)
mkdir -p /opt/jonni-contact/data && tar xzf /tmp/$API -C /opt/jonni-contact
[ -f /opt/jonni-contact/chat.env ] || { echo 'chat.env missing'; exit 1; }
cd /opt/jonni-contact && { [ -f .env ] || { umask 077; cp .env.example .env; }; } && chown -R 10001 data
docker compose up -d --build
# 3) nginx: zones + new vhost (old one backed up), test, then switch symlink and reload
mkdir -p /var/cache/nginx
cp /etc/nginx/sites-available/jonni-ai.com.conf /etc/nginx/sites-available/jonni-ai.com.conf.bak-$REL
cp /tmp/jonni-ai-zones.conf /etc/nginx/conf.d/jonni-ai-zones.conf
cp /tmp/jonni-ai.com.conf.next /etc/nginx/sites-available/jonni-ai.com.conf
if nginx -t; then
  ln -sfn /var/www/jonni-ai.com/releases/$REL /var/www/jonni-ai.com/current
  systemctl reload nginx; echo "DEPLOYED $REL"
else
  cp /etc/nginx/sites-available/jonni-ai.com.conf.bak-$REL /etc/nginx/sites-available/jonni-ai.com.conf
  rm -f /etc/nginx/conf.d/jonni-ai-zones.conf; echo "nginx test failed, nothing switched"; exit 1
fi
rm -f /tmp/$SITE /tmp/$API /tmp/jonni-ai.com.conf.next /tmp/jonni-ai-zones.conf
REMOTE
for u in https://jonni-ai.com/ https://jonni-ai.com/en/ https://jonni-ai.com/privacidad/ https://jonni-ai.com/api/contact/health; do
  curl -s -o /dev/null -w "%{http_code} $u\n" "$u"; done
curl -s https://jonni-ai.com/ | grep -o "Jónatan García Ripollés" | head -1
# Rollback (instant): ssh $VPS_SSH 'ln -sfn /var/www/jonni-ai.com/releases/placeholder /var/www/jonni-ai.com/current && systemctl reload nginx'
# Previous site release: 20261207_162252 (same rollback command with that release id).
