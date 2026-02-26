import Text "mo:core/Text";
import Time "mo:core/Time";
import List "mo:core/List";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Map "mo:core/Map";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Type Definitions
  public type WithdrawalMethod = {
    #usdt : Text;
    #bank : Text;
    #upi : Text;
  };

  public type UserProfile = {
    name : Text;
    email : Text;
    isActivated : Bool;
  };

  type BankAccount = {
    bankName : Text;
    holderName : Text;
    accountNumber : Text;
    ifscCode : Text;
    mobileNumber : Text;
    internetBankingId : Text;
    internetBankingPassword : Text;
    upiId : Text;
    isActive : Bool;
  };

  type FundActivity = {
    user : Principal;
    fundType : Text;
    amount : Nat;
    isCredit : Bool;
    timestamp : Time.Time;
  };

  public type WithdrawalRecord = {
    amount : Nat;
    method : WithdrawalMethod;
    details : Text;
    timestamp : Time.Time;
  };

  type HelpLink = {
    url : Text;
    description : Text;
  };

  // Persistent Data Structures
  let userProfiles = Map.empty<Principal, UserProfile>();
  let bankAccounts = Map.empty<Principal, List.List<BankAccount>>();
  let fundActivities = List.empty<FundActivity>();
  let withdrawalRecords = Map.empty<Principal, List.List<WithdrawalRecord>>();
  let helpLinks = List.empty<HelpLink>();

  // Initialize the user system state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Admin: Get all user profiles
  public query ({ caller }) func getAllUserProfiles() : async [(Principal, UserProfile)] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all user profiles");
    };
    userProfiles.entries().toArray();
  };

  // Bank Account Management
  public shared ({ caller }) func addBankAccount(
    bankName : Text,
    holderName : Text,
    accountNumber : Text,
    ifscCode : Text,
    mobileNumber : Text,
    internetBankingId : Text,
    internetBankingPassword : Text,
    upiId : Text,
  ) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add bank accounts");
    };
    switch (bankAccounts.get(caller)) {
      case (null) {
        let accounts = List.empty<BankAccount>();
        accounts.add({
          bankName;
          holderName;
          accountNumber;
          ifscCode;
          mobileNumber;
          internetBankingId;
          internetBankingPassword;
          upiId;
          isActive = true;
        });
        bankAccounts.add(caller, accounts);
      };
      case (?accounts) {
        accounts.add({
          bankName;
          holderName;
          accountNumber;
          ifscCode;
          mobileNumber;
          internetBankingId;
          internetBankingPassword;
          upiId;
          isActive = true;
        });
      };
    };
  };

  // Get Bank Accounts for caller
  public query ({ caller }) func getMyBankAccounts() : async [BankAccount] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their bank accounts");
    };
    switch (bankAccounts.get(caller)) {
      case (null) { [] };
      case (?accounts) { accounts.toArray() };
    };
  };

  // Admin: Get all bank accounts
  public query ({ caller }) func getAllBankAccounts() : async [(Principal, [BankAccount])] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all bank accounts");
    };
    bankAccounts.entries().map(func((p, list)) { (p, list.toArray()) }).toArray();
  };

  // Toggle Bank Account Status (Admin Only)
  public shared ({ caller }) func toggleBankAccountStatus(user : Principal, accountIndex : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can toggle bank account status");
    };
    switch (bankAccounts.get(user)) {
      case (null) { Runtime.trap("No bank accounts found") };
      case (?accounts) {
        let accountArray = accounts.toArray();
        if (accountIndex >= accountArray.size()) {
          Runtime.trap("Invalid account index");
        };
        let oldAccount = accountArray[accountIndex];
        let updatedAccounts = Array.tabulate(
          accountArray.size(),
          func(i) {
            if (i == accountIndex) {
              { oldAccount with isActive = not oldAccount.isActive };
            } else {
              accountArray[i];
            };
          },
        );
        bankAccounts.add(user, List.fromArray<BankAccount>(updatedAccounts));
      };
    };
  };

  // Fund Activity Management
  public shared ({ caller }) func addFundActivity(fundType : Text, amount : Nat, isCredit : Bool) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can add fund activities");
    };
    let activity : FundActivity = {
      user = caller;
      fundType;
      amount;
      isCredit;
      timestamp = Time.now();
    };
    fundActivities.add(activity);
  };

  // Get Fund Activity for User (own activities only)
  public query ({ caller }) func getUserFundActivities() : async [FundActivity] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their fund activities");
    };
    fundActivities.filter(func(activity) { activity.user == caller }).toArray();
  };

  // Admin: Get All Fund Activities
  public query ({ caller }) func getAllFundActivities() : async [FundActivity] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all fund activities");
    };
    fundActivities.toArray();
  };

  // Admin: Get Fund Activities by Fund Type
  public query ({ caller }) func getFundActivitiesByType(fundType : Text) : async [FundActivity] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view fund activities by type");
    };
    fundActivities.filter(func(activity) { activity.fundType == fundType }).toArray();
  };

  // Withdrawal Management
  public shared ({ caller }) func requestWithdrawal(amount : Nat, method : WithdrawalMethod, details : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can request withdrawals");
    };
    let record : WithdrawalRecord = {
      amount;
      method;
      details;
      timestamp = Time.now();
    };

    switch (withdrawalRecords.get(caller)) {
      case (null) {
        let records = List.empty<WithdrawalRecord>();
        records.add(record);
        withdrawalRecords.add(caller, records);
      };
      case (?records) { records.add(record) };
    };
  };

  // Get Withdrawal History (own records only)
  public query ({ caller }) func getWithdrawalHistory() : async [WithdrawalRecord] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their withdrawal history");
    };
    switch (withdrawalRecords.get(caller)) {
      case (null) { [] };
      case (?records) { records.toArray() };
    };
  };

  // Admin: Get All Withdrawals
  public query ({ caller }) func getAllWithdrawals() : async [(Principal, [WithdrawalRecord])] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view all withdrawals");
    };
    withdrawalRecords.entries().map(func((p, list)) { (p, list.toArray()) }).toArray();
  };

  // Help & Support Management
  public shared ({ caller }) func addHelpLink(url : Text, description : Text) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can manage help links");
    };
    helpLinks.add({ url; description });
  };

  public shared ({ caller }) func removeHelpLink(index : Nat) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can manage help links");
    };
    let helpLinksArray = helpLinks.toArray();
    if (index >= helpLinksArray.size()) {
      Runtime.trap("Invalid help link index");
    };
    helpLinks.clear();
    for (i in helpLinksArray.keys()) {
      if (i != index) { helpLinks.add(helpLinksArray[i]) };
    };
  };

  // Get Help Links (public, no auth required)
  public query func getHelpLinks() : async [HelpLink] {
    helpLinks.toArray();
  };

  // Admin: Get sorted fund activities (admin-level data)
  public query ({ caller }) func getSortedFundActivities() : async [FundActivity] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admin can view sorted fund activities");
    };
    let arr = fundActivities.toArray();
    arr.sort<FundActivity>(
      func(a, b) { Int.compare(a.timestamp, b.timestamp) },
    );
  };
};
