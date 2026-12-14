import { loadFunArt } from "./render/fun";
import { loadHeroIdle } from "./render/heroIdle";
import { loadHeroWin } from "./render/heroWin";
import { loadHeroHeal } from "./render/heroHeal";
import { loadHeroReload } from "./render/heroReload";
import { loadHeroSlip } from "./render/heroSlip";
import { loadHeroSheets } from "./render/heroSheets";
import { loadHeroSlam } from "./render/heroSlam";
import { asset } from "./asset";
import { loadHeroArt } from "./render/heroSprite";
import { loadWallArt } from "./render/wallArt";
import { loadCarArt } from "./city/carArt";
import { loadCarArt34 } from "./city/carArt34";
import { loadBlockArt } from "./city/blockArt";
import { loadFacadeArt, loadRoofArt } from "./city/facadeArt";
import { loadGroundArt } from "./city/ground";
import { loadSmallArt } from "./city/smallArt";
import { loadGirlArt } from "./render/girlArt";
import { loadGunnerArt } from "./render/gunnerArt";
import { loadFieldArt } from "./render/fieldArt";
import { loadShoreArt } from "./render/shoreArt";
import { loadZombieArt } from "./render/zombieArt";
import { loadHeli, loadHeroCar, loadWrecks } from "./render/heroCar";
import { loadFireArt } from "./render/fire";
import { loadTunnelArt } from "./render/tunnelArt";
import { loadItemArt } from "./render/itemArt";
import { loadFloorArt } from "./bunkerInterior";

export const art = {
  player: null as HTMLImageElement | null,
  idle: null as HTMLImageElement | null,
  shoot: null as HTMLImageElement | null,
  hurt: null as HTMLImageElement | null,
  run: null as HTMLImageElement | null,
  walk8: null as HTMLImageElement | null,
  bullet: null as HTMLImageElement | null,
  grass: null as HTMLImageElement | null,
  muzzle: null as HTMLImageElement | null,
  coin: null as HTMLImageElement | null,
  sack: null as HTMLImageElement | null,
  death: null as HTMLImageElement | null,
  dodge: null as HTMLImageElement | null,
};

function load(src: string) {
  return new Promise<HTMLImageElement>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(img);
    img.src = src;
  });
}

let pending: Promise<void> | null = null;

export function loadArt() {
  if (typeof window === "undefined" || typeof Image === "undefined") return Promise.resolve();
  if (pending) return pending;
  loadHeroArt();
  loadHeroSlam();
  loadHeroHeal();
  loadHeroReload();
  loadHeroSlip();
  loadHeroSheets();
  loadHeroWin();
  loadHeroIdle();
  loadFunArt();
  loadHeroCar();
  loadWrecks();
  // Завал теперь из отдельных машин — картинка завала не нужна.
  loadFireArt();
  loadHeli();
  loadTunnelArt();
  loadItemArt();
  loadFloorArt();
  loadWallArt();
  loadCarArt();
  loadCarArt34();
  loadBlockArt();
  loadFacadeArt();
  loadRoofArt();
  loadGroundArt();
  loadSmallArt();
  loadGirlArt();
  loadGunnerArt();
  loadFieldArt();
  loadShoreArt();
  loadZombieArt();
  pending = (async () => {
    const [grass, coin, sack, bullet] = await Promise.all([
      load(asset("sprites/grass.png")),
      load(asset("sprites/coin.png")),
      load(asset("sprites/sack.png")),
      load(asset("sprites/bullet.png")),
    ]);
    if (grass.width > 0) art.grass = grass;
    if (coin.width > 0) art.coin = coin;
    if (sack.width > 0) art.sack = sack;
    if (bullet.width > 0) art.bullet = bullet;
  })();
  return pending;
}

export function drawGround(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cols: number,
  rows: number,
  col: number,
  row: number,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const cw = img.width / cols;
  const ch = img.height / rows;
  ctx.drawImage(img, col * cw, row * ch, cw, ch, x - w / 2, y - h * 0.88, w, h);
}