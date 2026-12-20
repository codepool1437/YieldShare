# Integrating into the existing Git repository

This archive is a complete source snapshot. It has no .git directory and contains no personal environment files. Keep your existing repository history.

1. Back up current work and switch to your actual latest main branch. Pull only after resolving local changes.
2. For a reviewed equipment PR, integrate the earlier equipment-only changes (if not already merged), test and commit them on the relevant feature branch. Do not copy just arbitrary slices of the final app if they reference files not yet present.
3. For final exchange integration, create a feature branch from the merged base; copy the archive's client and server source/config/lock files together, preserving your private .env and .git. Review git diff and git status. Run npm ci in each directory, server npm test, client npm run build, and the local live smoke scripts. Commit the actual reviewed changes and open a PR. The final snapshot also contains auth hardening and frontend refinements, so disclose these in the PR.
4. Documentation and actual local screenshots can be a separate PR after validation. Keep commits truthful; do not backdate or claim that separately generated code was independently authored.

Never add node_modules, dist, .env, database credentials or API tokens to Git.
