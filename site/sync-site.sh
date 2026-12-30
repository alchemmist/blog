#!/bin/sh
set -eu
cd /var/cache/nginx
export HOME=$PWD TMPDIR=$PWD GIT_TERMINAL_PROMPT=0
export GIT_DIR=$PWD/site.git
remote=${BLOG_REMOTE:-https://github.com/alchemmist/blog.git}

git init --bare -q
# Avoid large repacks while serving traffic on small nodes.
git config gc.auto 0
git config core.deltaBaseCacheLimit 8m
git config pack.threads 1

update() {
    current=$(readlink current || true)
    rev=$(timeout 30 git ls-remote --exit-code "$remote" refs/heads/published | cut -f1)
    test -n "$rev"
    [ "$current" != "$rev" ] || return 0
    timeout 480 git fetch -q --no-tags --depth=1 "$remote" +refs/heads/published:refs/heads/published
    rev=$(git rev-parse refs/heads/published)
    [ "$current" != "$rev" ] || return 0
    git read-tree "$rev"
    if git ls-files --stage | grep -q '^120000 '; then exit 1; fi
    rm -rf staging
    mkdir staging
    git --work-tree="$PWD/staging" checkout-index --all --force
    for file in index.html robots.txt _pagefind/pagefind.js revision.txt; do
        test -s "staging/$file"
    done
    rm -rf "$rev"
    mv staging "$rev"
    ln -sfn "$rev" next
    mv -Tf next current
    echo "Serving $(cat current/revision.txt) ($rev)"
    for dir in [0-9a-f]*; do
        [ "${#dir}" = 40 ] || continue
        [ -d "$dir" ] || continue
        [ "$dir" = "$rev" ] || [ "$dir" = "$current" ] || rm -rf "$dir"
    done
    if [ "$(find site.git/objects/pack -name '*.pack' | wc -l)" -gt 12 ]; then
        git repack -ad --window=0
    fi
    git prune --expire=now
}

while :; do
    set +e
    (set -e; update)
    status=$?
    set -e
    [ "$status" = 0 ] || echo "Site sync failed ($status); retaining active release" >&2
    sleep 15
done
