# Mahoutsukai no Yoru

MAO’s English translation of the Steam edition of *Mahoutsukai no Yoru* (Witch on the Holy Night).

[Download v1.0.2](https://github.com/MAO-TLs/mahoyo/releases/tag/v1.0.2) · [Installation guide](https://mao-tls.github.io/mahoyo/#install) · [Bilingual script reader](https://mao-tls.github.io/mahoyo/script/)

The reader includes the main story, extra scenarios, and choices. Search in Japanese or English, open a result in context, or use its line number to share a passage. The Steam patch requires a purchased copy of the game.

The game and reader preserve stacked spell readings, rune signs, emphasis dots, and authored line breaks. Both layers of a spell are searchable online.

The final patch was checked against all 24,134 game text entries. Targeted Wine tests on the current archives verified stacked readings and their spacing. In-game tests on earlier builds covered the opening, nested quotations, and word wrapping under Wine on macOS. Native Windows testing and a full playthrough are outstanding.

Project lead: MAO. Translator: GPT-6.2 Astra. Special thanks: The People.

## Site development

Run `npm test` to check the release links, the reader, and the complete search index. GitHub Pages serves the contents of `public/`.
