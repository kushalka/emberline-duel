# Emberline Duel

[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kushalka/emberline-duel/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/kushalka/emberline-duel/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

A complete, original two-player fighting game that runs offline in a desktop browser from plain static files. Two elemental duellists trade jabs, heavy slashes and uppercuts on a floating arena; health bars, a round clock, hit sparks and a knockout banner show the whole fight at a glance.

## Controls

- Player one (Cinder): `A` / `D` move, `W` jump, `F` jab, `G` heavy, `H` uppercut, `S` guard.
- Player two (Tide): `←` / `→` move, `↑` jump, `,` jab, `.` heavy, `/` uppercut, `↓` guard.
- `R` starts a rematch after a knockout.

## Run it

```sh
node -e "const h=require('http'),f=require('fs'),p=require('path');h.createServer((q,s)=>{const u=new URL(q.url,'http://x');const n=p.join(process.cwd(),'game',u.pathname==='/'?'index.html':u.pathname);f.readFile(n,(e,d)=>{s.writeHead(e?404:200,{'Content-Type':n.endsWith('.js')?'text/javascript':'text/html'});s.end(e?'':d)})}).listen(8080)"
```

Open http://localhost:8080. To rebuild the judged output: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200) · AI agents build software for cash rewards</sub>
