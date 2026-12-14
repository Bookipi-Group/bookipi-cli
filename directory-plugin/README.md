# Bookipi plugin (connector)

The Bookipi plugin for the Claude plugin directory. It adds the hosted Bookipi
connector and a skill that tells Claude how to use it. There is nothing to
set up on your computer: the first time Claude uses Bookipi, you sign in with
your Bookipi account in the browser.

## What its tools can do

The connector acts on your own Bookipi account. In plain words, its tools can:

- **Send to other people.** Email invoices, payment receipts, overdue
  reminders, proposals and payment links to your customers; send a plain email
  to a customer; and send an eSign contract to its signers.
- **Publish.** Publish your company website, making your edits public.
- **Delete.** Delete invoices, proposals, expenses, customers, deals, deal
  boards and deal notes, and clear the payments recorded on an invoice.
- **Record a payment.** Mark an invoice as paid. This is bookkeeping only: it
  takes no money from anyone, and the connector never moves money itself.
- **Create and edit.** Invoices, customers, items, expenses, deals, proposals,
  payment links, recurring invoices and website pages.

Claude asks before anything that emails someone, records a payment, publishes
or deletes. The connector does not change who can access your account.

## Information about other people

The connector does not record, track or monitor anyone. It reads what your
Bookipi account already holds about other people:

- **Meetings** Bookipi has already recorded for you, with guest email
  addresses, the summary and the transcript. Bookipi's recorder asks to join,
  records only if someone in the meeting admits it, and is shown as a
  participant throughout.
- **Email opens**: whether each email you sent through Bookipi was opened.
- **Website visitors**: totals only. No individual visitor is identified.
- **Customers**: the records you keep in Bookipi, with contact details and
  invoice and payment history.

## More

- The full connector guide, and how to remove it:
  [the connector guide](https://github.com/Bookipi-Group/bookipi-cli/blob/main/docs/connector.md)
- Bookipi's other plugin for Claude, which runs the Bookipi CLI on your own
  computer and is also named `bookipi`:
  [the repository README](https://github.com/Bookipi-Group/bookipi-cli#readme).
  Use one or the other, not both.

Requires a Bookipi account (free tier included). Questions:
[support@bookipi.com](mailto:support@bookipi.com).
