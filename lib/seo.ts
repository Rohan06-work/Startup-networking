import { Metadata } from "next";

export function getPostMetadata(post: any): Metadata {
  const title = `${post.author.full_name || post.author.username} on StartupSync`;
  const description = post.content.substring(0, 160);
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: post.media_urls?.[0] ? [{ url: post.media_urls[0] }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export function getRepoMetadata(repo: any): Metadata {
  const title = `${repo.name} | StartupSync Builder Hub`;
  const description = repo.description || `Explore ${repo.name} on StartupSync's Open Source Hub.`;
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: `https://opengraph.githubassets.com/1/${repo.owner.username}/${repo.slug}` }],
    },
  };
}

export function getLaunchMetadata(launch: any): Metadata {
  const title = `Launch: ${launch.title} | StartupSync`;
  const description = launch.tagline;
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: launch.thumbnail_url ? [{ url: launch.thumbnail_url }] : [],
    },
  };
}
