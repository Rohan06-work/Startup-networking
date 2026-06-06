import { Metadata } from "next";

const fallbackImage = "/opengraph-image";

function cleanDescription(value: string | null | undefined, fallback: string): string {
  const normalized = (value || fallback).replace(/\s+/g, " ").trim();
  return normalized.length > 158 ? `${normalized.slice(0, 155)}...` : normalized;
}

export function getPostMetadata(post: any): Metadata {
  const title = `${post.author.full_name || post.author.username} on StartupSync`;
  const description = cleanDescription(post.content, "A founder update from the StartupSync network.");
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "article",
      images: [{ url: post.media_urls?.[0] || fallbackImage }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [post.media_urls?.[0] || fallbackImage],
    },
  };
}

export function getRepoMetadata(repo: any): Metadata {
  const title = `${repo.name} | StartupSync Builder Hub`;
  const description = cleanDescription(repo.description, `Explore ${repo.name} on StartupSync's builder network.`);
  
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
  const description = cleanDescription(launch.tagline, "A new product launch from StartupSync.");
  
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: [{ url: launch.thumbnail_url || fallbackImage }],
    },
  };
}
