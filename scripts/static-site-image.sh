#!/usr/bin/env bash
# The static site (out/) stored as an image named <environment>-<sha>, so it is built once per
# commit: the cherry release builds and pushes it; the Cloudflare release only ever pulls it.
#
#   static-site-image.sh exists   # exit 0 if this commit's image is in the registry
#   static-site-image.sh push     # out/ -> ghcr.io/<repo>-static:<IMAGE_TAG>
#   static-site-image.sh pull     # ghcr.io/<repo>-static:<IMAGE_TAG> -> out/
#   static-site-image.sh settings # prints the NEXT_PUBLIC_* settings that image was built with
#
# It carries files and nothing else (FROM scratch): Cloudflare Pages still receives files.
# Beside the site it stores static-build.env, the settings the site was built with
# (scripts/build-static-export.sh writes it). That file is in the image and never in out/, so it
# is not published; a content publish reads it to rebuild the same commit the same way.
#
# Needs REPO_LOWER and IMAGE_TAG (cherry-<sha>, or content-<app sha>-<content sha>), and a docker
# login to ghcr.io.
set -euo pipefail

IMAGE="ghcr.io/${REPO_LOWER}-static:${IMAGE_TAG}"

case "${1:-}" in
  exists)
    docker buildx imagetools inspect "$IMAGE" >/dev/null 2>&1
    ;;
  push)
    [ -f static-build.env ] || { echo "static-build.env is missing: scripts/build-static-export.sh writes it." >&2; exit 1; }
    settings=$(mktemp -d)
    cp static-build.env "$settings/"
    printf 'FROM scratch\nCOPY . /site\nCOPY --from=settings static-build.env /static-build.env\n' \
      | docker buildx build --platform linux/amd64 --build-context "settings=$settings" --file - --push --tag "$IMAGE" out
    rm -rf "$settings"
    echo "Pushed $IMAGE"
    ;;
  pull)
    rm -rf out
    docker pull --platform linux/amd64 "$IMAGE" >/dev/null
    container=$(docker create --platform linux/amd64 "$IMAGE" /none)
    docker cp "$container:/site" out
    docker rm "$container" >/dev/null
    echo "Pulled $IMAGE into out/ ($(find out -type f | wc -l | tr -d ' ') files)"
    ;;
  settings)
    docker pull --platform linux/amd64 "$IMAGE" >/dev/null
    container=$(docker create --platform linux/amd64 "$IMAGE" /none)
    # A site stored before the content lane existed has no settings file: say so, exit 3.
    if ! docker cp "$container:/static-build.env" - 2>/dev/null | tar -xO; then
      docker rm "$container" >/dev/null
      echo "$IMAGE was stored without its build settings (it predates the content lane)." >&2
      exit 3
    fi
    docker rm "$container" >/dev/null
    ;;
  *)
    echo "usage: $0 exists|push|pull|settings" >&2
    exit 2
    ;;
esac
