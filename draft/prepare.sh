#!/bin/sh
# Copies what the site needs into draft/out, for the draft copy only.
set -e
cd "$(dirname "$0")/.."
rm -rf draft/out; mkdir draft/out
for f in *; do case "$f" in draft|tools|content|inbox|supabase|node_modules|CNAME|*.md) ;; *) cp -R "$f" draft/out/ ;; esac; done
