import { build } from "esbuild";
import fs from "node:fs";
let read = (f) => fs.readFileSync(f, "utf8");
const code = (
  await build({
    stdin: { contents: read("sky.js") + "\n" + read("play.js"), resolveDir: process.cwd() },
    bundle: true,
    format: "iife",
    target: "es2022",
    write: false,
    minify: true,
  })
).outputFiles[0].text;
const legacy = read("legacy.html");
const world = read("world.html").replace("/*APARTMENT_SCENE*/", () => read("apartment.js"));
const script = `window.worldSource=${JSON.stringify(world)};
window.fallback=()=>{document.open();document.write(${JSON.stringify(legacy)});document.close()};
window.skyCanvas=document.createElement('canvas');
if(!window.skyCanvas.getContext('webgl2',{antialias:!(navigator.deviceMemory<=4),powerPreference:'high-performance',alpha:false}))window.fallback();else{${code}}
`;
let html = read("template.html").replace("/*BUNDLE*/", () => script.replaceAll(/<\/script/gi, "<\\/script"));
for (const f of ["three/LICENSE", "ecctrl/LICENSE", "ecctrl/NOTICE", "Rapier 3D · Dimforge · Apache 2.0"])
  html +=
    "\n<!-- " +
    (f.startsWith("Rapier") ? f + "\n" + read("Apache-2.0.txt") : read("node_modules/" + f)).replaceAll(
      "--",
      "- -",
    ) +
    " -->";
fs.writeFileSync("../LoveVerse-Skyfall.html", html);
