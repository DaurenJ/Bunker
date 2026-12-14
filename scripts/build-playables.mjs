// Сборка под YouTube Playables: npm run build:playables
// Результат: dist-playables/ и playables.zip (index.html в корне архива).
import { cpSync, existsSync, rmSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { build } from "vite";

const root = resolve(import.meta.dirname, "..");
const out = join(root, "dist-playables");
const zip = join(root, "playables.zip");

await build({ configFile: join(root, "playables/vite.config.ts") });

// В игру попадают только нужные файлы из public (без PWA, og-картинок и служебного).
cpSync(join(root, "public/sprites"), join(out, "sprites"), { recursive: true });
// Переводы: каждый язык — свой файл, скачивается только у игрока, который его выбрал.
cpSync(join(root, "public/lang"), join(out, "lang"), { recursive: true });

function size(dir) {
  let n = 0;
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, f.name);
    n += f.isDirectory() ? size(p) : statSync(p).size;
  }
  return n;
}
console.log(`Размер сборки: ${(size(out) / 1024 / 1024).toFixed(2)} МБ`);

if (existsSync(zip)) rmSync(zip);
const r = spawnSync("zip", ["-qr", zip, "."], { cwd: out, stdio: "inherit" });
if (r.status === 0) console.log(`Готово: ${zip}`);
else console.log(`Команда zip недоступна — заархивируйте содержимое ${out} вручную (index.html должен лежать в корне архива).`);
