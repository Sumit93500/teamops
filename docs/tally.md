# Tally-compatible export

Added by TL1 (2026-12-25). A company that keeps its books in TallyPrime can take payroll, salary payments, statutory payments, advances,
final settlements and approved expense claims out of the app as vouchers, in files its accountant imports. **Nothing is sent to Tally.**
Live sync arrives with the Tally connector in the backend phase.

Code: `assets/js/data/tally-export.js` (pure: the vouchers, the money, the XML), `assets/js/data/tally-store.js` (reads the records, the
settings, the history, who may), `app/src/ui/tally.jsx` (the button and the Preview), `app/src/pages/TallySettings.jsx` (Settings,
Integrations). Test: `tests/live/react/tl1.mjs`. Samples from the demo records: [samples/tally-vouchers.xml](samples/tally-vouchers.xml) and
[samples/tally-ledgers.xml](samples/tally-ledgers.xml).

## Where it is

- **Payroll run**: *Export to Tally* (an approved run only) and *Export range* (a month, a quarter or a financial year, April to March).
- **Final settlement**, the **advances** lists (Payroll inputs, Claim expense) and **Expenses**: *Export to Tally*.
- Each opens a Preview: every voucher as debits and credits, a reconciliation per ledger (with a CSV), what stops a download, and the downloads.
- **Settings, Integrations**: the company name in Tally, one voucher a run or a person, cost centres, provisions, the ledger mapping with
  *Check*, the import steps and the history.

Who: `payroll:export` for payroll, payments, provisions, settlements and advances; `export:expenses` for claims (Finance only, so the Admin's
exports hold no claims); `settings:edit` for the settings. No permission was added.

## What becomes a voucher

| Kind | Voucher and number | Debit | Credit |
|---|---|---|---|
| Payroll run | Journal `PAY/2026-12`, on the month's last day (one a person: `PAY/2026-12/EMP-1001`) | Salary, allowances, overtime, bonus, other pay, employer PF (with EDLI and admin charges), ESI and LWF | Salary, PF, ESI, TDS, professional tax and LWF payable; Employee Advances for an advance taken back; other deductions |
| Salary payment | Payment `SALPAY/2026-12/BF-1/20270105`, one a bank file and day | Salary Payable | Bank |
| Statutory payment | Payment `STAT/PF/2026-12` (also `ESI`, `TDS`, `PT`) | the payable | Bank |
| Advance | Payment `ADV/AD-1` | Employee Advances | Bank, or Cash |
| Final settlement | Journal `FNF/FS-1`, then Payment `FNFPAY/FS-1` when paid | pay, leave paid out, gratuity | the payables, notice pay, advances, Full and Final Payable |
| Expense claim | Journal `CLM/EXP-1` when approved, Payment `CLMPAY/EXP-1` when paid | the category's ledger | Employee Reimbursements Payable; Employee Advances for the part set against one |
| Provision (off by default) | Journal `PROV/2026-12` | Gratuity | Gratuity Provision |

- **Statutory payments are built from totals.** The app keeps no record of them, so each is what the month's journals leave payable, dated the
  due date (TDS the 7th, PF and ESI the 15th of the next month, professional tax the month's last day) and only once that day has come. The
  Preview says so. Check them against the challans.
- Someone whose final settlement pays the month instead of the run is in the settlement's voucher, never in both.
- Amounts are whole paise inside. A leftover of up to ₹1 a person goes to Round Off; a bigger gap stops the download and is named.
- No bank number, PAN, bank reference or claim reason is in a file. Names are only on vouchers that are about one person.

## The XML

Followed from Tally's own pages:

| What | Where |
|---|---|
| `ENVELOPE` > `HEADER` > `TALLYREQUEST` "Import Data"; `BODY` > `IMPORTDATA` > `REQUESTDESC` > `REPORTNAME` ("Vouchers", "All Masters"); `REQUESTDATA` > `TALLYMESSAGE` | <https://help.tallysolutions.com/xml-integration/>, <https://help.tallysolutions.com/sample-xml/> |
| `VOUCHER` with `VCHTYPE`, `ACTION`; `DATE` as YYYYMMDD, `VOUCHERTYPENAME`, `VOUCHERNUMBER`, `NARRATION`, `EFFECTIVEDATE`; `ALLLEDGERENTRIES.LIST` with `LEDGERNAME`, `ISDEEMEDPOSITIVE`, `AMOUNT` | <https://help.tallysolutions.com/sample-xml/>, <https://help.tallysolutions.com/understanding-tally-xml-tags/>, <https://help.tallysolutions.com/article/DeveloperReference/integration-capabilities/case_study_2.htm> |
| The sign: a debit is `ISDEEMEDPOSITIVE` Yes with a minus amount, a credit is No with a plain one (as in every sample; no page states it as a rule) | the same samples |
| `ACTION="Alter"` and `ACTION="Cancel"`, finding the voucher by the `DATE`, `TAGNAME="Voucher Number"` and `TAGVALUE` attributes | <https://help.tallysolutions.com/sample-xml/>, <https://help.tallysolutions.com/article/DeveloperReference/integration-capabilities/case_study_1.htm> |
| `REMOTEID` as the voucher's unique id, and "Overwrite voucher when a voucher with same GUID exists" | <https://help.tallysolutions.com/import-data-faq/> |
| `LEDGER` with `NAME`, `ACTION="Create"`, `PARENT` | <https://help.tallysolutions.com/sample-xml/> |
| Importing a file, ignoring duplicates, the order (masters, then transactions) | <https://help.tallysolutions.com/tally-prime/data-exchange-tally-prime/import-data-in-tally/>, <https://help.tallysolutions.com/import-data-from-xml-or-json/> |

Not confirmed by those pages, so try one voucher first:

- `SVCURRENTCOMPANY` under `STATICVARIABLES` is shown in Tally's *export* requests only. Open the right company before importing.
- The cost centre tags (`CATEGORYALLOCATIONS.LIST`, `COSTCENTREALLOCATIONS.LIST`) are named in the
  [TDL object model](https://help.tallysolutions.com/developer-reference/tally-definition-language/appendix/), but no Tally page shows them in an
  import file. They are off by default.
- Nothing here has been imported into a real Tally: the build has no Tally to test against.

## Exporting again, altering, cancelling

- The number and the GUID (`officeos-pay-2026-12`) come from the record's id. The same record always makes the same bytes.
- The app remembers a fingerprint of each exported voucher, without amounts. A record that changed says *Changed since export*, stays out of the
  vouchers file, and goes into a changes file as `ACTION="Alter"` with the same number and GUID.
- A voucher whose record is gone goes into the same file as `ACTION="Cancel"`. An approved run can't be reversed in the app, so today this
  comes from changing the voucher style, turning provisions off, or a settlement taking over a month.

## What the accountant sets up in Tally first

1. Back up the company. Open it. Its name must be the one in Settings, Integrations.
2. Journal and Payment voucher types: numbering Manual, or Automatic (Manual Override), so our numbers stay.
3. Import the ledgers file (Gateway of Tally, Import Data, Masters; in TallyPrime Alt+O, Masters) and ignore duplicates. Or map our items to
   ledgers that exist already.
4. With cost centres on: create each department as a cost centre under Primary Cost Category, and allow cost centres on the expense ledgers.
5. Before importing any file a second time, or a changes file: set "Overwrite voucher when a voucher with same GUID exists" to Yes.
6. Import the vouchers file (Gateway of Tally, Import Data, Vouchers; in TallyPrime Alt+O, Transactions) and compare the trial balance with the
   Reconciliation tab. Tally's HTTP server isn't needed.

## Not covered

- An advance given back in cash or to the bank (it needs a Receipt voucher), petty cash, assets and vendors.
- The employer's PF and ESI for a month a final settlement pays: the settlement's statement doesn't hold them.
- A bonus provision: the app has no monthly bonus figure. With provisions on, a settlement still debits Gratuity, not the provision.
- The labour welfare fund payment: it is in the journal as payable, but the app has no due date for it.

## DATA SHAPE

In this browser's storage (listed with every key in [data-shapes.md](data-shapes.md)); a missing key or field reads as its default, and
nothing stored before is rewritten:

- `officeos:tally-config` { version: 1, company, style: "consolidated" or "employee", costCentres, provisions, ledgers: { item: { name, group } } }
- `officeos:tally-exports` { version: 1, next, list: [{ id: "TX-1", at, by, kind, ref, vouchers, total }] }: the last 200, never a file
- `officeos:tally-marks` { version: 1, vouchers: { guid: { n: number, t: type, d: day, h: fingerprint, k: kind, r: record, s: "exported" or
  "cancelled", at } } }: no amount, no name
- Audit kind `tally-export-created` (area Money): the kind of export and the counts. A change of the settings is `company-settings-changed`.

## What live sync will need

A small connector beside TallyPrime (its HTTP server on, one port) that posts the same XML, reads back Tally's created, altered and error counts,
and keeps Tally's own voucher ids next to ours. The company's login and address belong to the backend's vault, never to this browser.
