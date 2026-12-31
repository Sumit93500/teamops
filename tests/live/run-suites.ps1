# usage: powershell -File run-suites.ps1 <suite dir (has *.mjs and js\)> <pages dir> <output dir>
param([string]$P, [string]$Pages, [string]$O)
New-Item -ItemType Directory -Force $O | Out-Null
Set-Location $P
$pattern = [regex]'(\d+) passed, (\d+) failed'
function Run($name, [string[]]$cmd) {
  $out = & node @cmd 2>&1 | Out-String
  $out | Set-Content -Encoding utf8 (Join-Path $O "$name.txt")
  $p = 0; $f = 0
  foreach ($m in $pattern.Matches($out)) { $p += [int]$m.Groups[1].Value; $f += [int]$m.Groups[2].Value }
  "{0,-32} exit={1}  {2} passed, {3} failed" -f $name, $LASTEXITCODE, $p, $f
}
$env:TZ = $null
Run "store" @("store.mjs")
Run "users-list" @("users-list.mjs", "R")
foreach ($r in "admin", "fin", "hr") { Run "user-profile-$r" @("user-profile.mjs", $r) }
foreach ($s in "admin", "hr", "fin", "emp", "edited", "old") { Run "my-profile-$s" @("my-profile.mjs", $s) }
Run "departments" @("departments.mjs")
if (Test-Path "reset-button.mjs") { Run "reset-button" @("reset-button.mjs") }
foreach ($tz in "Asia/Kolkata", "UTC", "America/Los_Angeles") {
  $env:TZ = $tz
  $t = $tz.Replace("/", "-")
  if (Test-Path "attendance.mjs") { Run "attendance-$t" @("attendance.mjs") }
  if (Test-Path "mark.mjs") { Run "mark-$t" @("mark.mjs", $Pages) }
  if (Test-Path "myatt.mjs") { Run "myatt-$t" @("myatt.mjs", $Pages) }
  if (Test-Path "reg.mjs") { Run "reg-$t" @("reg.mjs", $Pages) }
  if (Test-Path "team.mjs") { Run "team-$t" @("team.mjs", $Pages) }
  if (Test-Path "view.mjs") { Run "view-$t" @("view.mjs", $Pages) }
  if (Test-Path "decision.mjs") { Run "decision-$t" @("decision.mjs", $Pages) }
  if (Test-Path "shared.mjs") { Run "shared-$t" @("shared.mjs", $Pages) }
  if (Test-Path "cells.mjs") { Run "cells-$t" @("cells.mjs", $Pages) }
  if (Test-Path "issues.mjs") { Run "issues-$t" @("issues.mjs", $Pages) }
  if (Test-Path "payroll.mjs") { Run "payroll-$t" @("payroll.mjs", $Pages) }
  if (Test-Path "payrun.mjs") { Run "payrun-$t" @("payrun.mjs", $Pages) }
  if (Test-Path "payslip.mjs") { Run "payslip-$t" @("payslip.mjs", $Pages) }
  if (Test-Path "salary.mjs") { Run "salary-$t" @("salary.mjs", $Pages) }
  if (Test-Path "adjacent.mjs") { Run "adjacent-$t" @("adjacent.mjs", $Pages) }
  if (Test-Path "expenses.mjs") { Run "expenses-$t" @("expenses.mjs", $Pages) }
  if (Test-Path "exppage.mjs") { Run "exppage-$t" @("exppage.mjs", $Pages) }
  if (Test-Path "expinbox.mjs") { Run "expinbox-$t" @("expinbox.mjs", $Pages) }
  if (Test-Path "expclaim.mjs") { Run "expclaim-$t" @("expclaim.mjs", $Pages) }
  if (Test-Path "inventory.mjs") { Run "inventory-$t" @("inventory.mjs", $Pages) }
  if (Test-Path "invpages.mjs") { Run "invpages-$t" @("invpages.mjs", $Pages) }
  if (Test-Path "assetpages.mjs") { Run "assetpages-$t" @("assetpages.mjs", $Pages) }
  if (Test-Path "assetreq.mjs") { Run "assetreq-$t" @("assetreq.mjs", $Pages) }
  if (Test-Path "vendorpages.mjs") { Run "vendorpages-$t" @("vendorpages.mjs", $Pages) }
  if (Test-Path "backlog.mjs") { Run "backlog-$t" @("backlog.mjs", $Pages) }
  if (Test-Path "roleview.mjs") { Run "roleview-$t" @("roleview.mjs", $Pages) }
  if (Test-Path "closeout.mjs") { Run "closeout-$t" @("closeout.mjs", $Pages) }
  if (Test-Path "rules.mjs") { Run "rules-$t" @("rules.mjs", $Pages) }
  if (Test-Path "payclock.mjs") { Run "payclock-$t" @("payclock.mjs", $Pages) }
  if (Test-Path "leftovers.mjs") { Run "leftovers-$t" @("leftovers.mjs", $Pages) }
  if (Test-Path "forward.mjs") { Run "forward-$t" @("forward.mjs", $Pages) }
  if (Test-Path "chain.mjs") { Run "chain-$t" @("chain.mjs", $Pages) }
  if (Test-Path "absence.mjs") { Run "absence-$t" @("absence.mjs", $Pages) }
  if (Test-Path "periods.mjs") { Run "periods-$t" @("periods.mjs", $Pages) }
  if (Test-Path "boards.mjs") { Run "boards-$t" @("boards.mjs", $Pages) }
  if (Test-Path "findash.mjs") { Run "findash-$t" @("findash.mjs", $Pages) }
  if (Test-Path "taxlabel.mjs") { Run "taxlabel-$t" @("taxlabel.mjs", $Pages) }
  if (Test-Path "dots.mjs") { Run "dots-$t" @("dots.mjs", $Pages) }
  if (Test-Path "labels.mjs") { Run "labels-$t" @("labels.mjs", $Pages) }
  if (Test-Path "claims.mjs") { Run "claims-$t" @("claims.mjs", $Pages) }
  if (Test-Path "deferred.mjs") { Run "deferred-$t" @("deferred.mjs", $Pages) }
  if (Test-Path "remnants.mjs") { Run "remnants-$t" @("remnants.mjs", $Pages) }
  if (Test-Path "fictional.mjs") { Run "fictional-$t" @("fictional.mjs", $Pages) }
  if (Test-Path "generic.mjs") { Run "generic-$t" @("generic.mjs", $Pages) }
  if (Test-Path "roster.mjs") { Run "roster-$t" @("roster.mjs", $Pages) }
  if (Test-Path "holders.mjs") { Run "holders-$t" @("holders.mjs", $Pages) }
  if (Test-Path "adminguard.mjs") { Run "adminguard-$t" @("adminguard.mjs", $Pages) }
  if (Test-Path "managerid.mjs") { Run "managerid-$t" @("managerid.mjs", $Pages) }
  if (Test-Path "demoteguard.mjs") { Run "demoteguard-$t" @("demoteguard.mjs", $Pages) }
  if (Test-Path "deactguard.mjs") { Run "deactguard-$t" @("deactguard.mjs", $Pages) }
  if (Test-Path "handover.mjs") { Run "handover-$t" @("handover.mjs", $Pages) }
  if (Test-Path "joinguard.mjs") { Run "joinguard-$t" @("joinguard.mjs", $Pages) }
  if (Test-Path "holileave.mjs") { Run "holileave-$t" @("holileave.mjs", $Pages) }
  if (Test-Path "taxnote.mjs") { Run "taxnote-$t" @("taxnote.mjs", $Pages) }
  if (Test-Path "mgrfall.mjs") { Run "mgrfall-$t" @("mgrfall.mjs", $Pages) }
  if (Test-Path "workedday.mjs") { Run "workedday-$t" @("workedday.mjs", $Pages) }
  if (Test-Path "holiguard.mjs") { Run "holiguard-$t" @("holiguard.mjs", $Pages) }
  if (Test-Path "deptguard.mjs") { Run "deptguard-$t" @("deptguard.mjs", $Pages) }
  if (Test-Path "userguard.mjs") { Run "userguard-$t" @("userguard.mjs", $Pages) }
  if (Test-Path "acctpages.mjs") { Run "acctpages-$t" @("acctpages.mjs", $Pages) }
  if (Test-Path "authpages.mjs") { Run "authpages-$t" @("authpages.mjs", $Pages) }
  if (Test-Path "pagenotes.mjs") { Run "pagenotes-$t" @("pagenotes.mjs", $Pages) }
  if (Test-Path "signnotes.mjs") { Run "signnotes-$t" @("signnotes.mjs", $Pages) }
  if (Test-Path "resetnotes.mjs") { Run "resetnotes-$t" @("resetnotes.mjs", $Pages) }
  if (Test-Path "authnotes.mjs") { Run "authnotes-$t" @("authnotes.mjs", $Pages) }
  if (Test-Path "sweepnotes.mjs") { Run "sweepnotes-$t" @("sweepnotes.mjs", $Pages) }
  if (Test-Path "roadnotes.mjs") { Run "roadnotes-$t" @("roadnotes.mjs", $Pages) }
  if (Test-Path "recordrole.mjs") { Run "recordrole-$t" @("recordrole.mjs", $Pages) }
  if (Test-Path "overrides.mjs") { Run "overrides-$t" @("overrides.mjs", $Pages) }
  if (Test-Path "payruns.mjs") { Run "payruns-$t" @("payruns.mjs", $Pages) }
  if (Test-Path "paygate.mjs") { Run "paygate-$t" @("paygate.mjs", $Pages) }
  if (Test-Path "latepause.mjs") { Run "latepause-$t" @("latepause.mjs", $Pages) }
  if (Test-Path "leavebal.mjs") { Run "leavebal-$t" @("leavebal.mjs", $Pages) }
  if (Test-Path "leavers.mjs") { Run "leavers-$t" @("leavers.mjs", $Pages) }
  if (Test-Path "stranded.mjs") { Run "stranded-$t" @("stranded.mjs", $Pages) }
  if (Test-Path "accesscard.mjs") { Run "accesscard-$t" @("accesscard.mjs", $Pages) }
  if (Test-Path "leftreqs.mjs") { Run "leftreqs-$t" @("leftreqs.mjs", $Pages) }
  if (Test-Path "unpaid.mjs") { Run "unpaid-$t" @("unpaid.mjs", $Pages) }
  if (Test-Path "joiners.mjs") { Run "joiners-$t" @("joiners.mjs", $Pages) }
  if (Test-Path "joindate.mjs") { Run "joindate-$t" @("joindate.mjs", $Pages) }
  if (Test-Path "reactivate.mjs") { Run "reactivate-$t" @("reactivate.mjs", $Pages) }
  if (Test-Path "rejoin.mjs") { Run "rejoin-$t" @("rejoin.mjs", $Pages) }
  if (Test-Path "gap.mjs") { Run "gap-$t" @("gap.mjs", $Pages) }
  if (Test-Path "nottheirs.mjs") { Run "nottheirs-$t" @("nottheirs.mjs", $Pages) }
  if (Test-Path "decidegap.mjs") { Run "decidegap-$t" @("decidegap.mjs", $Pages) }
  if (Test-Path "leftpages.mjs") { Run "leftpages-$t" @("leftpages.mjs", $Pages) }
  if (Test-Path "notjoined.mjs") { Run "notjoined-$t" @("notjoined.mjs", $Pages) }
  if (Test-Path "comeback.mjs") { Run "comeback-$t" @("comeback.mjs", $Pages) }
  if (Test-Path "firstleft.mjs") { Run "firstleft-$t" @("firstleft.mjs", $Pages) }
  if (Test-Path "bothdates.mjs") { Run "bothdates-$t" @("bothdates.mjs", $Pages) }
  if (Test-Path "newstarts.mjs") { Run "newstarts-$t" @("newstarts.mjs", $Pages) }
  if (Test-Path "tenure.mjs") { Run "tenure-$t" @("tenure.mjs", $Pages) }
  if (Test-Path "statuses.mjs") { Run "statuses-$t" @("statuses.mjs", $Pages) }
  if (Test-Path "heldassets.mjs") { Run "heldassets-$t" @("heldassets.mjs", $Pages) }
  if (Test-Path "delheld.mjs") { Run "delheld-$t" @("delheld.mjs", $Pages) }
  if (Test-Path "newhire.mjs") { Run "newhire-$t" @("newhire.mjs", $Pages) }
  if (Test-Path "salwrite.mjs") { Run "salwrite-$t" @("salwrite.mjs", $Pages) }
  if (Test-Path "saledit.mjs") { Run "saledit-$t" @("saledit.mjs", $Pages) }
  if (Test-Path "salchain.mjs") { Run "salchain-$t" @("salchain.mjs", $Pages) }
  if (Test-Path "salpage.mjs") { Run "salpage-$t" @("salpage.mjs", $Pages) }
  if (Test-Path "salinbox.mjs") { Run "salinbox-$t" @("salinbox.mjs", $Pages) }
  if (Test-Path "relief.mjs") { Run "relief-$t" @("relief.mjs", $Pages) }
  if (Test-Path "tdsyear.mjs") { Run "tdsyear-$t" @("tdsyear.mjs", $Pages) }
  if (Test-Path "wfsalary.mjs") { Run "wfsalary-$t" @("wfsalary.mjs", $Pages) }
  if (Test-Path "delopen.mjs") { Run "delopen-$t" @("delopen.mjs", $Pages) }
  if (Test-Path "delnames.mjs") { Run "delnames-$t" @("delnames.mjs", $Pages) }
  if (Test-Path "sessrole.mjs") { Run "sessrole-$t" @("sessrole.mjs", $Pages) }
  if (Test-Path "resetcard.mjs") { Run "resetcard-$t" @("resetcard.mjs", $Pages) }
  if (Test-Path "delask.mjs") { Run "delask-$t" @("delask.mjs", $Pages) }
  if (Test-Path "holipast.mjs") { Run "holipast-$t" @("holipast.mjs", $Pages) }
  if (Test-Path "legend.mjs") { Run "legend-$t" @("legend.mjs", $Pages) }
  if (Test-Path "cssguard.mjs") { Run "cssguard-$t" @("cssguard.mjs", $Pages) }
  if (Test-Path "pagefreeze.mjs") { Run "pagefreeze-$t" @("pagefreeze.mjs", $Pages) }
  if (Test-Path "jsguard.mjs") { Run "jsguard-$t" @("jsguard.mjs", $Pages) }
  if (Test-Path "noflash.mjs") { Run "noflash-$t" @("noflash.mjs", $Pages) }
  if (Test-Path "rail.mjs") { Run "rail-$t" @("rail.mjs", $Pages) }
  if (Test-Path "phone.mjs") { Run "phone-$t" @("phone.mjs", $Pages) }
  if (Test-Path "findsort.mjs") { Run "findsort-$t" @("findsort.mjs", $Pages) }
  if (Test-Path "closing.mjs") { Run "closing-$t" @("closing.mjs", $Pages) }
  if (Test-Path "cardbell.mjs") { Run "cardbell-$t" @("cardbell.mjs", $Pages) }
  if (Test-Path "bellphone.mjs") { Run "bellphone-$t" @("bellphone.mjs", $Pages) }
  if (Test-Path "reasons.mjs") { Run "reasons-$t" @("reasons.mjs", $Pages) }
  if (Test-Path "reasons2.mjs") { Run "reasons2-$t" @("reasons2.mjs", $Pages) }
  if (Test-Path "forms.mjs") { Run "forms-$t" @("forms.mjs", $Pages) }
  if (Test-Path "contrast.mjs") { Run "contrast-$t" @("contrast.mjs", $Pages) }
  if (Test-Path "smallleft.mjs") { Run "smallleft-$t" @("smallleft.mjs", $Pages) }
  if (Test-Path "financeperm.mjs") { Run "financeperm-$t" @("financeperm.mjs", $Pages) }
  if (Test-Path "mgrscope.mjs") { Run "mgrscope-$t" @("mgrscope.mjs", $Pages) }
  if (Test-Path "exports.mjs") { Run "exports-$t" @("exports.mjs", $Pages) }
  if (Test-Path "exports2.mjs") { Run "exports2-$t" @("exports2.mjs", $Pages) }
  if (Test-Path "chartdata.mjs") { Run "chartdata-$t" @("chartdata.mjs", $Pages) }
  if (Test-Path "demobtn.mjs") { Run "demobtn-$t" @("demobtn.mjs", $Pages) }
  if (Test-Path "tidyups.mjs") { Run "tidyups-$t" @("tidyups.mjs", $Pages) }
  if (Test-Path "emptyrange.mjs") { Run "emptyrange-$t" @("emptyrange.mjs", $Pages) }
  if (Test-Path "consistency.mjs") { Run "consistency-$t" @("consistency.mjs", $Pages) }
  if (Test-Path "shell.mjs") { Run "shell-$t" @("shell.mjs", $Pages) }
  if (Test-Path "appearance.mjs") { Run "appearance-$t" @("appearance.mjs", $Pages) }
  if (Test-Path "honest.mjs") { Run "honest-$t" @("honest.mjs", $Pages) }
  if (Test-Path "cleanup.mjs") { Run "cleanup-$t" @("cleanup.mjs", $Pages) }
  if (Test-Path "dash.mjs") { Run "dash-$t" @("dash.mjs", $Pages) }
  if (Test-Path "hrdash.mjs") { Run "hrdash-$t" @("hrdash.mjs", $Pages) }
  if (Test-Path "admdash.mjs") { Run "admdash-$t" @("admdash.mjs", $Pages) }
  # Round 14: offices, locations, devices and the company profile (data only)
  if (Test-Path "company.mjs") { Run "company-$t" @("company.mjs") }
  # POLISH-2: the in-app error log (data only)
  if (Test-Path "errlog.mjs") { Run "errlog-$t" @("errlog.mjs") }
  if (Test-Path "offices.mjs") { Run "offices-$t" @("offices.mjs") }
  if (Test-Path "homes.mjs") { Run "homes-$t" @("homes.mjs") }
  if (Test-Path "devices.mjs") { Run "devices-$t" @("devices.mjs") }
  if (Test-Path "places.mjs") { Run "places-$t" @("places.mjs") }
  if (Test-Path "punch14.mjs") { Run "punch14-$t" @("punch14.mjs") }
  if (Test-Path "perms14.mjs") { Run "perms14-$t" @("perms14.mjs") }
  # L4: the chosen place (checkInAt / checkOutAt / checkPlace placeId)
  if (Test-Path "chosen.mjs") { Run "chosen-$t" @("chosen.mjs") }
  # P1: the dated statutory rules table and the calculations on it (data/pay-rules.js, data/statutory.js)
  if (Test-Path "payrules.mjs") { Run "payrules-$t" @("payrules.mjs") }
  # P2: salary templates, regime, TDS and the whole month (data/employment.js, pay-structure.js, pay-engine.js)
  if (Test-Path "paystructure.mjs") { Run "paystructure-$t" @("paystructure.mjs") }
  # P4: the two start dates and the two permissions (data/pay-settings.js, config/permissions.js)
  if (Test-Path "paysettings.mjs") { Run "paysettings-$t" @("paysettings.mjs") }
  # P5: the pay and leave rules binding (snapshots, the leave policy, the policy's loss of pay, self-service declarations)
  if (Test-Path "binding.mjs") { Run "binding-$t" @("binding.mjs") }
  # P5-fix: each unpaid day charged to the month it falls in; an approved month never re-deducted
  if (Test-Path "lopalloc.mjs") { Run "lopalloc-$t" @("lopalloc.mjs") }
  # F1: attendance:any-office and the Admin's offices; the two month charts (data/locations-store.js, data/chart-data.js)
  if (Test-Path "f1data.mjs") { Run "f1data-$t" @("f1data.mjs") }
  # E1: sign-in accounts and the employee record (data/credentials.js, data/employee-record.js, config/employee-fields.js)
  if (Test-Path "accounts.mjs") { Run "accounts-$t" @("accounts.mjs") }
  if (Test-Path "emprecord.mjs") { Run "emprecord-$t" @("emprecord.mjs") }
  # SH1: shift-based attendance (shifts, assignments, the shift engine, the punch path, overtime, comp-off, the pay hook)
  if (Test-Path "shifts.mjs") { Run "shifts-$t" @("shifts.mjs") }
  # F2: the employment period and new joiners; lockout requests; bank and statutory details
  if (Test-Path "employment.mjs") { Run "employment-$t" @("employment.mjs") }
  if (Test-Path "createdon.mjs") { Run "createdon-$t" @("createdon.mjs") }   # F2b: a person created with no joining date starts on the created day
  if (Test-Path "lockout.mjs") { Run "lockout-$t" @("lockout.mjs") }
  if (Test-Path "bank.mjs") { Run "bank-$t" @("bank.mjs") }
  # CV1: client / official visits, and the night shift's next-morning fix
  if (Test-Path "visits.mjs") { Run "visits-$t" @("visits.mjs") }
  # CV1c: an approved visit day nobody checked in on; the node_modules guard
  if (Test-Path "visitnone.mjs") { Run "visitnone-$t" @("visitnone.mjs") }
  if (Test-Path "modguard.mjs") { Run "modguard-$t" @("modguard.mjs") }
  # FS1: stored files (data/file-rules.js, data/files.js)
  if (Test-Path "files.mjs") { Run "files-$t" @("files.mjs") }
  # AS1: the assets and inventory data layer (data/stock-ledger.js, data/asset-register.js, data/depreciation.js, data/asset-rules.js)
  if (Test-Path "assetdata.mjs") { Run "assetdata-$t" @("assetdata.mjs") }
  # AS2: the old inventory's import into the asset register and stock ledger (data/inventory-import.js, data/inventory-migrate.js)
  if (Test-Path "assetimport.mjs") { Run "assetimport-$t" @("assetimport.mjs") }
  # IT1: the IT desk (data/it-rules.js, data/it-store.js, data/it-desk.js, data/licences.js; the credentials' request steps)
  if (Test-Path "itdesk.mjs") { Run "itdesk-$t" @("itdesk.mjs") }
  if (Test-Path "itdesk2.mjs") { Run "itdesk2-$t" @("itdesk2.mjs") }
  # I1: imports and exports (data/csv.js, data/xlsx.js, data/import-engine.js, data/import-employees.js, data/import-history.js, data/export.js)
  if (Test-Path "importexport.mjs") { Run "importexport-$t" @("importexport.mjs") }
  # TD1: the to-do (data/tasks-store.js)
  if (Test-Path "tasks.mjs") { Run "tasks-$t" @("tasks.mjs") }
  # I2: the next imports and the record exports (data/import-assets.js, import-licences.js, import-leave.js, import-attendance.js, export-records.js)
  if (Test-Path "i2.mjs") { Run "i2-$t" @("i2.mjs") }
  # SD1: announcements, the audit kinds, the IT desk's live numbers (data/announcements.js)
  if (Test-Path "sd1.mjs") { Run "sd1-$t" @("sd1.mjs") }
  # NOVA: the demo's IT person and the assistant's answers (data/demo-it.js, data/nova.js)
  if (Test-Path "nova.mjs") { Run "nova-$t" @("nova.mjs") }
  # AT1: day fixes, shift change requests, the roster, bulk attendance (data/attendance-requests.js, shift-requests.js, roster.js, attendance-bulk.js)
  if (Test-Path "at1.mjs") { Run "at1-$t" @("at1.mjs") }
  # QF1: checking in and out with one press, without the device location (data/direct-punch.js)
  if (Test-Path "qf1.mjs") { Run "qf1-$t" @("qf1.mjs") }
  if (Test-Path "ci1.mjs") { Run "ci1-$t" @("ci1.mjs") }
  if (Test-Path "ci2.mjs") { Run "ci2-$t" @("ci2.mjs") }
  # RD2-D: the attendance punch rules (the window to the shift's end, the location on every punch, the open session at the end)
  if (Test-Path "rd2d.mjs") { Run "rd2d-$t" @("rd2d.mjs") }
  # MG1: who approves (data/approvers.js): the people-manager flag, the resolver, delegation, escalation, the rules
  if (Test-Path "mg1.mjs") { Run "mg1-$t" @("mg1.mjs") }
  # TE1: the temporary home a person sets (data/saved-places.js), and travel, advances, mileage, petty cash and budgets
  if (Test-Path "ci3.mjs") { Run "ci3-$t" @("ci3.mjs") }
  if (Test-Path "te1.mjs") { Run "te1-$t" @("te1.mjs") }
  if (Test-Path "ch1.mjs") { Run "ch1-$t" @("ch1.mjs") }
  if (Test-Path "fx1.mjs") { Run "fx1-$t" @("fx1.mjs") }
  if (Test-Path "rs1.mjs") { Run "rs1-$t" @("rs1.mjs") }
  # CD1: the team calendar, the directory, the org chart, search with scope and the reports engine
  if (Test-Path "cd1.mjs") { Run "cd1-$t" @("cd1.mjs") }
  if (Test-Path "ox1.mjs") { Run "ox1-$t" @("ox1.mjs") }
  if (Test-Path "hd1.mjs") { Run "hd1-$t" @("hd1.mjs") }
  if (Test-Path "pm1.mjs") { Run "pm1-$t" @("pm1.mjs") }
  if (Test-Path "pm2.mjs") { Run "pm2-$t" @("pm2.mjs") }
  if (Test-Path "en1.mjs") { Run "en1-$t" @("en1.mjs") }
  # AD1: the report catalog, report views and the audit log
  if (Test-Path "ad1.mjs") { Run "ad1-$t" @("ad1.mjs") }
  # AD2: approval workflow rules, notification settings, company settings and attendance sources
  if (Test-Path "ad2.mjs") { Run "ad2-$t" @("ad2.mjs") }
  # RC1: recruitment (openings, candidates, interviews and blind scorecards, offers, referrals, reports)
  if (Test-Path "rc1.mjs") { Run "rc1-$t" @("rc1.mjs") }
  # PY1: payroll inputs (PF and ESI per person, overtime in pay, advance recovery, one-time items, increments, run flags)
  if (Test-Path "py1.mjs") { Run "py1-$t" @("py1.mjs") }
  # PY2: payroll payment, final settlements, arrears, and four older payroll bugs
  if (Test-Path "py2.mjs") { Run "py2-$t" @("py2.mjs") }
  # MD1: the Master data hub, the Data quality report and the Seed pack
  if (Test-Path "md1.mjs") { Run "md1-$t" @("md1.mjs") }
  # FT1: connected apps, ticket ids and salary tickets, asset recovery and the notice at exit, a report for every module
  if (Test-Path "ft1.mjs") { Run "ft1-$t" @("ft1.mjs") }
  # P3: leave by tenure (data/leave-policy.js)
  if (Test-Path "leavebands.mjs") { Run "leavebands-$t" @("leavebands.mjs") }
  Run "leave-$t" @("leave.mjs")
  Run "pages-$t" @("pages.mjs", $Pages)
  Run "approvals-$t" @("approvals.mjs", $Pages)
}
$env:TZ = $null
$fails = @(Select-String -Path (Join-Path $O "*.txt") -Pattern "^FAIL")
"FAIL lines: $($fails.Count)"
