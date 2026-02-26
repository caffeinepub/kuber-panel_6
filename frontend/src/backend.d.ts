import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface BankAccount {
    internetBankingPassword: string;
    holderName: string;
    ifscCode: string;
    internetBankingId: string;
    mobileNumber: string;
    isActive: boolean;
    bankName: string;
    upiId: string;
    accountNumber: string;
}
export type WithdrawalMethod = {
    __kind__: "upi";
    upi: string;
} | {
    __kind__: "bank";
    bank: string;
} | {
    __kind__: "usdt";
    usdt: string;
};
export interface HelpLink {
    url: string;
    description: string;
}
export type Time = bigint;
export interface WithdrawalRecord {
    method: WithdrawalMethod;
    timestamp: Time;
    details: string;
    amount: bigint;
}
export interface FundActivity {
    user: Principal;
    fundType: string;
    timestamp: Time;
    isCredit: boolean;
    amount: bigint;
}
export interface UserProfile {
    name: string;
    email: string;
    isActivated: boolean;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addBankAccount(bankName: string, holderName: string, accountNumber: string, ifscCode: string, mobileNumber: string, internetBankingId: string, internetBankingPassword: string, upiId: string): Promise<void>;
    addFundActivity(fundType: string, amount: bigint, isCredit: boolean): Promise<void>;
    addHelpLink(url: string, description: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    getAllBankAccounts(): Promise<Array<[Principal, Array<BankAccount>]>>;
    getAllFundActivities(): Promise<Array<FundActivity>>;
    getAllUserProfiles(): Promise<Array<[Principal, UserProfile]>>;
    getAllWithdrawals(): Promise<Array<[Principal, Array<WithdrawalRecord>]>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getFundActivitiesByType(fundType: string): Promise<Array<FundActivity>>;
    getHelpLinks(): Promise<Array<HelpLink>>;
    getMyBankAccounts(): Promise<Array<BankAccount>>;
    getSortedFundActivities(): Promise<Array<FundActivity>>;
    getUserFundActivities(): Promise<Array<FundActivity>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWithdrawalHistory(): Promise<Array<WithdrawalRecord>>;
    isCallerAdmin(): Promise<boolean>;
    removeHelpLink(index: bigint): Promise<void>;
    requestWithdrawal(amount: bigint, method: WithdrawalMethod, details: string): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    toggleBankAccountStatus(user: Principal, accountIndex: bigint): Promise<void>;
}
