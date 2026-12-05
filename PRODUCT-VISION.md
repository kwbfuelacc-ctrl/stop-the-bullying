# Product Vision — added 2026-12-03 (Wesley's words)

"One stop to stop the bullying." The core feature Wesley wants: connect your
social apps (Facebook, Messenger, Snapchat, TikTok, and others) to Stop the
Bullying, pick the person who is bullying you, and block them on EVERY
connected app from this one app — one action instead of hunting through
every platform.

## Reality notes (Baby, 2026-12-03)
- Facebook + Messenger are linked Meta accounts; a Facebook block generally
  also stops the person on Messenger.
- TikTok and Snapchat do not offer third-party apps an official "block this
  user" API, and Meta's public APIs do not allow blocking arbitrary users
  programmatically. A fully automatic cross-platform block is not currently
  possible through official channels.
- Achievable version: a "Block Everywhere" flow — the app keeps the person's
  profile/handle for each connected platform and opens that platform's own
  block screen for the user, one after another, tracking which are done.
  Still one-stop from the user's point of view; the final tap happens in
  each app because the platforms require it.

## Wesley's refinements (2026-12-03, later in the same call)
- Register with your email once; the app should surface all of YOUR accounts
  across platforms tied to that identity, and for the person bullying you,
  find their matching accounts on every platform you have connected, so one
  "stop the bullying" action covers all of them — even if the person moves
  to a new platform.
- Every platform should be listed as an option with simple, push-one-button
  guidance — easy by design, no reading through each app's menus.
- Where a platform will not allow automatic blocking, the app shows exactly
  how to block there.
- Wesley's longer-term idea: approach TikTok and Snapchat directly and ask
  them to make Stop the Bullying part of their platform / grant block access.
