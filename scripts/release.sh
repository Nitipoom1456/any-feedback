#!/usr/bin/env bash
set -euo pipefail

mode=${1:-}
version=${2:-}

fail() {
  echo "release: $1" >&2
  exit 1
}

[[ $mode == check || $mode == tag ]] || fail "usage: scripts/release.sh check|tag vX.Y.Z"
[[ $version =~ ^v[0-9]+\.[0-9]+\.[0-9]+$ ]] || fail "VERSION must look like v1.2.3 (got '$version')"
[[ $(git rev-parse --abbrev-ref HEAD) == main ]] || fail "switch to main first"
[[ -z $(git status --porcelain) ]] || fail "commit or stash your changes first"
git fetch --quiet origin main
[[ $(git rev-parse HEAD) == $(git rev-parse origin/main) ]] || fail "main must match origin/main: pull or push first"
! git rev-parse --quiet --verify "refs/tags/$version" > /dev/null || fail "tag $version already exists"
[[ -z $(git ls-remote --tags origin "refs/tags/$version") ]] || fail "tag $version already exists on origin"

if [[ $mode == tag ]]; then
  git tag -a "$version" -m "Release $version"
  git push --quiet origin "refs/tags/$version" || {
    git tag -d "$version" > /dev/null
    fail "push of $version failed; nothing was released"
  }
  echo "Pushed $version: GitHub Actions is deploying it to production."
fi
