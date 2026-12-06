<div align="center">

<img src="public/favicon.svg" width="72" height="72" alt="">

# Sand

Pour coloured sand and build striped dunes.

[![Play it now](https://img.shields.io/badge/Play_it_now-sand.beniamindan.com-f2c14e?style=for-the-badge&labelColor=231a1d)](https://sand.beniamindan.com)
[![More toys](https://img.shields.io/badge/More_toys-Playground-f4efe6?style=for-the-badge&labelColor=231a1d)](https://beniamindan.com/playground)

<a href="https://sand.beniamindan.com"><img src=".github/demo.webp" width="800" alt="Sand being poured in stripes of colour"></a>

</div>

## How to play

- **Hold and drag** to pour sand.
- **Pick a colour** at the bottom, or the rainbow to cycle through them all.
- **Empty** clears the screen.

On a keyboard: <kbd>1</kbd>–<kbd>7</kbd> pick a colour, <kbd>0</kbd> or <kbd>R</kbd> is rainbow, <kbd>Backspace</kbd> empties. The link button copies a link with your colour picked.

## How it works

The screen is a grid of tiny grains. Each grain falls down, or slides to the side if something is in the way. Dunes pile up from that.

## Run it on your computer

You need [Node.js](https://nodejs.org). No build step. The only dependency is the shared toolbar, [toybox-kit](https://github.com/BeniaminDan/toybox-kit).

```sh
npm install # once, copies the toolbar into public/vendor/
npm start   # serves public/ at http://localhost:3000
npm test
```

## License

[MIT](LICENSE). Feel free to fork it.
