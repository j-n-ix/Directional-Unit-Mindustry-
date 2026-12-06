# Directional Unit — Undertale style unit
API used from Mindustry V8, Build 160.7
## Credits: 
- jinx - mod compiler/owner and coder, 
- V.S.(Virus Sans) - Main coder and manager.

## Mod intro:

https://github.com/user-attachments/assets/f825e804-ca19-4edc-abbe-9971af754fcd


## Included:
- Keeps the existing Walker HJSON, base icon/sprite, and axis-lock behavior.
- Adds a per-unit Ability-based directional renderer.
- Uses the supplied 4 × 4 movement frames:
  - up: walker-up-1 through walker-up-4
  - down: walker-down-1 through walker-down-4
  - left: walker-left-1 through walker-left-4
  - right: walker-right-1 through walker-right-4
- Chooses facing from the dominant velocity axis.
- Animates only while moving.
- Retains the last direction and frame while stationary.
- Scales animation speed with actual unit velocity.
- Hides the static base body sprite while leaving other unit drawing (such as the team cell) enabled.
- Changes pathfinding a bit to not move diagonally
- Gun sprites for aiming.

## Editing guide:
Change sprites from sprites/units/walker/movement and /units/weapons
Do NOT remove transparent -base and -leg or you'll get missing textures.
Change weapon in .hjson file in /content

## Log checks:
Expected startup messages:
- `[Directional Unit] main.js loaded`
- `[Directional Unit] walker.js loaded`
- `[Directional Unit] directional animation ability attached`
- `[Directional Unit] Walker type found: template-dir-unit-walker`

