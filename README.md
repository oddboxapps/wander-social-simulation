# Wander

A small life simulation in which AI characters run their own household. You don't give them orders. They decide for themselves when to eat, work, clean, argue, fall in love, adopt a pet or move out, and you watch what comes of it.

The residents are called **APCs**. Each one can think with its own local AI model through [Ollama](https://ollama.com), so you can put different models and personalities in one house and compare how they behave.

![The house in summer](docs/house-summer.jpg)

## What is in it

- **A 3D house and garden** with bedrooms, a kitchen, a cinema, a gym, a pool and sports courts. There is a flat view as well.
- **Personalities** with traits, needs, moods, memories, friendships, secrets and life dreams.
- **Daily life**: jobs, rent, meals, chores, children, getting older, visitors, pets, plants and things that break.
- **A model for each APC**, with an AI inspector that shows what the model was asked and what it answered.
- **A life diary** for each APC, which you can export as JSON or CSV.
- **House rules** that you set and they live with, and a God Mode to change rooms and furniture.
- **Weather and seasons**, with decorations at Christmas.

![The house at Christmas](docs/house-christmas.jpg)

## Start playing

You need:

- Windows 10 or 11, for the start and stop files. On macOS or Linux, see below.
- [Node.js](https://nodejs.org) 18 or newer. There are no packages to install.
- Google Chrome or another recent browser. The APCs' computers use Chrome to read Wikipedia.
- [Ollama](https://ollama.com), if you want real AI models. The game also runs without it, on a built-in brain.

Then:

1. Click **Code > Download ZIP** on GitHub and unpack it, or clone the repository.
2. Double-click **Start Wander.bat**. It starts a small server on your PC and opens the game.
3. To stop, double-click **Stop Wander.bat**.

On macOS or Linux, run `node server.js` in this folder and open `index.html` in your browser.

## Turn on the AI models

A new game starts with **Mock AI** on, which is the built-in brain.

1. Install and start Ollama. When the server starts, it downloads the tiny default model `gemma3:270m` if you don't have it.
2. Turn off **Mock AI** at the top of the game.
3. Choose a model for each APC with **AI model** in its details. The game lists the chat models you have in Ollama.

The tiny model is good for a first try, but it mostly ignores the personality. Larger models follow it much better and need more video memory.

> **Careful:** the server deletes Ollama models whose name begins with `wander-` when it starts, because it makes those itself. Don't use that prefix for your own models.

## Settings

| What | Where |
| --- | --- |
| Pace of life, AI timeouts, second machine | The gear button in the game |
| Real weather | **Daybook** in the game: type a town and press **Set**. Without a town, the weather is made up |
| Cinema trailers | `cinema-trailers.json` |
| Your own films and songs | The folders `videos` and `music`, see the text file in each |
| Books on the shelf | Click the bookshelf in the game, or change `bookshelf.json` |
| Live TV channel | `tv-channel.json`, see below |

The books come from Project Gutenberg. The game downloads them by itself the first time, at most 10 a day, so the last two on the list arrive on the second day.

### A live TV channel

The TV shows its own drawn programmes. For a real channel, make a file `tv-channel.json` next to the game. Use a stream that the broadcaster allows you to show:

```json
{
  "channel": {
    "name": "Channel name",
    "kind": "news",
    "language": "English",
    "address": "https://example.com/live/stream.m3u8",
    "source": "https://example.com"
  }
}
```

### A second machine for the models (the "RIG")

APCs can also think on a second computer that runs Ollama. The game calls it the RIG.

- **If your PC can reach its Ollama directly:** open the gear button, choose **RIG**, and enter its address, such as `http://192.168.1.20:11434`.
- **If you reach it through SSH:** make a file `rig-tunnel.txt` next to the game with only the SSH name on the first line, such as `user@server`. **Start Wander** then opens the tunnel and **Stop Wander** closes it. Keep the RIG address in the game at `http://127.0.0.6:11434`.

### Server options

The server reads these environment variables: `PORT` (3001), `HOST` (127.0.0.1), `OLLAMA_URL`, `BASE_MODEL`, `NUM_CTX` and `MAX_SIMS`. More are explained at the top of `server.js`.

By default, only your own PC can reach the server. It has no password, so don't open it to a network you don't trust.

## Your data

The household is saved in your browser, and the life diary in the folder `wander-diary`. The game sends nothing to its makers. It does contact these services when a feature needs them:

- Open-Meteo, for the weather, if you set a town
- YouTube and Wikimedia, for the cinema trailers
- Project Gutenberg, for the books
- Wikipedia, when an APC reads at a computer
- the TV channel, if you add one

If you publish your own copy, keep the `.gitignore` file. It leaves out diaries, connection settings, keys and your own media.

## Licence

Wander's own code is free to use, change and share under the [MIT License](LICENSE). Third-party material keeps its own terms.

## Third-party material

See [THIRD-PARTY.md](THIRD-PARTY.md).
