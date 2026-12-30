# Blog delivery

`Blog release` builds main once, validates it and pushes only the generated site
as a fast-forward commit on the independent `published` branch. Do not merge
that branch into main. The publisher uses a separate index and never force-pushes.
Revert content on main to roll back. Re-run Blog release on main to republish.

Each pod fetches the public branch without credentials into its nginx cache
volume. Cold starts require a full snapshot and GitHub availability. Readiness
stays false until the first successful checkout. Subsequent updates reuse Git
objects. Every 15 seconds the worker checks the tip, stages a changed snapshot,
checks required files and atomically renames a symlink per replica. The previous
snapshot stays on disk until the next successful update. A failed transfer leaves
the current snapshot live. Replicas may temporarily serve different revisions.
`/revision.txt` reports the served source SHA. Check both pods for `Serving` or
`Site sync failed`; CI completion alone does not confirm convergence.

`Blog runtime` rebuilds and rolls nginx through Harbor and Socrat only for
changes to the runtime workflow, Dockerfile.blog, nginx.conf or sync-site.sh,
or on manual dispatch. If superseded during deployment, dispatch on latest main.
The `/tree` override still comes from the cluster ConfigMap.

## Checking publication latency

Compare the source push time with the end of `Publish static tree`, then with
both timestamped `Serving <source SHA>` log entries. A single public request
can hit either replica. The first run populates the Hugo resource cache;
a cold pod also downloads the whole public snapshot, not only the delta.

```sh
curl -fsS https://alchemmist.xyz/revision.txt
kubectl -n blog logs -l app.kubernetes.io/name=blog --prefix --timestamps \
  --tail=200 | grep -E 'Serving |Site sync failed'
```
