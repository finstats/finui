# p: the options of a preset

Every look FinUI create can make, as ready-made files. A folder is one choice (the accent, the font, the corners), in the
order of `create/presets.json`; a file is one option of it, with only the tokens that option sets. A preset's code picks
one file for each of its digits: `0201` is `p/1/2.css` and `p/3/1.css`, and 0 leaves a choice as FinUI ships it.

Written by `node tools/build-looks.mjs`. Do not edit them: change `create/presets.json` and run it again.
