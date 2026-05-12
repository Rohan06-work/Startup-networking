export async function fetchGithubRepo(repoUrl: string) {
  // Extract owner and repo from URL
  const match = repoUrl.match(/github\.com\/([^/]+)\/([^/]+)/);
  if (!match) return null;

  const [, owner, repo] = match;
  
  try {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: {
        Accept: "application/vnd.github.v3+json",
        // If we have a token, we should use it to increase rate limits
        ...(process.env.GITHUB_ACCESS_TOKEN && {
          Authorization: `token ${process.env.GITHUB_ACCESS_TOKEN}`,
        }),
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) return null;

    const data = await response.json();
    
    // Fetch README
    const readmeResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: {
        Accept: "application/vnd.github.v3.raw",
        ...(process.env.GITHUB_ACCESS_TOKEN && {
          Authorization: `token ${process.env.GITHUB_ACCESS_TOKEN}`,
        }),
      },
      next: { revalidate: 3600 },
    });

    let readme = "";
    if (readmeResponse.ok) {
      readme = await readmeResponse.text();
    }

    return {
      name: data.name,
      description: data.description,
      stars: data.stargazers_count,
      forks: data.forks_count,
      language: data.language,
      topics: data.topics || [],
      readme,
      last_update: data.updated_at,
    };
  } catch (error) {
    console.error("GitHub API Error:", error);
    return null;
  }
}
