import { useOrganizationLoaderData } from '~/routes/organization';

export function useUserService() {
  const { user } = useOrganizationLoaderData()!;
  return {
    displayName: user?.name || user?.email,
  };
}
