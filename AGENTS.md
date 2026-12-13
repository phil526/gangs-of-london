# Gangs of London

Keep the private GitHub project `phil526/gangs-of-london` up to date after each completed game addition or change. This is the owner's standing instruction for this project. Follow any newer direction from the owner.

1. Check the branch, working tree and remote main before editing. Preserve concurrent work and unrelated local changes.
2. Edit the sources and assets. Run `npm run build` to regenerate both `index.html` and `Cast.html`. Run the relevant gameplay and audio checks described in README.md. Keep the standalone game copy in the delivery workspace current when present.
3. Inspect the diff. Commit the finished change, including required assets, tests and rebuilt HTML, with a descriptive message. Exclude credentials, dependencies, unrelated files and duplicate delivery archives.
4. Push the completed commit to this repository's main branch and verify the remote SHA with `git ls-remote origin refs/heads/main`. Never force-push. If the remote has advanced, reconcile it without discarding other changes and rerun relevant checks.
5. Provide the verified GitHub commit link in the response. If the push is blocked, retain the local commit and state the specific blocker. Never describe an unverified push as complete.
