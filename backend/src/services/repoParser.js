import ApiError from "../utils/ApiError.js";

const ghFetch = (url) =>
  fetch(url, {
    headers: process.env.GITHUB_TOKEN
      ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
      : {},
  });

const analyse = async (owner, repo) => {

  const repoRes = await ghFetch(`https://api.github.com/repos/${owner}/${repo}`);

  if (!repoRes.ok) {
    throw new ApiError(404, "Repository not found");
  }

  const repoJson = await repoRes.json();

  const defaultBranch = repoJson.default_branch;

  const readmeData = await getReadme(owner, repo);
  const tree = await getTree(owner, repo, defaultBranch);
  const fileData = {
    readme : readmeData,
    scripts : [],
  }

  const mentioned = new Set(
    (readmeData?.match(/[\w./-]+\.sh/g) ?? []).map((m) => m.replace(/^(\.\/|\/)+/, ""))
  );
  const SCRIPT_RE = /(^|\/)(install|setup|bootstrap)[^/]*\.sh$/i;

  let items = tree.filter((i) => i.type === "blob" && mentioned.has(i.path));
  if (!items.length) items = tree.filter((i) => i.type === "blob" && SCRIPT_RE.test(i.path));

  for (const item of items.slice(0, 5)) {
    const content = await getFile(item.url);
    if (content) fileData.scripts.push({ filePath: item.path, content });
  }

  return fileData;
}

const getReadme = async(owner, repo) => {

  const url = `https://api.github.com/repos/${owner}/${repo}/readme`;

  const res = await ghFetch(url);

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new ApiError(res.status, "Failed to fetch Readme");
  }

  const data = await res.json();
  const readme = Buffer.from(data.content, "base64").toString("utf-8");

  return readme;
}

const getTree = async (owner, repo, defaultBranch) => {
  const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`

  const res = await ghFetch(url);
  if (!res.ok) {
    throw new ApiError(res.status, "Failed to fetch tree")
  }

  const data = await res.json();

  const tree = data.tree;

  return tree;
}

const getFile = async (url) => {
  const res = await ghFetch(url);

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new ApiError(res.status, "Failed to fetch File")
  }

  const data = await res.json();

  const fileData = Buffer.from(data.content, "base64").toString("utf-8");

  return fileData;
}

export default analyse;
