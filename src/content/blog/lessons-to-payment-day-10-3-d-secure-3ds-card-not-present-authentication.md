---
title: 'Day 10: 3-D Secure (3DS) & Card-Not-Present Authentication'
description: 'How does online Payment Work? (Recap Day 8)'
pubDate: '2026-12-25'
category: 'ISO 8583 & Messaging'
tags: []
---

In Day 8, we talked about how physical cards used to work with EMV (Europay, Mastercard, Visa) Technology. In EMV Technology, we have to dip or tap the card at the store to allow for the transfer of data from your card to the POS Terminal and then subsequently to the Payment Rails.

EMV solves the problem of Card-Cloning by generating a cryptogram (think of it as a puzzle on demand). However, this introduces a brand new set of problems.

During the Digital Revolution, many merchants and shops started to allow for transactions to be carried out online. From eBay, to paying for Pizza, or even using PayPal. These technologies allowed for financial transaction to happen via the Internet instead of just merely swiping your card.

Hence, the EMV Technology had to evolve and change with the times as well.

### The Invention of 3-D Secure

Thus came about the invention of 3-D Secure. How it works is that it allows a separate authentication that happens over the internet. The challenge has always been, *"Are you the right card holder? How can we prove you own the card?"*

### 2 Proofs

#### 1. Passive Proof
The browser will load a hidden iframe (think of it as a small component) that actually points to the issuer's Access Control Server (ACS). ~~(TBIYTB)~~ This ACS basically helps to do risk scoring, challenge UI and cryptogram generation (checks). If the Risk Score is too high, most likely your card will have to go through the Active Proof flow. Additional telemetry like what device you are using, the IP Address, whether it is an Agent or a User purchasing it, the screen resolution, timezone, billing/shipping address, account age, email/phone, prior order history will all be sent to the ACS.

ACS then compares and contrasts. Highlighting and flagging if there is a risk in approving this particular transaction.

Mind you all this happens within that couple of seconds.

#### 2. Active Proof
When the signals looks very risky, there is a need for Strong Customer Authentication. Think of it as a 2-Factor Authentication but not really as well. This is separate from the PIN/password. Because Knowing is not really the same as Being.

Different banks have different way of solving this. Some do the authentication via the Apps, i.e. DBS or UOB sends you a push notification to ask you to approve the transaction. Other banks do it via a legacy system, using SMS or hardware token (slowly phasing out).

### The Cryptogram

After all of that, ACS will then generate a 20-byte Cryptogram (CAVV on Visa, AAV on Mastercard, AEVV on Amex). The ACS will feed and input transaction-specific inputs into a cryptographic algorithm using a Secret Key only known to the Issuer.

Cryptogram has to validate before it proves 2 things:
1. ACS genuinely authenticated the cardholder.
2. Nobody altered the card number or amount between 3DS and authorisation.
