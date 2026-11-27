# ReleaseBrain Security Policy & Permissions

## 1. Zero Trust Architecture

ReleaseBrain treats all repository files, commits, documentation, and AI model outputs as untrusted inputs.

### Core Security Guarantees:
1. **No Code Execution in Web Server**: Untrusted repository code and test suites are never executed inside the Next.js process. All execution is handled by the isolated runner worker.
2. **Least-Privilege GitHub Access**:
   - Repository metadata & contents: read-only initially.
   - Pull request and branch write access is requested only when publishing repairs is explicitly authorized.
   - Short-lived installation access tokens are used exclusively.
   - Never pushes directly to the default branch (`main` or `master`).
3. **Locked Test Manifests**:
   - Test suites are hashed with SHA-256 before repair begins.
   - Any attempt by an AI model or patch to weaken, skip, or delete assertions is immediately rejected as a security violation.
4. **File Path Traversal & Restriction Defense**:
   - Patches are restricted to approved paths (e.g. `src/**`).
   - Sensitive files (`package.json`, lockfiles, `.github/workflows/**`, environment files) cannot be edited by the autonomous repair loop.
   - Path traversal sequences (`../`, absolute paths) are stripped and blocked.
5. **No Secret Ingestion by AI**:
   - Environment variables and credentials (`SUPABASE_SERVICE_ROLE_KEY`, `GITHUB_CLIENT_SECRET`, `FLAGSMITH_MANAGEMENT_KEY`) are never transmitted in model prompts.
   - Only relevant source files and failure logs are sent to the Gemini API.
6. **Human-in-the-Loop Release Gates**:
   - No external production rollout or pull request creation occurs without explicit human approval.
   - Every action is recorded in the append-only `audit_logs` table.
