'use server';

import { getPayload } from 'payload';
import config from '@payload-config';
import { revalidatePath } from 'next/cache';
import { requireOperator } from '../_lib/requireOperator';
import {
  generateTotpSecret,
  generateRecoveryCodes,
  verifyTotp,
  generateTotpUri,
} from '@prism/agents/auth/totp';

export async function setupTotpAction(): Promise<{
  secret: string;
  uri: string;
  recoveryCodes: string[];
}> {
  const { user } = await requireOperator();
  const payload = await getPayload({ config });

  const secret = generateTotpSecret();
  const recoveryCodes = generateRecoveryCodes();
  const uri = generateTotpUri(secret, user.email);

  // Store secret and codes (not yet enabled — user must verify first)
  await payload.update({
    collection: 'authors',
    id: user.id,
    data: {
      totpSecret: secret,
      totpRecoveryCodes: recoveryCodes,
    },
    overrideAccess: true,
  });

  return { secret, uri, recoveryCodes };
}

export async function verifyAndEnableTotpAction(
  code: string,
): Promise<{ success: boolean }> {
  const { user } = await requireOperator();
  const payload = await getPayload({ config });

  const author = (await payload.findByID({
    collection: 'authors',
    id: user.id,
    overrideAccess: true,
  })) as any;

  if (!author.totpSecret) {
    throw new Error('No TOTP secret found. Please set up 2FA first.');
  }

  const valid = verifyTotp(author.totpSecret, code);
  if (!valid) {
    return { success: false };
  }

  await payload.update({
    collection: 'authors',
    id: user.id,
    data: { totpEnabled: true },
    overrideAccess: true,
  });

  revalidatePath('/dashboard/settings');
  return { success: true };
}

export async function disableTotpAction(): Promise<void> {
  const { user } = await requireOperator();
  const payload = await getPayload({ config });

  await payload.update({
    collection: 'authors',
    id: user.id,
    data: {
      totpEnabled: false,
      totpSecret: null as any,
      totpRecoveryCodes: null as any,
    },
    overrideAccess: true,
  });

  revalidatePath('/dashboard/settings');
}

export async function updateNotificationPrefsAction(prefs: {
  notifyOnReviewReady: boolean;
  notifyOnPublished: boolean;
}): Promise<void> {
  const { user } = await requireOperator();
  const payload = await getPayload({ config });

  await payload.update({
    collection: 'authors',
    id: user.id,
    data: {
      notifyOnReviewReady: prefs.notifyOnReviewReady,
      notifyOnPublished: prefs.notifyOnPublished,
    },
    overrideAccess: true,
  });

  revalidatePath('/dashboard/settings');
}

export async function getAccountSettings(): Promise<{
  totpEnabled: boolean;
  notifyOnReviewReady: boolean;
  notifyOnPublished: boolean;
}> {
  const { user } = await requireOperator();
  const payload = await getPayload({ config });

  const author = (await payload.findByID({
    collection: 'authors',
    id: user.id,
    overrideAccess: true,
  })) as any;

  return {
    totpEnabled: author.totpEnabled ?? false,
    notifyOnReviewReady: author.notifyOnReviewReady ?? true,
    notifyOnPublished: author.notifyOnPublished ?? false,
  };
}
