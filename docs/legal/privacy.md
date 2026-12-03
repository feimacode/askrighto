# Privacy policy

Last updated: 4 December 2026.

This policy covers Ask Righto: the hosted server at `askrighto.feimacode.com` that your AI assistant (ChatGPT, Claude, Gemini or another) calls, and the plugin files that tell the assistant how to use it. Ask Righto is published by feimacode at [github.com/feimacode/askrighto](https://github.com/feimacode/askrighto).

## The short version

Ask Righto has no accounts, no sign-in, no stored conversations and no user profiles. What your assistant sends to our tools is used to answer that one request and is not stored. We do not sell data, show ads or use anything you send to train AI models.

## What we receive

Your assistant sends us the inputs of a tool call, for example a postcode, a household size, the kWh and days from a bill, the rates printed on a bill, a smart meter readings file, or a course name, university or campus to search for. The skills tell the assistant not to send your name, address, account number or meter identifier (NMI), and no tool asks for them. If the assistant sends such details anyway, we do not look for them and do not store them.

If you let your assistant look in your email for a bill, policy notice or usage file, your assistant reads it under its own provider's terms. We never get access to your mailbox and receive only the figures the assistant sends to our tools.

We do not receive your conversation with the assistant. That stays with the assistant's provider under its own privacy policy.

## What we keep

- **Inputs and results:** held in memory while the request runs, then discarded. Readings files sent to the upload address are held in memory for the request only, never written to disk, never logged.
- **Technical logs:** time, request path (with upload tokens masked), status, how long it took, the tool name and the network address used for rate limiting. Logs never contain tool inputs or results. We keep them for up to 30 days to run and protect the service.
- **Counters:** counts of outcomes (for example "found" and "not found"), with no personal data.
- **Public reference data:** published energy plans, the CRICOS course register and similar public datasets, which we store so answers are fast. This holds no data about you.

## Who handles data

The server runs on Microsoft Azure in Australia East, behind Cloudflare, which processes requests as our hosting provider. Your assistant's provider (OpenAI, Anthropic, Google or another) handles your conversation.

## Children

Ask Righto is for adults (18 or over). Its course information is written for parents and guardians, careers advisers and teachers, and applicants aged 18 or over; it is not directed at people under 18. It does not ask for or collect personal information from anyone, and it never asks anyone's age, name or school.

## Your choices

There is nothing to delete because we keep no personal data about you. To ask a question about this policy or report a problem, email [support@feimacode.com](mailto:support@feimacode.com) or [open an issue](https://github.com/feimacode/askrighto/issues), and leave out personal details you do not need to share.

## Changes

We will update the date above when this policy changes.
