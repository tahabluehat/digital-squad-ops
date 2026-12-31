<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Public pages use `/en`, `/fr`, and `/ar` locale prefixes in both React and PHP; `/admin` stays unprefixed because administration is operational and English-only.
- The project assistant's questions, choices, translations and WhatsApp number live only in `php-site/lang/assistant.json`, read by both the React widget and the PHP widget, so the two sites cannot drift apart.
