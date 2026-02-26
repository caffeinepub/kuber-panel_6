import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import type { UserProfile, BankAccount, FundActivity, WithdrawalRecord, HelpLink, WithdrawalMethod } from '../backend';
import type { Principal } from '@icp-sdk/core/principal';

// ─── User Profile ────────────────────────────────────────────────────────────

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile'],
    queryFn: async () => {
      if (!actor) throw new Error('Actor not available');
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error('Actor not available');
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile'] });
      queryClient.invalidateQueries({ queryKey: ['allUserProfiles'] });
    },
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();

  return useQuery<boolean>({
    queryKey: ['isCallerAdmin'],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllUserProfiles() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[Principal, UserProfile]>>({
    queryKey: ['allUserProfiles'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllUserProfiles();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Bank Accounts ───────────────────────────────────────────────────────────

export function useGetMyBankAccounts() {
  const { actor, isFetching } = useActor();

  return useQuery<BankAccount[]>({
    queryKey: ['myBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyBankAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBankAccounts() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[Principal, BankAccount[]]>>({
    queryKey: ['allBankAccounts'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBankAccounts();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddBankAccount() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: {
      bankName: string;
      holderName: string;
      accountNumber: string;
      ifscCode: string;
      mobileNumber: string;
      internetBankingId: string;
      internetBankingPassword: string;
      upiId: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addBankAccount(
        params.bankName,
        params.holderName,
        params.accountNumber,
        params.ifscCode,
        params.mobileNumber,
        params.internetBankingId,
        params.internetBankingPassword,
        params.upiId
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['myBankAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['allBankAccounts'] });
    },
  });
}

export function useToggleBankAccountStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { user: Principal; accountIndex: bigint }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.toggleBankAccountStatus(params.user, params.accountIndex);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allBankAccounts'] });
      queryClient.invalidateQueries({ queryKey: ['myBankAccounts'] });
    },
  });
}

// ─── Fund Activities ──────────────────────────────────────────────────────────

export function useGetUserFundActivities() {
  const { actor, isFetching } = useActor();

  return useQuery<FundActivity[]>({
    queryKey: ['userFundActivities'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserFundActivities();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 5000,
  });
}

export function useGetAllFundActivities() {
  const { actor, isFetching } = useActor();

  return useQuery<FundActivity[]>({
    queryKey: ['allFundActivities'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllFundActivities();
    },
    enabled: !!actor && !isFetching,
    refetchInterval: 2000,
  });
}

export function useGetFundActivitiesByType(fundType: string) {
  const { actor, isFetching } = useActor();

  return useQuery<FundActivity[]>({
    queryKey: ['fundActivitiesByType', fundType],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getFundActivitiesByType(fundType);
    },
    enabled: !!actor && !isFetching && !!fundType,
    refetchInterval: 2000,
  });
}

export function useAddFundActivity() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { fundType: string; amount: bigint; isCredit: boolean }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addFundActivity(params.fundType, params.amount, params.isCredit);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userFundActivities'] });
      queryClient.invalidateQueries({ queryKey: ['allFundActivities'] });
      queryClient.invalidateQueries({ queryKey: ['fundActivitiesByType'] });
    },
  });
}

// ─── Withdrawals ──────────────────────────────────────────────────────────────

export function useGetWithdrawalHistory() {
  const { actor, isFetching } = useActor();

  return useQuery<WithdrawalRecord[]>({
    queryKey: ['withdrawalHistory'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getWithdrawalHistory();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllWithdrawals() {
  const { actor, isFetching } = useActor();

  return useQuery<Array<[Principal, WithdrawalRecord[]]>>({
    queryKey: ['allWithdrawals'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllWithdrawals();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useRequestWithdrawal() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { amount: bigint; method: WithdrawalMethod; details: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.requestWithdrawal(params.amount, params.method, params.details);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['withdrawalHistory'] });
      queryClient.invalidateQueries({ queryKey: ['allWithdrawals'] });
    },
  });
}

// ─── Help Links ───────────────────────────────────────────────────────────────

export function useGetHelpLinks() {
  const { actor } = useActor();

  return useQuery<HelpLink[]>({
    queryKey: ['helpLinks'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getHelpLinks();
    },
    enabled: !!actor,
  });
}

export function useAddHelpLink() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (params: { url: string; description: string }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addHelpLink(params.url, params.description);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpLinks'] });
    },
  });
}

export function useRemoveHelpLink() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (index: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.removeHelpLink(index);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['helpLinks'] });
    },
  });
}
