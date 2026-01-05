import { href } from 'react-router';

import { userSession } from '~/models';
import { insomniaFetch } from '~/ui/insomnia-fetch';
import { createFetcherLoadHook } from '~/utils/router';

interface ResourceUsage {
  mocks: {
    quota: number;
    calls: number;
    autoPurchase: {
      enabled: boolean;
      unit: number;
    };
  };
}


interface AccountUsedSeats {
  memberCount: number;
  inviteCount: number;
  used: number;
  total: number;
}

interface LicenseUsage {
  used: number;
  total: number;
  memberCount: number;
  inviteCount: number;
  free: number;
}

function getResourceUsage(sessionId: string) {
  return insomniaFetch<ResourceUsage>({
    method: 'GET',
    path: '/v1/user/resource-usage',
    sessionId,
  });
}



function getAccountUsedSeats(sessionId: string) {
  return insomniaFetch<AccountUsedSeats>({
    method: 'GET',
    path: '/v1/accounts/seats',
    sessionId,
  });
}

function getEnterpriseLicenseUsage(sessionId: string, enterpriseId: string) {
  return insomniaFetch<LicenseUsage>({
    method: 'GET',
    path: `/v1/enterprise/${enterpriseId}/license-usage`,
    sessionId,
  });
}

function getLicenseUsage(sessionId: string, enterpriseId?: string | null) {
  return enterpriseId ? getEnterpriseLicenseUsage(sessionId, enterpriseId) : getAccountUsedSeats(sessionId);
}

export async function clientLoader() {
  const { id: sessionId } = await userSession.get();

  if (!sessionId) {
    return {
      resourceUsage: null,
      licenseUsage: null,
      isEligible: false,
    };
  }

  const [resourceUsage, licenseUsage] = await Promise.allSettled([
    getResourceUsage(sessionId),
    getLicenseUsage(sessionId, null),
  ]);

  return {
    resourceUsage: resourceUsage.status === 'fulfilled' ? resourceUsage.value : null,
    licenseUsage: licenseUsage.status === 'fulfilled' ? licenseUsage.value : null,
    isEligible: false,
  };
}

export const useResourceUsageFetcher = createFetcherLoadHook(
  load => () => {
    return load(href('/resource/usage'));
  },
  clientLoader,
);
