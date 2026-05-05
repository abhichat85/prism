export interface DistributorInput {
  content: string;
  platform: 'linkedin' | 'twitter' | 'bluesky' | 'mastodon';
  credentials: PlatformCredentials;
}

export interface PlatformCredentials {
  accessToken: string;
  organizationId?: string; // LinkedIn org ID
  userId?: string; // Twitter user ID
}

export interface DistributorOutput {
  externalId: string;
  externalUrl: string;
  platform: string;
}

export interface PostResult {
  id: string;
  url: string;
}

/**
 * Post content to LinkedIn using their Community Management API.
 */
async function postToLinkedIn(content: string, creds: PlatformCredentials): Promise<PostResult> {
  const orgId = creds.organizationId;
  const body = {
    author: `urn:li:organization:${orgId}`,
    lifecycleState: 'PUBLISHED',
    specificContent: {
      'com.linkedin.ugc.ShareContent': {
        shareCommentary: { text: content },
        shareMediaCategory: 'NONE',
      },
    },
    visibility: { 'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC' },
  };

  const response = await fetch('https://api.linkedin.com/v2/ugcPosts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${creds.accessToken}`,
      'Content-Type': 'application/json',
      'X-Restli-Protocol-Version': '2.0.0',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`LinkedIn API error (${response.status}): ${error}`);
  }

  const data = (await response.json()) as { id: string };
  const postId = data.id;
  return {
    id: postId,
    url: `https://www.linkedin.com/feed/update/${postId}`,
  };
}

/**
 * Post content to Twitter/X using v2 API.
 */
async function postToTwitter(content: string, creds: PlatformCredentials): Promise<PostResult> {
  // For threads, split at 280 char boundaries
  const tweets = splitIntoTweets(content);
  let lastId = '';
  let firstUrl = '';

  for (let i = 0; i < tweets.length; i++) {
    const body: Record<string, unknown> = { text: tweets[i] };
    if (lastId) {
      body.reply = { in_reply_to_tweet_id: lastId };
    }

    const response = await fetch('https://api.twitter.com/2/tweets', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${creds.accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Twitter API error (${response.status}): ${error}`);
    }

    const data = (await response.json()) as { data: { id: string } };
    lastId = data.data.id;
    if (i === 0) {
      firstUrl = `https://x.com/${creds.userId ?? 'i'}/status/${lastId}`;
    }
  }

  return { id: lastId, url: firstUrl };
}

/**
 * Split long content into tweet-sized chunks (280 chars max).
 */
export function splitIntoTweets(content: string): string[] {
  if (content.length <= 280) return [content];

  const tweets: string[] = [];
  const sentences = content.split(/(?<=[.!?])\s+/);
  let current = '';

  for (const sentence of sentences) {
    if ((current + ' ' + sentence).trim().length <= 280) {
      current = (current + ' ' + sentence).trim();
    } else {
      if (current) tweets.push(current);
      // If a single sentence is too long, hard-split
      if (sentence.length > 280) {
        for (let i = 0; i < sentence.length; i += 277) {
          tweets.push(sentence.slice(i, i + 277) + (i + 277 < sentence.length ? '...' : ''));
        }
        current = '';
      } else {
        current = sentence;
      }
    }
  }
  if (current) tweets.push(current);
  return tweets;
}

/**
 * Distribute content to the specified platform.
 */
export async function distribute(input: DistributorInput): Promise<DistributorOutput> {
  let result: PostResult;

  switch (input.platform) {
    case 'linkedin':
      result = await postToLinkedIn(input.content, input.credentials);
      break;
    case 'twitter':
      result = await postToTwitter(input.content, input.credentials);
      break;
    case 'bluesky':
    case 'mastodon':
      throw new Error(`Platform ${input.platform} not yet implemented`);
    default:
      throw new Error(`Unknown platform: ${input.platform}`);
  }

  return {
    externalId: result.id,
    externalUrl: result.url,
    platform: input.platform,
  };
}
