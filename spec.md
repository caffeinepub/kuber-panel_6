# Specification

## Summary
**Goal:** Fix the My Commission page to be admin-only with live polling, and complete the Withdrawal/History setup with transaction IDs and proper status display.

**Planned changes:**
- Update `MyCommissionPage.tsx` so that when logged in as Admin (`teamofindia97@gmail.com`), commissions are calculated from ALL users' fund activity entries in localStorage; regular users see only their own data.
- Restrict the commission display to exactly four rows: Gaming Fund (15%), Stock Fund (30%), Political Fund (30%), Mix Fund (25%), and one Total Commission row — no other tables or data.
- Add real-time polling every 2–3 seconds to `MyCommissionPage.tsx` so commission values update automatically without a page reload.
- Extend the `WithdrawalRecord` type in `auth.ts` to include `transactionId` (string) and `status` (string, default `'Transfer Successfully'`), with backward compatibility for existing records.
- Update `WithdrawalPage.tsx` to save complete withdrawal records (amount, method, details, date/time, auto-generated transaction ID in format `TXN` + timestamp + 4-char random suffix, and status `'Transfer Successfully'`) to localStorage on submission; show the transaction ID and status prominently on the success screen; remove any 'demo' labels.
- Update `WithdrawalHistoryPage.tsx` to display all columns: Date, Time, Amount, Withdrawal Method, Bank/UPI/USDT details, Transaction ID, and Status; sort records most-recent-first; show all records for Admin; handle old records missing the new fields gracefully.

**User-visible outcome:** Admin sees live-updating commissions across all users broken down by fund type. Any user submitting a withdrawal gets a unique transaction ID and sees 'Transfer Successfully' status on the success screen and in their withdrawal history, which now shows all relevant columns including Transaction ID and Status.
