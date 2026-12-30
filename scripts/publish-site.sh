#!/usr/bin/env bash
set -euo pipefail
site=$PWD/site/public
for f in index.html robots.txt _pagefind/pagefind.js; do test -s "$site/$f"; done
if [[ -n $(find "$site" -type l -print -quit) ]]; then exit 1; fi
printf '%s\n' "$GITHUB_SHA" > "$site/revision.txt"

# Build an independent tree, never staging sources or runner credentials.
export GIT_INDEX_FILE="$RUNNER_TEMP/public.index"
rm -f "$GIT_INDEX_FILE"
git --work-tree="$site" add -f -A -- .
tree=$(git write-tree)
test "$(git show "$tree:revision.txt")" = "$GITHUB_SHA"
parent=()
if git ls-remote --exit-code origin refs/heads/published >/dev/null; then
  git fetch --no-tags --filter=blob:none --depth=1 origin refs/heads/published
  parent=(-p "$(git rev-parse FETCH_HEAD)")
fi
export GIT_AUTHOR_NAME=github-actions[bot] GIT_AUTHOR_EMAIL=41898282+github-actions[bot]@users.noreply.github.com
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
commit=$(git commit-tree "$tree" "${parent[@]}" -m "Publish $GITHUB_SHA")
latest=$(git ls-remote origin refs/heads/main | cut -f1)
if [[ $latest != "$GITHUB_SHA" ]]; then echo 'Superseded by another source revision'; exit 0; fi
git push origin "$commit:refs/heads/published"
