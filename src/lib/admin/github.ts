import { readFile, writeFile } from "fs/promises";
import nodePath from "path";

const GITHUB_API = "https://api.github.com";

/**
 * Which branch the admin reads and saves. Live uses the default branch. A preview uses its own, so trying an edit
 * on a preview link can never change the live site.
 */
function contentBranch(): string | undefined {
  return process.env.GITHUB_CONTENT_BRANCH || (process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_GIT_COMMIT_REF : undefined) || undefined;
}

/** `LOCAL_CONTENT=1` on your own computer: read and save the files in this folder, and never touch GitHub. */
function localFile(file: string): string | null {
  if (process.env.LOCAL_CONTENT !== "1" || process.env.VERCEL) return null;
  const root = nodePath.join(process.cwd(), "content");
  const full = nodePath.resolve(process.cwd(), file);
  if (!full.startsWith(root + nodePath.sep)) throw new Error("Only files in content/ can be saved here");
  return full;
}

type GitHubFile = {
  content: string;
  sha?: string;
};

function humanizeGitHubError(status: number, message?: string): string {
  const normalized = message?.toLowerCase() ?? "";

  if (normalized.includes("bad credentials") || status === 401) {
    return "Admin save failed because the configured GitHub token is invalid or expired. Update GITHUB_TOKEN in Vercel (and locally if you are testing there), then try again.";
  }

  if (normalized.includes("resource not accessible by personal access token")) {
    return "Admin save failed because the configured GitHub token does not have permission to update this repo. Grant repo contents write access, then try again.";
  }

  if (normalized.includes("not found")) {
    return "Admin save failed because the GitHub repo settings are incorrect or the token cannot access this repository.";
  }

  if (status === 403) {
    return "Admin save failed because GitHub denied access. Check the token permissions and repo settings, then try again.";
  }

  if (status >= 500) {
    return "GitHub is unavailable right now. Try again in a moment.";
  }

  return message || "GitHub save failed. Check the token and repo settings, then try again.";
}

export async function getGitHubFile(
  path: string
): Promise<{ content: string; sha: string } | null> {
  const local = localFile(path);
  if (local) {
    const content = await readFile(local, "utf-8").catch(() => null);
    return content === null ? null : { content, sha: "" };
  }
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_REPO_OWNER || "derondsgnr";
  const repo = process.env.GITHUB_REPO_NAME || "portfolio";

  if (!token) {
    console.warn("GITHUB_TOKEN not set");
    return null;
  }

  const branch = contentBranch();
  const url = `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}${branch ? `?ref=${encodeURIComponent(branch)}` : ""}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    },
  });

  if (!res.ok) return null;

  const data = (await res.json()) as { content?: string; sha?: string };
  if (!data.content) return null;

  const content = Buffer.from(data.content, "base64").toString("utf-8");
  return { content, sha: data.sha || "" };
}

export async function updateGitHubFile(
  path: string,
  content: string,
  sha?: string,
  message?: string
): Promise<{ ok: boolean; error?: string }> {
  const local = localFile(path);
  if (local) {
    await writeFile(local, content, "utf-8");
    return { ok: true };
  }
  const token = process.env.GITHUB_TOKEN;
  const owner = process.env.GITHUB_REPO_OWNER || "derondsgnr";
  const repo = process.env.GITHUB_REPO_NAME || "portfolio";

  if (!token) {
    return {
      ok: false,
      error: "Admin saves are not configured because GITHUB_TOKEN is missing in this environment.",
    };
  }

  const url = `${GITHUB_API}/repos/${owner}/${repo}/contents/${path}`;
  const branch = contentBranch();
  const body = {
    message: message || `Update ${path}`,
    content: Buffer.from(content, "utf-8").toString("base64"),
    ...(sha && { sha }),
    ...(branch && { branch }),
  };

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    return { ok: false, error: humanizeGitHubError(res.status, (err as { message?: string }).message || res.statusText) };
  }

  return { ok: true };
}
