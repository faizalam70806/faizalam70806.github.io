#!/bin/sh
# Puts the last local commit on GitHub, which builds and publishes it. Only the files go there, not the local history.
set -e
export GIT_AUTHOR_NAME="Faiz Alam" GIT_AUTHOR_EMAIL="232524796+faizalam70806@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"
git fetch -q origin
parent=$(git rev-parse -q --verify refs/remotes/origin/main || true)
git push origin "$(git commit-tree "HEAD^{tree}" ${parent:+-p "$parent"} -m "$(git log -1 --format=%s)"):refs/heads/main"
