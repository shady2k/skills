# Code-owner review for executable barriers

Require a named owner’s approval for changes to executable barriers. Use the host's branch protection and a versioned
`CODEOWNERS` file. Confirm which branch to protect and the owner's own
login on each host before installing. Use an eligible account with write
access to the repository. Replace every `@OWNER` in the template with that
host's confirmed login.

Use the project’s actual rule and fixture paths in place of `checks/`.
Cover executable behavioural invariants, the fork allowlist where relevant,
the host’s CI configuration and every recognized ownership-file location.
Verify each effective pattern and preserve unrelated ownership rules.

## GitHub

Install as `.github/CODEOWNERS` on the protected branch. Leading slashes
anchor patterns to the repository root. Directory rules ending in a slash
cover nested files. Put these rules after any overlapping patterns so that
the agreed owner is the only approver for these paths.

```text
/checks/                 @OWNER
/invariants/             @OWNER
/fork-allowlist          @OWNER
/CODEOWNERS              @OWNER
/docs/CODEOWNERS         @OWNER
/.github/CODEOWNERS      @OWNER
/.github/workflows/      @OWNER
```

Use an active branch ruleset for the agreed branch. Require a pull request
with `required_approving_review_count: 0`, `require_code_owner_review: true`
and `dismiss_stale_reviews_on_push: true`. In classic branch protection the
equivalent keys under `required_pull_request_reviews` are
`required_approving_review_count: 0`, `require_code_owner_reviews: true`
and `dismiss_stale_reviews: true`. Apply the rules to the bot and give it
no bypass or permission to administer the rules. Direct updates to the
protected branch must go through a pull request.
[GitHub code owners][github-codeowners] and [branch rules][github-branches].

## Gitea 28.3.0

Install as `.gitea/CODEOWNERS` when the base branch has no `CODEOWNERS` or
`docs/CODEOWNERS`. Those two locations take precedence, in that order. If
one already exists, reconcile its rules in the active file. The template
protects all three possible locations so that adding a higher-priority file
also requires the owner's review. Gitea anchors regular expressions against
root-relative changed paths. Here `[.]` matches a literal dot and
`(?s)` lets the recursive suffix match any character in a filename.

```text
(?s)checks/.+                  @OWNER
(?s)invariants/.+              @OWNER
fork-allowlist                 @OWNER
CODEOWNERS                     @OWNER
docs/CODEOWNERS                @OWNER
[.]gitea/CODEOWNERS            @OWNER
(?s)[.]gitea/workflows/.+      @OWNER
```

Set `required_approvals: 0`, `block_on_codeowner_reviews: true`,
`dismiss_stale_approvals: true` and `ignore_stale_approvals: true` in
branch protection. Disable direct pushing (`enable_push: false`) or, if
the project needs a push allowlist, keep the bot out of it. Give the bot
no bypass or permission to administer the rule. Protect branches that are
used as the owner's PR heads from bot pushes too: Gitea waives the
code-owner rule when the PR author is its only owner. Gitea treats a
review as stale when the PR diff changes, so the review may remain valid
if a new commit leaves the diff unchanged. This release skips code-owner
rule lookup when the base repository is itself a fork.
[Gitea rule resolution and review enforcement][gitea-codeowners] and
[branch protection fields][gitea-branches].

## Proof

The host reads ownership from the PR's base branch. Arrange a first landing
reviewed by the owner and confirm the active rules on that branch. Apply
server settings only with the project's authorization. In a test repository
or on an agreed test branch carrying the rules, confirm that an ordinary
change needs no owner approval and that a protected change needs it. Include
a nested fixture, an invariant edit, a deletion and a rename out of a
protected directory, plus the policy file itself. Verify that the owner's
approval satisfies the requirement and that revoking it blocks the merge.
Confirm that the bot cannot update the protected branch directly. Record any
host checks that could not be run.

[github-codeowners]: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[github-branches]: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches
[gitea-codeowners]: https://github.com/go-gitea/gitea/blob/v28.3.0/services/issue/pull.go
[gitea-branches]: https://github.com/go-gitea/gitea/blob/v28.3.0/modules/structs/repo_branch.go
