# Bug Plate

**Build your dinner. See how many bug bits it takes before the FDA can step in.**

### [Serve yourself](https://perrodevs.github.io/bug-plate/)

[![A plate of spaghetti covered in insect pieces, next to a label that says Bug Facts, 335+](preview.png)](https://perrodevs.github.io/bug-plate/)

The FDA publishes how many insect fragments, fly eggs, maggots and mites a food can average before the agency may act. Hardly anyone knows that list exists. Bug Plate serves it on a plate:

- Pick from 15 foods or start with a whole dinner.
- Watch the bugs rain down. One teaspoon of ground oregano beats four servings of pasta.
- Get a **Bug Facts** label for your dinner. Save it as a picture or share a link that opens with the same plate.

It’s free, there’s no account, and nothing you do leaves your browser.

## Are the numbers real?

Yes. They come from the [FDA Food Defect Levels Handbook](https://www.fda.gov/food/current-good-manufacturing-practices-cgmps-food-and-dietary-supplements/food-defect-levels-handbook), read in December 2026. Bug Plate scales each level to one serving and rounds to a whole bug.

Two things the handbook makes clear, and so does the label:

- **The levels aren’t averages.** Real averages are much lower.
- The FDA sees no inherent hazard to health at these levels.

They aren’t a target either. The FDA can act on dirty conditions even below the level.

Some choices are mine: the serving sizes, the bugs’ size (much larger than life) and, for foods with several tests, using the one about insects. Found a mistake? [Open an issue](https://github.com/Perrodevs/bug-plate/issues).

## How it’s built

No frameworks and no image files. The plate, the food and every leg are drawn with code.

```
index.html          the finished page, built from src/
src/
  index.html        the page
  styles/           how it looks
  js/
    foods.js        the FDA levels, servings and math
    label.js        the Bug Facts label
    share.js        the picture you save
    plate/          food, bugs and how they fall
scripts/build.js    joins src/ into index.html
test/               checks the numbers against the handbook
```

To add a food, put its level in `src/js/foods.js` and its drawing in `src/js/plate/food.js`. Then build again. You need Node 20 or newer.

```
npm install
npm run build
npm test
```

## License

[MIT](LICENSE). The typeface is Archivo, under the [OFL](src/fonts/OFL.txt). Made by [poshoDEV](https://github.com/Perrodevs) with Claude.

A parody. Not made or approved by the FDA.
