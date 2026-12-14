<!-- Edit this in Bookipi-Group/bookipi-agent-cli; a release publishes it to Bookipi-Group/bookipi-cli, where its relative links resolve. -->

# Bookipi connector

The Bookipi connector is a hosted [MCP](https://modelcontextprotocol.io) server
at:

```
https://mcp.bookipi.com/mcp
```

Add it to Claude (or any MCP client) and your Bookipi account is available in
chat with nothing to install — no download, no folder setup, no API key. Your
login is stored with your Claude account, so it works across devices and
persists between conversations.

Requires a Bookipi account (free tier included). If you don't have one yet,
sign up at [bookipi.com](https://bookipi.com) — or just connect and create one
during sign-in with your Google or Apple account.

## What connecting gives you

Bookipi runs the back office of a small business: invoices, customers,
expenses, deals, proposals, eSign contracts, meetings, reports and the company
website — all from a conversation.

**Reads:** outstanding and overdue invoices, a customer's full payment history,
expenses by category, pipeline deals, proposals and contracts and where each
one stands, recorded meetings with transcripts and summaries, revenue and
top-customer reports, and the state of the company website.

**Writes:** create and send invoices; create estimates, credit notes, delivery
notes and purchase orders; record payments and issue receipts; copy an invoice
into another document type; send
reminders on overdue invoices; add customers and catalogue items; log expenses
from a photographed receipt; move deals through the pipeline; draft and send
proposals; send eSign contracts for signature; and edit and publish the
website. A company with no website yet creates one in the Bookipi web app
(**Website Builder**) first.

**Payments:** the connector can record that an invoice has been paid, which is
a manual record with no payment taken. Payment links are a separate product:
the connector can create and send one, and the customer pays it on Bookipay's
own hosted checkout. An invoice can also be paid online by the customer
through Stripe when your account has Stripe enabled. In every case the money
moves in the customer's browser. No funds are transferred by the connector.

Payment links need card payments set up first. That is a one-time step in the
Bookipi web app — open **Payment Links**, choose to accept card payments, and
finish Stripe's identity checks — and it cannot be done from a conversation.
Until then the connector reports that you have no payment links and tells you
where to set them up.

**eSign:** anything to be signed goes through Bookipi eSign. Claude writes the
document itself (there is no AI Contract tool), or starts from a template in
your account or the Bookipi library, or from a PDF you have. Signers and the
signature and date tags are placed in the eSign web app. If Claude can use a
browser it does that there; if not, it gives you the link and the steps.
Either way it stops at the "Finish & send" dialog and sends only when you
confirm.

## What the tools can send, publish and delete

The connector acts on your own Bookipi account and its active company. In
plain words, its tools can:

- **Send to other people.** Email invoices, payment receipts, overdue
  reminders, proposals and payment links to your customers; send a plain email
  to a customer; and send an eSign contract to its signers.
- **Publish.** Publish your company website, making your edits public.
- **Delete.** Delete invoices, proposals, expenses, customers, deals, deal
  boards and deal notes, and clear the payments recorded on an invoice.
- **Record a payment.** Mark an invoice as paid, in full or in part. This is
  bookkeeping only: it notes a payment you received some other way and takes
  no money from anyone.
- **Payment links.** Create and send a payment link, which is separate from
  invoices. Your customer pays it on the hosted checkout in their own browser.
- **Create and edit.** Invoices, customers, items, expenses, deals, proposals,
  recurring invoices and website pages.

The connector never moves money itself. When your account has Stripe enabled,
a customer can pay an invoice online; that payment happens on Stripe's side,
in the customer's browser, not through a tool.

It does not change who can access your account. It reads your team member list
and can set the owner of a deal.

## Connect

**claude.ai / Claude Desktop:** go to **Customize → Connectors → Add custom
connector**, paste `https://mcp.bookipi.com/mcp`, and click **Add**.

**Claude Code:**

```
claude mcp add --transport http bookipi https://mcp.bookipi.com/mcp
```

**Gemini CLI:** the `bookipi` extension
(`gemini extensions install https://github.com/Bookipi-Group/bookipi-cli`)
includes the connector. To add only the connector, without the skill:

```
gemini mcp add --scope user --transport http bookipi https://mcp.bookipi.com/mcp
```

Either way, run `/mcp auth bookipi` inside Gemini CLI to sign in.

**Other MCP clients:** any client that supports remote MCP servers over
streamable HTTP with OAuth discovery can use the same URL. No manual OAuth
configuration is needed — the server advertises everything the client needs.
It is also listed in the official
[MCP Registry](https://registry.modelcontextprotocol.io/?q=bookipi)
as `io.github.Bookipi-Group/bookipi`, so clients and directories that read the
registry can find it by name.

## Sign in

The first time Claude uses a Bookipi tool, your browser opens to Bookipi's own
sign-in page (`auth.bookipi.com`). Sign in with your Bookipi email, or with
your Google or Apple account — which also works for creating a new account on
the spot. There is no API key to copy and no software to install; the
connector never sees your password. If your account has more than one company,
tell Claude which one to work in — or just ask "what companies do I have?".

## Writes ask first

Every tool that changes something — creating an invoice, recording a payment,
sending anything — is marked as a write, so Claude stops and asks for your
confirmation before it runs. Read-only tools (listing invoices, running
reports) run without a prompt.

For invoices you can also ask for a preview first: Claude shows exactly what
would be created or changed, and nothing is written until you confirm.

## Information about other people

Some tools return information about people other than you. The connector does
not record, track or monitor anyone itself; it reads what your Bookipi account
already holds.

**Meetings.** It reads meetings Bookipi has already recorded for you: title,
time, guest email addresses, notes, the AI summary and, when you ask for it,
the transcript with speaker names. Bookipi's recorder asks to join when the
meeting starts and records only if someone in the meeting admits it. Once
admitted it is shown as a participant for the whole meeting, so everyone
present can see it is there. The connector itself does not start, join or
record a meeting; it only reads what was recorded. Any further consent your
local law requires is your responsibility as the account holder.

**Email opens.** A customer's email history shows whether each email you sent
through Bookipi was opened. Recipients are not told by the connector; your own
privacy notice should cover this.

**Website visitors.** Website analytics are totals only: visit counts, device
split and enquiry counts. No individual visitor is identified.

**Customers.** It reads and edits the customer records you keep in Bookipi:
names, contact details, and invoice and payment history.

## Disconnect

Remove the connector wherever you added it:

- **claude.ai / Claude Desktop:** **Customize → Connectors**, find Bookipi and
  remove it.
- **Claude Code:** `claude mcp remove bookipi`

Removing the connector ends its access to your Bookipi account. Your Bookipi
data is untouched — it lives in your Bookipi account either way.

## Connector or skill?

This repo also ships the [Bookipi CLI skill](../README.md) — a different way to
use Bookipi from chat, where Claude drives a locally installed CLI. The skill
offers some flows the connector doesn't; the connector is the zero-setup
option and the only one that works on claude.ai in the browser. You don't need
both. When the skill finds Bookipi connector tools in a session (including the
Gemini CLI extension, which bundles the connector), it uses them and not the
CLI, so the limits below apply there too.

## What the connector doesn't do

The items below are known differences, not bugs. Everything else the CLI does
has a connector tool.

| You ask for… | CLI | Connector |
| --- | --- | --- |
| Sorting the invoice list | `invoice list --sort` | `list_invoices` returns newest first. It filters by status, customer, date range, document type and a text search. |
| Changing an invoice's status or number, or editing one line item | `invoice update --status`, `--number`, `--add-item`, `--set-item`, `--remove-item`, `--reset-status` | `update_invoice` replaces the whole `items` list; it can't set the status or number. |
| Scanning a receipt or attaching a photo from your computer | `expense scan`, `expense upload`, `item set-photo`, `invoice create --photo` | The hosted connector can't read your disk, and there is no way to send it the file yet. It works only when the MCP server runs locally (`bookipi mcp`). |
| Uploading a PDF as an eSign contract | `contract upload` | The connector can't receive the file. It is uploaded in the eSign web app, by Claude in a browser or by you. |
| The staged overdue-collections ladder (gentle, firm, final) | `invoice collections` | `remind_invoice` sends one reminder per invoice; it picks gentler wording for invoices not yet overdue. |
| Switching the default company | `company set` | Pass `company_id` on each call; `whoami` lists the companies. |
| Sign-in, workspace setup, calendar setup | `login`, `setup`, `init`, `calendar` | Not needed: sign-in happens when you connect. `calendar_status` reports the calendar connection. |

Both ask before anything that emails someone, records a payment, publishes or
deletes. On the CLI that is `--yes`; on the connector it is a preview (`plan`)
followed by your OK.

## Support and policies

- Questions or problems: [support@bookipi.com](mailto:support@bookipi.com), or
  [open an issue](https://github.com/Bookipi-Group/bookipi-cli/issues).
- Security issues: see [SECURITY.md](../SECURITY.md) — please report privately.
- [Privacy policy](https://bookipi.com/privacy-policy/) ·
  [Terms of service](https://bookipi.com/terms-of-service/)
