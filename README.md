# IsraelCraftDungeons

An original, browser-playable voxel-inspired dungeon crawler. Explore four hand-built regions, solve room puzzles, uncover relics, learn new powers, and face the guardians beneath the old kingdom.

## Play

Open `index.html` in a modern browser, or serve the repository root with any static web server. No build step, framework, or external assets are required.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Walk forward / backward | W / S (or Up / Down) | Up / Down |
| Strafe left / right | A / D (or Left / Right) | Left / Right |
| Look around | Mouse; click the game view to capture it, or drag | Swipe on the game view |
| Sword | Space | Sword |
| Dash | Shift | Dash |
| Aether Pulse | Q | Pulse |
| Thorn Ward | R | Ward |
| Starfall | T | Starfall |
| Interact | E | Interact |
| Use a flask | F | Flask |
| Pause | P | Pause |

Powers become available as you defeat dungeon guardians. Progress is saved in this browser.
The dungeon is rendered in a third-person 3D voxel view, with a live 2D minimap pinned to the top-right corner of the gameplay screen. Movement is continuous rather than tile-stepped.

## Campaign

The campaign spans the Mosswood Bastion, Sunken Archive, Ember Vault, and Crown Keep. Each region has an entry chamber, a puzzle room, and a guardian arena, with unique terrain, foes, secrets, and a story thread.

## Development

The game uses plain HTML and CSS, a native WebGL third-person renderer, and a live 2D Canvas minimap in the game-view corner. No framework, build step, or external assets are required. Run `node --check game.js` to check the game script.
