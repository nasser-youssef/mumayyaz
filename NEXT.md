# State of the مُمَيّز site

## Live
- Site: https://nasser-youssef.github.io/mumayyaz/ (repo `nasser-youssef/mumayyaz`, Pages from `main`)
- Tools: https://nasser-youssef.github.io/mumayyaz/tools.html
- Admin: https://nasser-youssef.github.io/mumayyaz/admin.html (his email + the password in the vault entry "Mumayyaz admin (Supabase)")
- Backend: Supabase project `rgakboerwjsqhogdkevo`, eu-west-1, free tier. Table `public.requests`, RLS: anon can INSERT only; SELECT/UPDATE only for his email.

## Waiting on him
- Facebook page link -> Messenger button (nothing shipped until then).
- InstaPay address -> fill the empty slot `#instapay-slot`.
- Eight work images -> `assets/work/work-01.jpg` ... `work-08.jpg`.
- Canva login -> vault request sent; on submit, pick eight pieces, export, drop into the slots.

## Not built yet
- Video compression (ffmpeg.wasm, ~31MB) - needs a real phone measurement first.
- Background removal / "magic layer" (imgly model, ~40MB) - same.
- First paint on a throttled connection: page weight measured (~180KB), paint timing not.

## QA pass (live, current commit)
- 3 pages x 390/768/1280: no horizontal overflow, no console errors.
- 14 links probed, 0 dead.
- 7/7 bad-input cases handled with a clear Arabic error, no crash.
- Form: empty, bad phone, network failure, triple submit (1 request), honeypot, skip link - all pass.
- Fixed during the pass: false "stores nothing" copy, duplicated contact links, missing double-submit guard, typo, unclear anti-spam message.

## Secrets
- No GitHub or Supabase token is stored anywhere. Temporary tokens are created per deploy and deleted after (verified 401).
