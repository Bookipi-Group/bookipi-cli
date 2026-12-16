# Leads and prospecting

Find people to sell to: describe an audience, see a sample of who matches, look
one person up, list the leads already saved in the CRM, and add or delete one.
Only `create` and `delete` write; none of the commands emails anyone.

## Commands

```bash
bookipi lead suggest "accounting firms in Sydney with 10 to 50 staff"   # plain words → filter sets
bookipi lead filters                                                    # values the filters accept
bookipi lead preview --industry "Business Services" --size small --country AU --title "Owner"
bookipi lead enrich --linkedin "https://www.linkedin.com/in/jane-citizen" --contacts
bookipi lead enrich --name "Jane Citizen" --company "Citizen Accounting" --country AU
bookipi lead list --source lead_autopilot                               # prospects sourced by Lead Autopilot
bookipi lead list --status archived                                     # converted, disqualified and deleted leads
bookipi lead limits                                                     # plan allowance and usage
bookipi lead create --name "Ada Lee" --company-name Acme --email ada@acme.com --tag vip
bookipi lead delete <id> --yes                                          # leaves the Leads list; its sequences stop
bookipi lead update <id> --job-title "CTO" --owner <userId>         # only the fields passed change; "" clears one; --tag replaces tags
bookipi lead archive <id> --yes                                         # as the web app's Archive
bookipi lead restore <id>                                               # brings an archived lead back
bookipi lead tag <id> --remove old --tag vip --tag new                  # --remove drops tags (clears the last one); --tag is the whole list after
bookipi lead update-many <id> <id> --owner <userId>                      # or --add-tag vip; up to 200 leads; prints an undo token
bookipi lead undo <token>                                                # puts back a lead update-many
bookipi lead to-customer <id> --data '{"companyName":"Ada Lee","type":"people"}'   # as Create customer; then lead archive <id> --yes
bookipi lead convert <id> --deal-name "Acme deal" --value 1200          # customer + deal; Bookipi archives the lead
bookipi lead notes <id>                                                 # the lead's notes, newest first, with note ids
bookipi lead note add <id> "Wants a quote by Friday"                    # 300 characters at most
bookipi lead note update <noteId> "Wants a quote by Monday"
bookipi lead note delete <noteId> --yes
```

Every command takes `--json`.

## The flow: suggest → preview → enrich

1. **`lead suggest "<audience>"`** turns the user's words into one or more
   filter sets (industries, company sizes, countries, job titles). Use the
   values exactly as returned — industries must match the backend's
   spelling, and countries are two-letter codes (`AU`, `US`). `lead filters` lists every allowed value if the user
   wants to pick by hand.
2. **`lead preview`** shows a **sample of about five people** for one filter
   set: name, job title, company, industry, LinkedIn URL. `--industry`,
   `--size` and `--country` are each required and repeatable. It is a sample to
   check the audience is right, **not a contact list** — it never returns an
   email or phone, and there is no way to page through more.
3. **`lead enrich`** looks **one person** up. Identify them by `--linkedin`
   (most reliable — take it from the preview), `--email`, or `--name` with
   `--company`. Add `--contacts` to also fetch email and phone; only the first
   (best) match gets them.

`lead enrich` waits for the lookup to finish (up to `--timeout`, default 60
seconds). If it says the lookup is still running, run the **same command
again** — it resumes that lookup rather than starting a new one.

## What to tell the user

- **There is no bulk "give me 50 prospects with emails" command.** Preview is a
  five-person sample; contact details come one person at a time. If the user
  wants a steady flow of new leads, that is Lead Autopilot, set up in the
  Bookipi web app (CRM → Lead Autopilot); `lead list --source lead_autopilot`
  then reads what it sourced.
- **Each preview and each lookup is a live, paid search** at Bookipi's
  people-data provider. Don't loop over many people without the user asking
  for those specific people; ask before enriching more than a handful.
- **"Data enrichment feature is disabled."** from `lead enrich` means the
  feature isn't switched on for this account — say so; retrying won't help.
- A rate-limit error on `lead suggest` or `lead enrich` is per company: wait
  and try later rather than retrying in a loop.
- Contact details are data about a real person. Before the user emails someone
  found this way, remind them that anti-spam rules (e.g. Australia's Spam Act)
  may require consent or a clear business relationship. Don't email found
  contacts on your own initiative.

## Saved leads

`lead list` reads the CRM's leads with whatever contact details were found.
`--source` narrows by where a lead came from (`lead_autopilot`, `manual`,
`website_form`, `ai_receptionist`, `meeting`); `--search` matches on name;
`--page` / `--limit` page through. `lead limits` shows the plan's daily and
monthly sourcing limits and how many leads were sourced this month.

## Adding and deleting leads

`lead create --name` adds a person to Leads as the web app's Add lead does, with
`--company-name`, `--job-title`, `--email`, `--phone`, `--website`, `--note`,
`--owner <userId>` (see `deal owner list`) and `--tag` (repeat for more). Tags
are saved after the lead; if they are refused the lead is still made and the
output says so. `lead delete <id> --yes` needs the user's approval first: Bookipi
keeps the lead archived, and any sequence it was in stops and does not restart.

`lead list` shows active leads. `lead list --status archived` shows the web
app's Archived view instead: leads converted to a deal, disqualified (archived)
or deleted, each with why in an "Archived as" column (`archivedAs` in `--json`).
`--search` and `--source` work on both. A converted lead is only found here.

To convert a lead, or make a deal from one, use `lead convert <id> --deal-name`,
never `customer create` + `deal create`: only `lead convert` links the new
customer and deal to the lead and archives it (shown as converted), as the web
app's Convert to deal does. `--value` sets the deal's value and `--stage` where
it starts (`qualified` by default; also `meeting`, `proposal`, `contract`,
`closed_win`, `closed_lose`). The web app suggests "<company or name> deal" as
the name. Confirm the name, value and stage with the user first.

## Notes on a lead

`lead notes <id>` lists the notes on a lead, newest first, the same ones the web
app's lead drawer shows. `lead note add <id> "<text>"` adds one; Bookipi takes 300
characters at most, so keep it short or split it. `lead note update <noteId>` and
`lead note delete <noteId> --yes` take the note id from `lead notes`. The note
saved with `lead create --note` is the lead's About text, not one of these notes.
