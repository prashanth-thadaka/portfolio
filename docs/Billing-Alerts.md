# Billing alerts

The standalone Worker checks overdue invoices, upcoming hosting suspensions and confirmed reactivations on its existing minute schedule. The review build and sandbox simulate the events. No public send endpoint is available.

## Client controls

Under **Client Dashboard → Renewals** open the service, select a renewal reminder interval, choose email or verified WhatsApp or both, then select **Also send** and save. Email goes to the activated account address. WhatsApp requires a verified Indian mobile number on that service. Domain services offer overdue reminders only.

The additional checkbox starts unchecked for every existing service. Clients can clear it to keep only the original renewal reminder, clear a channel to stop that channel or select **Off** to stop all service reminders. The unsubscribe link and signed WhatsApp STOP messages also suppress future automated messages for that address or number across services and the CRM. Revoking client access clears service preferences. Never enable channels on behalf of an existing subscriber.

## Schedule

Times are in India Standard Time. The delivery window is 09:00–17:59. Each event is limited to one submission per invoice and selected channel. Only current service records and active client accounts qualify.

| Event | Timing | Conditions |
| --- | --- | --- |
| Overdue payment | First eligible run 1–3 calendar days after the due date | Unpaid hosting or registered domain renewal. A pending, disputed or paid charge stops reminders. If online payment is unavailable, the client can review options with support. |
| Suspension warning | In the two calendar days before the scheduled date | Only a valid, unpaid, automatically managed hosting invoice. The warning takes priority over an overlapping overdue reminder. Waivers, restore-only mode and disabled access automation prevent warnings. |
| Reactivation | First permitted run within 48 hours of verified restoration | WHM restoration recorded, matching renewal paid and completed, and the new term active. Both the channel and additional opt-in must predate or coincide with restoration. Ordinary renewals and manual or security holds do not trigger confirmations. |

The original pre-due reminder, overdue reminder and warning share a 24-hour limit per recipient and channel. A deferred notice is checked again after an hour while eligible. If the customer pays, withdraws consent or the event becomes stale, the notice is cancelled. A restoration confirmation is independent of the reminder limit. Short grace periods or outages may leave no eligible delivery window. **Message delivery is independent of the suspension clock.** Review your customer notice commitments and grace period before enabling [hosting access automation](Hosting-Access.md).

For example, a 31 January invoice with seven grace days can trigger an overdue reminder on 1 February, a warning on 6 February and suspension from 8 February. If the client pays after suspension, the confirmation follows the verified WHM result. A PayU browser return alone cannot trigger it.

## Deployment

1. Back up D1. Apply migrations through [0011_billing_alerts.sql](../drizzle/0011_billing_alerts.sql) before deploying the updated Worker. The migration preserves existing renewal history, adds separate consent and records delivery by event.
2. Set up [PayU](PayU.md), approved pricing, client access, the owner account, [renewal delivery](Renewals.md) and the existing scheduled trigger. Test in preview or sandbox. See [hosting access](Hosting-Access.md) for the separate WHM controls. Alerts cannot provision, suspend, restore or charge an account.
3. For live delivery, configure `HUB_LIVE=true`, `PAYU_MODE=live`, `PAYU_LIVE_ENABLED=true`, `RENEWALS_ENABLED=true` and `MESSAGING_MODE=live`. Set `FOLLOWUP_ORIGIN` to the same HTTPS origin as `PAYU_PUBLIC_ORIGIN` with no trailing slash. Store all credentials as Worker secrets. Use the verified `FOLLOWUP_FROM` address and `RESEND_API_KEY` for email.
4. Configure Meta Cloud API and the signed webhook as described in the [communications guide](../README.md). Verify subscription events and STOP handling. Obtain approval for the three utility templates below before setting `WA_TEMPLATES_APPROVED=true` and `WA_BILLING_APPROVED=true`. The existing `WA_RENEWAL_APPROVED` flag covers the original pre-due template separately.
5. Set `BILLING_ALERTS_ENABLED=true` only after testing. Leave it off to pause new live billing notices without disabling payment recovery, renewal reminders or WHM automation. When re-enabled, only currently eligible notices can run. The browser fixture and non-live Worker never submit these notifications to providers.

## WhatsApp templates

Use English (US), language code `en_US`, and numbered text parameters in the order shown. Configure a fixed dashboard URL button pointing to your HTTPS origin plus `/client-dashboard/?renewals=1`. Keep payment credentials and session tokens out of messages.

**veehoster_overdue_v1**

> Your Veehoster {{1}} renewal for {{2}} is overdue. Invoice {{3}} for {{4}} was due on {{5}} (IST). Check renewal options in your dashboard. If you have already paid, contact support before trying again. Reply STOP to opt out.

**veehoster_suspension_warning_v1**

> Your hosting invoice for {{1}} is still unpaid. If invoice {{2}} for {{3}} remains unpaid, hosting is scheduled for suspension on {{4}} (IST). Your website and hosted email may become unavailable. Check your dashboard. Reply STOP to opt out.

**veehoster_reactivation_v1**

> Hosting for {{1}} is active again. We confirmed payment for invoice {{2}} and verified that access was restored. Your next renewal is {{3}} (IST). Reply STOP to opt out.

## Monitoring and recovery

Clients see delivery status on the current invoice. The owner sees the same details under **CRM → Orders → Client access & services** on the original order. **Previous invoice messages** retains the latest eight events on earlier invoices for that service and hostname. Full event records remain in D1. Only the event, invoice reference, channel, status and time are displayed.

- **Simulated** means no provider call was made. **Accepted** means the provider acknowledged the request. **Delivered** reflects a signed WhatsApp delivery or read event.
- **Deferred** waits for the frequency limit. **Cancelled** and **Unsubscribed** prevent delivery.
- **Failed** or **Unknown** requires checking the provider record. An interrupted send is marked unknown after 15 minutes. These states are never automatically resubmitted. A unique Resend idempotency key separates the different notices for an invoice.

Build with `npm run build` and run `npm test`. The local QA page `/qa.html?clients` exercises opt-in, suspension, failed payment, successful reactivation and message history. Review the [Resend idempotency documentation](https://resend.com/docs/dashboard/emails/idempotency-keys) and [Meta template guidance](https://developers.facebook.com/documentation/business-messaging/whatsapp/messages/template-messages) when configuring providers.
