// Commit messages and pull request titles follow Conventional Commits, as the
// shared config defines them. The commit-msg hook reads this file, and the
// commit-convention workflow reads it through commitlint.title.mjs.
export default { extends: ['@tylervigario/commitlint-config'] };
