import { o as __toESM } from "../_runtime.mjs";
import { K as require_react, b as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Skull, c as Heart, i as Star, n as Trophy, o as RotateCcw, s as Pause, t as Volume2 } from "../_libs/lucide-react.mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
import { t as create } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-6VFrpGGZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 font-medium transition-transform duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 active:scale-[0.98]", {
	variants: {
		variant: {
			primary: "bg-fg text-accent-fg hover:bg-accent",
			ghost: "bg-transparent text-fg border border-border hover:border-border-strong hover:bg-surface-2",
			subtle: "bg-surface-2 text-fg hover:bg-surface"
		},
		size: {
			md: "h-11 px-5 text-sm rounded-[12px]",
			lg: "h-12 px-6 text-[15px] rounded-[14px]",
			sm: "h-9 px-3 text-xs rounded-[10px]"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		...props
	});
}
var STR = {
	title: {
		ru: "i",
		en: "i"
	},
	tagline: {
		ru: "Ты на пульте. Круглый робот зачищает арену от зомби.",
		en: "You're on the remote. A round robot clears an arena of zombies."
	},
	play: {
		ru: "Играть",
		en: "Play"
	},
	settings: {
		ru: "Настройки",
		en: "Settings"
	},
	fullscreen: {
		ru: "⛶ На весь экран",
		en: "⛶ Full screen"
	},
	exitFull: {
		ru: "Обычный экран",
		en: "Exit full screen"
	},
	back: {
		ru: "Назад",
		en: "Back"
	},
	resume: {
		ru: "Продолжить",
		en: "Resume"
	},
	retry: {
		ru: "Заново",
		en: "Retry"
	},
	menu: {
		ru: "В меню",
		en: "Menu"
	},
	pause: {
		ru: "Пауза",
		en: "Paused"
	},
	lost: {
		ru: "Связь потеряна",
		en: "Signal lost"
	},
	cleared: {
		ru: "Зачистка завершена",
		en: "Clearance complete"
	},
	pick: {
		ru: "Выберите усиление",
		en: "Choose an upgrade"
	},
	record: {
		ru: "Рекорд",
		en: "Best"
	},
	score: {
		ru: "Счёт",
		en: "Score"
	},
	time: {
		ru: "Время",
		en: "Time"
	},
	kills: {
		ru: "Убийства",
		en: "Kills"
	},
	level: {
		ru: "Уровень",
		en: "Level"
	},
	combo: {
		ru: "Комбо",
		en: "Combo"
	},
	starter: {
		ru: "Стартовое оружие",
		en: "Starting weapon"
	},
	master: {
		ru: "Общая громкость",
		en: "Master"
	},
	music: {
		ru: "Музыка",
		en: "Music"
	},
	sfx: {
		ru: "Эффекты",
		en: "Effects"
	},
	shake: {
		ru: "Тряска камеры",
		en: "Screen shake"
	},
	motion: {
		ru: "Меньше движения",
		en: "Reduce motion"
	},
	lang: {
		ru: "Язык",
		en: "Language"
	},
	hint: {
		ru: "WASD — ход · F — способность · стреляет сам",
		en: "WASD to move · F for skill · auto fire"
	},
	hintTouch: {
		ru: "Стик — ход · кнопка справа — способность · стреляет сам",
		en: "Stick to move · button on the right for skill · auto fire"
	},
	dmg: {
		ru: "Урон",
		en: "Damage"
	},
	taken: {
		ru: "Получено",
		en: "Taken"
	},
	weapons: {
		ru: "Оружие",
		en: "Weapons"
	},
	newBest: {
		ru: "Новый рекорд",
		en: "New best"
	},
	unlocked: {
		ru: "Открыто",
		en: "Unlocked"
	},
	locked: {
		ru: "Закрыто",
		en: "Locked"
	},
	surviveToUnlock: {
		ru: "Выживите",
		en: "Survive"
	},
	killsToUnlock: {
		ru: "убийств",
		en: "kills"
	},
	wave: {
		ru: "Уровень",
		en: "Stage"
	},
	boss: {
		ru: "Босс",
		en: "Boss"
	},
	hp: {
		ru: "Жизнь",
		en: "Life"
	},
	common: {
		ru: "Обычное",
		en: "Common"
	},
	rare: {
		ru: "Редкое",
		en: "Rare"
	},
	epic: {
		ru: "Эпическое",
		en: "Epic"
	},
	style: {
		ru: "Стиль",
		en: "Style"
	},
	achievements: {
		ru: "Достижения",
		en: "Achievements"
	}
};
function t(key, lang) {
	return STR[key][lang];
}
var WEAPON_COPY = {
	pulse: {
		name: {
			ru: "Ствол",
			en: "Blaster"
		},
		desc: {
			ru: "Своя пушка. С 4 уровня бьёт очередью.",
			en: "Your gun. Bursts from level 4."
		}
	},
	mg: {
		name: {
			ru: "Пулемёт",
			en: "MG"
		},
		desc: {
			ru: "100 патронов, +80 за уровень. С дробовиком пробивает.",
			en: "100 rounds, +80 per level. Pierces with the Slug."
		}
	},
	bazooka: {
		name: {
			ru: "Базука",
			en: "Bazooka"
		},
		desc: {
			ru: "10 ракет. Взрыв бьёт всех рядом.",
			en: "10 rockets. The blast hits everyone nearby."
		}
	},
	orbit: {
		name: {
			ru: "Штыки",
			en: "Bayonets"
		},
		desc: {
			ru: "Колют ближайшего. Уровень — ещё штык. С огнемётом жгут.",
			en: "Stab the nearest foe. +1 blade per level. Burn with the flamethrower."
		}
	},
	nova: {
		name: {
			ru: "Граната",
			en: "Grenade"
		},
		desc: {
			ru: "Взрыв при падении. С огнемётом оставляет огонь.",
			en: "Bursts on landing. Leaves fire with the flamethrower."
		}
	},
	lance: {
		name: {
			ru: "Дробовик",
			en: "Slug"
		},
		desc: {
			ru: "Сильный выстрел навылет по ближайшему.",
			en: "A heavy shot through the nearest enemy."
		}
	},
	well: {
		name: {
			ru: "Огнемёт",
			en: "Flamethrower"
		},
		desc: {
			ru: "Струя огня, зомби горят. Уровень — длиннее и шире.",
			en: "A jet of fire. Levels reach farther and wider."
		}
	},
	arc: {
		name: {
			ru: "Цепь",
			en: "Chain"
		},
		desc: {
			ru: "Молния прыгает с зомби на зомби.",
			en: "Lightning jumps from zombie to zombie."
		}
	},
	gl: {
		name: {
			ru: "Гранатомёт",
			en: "Launcher"
		},
		desc: {
			ru: "5 залпов, +4 за уровень. С огнемётом жжёт землю.",
			en: "5 blasts, +4 per level. Scorches ground with the flamethrower."
		}
	},
	turret: {
		name: {
			ru: "Турель",
			en: "Turret"
		},
		desc: {
			ru: "Стреляет с бункера в центре. Сломают — отстроится.",
			en: "Fires from the center bunker. Rebuilds if broken."
		}
	}
};
var PASSIVE_COPY = {
	damage: {
		name: {
			ru: "Калибр",
			en: "Caliber"
		},
		desc: {
			ru: "+18% урона всему оружию.",
			en: "+18% damage for every weapon."
		}
	},
	haste: {
		name: {
			ru: "Скорость",
			en: "Cadence"
		},
		desc: {
			ru: "Оружие стреляет на 12% чаще.",
			en: "Weapons fire 12% faster."
		}
	},
	hull: {
		name: {
			ru: "Живучесть",
			en: "Grit"
		},
		desc: {
			ru: "+25 к здоровью.",
			en: "+25 max life."
		}
	},
	swift: {
		name: {
			ru: "Шаг",
			en: "Stride"
		},
		desc: {
			ru: "+12% к скорости бега.",
			en: "+12% move speed."
		}
	},
	magnet: {
		name: {
			ru: "Хватка",
			en: "Reach"
		},
		desc: {
			ru: "Опыт летит к тебе. Уровень — с ещё большей дали.",
			en: "XP flies to you. Levels pull from farther."
		}
	},
	regen: {
		name: {
			ru: "Аптечка",
			en: "Trauma kit"
		},
		desc: {
			ru: "Стоя лечит до полного. Уровень — быстрее.",
			en: "Heals to full while you stand. Levels are faster."
		}
	},
	multi: {
		name: {
			ru: "Очередь",
			en: "Burst"
		},
		desc: {
			ru: "+1 снаряд стреляющему оружию.",
			en: "+1 shot for firing weapons."
		}
	},
	back: {
		name: {
			ru: "Спина",
			en: "Rear"
		},
		desc: {
			ru: "Бьёт тех, кто заходит сзади. Уровень — дальше.",
			en: "Hits enemies behind you. Levels reach farther."
		}
	},
	boots: {
		name: {
			ru: "Отскок",
			en: "Kick"
		},
		desc: {
			ru: "Отскок чаще и сильнее отталкивает.",
			en: "Dodge returns faster and shoves harder."
		}
	},
	focus: {
		name: {
			ru: "Метка",
			en: "Mark"
		},
		desc: {
			ru: "Больше урона по зомби перед их ударом.",
			en: "More damage to zombies about to strike."
		}
	}
};
var EMPTY_LIFE = {
	kills: 0,
	bosses: 0,
	apes: 0,
	zones: 0,
	stage: 0,
	level: 1,
	guns: 1,
	cleared: 0
};
var ACHIEVEMENTS = [
	{
		id: "boss",
		name: {
			ru: "Босс",
			en: "Boss"
		},
		hint: {
			ru: "Победить босса",
			en: "Beat a boss"
		}
	},
	{
		id: "clear",
		name: {
			ru: "Финиш",
			en: "Finish"
		},
		hint: {
			ru: "Дойти до победы",
			en: "Win the run"
		}
	},
	{
		id: "kill1000",
		name: {
			ru: "Тысяча",
			en: "Thousand"
		},
		hint: {
			ru: "1000 убитых",
			en: "1000 killed"
		}
	},
	{
		id: "arsenal",
		name: {
			ru: "Арсенал",
			en: "Arsenal"
		},
		hint: {
			ru: "Держать 4 оружия сразу",
			en: "Hold 4 weapons at once"
		}
	}
];
var IDS = new Set(ACHIEVEMENTS.map((a) => a.id));
function cleanAchievements(raw) {
	if (!Array.isArray(raw)) return [];
	const out = [];
	for (const id of raw) if (typeof id === "string" && IDS.has(id) && !out.includes(id)) out.push(id);
	return out;
}
function cleanLife(raw) {
	const n = (v, fallback) => typeof v === "number" && Number.isFinite(v) ? Math.max(0, v) : fallback;
	return {
		kills: n(raw?.kills, 0) | 0,
		bosses: n(raw?.bosses, 0) | 0,
		apes: n(raw?.apes, 0) | 0,
		zones: n(raw?.zones, 0) | 0,
		stage: n(raw?.stage, 0) | 0,
		level: Math.max(1, n(raw?.level, 1) | 0),
		guns: Math.max(0, n(raw?.guns, 0) | 0),
		cleared: n(raw?.cleared, 0) | 0
	};
}
function freshAchievements(life, runKills, have) {
	const ok = {
		kill1000: life.kills + runKills >= 1e3,
		boss: life.bosses >= 1,
		arsenal: life.guns >= 4,
		clear: life.cleared >= 1
	};
	return ACHIEVEMENTS.filter((a) => ok[a.id] && !have.includes(a.id)).map((a) => a.id);
}
function foldLife(meta, run, extra) {
	const life = cleanLife(meta.life);
	const next = {
		kills: life.kills + (extra.bankKills ? run.kills : 0),
		bosses: life.bosses + (extra.bosses ?? 0),
		apes: life.apes + (extra.apes ?? 0),
		zones: life.zones + (extra.zones ?? 0),
		stage: Math.max(life.stage, run.stage),
		level: Math.max(life.level, run.level),
		guns: Math.max(life.guns, run.guns),
		cleared: life.cleared + (extra.cleared ? 1 : 0)
	};
	const have = meta.achievements ?? [];
	const fresh = freshAchievements(next, extra.bankKills ? 0 : run.kills, have);
	if (!(fresh.length > 0 || next.kills !== life.kills || next.bosses !== life.bosses || next.apes !== life.apes || next.zones !== life.zones || next.stage !== life.stage || next.level !== life.level || next.guns !== life.guns || next.cleared !== life.cleared)) return null;
	return {
		meta: {
			...meta,
			life: next,
			achievements: [...have, ...fresh]
		},
		fresh
	};
}
function arenaShape(a) {
	const s1 = .5 + .5 * Math.sin(3 * a + 1.3);
	const s2 = .5 + .5 * Math.sin(5 * a + 4.1);
	const s3 = .5 + .5 * Math.sin(9 * a + .4);
	return 1 - .11 * s1 - .07 * s2 - .035 * s3;
}
function clampDisk(x, y, pad, radius = ARENA) {
	const d = Math.hypot(x, y);
	const max = Math.max(6, radius * arenaShape(Math.atan2(y, x)) - pad);
	if (d <= max || d === 0) return {
		x,
		y
	};
	const k = max / d;
	return {
		x: x * k,
		y: y * k
	};
}
var ARENA = 1600;
/** Прямоугольный бункер первой волны. Юг — единственная дверь. */
var BUNKER_L = -520;
var BUNKER_T = -640;
/** Туннель между городом и бункером. Север — тьма, юг — выезд. */
var TUNNEL_L = -118;
var TUNNEL_T = -480;
/** Завал: машины столкнулись, проход остаётся справа. */
var TUNNEL_WRECKS = [
	{
		x: -48,
		y: -130,
		ang: -.9,
		hue: "#7a3030",
		len: 100
	},
	{
		x: 8,
		y: -78,
		ang: .45,
		hue: "#2a4e78",
		len: 112
	},
	{
		x: -30,
		y: -22,
		ang: 1.35,
		hue: "#3e4638",
		len: 90
	},
	{
		x: 42,
		y: 28,
		ang: -1.2,
		hue: "#c4a15a",
		len: 80
	}
];
var STEP_XP = (level) => {
	if (level <= 4) return 52 + (level - 1) * 40;
	return Math.floor(18 * level ** 1.48 + 36);
};
var KIND$1 = {
	wisp: {
		hp: 18,
		speed: 78,
		r: 13,
		dmg: 6,
		xp: 2,
		rgb: [
			110,
			128,
			86
		]
	},
	dart: {
		hp: 12,
		speed: 158,
		r: 10,
		dmg: 6,
		xp: 2,
		rgb: [
			132,
			96,
			70
		]
	},
	brute: {
		hp: 64,
		speed: 46,
		r: 24,
		dmg: 12,
		xp: 6,
		rgb: [
			92,
			102,
			72
		]
	},
	splitter: {
		hp: 30,
		speed: 82,
		r: 16,
		dmg: 8,
		xp: 4,
		rgb: [
			120,
			108,
			78
		]
	},
	spitter: {
		hp: 26,
		speed: 56,
		r: 14,
		dmg: 7,
		xp: 4,
		rgb: [
			108,
			92,
			70
		]
	},
	swarm: {
		hp: 8,
		speed: 142,
		r: 8,
		dmg: 4,
		xp: 1,
		rgb: [
			140,
			124,
			88
		]
	},
	elite: {
		hp: 130,
		speed: 70,
		r: 22,
		dmg: 12,
		xp: 14,
		rgb: [
			86,
			90,
			64
		]
	},
	crawler: {
		hp: 78,
		speed: 34,
		r: 18,
		dmg: 11,
		xp: 5,
		rgb: [
			70,
			88,
			62
		]
	},
	bomber: {
		hp: 20,
		speed: 132,
		r: 13,
		dmg: 8,
		xp: 5,
		rgb: [
			196,
			72,
			42
		]
	},
	howler: {
		hp: 40,
		speed: 62,
		r: 16,
		dmg: 8,
		xp: 6,
		rgb: [
			150,
			140,
			110
		]
	},
	titan: {
		hp: 1100,
		speed: 32,
		r: 56,
		dmg: 18,
		xp: 90,
		rgb: [
			78,
			70,
			52
		]
	},
	hydra: {
		hp: 980,
		speed: 48,
		r: 44,
		dmg: 14,
		xp: 80,
		rgb: [
			96,
			78,
			56
		]
	},
	core: {
		hp: 1500,
		speed: 20,
		r: 62,
		dmg: 20,
		xp: 140,
		rgb: [
			70,
			62,
			46
		]
	},
	ape: {
		hp: 260,
		speed: 430,
		r: 14,
		dmg: 8,
		xp: 36,
		rgb: [
			160,
			96,
			64
		]
	},
	block: {
		hp: 48,
		speed: 54,
		r: 16,
		dmg: 9,
		xp: 4,
		rgb: [
			120,
			108,
			90
		]
	}
};
/** Кинотеатр: центр площадки и границы экрана (рамка + запас на столбы). */
var CINEMA_X = -680;
/** Площадка кинотеатра: экран, места и пространство, которое деревья не должны закрывать. */
function inCinemaZone(x, y, pad = 0) {
	return x > -1038 - pad && x < -322 + pad && y > 66 - pad && y < 640 + pad;
}
function magFor(id) {
	if (id === "mg") return 100;
	if (id === "bazooka") return 10;
	return -1;
}
function clipSize(id, level) {
	const lv = Math.max(1, Math.min(5, level));
	if (id === "mg") return 100 + (lv - 1) * 80;
	return 5 + (lv - 1) * 4;
}
function unlocksFromRun(time, kills) {
	const u = [];
	if (time >= 50) u.push("mg");
	if (time >= 90) u.push("orbit");
	if (time >= 120) u.push("arc");
	if (time >= 150) u.push("bazooka");
	if (time >= 180) u.push("nova");
	if (time >= 240) u.push("lance");
	if (time >= 360) u.push("well");
	return u;
}
function mulberry32(a) {
	return function() {
		a |= 0;
		a = a + 1831565813 | 0;
		let t = Math.imul(a ^ a >>> 15, 1 | a);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
var makePlayer = () => ({
	x: 0,
	y: 0,
	vx: 0,
	vy: 0,
	hp: 100,
	maxHp: 100,
	iframes: 0,
	facing: 0,
	magnet: 90,
	damageMul: 1,
	cooldownMul: 1,
	speedMul: 1,
	extra: 0,
	regen: 0,
	thorns: 0,
	xp: 0,
	level: 1,
	kills: 0,
	score: 0,
	combo: 0,
	comboT: 0,
	time: 0,
	alive: true,
	dmgDealt: 0,
	dmgTaken: 0,
	novaFlash: 0,
	shootT: 0,
	held: "",
	heldT: 0,
	animT: 0,
	hurtT: 0,
	popT: 0,
	dying: false,
	deadT: 0,
	dodgeT: 0,
	dodgeCd: 0,
	dodgeAng: 0,
	moveAng: 0,
	cruise: 0,
	away: false
});
var HERO = {
	hp: 110,
	speed: 1.05,
	cd: .9
};
var CARD = {
	"c-sd": {
		name: {
			ru: "Урон",
			en: "Damage"
		},
		desc: {
			ru: "+12% урона снарядов",
			en: "+12% shot damage"
		}
	},
	"c-sr": {
		name: {
			ru: "Скорострельность",
			en: "Fire rate"
		},
		desc: {
			ru: "Стреляет чаще",
			en: "Fires more often"
		}
	},
	"c-ss": {
		name: {
			ru: "Скорость снарядов",
			en: "Velocity"
		},
		desc: {
			ru: "Снаряды летят быстрее и дальше",
			en: "Shots fly faster and farther"
		}
	},
	"c-sp": {
		name: {
			ru: "Пробивание",
			en: "Pierce"
		},
		desc: {
			ru: "Снаряд проходит ещё через 1 врага",
			en: "Each shot passes through 1 more enemy"
		}
	},
	"c-sx": {
		name: {
			ru: "Доп. снаряд",
			en: "Extra shot"
		},
		desc: {
			ru: "+1 снаряд в каждом залпе",
			en: "+1 shot in every volley"
		}
	},
	"c-hp": {
		name: {
			ru: "Закалка",
			en: "Toughness"
		},
		desc: {
			ru: "+15% здоровья и немного лечения",
			en: "+15% life and a small heal"
		}
	},
	"c-sw": {
		name: {
			ru: "Проворство",
			en: "Agility"
		},
		desc: {
			ru: "+8% к скорости бега",
			en: "+8% run speed"
		}
	}
};
var WAVE_BUDGET = [
	16,
	22,
	18,
	18,
	28,
	44,
	36,
	40,
	36,
	32,
	44
];
function waveBudget(stage) {
	return WAVE_BUDGET[Math.min(WAVE_BUDGET.length, Math.max(1, stage)) - 1] ?? 36;
}
function cardLabel(id, lang) {
	return CARD[id]?.name[lang] ?? id;
}
var lifecycleMethods = {
	alloc() {
		this.enemies = Array.from({ length: 280 }, () => this.mkEnemy());
		this.bullets = Array.from({ length: 360 }, () => this.mkBullet());
		this.gems = Array.from({ length: 240 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			val: 1,
			mag: false,
			bag: false,
			heart: false,
			age: 0
		}));
		this.drops = Array.from({ length: 6 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			kind: "gl"
		}));
		this.wells = Array.from({ length: 8 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			r: 0,
			ttl: 0,
			dps: 0,
			pull: 0
		}));
		this.glows = Array.from({ length: 16 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			r: 0,
			life: 0,
			max: 1
		}));
		this.turrets = Array.from({ length: 6 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			ang: 0,
			cd: 0,
			ttl: 0,
			dmg: 0,
			level: 1,
			hp: 1,
			maxHp: 1,
			r: 10,
			hurt: 0,
			iframe: 0,
			park: 0,
			hop: 0,
			rise: 1,
			kick: 0,
			calm: 0
		}));
		this.particles = Array.from({ length: 420 }, () => this.mkParticle());
		this.floaters = Array.from({ length: 48 }, () => ({
			alive: false,
			x: 0,
			y: 0,
			vy: 0,
			life: 0,
			text: "",
			r: 255,
			g: 255,
			b: 255
		}));
	},
	mkEnemy() {
		return {
			alive: false,
			kind: "wisp",
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			r: 12,
			hp: 1,
			maxHp: 1,
			speed: 60,
			dmg: 8,
			xp: 1,
			flash: 0,
			burn: 0,
			kx: 0,
			ky: 0,
			boss: false,
			cd: 1,
			phase: 0,
			skin: 0,
			heading: 0,
			cruise: 0,
			hide: 0,
			bits: 0,
			mark: 0,
			seen: 0,
			prize: 0,
			poke: 0,
			gag: 0,
			told: 0,
			gid: 0,
			prevX: 0,
			prevY: 0,
			prevT: 0,
			netX: 0,
			netY: 0,
			netT: 0,
			atk: 0,
			atkT: 0,
			bite: 0,
			ax: 0,
			ay: 0,
			seq: 0,
			lag: 0
		};
	},
	mkBullet() {
		return {
			alive: false,
			friend: true,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			r: 4,
			dmg: 1,
			ttl: 0,
			pierce: 0,
			homing: 0,
			kind: 0,
			owner: 0,
			nid: 0,
			ox: 0,
			oy: 0,
			age: 1,
			prevX: 0,
			prevY: 0,
			prevT: 0,
			netX: 0,
			netY: 0,
			netT: 0
		};
	},
	mkParticle() {
		return {
			alive: false,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			life: 0,
			max: 1,
			size: 2,
			r: 255,
			g: 255,
			b: 255,
			add: true,
			grav: 0
		};
	},
	reset(opts) {
		this.rng = mulberry32(opts.seed ?? Math.random() * 1e9 | 0);
		this.attract = opts.attract;
		this.mobile = opts.mobile;
		this.enemyCap = opts.mobile ? 64 : 110;
		this.particleCap = opts.mobile ? 120 : 260;
		this.frozen = false;
		this.ending = null;
		this.heroHidden = false;
		this.arrival = null;
		this.tunnelCar = null;
		const p = this.player;
		p.x = 0;
		p.y = 0;
		p.vx = 0;
		p.vy = 0;
		p.moveAng = 0;
		p.cruise = 0;
		p.hp = 100;
		p.maxHp = 100;
		p.iframes = 1.2;
		p.facing = 0;
		p.magnet = 90;
		p.damageMul = 1;
		p.cooldownMul = 1;
		p.speedMul = 1;
		p.extra = 0;
		p.regen = 0;
		p.thorns = 0;
		p.xp = 0;
		p.level = 1;
		p.kills = 0;
		p.score = 0;
		p.combo = 0;
		p.comboT = 0;
		p.time = 0;
		p.alive = true;
		p.dmgDealt = 0;
		p.dmgTaken = 0;
		p.novaFlash = 0;
		p.shootT = 0;
		p.animT = 0;
		p.hurtT = 0;
		p.popT = 0;
		p.dying = false;
		p.deadT = 0;
		p.dodgeT = 0;
		p.dodgeCd = 0;
		p.dodgeAng = 0;
		p.moveAng = 0;
		p.cruise = 0;
		p.away = false;
		const starter = opts.starter;
		this.weapons = [{
			id: starter,
			level: 1,
			cd: .35,
			ammo: magFor(starter),
			mag: magFor(starter)
		}];
		this.clipRank = {
			mg: starter === "mg" ? 1 : 0,
			gl: 0
		};
		this.orbit.count = starter === "orbit" ? 1 : 0;
		this.orbit.radius = 36;
		this.orbit.dmg = opts.starter === "orbit" ? 14 : 0;
		this.orbit.ang = 0;
		this.orbit.size = 9;
		this.orbit.level = opts.starter === "orbit" ? 1 : 0;
		this.bayonetAng = [];
		this.bayonetReach = this.orbit.radius;
		this.passives = {};
		this.stylePop = 0;
		this.stylePopId = "";
		this.spawnAcc = .55;
		this.nextElite = 55;
		this.nextApe = opts.attract ? 18 : 28;
		this.bossAlive = false;
		this.bossName = null;
		this.bossNo = 0;
		this.bossRetry = 0;
		this.wave = 1;
		this.stageN = 1;
		this.cleared = false;
		this.stageT = 0;
		this.waveBudget = waveBudget(1);
		this.waveSpawned = 0;
		this.countSpawn = false;
		this.tele = null;
		this.restT = 0;
		this.allowBoss = false;
		this.bossKills = 0;
		this.maxCombo = 0;
		this.netOffer = [
			false,
			false,
			false,
			false
		];
		this.netSkillMax = [
			9,
			9,
			9,
			9
		];
		this.skillCd = [
			0,
			0,
			0,
			0
		];
		this.skillLeft = [
			0,
			0,
			0,
			0
		];
		this.phase = "wave";
		this.biome = "day";
		this.light = 0;
		this.ground = "field";
		this.groundFrom = "field";
		this.groundMix = 1;
		this.nightLatch = false;
		this.banner = "";
		this.bannerT = 0;
		this.zoneR = 1;
		this.zonePhase = "idle";
		this.zoneAnim = 0;
		this.zoneHold = 0;
		this.nextZone = 55 + this.rng() * 35;
		this.surgeT = 0;
		this.surgeOn = false;
		this.pendingCards = [];
		this.aiT = 0;
		this.aiTx = 200;
		this.aiTy = 0;
		this.warnT = 0;
		this.nextEvent = opts.attract ? 12 : 36;
		this.eclipseT = 0;
		this.nextGl = opts.attract ? 8 : 26;
		this.nextHeart = opts.attract ? 22 : 46;
		this.nextMg = opts.attract ? 9999 : 100;
		this.rearT = 0;
		this.nextPrize = opts.attract ? 9999 : 20;
		this.rush = 0;
		this.coop = false;
		this.allies = [];
		this.shotOwner = 0;
		this.gunCds = [];
		this.slot0in = true;
		this.playerWait = 0;
		this.coopOver = false;
		this.offers.clear();
		this.viewSlot = 0;
		this.tints = [
			0,
			1,
			2,
			3
		];
		this.ghostOn = [
			false,
			false,
			false,
			false
		];
		this.ghostT = [
			0,
			0,
			0,
			0
		];
		this.ghostPT = [
			0,
			0,
			0,
			0
		];
		this.netClock = 0;
		this.netSeq = 0;
		this.netSeen = 0;
		this.netDelay = 48;
		this.netMark = 0;
		this.nextGid = 0;
		this.nextNid = 0;
		this.rumble = 0;
		this.shake = 0;
		this.punch = 0;
		this.flash = 0;
		this.flameT = 0;
		for (const s of this.scorches) s.alive = false;
		for (const e of this.enemies) e.alive = false;
		for (const b of this.bullets) b.alive = false;
		for (const g of this.gems) g.alive = false;
		for (const d of this.drops) d.alive = false;
		for (const w of this.wells) w.alive = false;
		for (const g of this.glows) g.alive = false;
		for (const t of this.turrets) t.alive = false;
		for (const q of this.particles) q.alive = false;
		for (const f of this.floaters) f.alive = false;
		this.covers = [];
		if (opts.attract) {
			this.plantScenery();
			this.plantPonds();
			for (let i = 0; i < 6; i++) this.spawnEnemy("wisp", false);
		} else this.enterStreet(true);
	},
	loadout() {
		return this.weapons.map((w) => ({
			id: w.id,
			level: w.level,
			ammo: w.mag >= 0 ? w.ammo : void 0,
			mag: w.mag >= 0 ? w.mag : void 0
		}));
	}
};
var coopMethods = {
	beginCoop(count) {
		const n = Math.max(2, Math.min(4, count));
		this.coop = true;
		this.coopOver = false;
		this.slot0in = true;
		this.playerWait = 0;
		this.allies = [];
		this.gunCds = [];
		const spots = [
			{
				x: -36,
				y: 0
			},
			{
				x: 36,
				y: 0
			},
			{
				x: 0,
				y: 40
			},
			{
				x: 0,
				y: -40
			}
		];
		const home = spots[0];
		this.player.x = home.x;
		this.player.y = home.y;
		this.player.hp = this.player.maxHp;
		this.player.alive = true;
		this.player.dying = false;
		for (let slot = 1; slot < n; slot++) {
			const spot = spots[slot];
			this.allies.push({
				slot,
				x: spot.x,
				y: spot.y,
				vx: 0,
				vy: 0,
				hp: this.player.maxHp,
				maxHp: this.player.maxHp,
				facing: 0,
				moveAng: 0,
				cruise: 0,
				iframes: .4,
				hurtT: 0,
				shootT: 0,
				held: "",
				heldT: 0,
				animT: 0,
				dodgeT: 0,
				dodgeCd: 0,
				dodgeAng: 0,
				alive: true,
				dying: false,
				deadT: 0,
				popT: 0,
				connected: true,
				mx: 0,
				my: 0,
				dodge: false,
				skill: false,
				thorns: 0,
				wait: 0,
				away: false,
				...this.freshGrowth()
			});
		}
	},
	setAllyPad(slot, mx, my, flags, pos) {
		const ally = this.allies.find((a) => a.slot === slot);
		if (!ally) return;
		ally.mx = mx;
		ally.my = my;
		if (flags & 1) ally.dodge = true;
		if (flags & 2) ally.skill = true;
		if (!pos) return;
		if (ally.have && pos.x === ally.rx && pos.y === ally.ry && pos.vx === ally.rvx && pos.vy === ally.rvy) return;
		ally.rx = pos.x;
		ally.ry = pos.y;
		ally.rvx = pos.vx;
		ally.rvy = pos.vy;
		ally.have = true;
		ally.rt = this.player.time;
	},
	setRoster(slots) {
		const spots = [
			{
				x: -36,
				y: 0
			},
			{
				x: 36,
				y: 0
			},
			{
				x: 0,
				y: 40
			},
			{
				x: 0,
				y: -40
			}
		];
		this.coop = true;
		this.allies = this.allies.filter((a) => slots.includes(a.slot));
		for (const slot of slots) if (slot > 0) this.ensureAlly(slot);
		for (const a of this.allies) {
			const sp = spots[a.slot] ?? spots[1];
			if (a.x === 0 && a.y === 0) {
				a.x = sp.x;
				a.y = sp.y;
			}
		}
		this.slot0in = slots.includes(0);
	},
	dropSlot(slot) {
		this.setAway(slot, true);
	},
	setAway(slot, away) {
		const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
		if (!body) return;
		body.away = away;
		body.vx = 0;
		body.vy = 0;
		body.cruise = 0;
		if (!away) body.iframes = Math.max(body.iframes, 1.1);
	},
	ensureAlly(slot) {
		if (slot <= 0 || this.allies.some((a) => a.slot === slot)) return;
		this.coop = true;
		this.allies.push({
			slot,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			hp: this.player.maxHp,
			maxHp: this.player.maxHp,
			facing: 0,
			moveAng: 0,
			cruise: 0,
			iframes: 0,
			hurtT: 0,
			shootT: 0,
			held: "",
			heldT: 0,
			animT: 0,
			dodgeT: 0,
			dodgeCd: 0,
			dodgeAng: 0,
			alive: true,
			dying: false,
			deadT: 0,
			popT: 0,
			connected: true,
			mx: 0,
			my: 0,
			dodge: false,
			skill: false,
			thorns: 0,
			wait: 0,
			away: false,
			...this.freshGrowth()
		});
	},
	freshGrowth() {
		return {
			xp: 0,
			level: 1,
			weapons: [{
				id: "pulse",
				level: 1,
				cd: .2,
				ammo: -1,
				mag: -1
			}],
			passives: {},
			damageMul: 1,
			cooldownMul: 1,
			speedMul: 1,
			magnet: 78,
			extra: 0,
			regen: 0,
			rx: 0,
			ry: 0,
			rvx: 0,
			rvy: 0,
			have: false,
			rt: 0
		};
	},
	nearestBody(x, y) {
		let best = null;
		let bestD = Infinity;
		if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) {
			best = this.player;
			bestD = (this.player.x - x) ** 2 + (this.player.y - y) ** 2;
		}
		for (const ally of this.allies) {
			if (!ally.connected || !ally.alive || ally.dying || ally.away) continue;
			const d = (ally.x - x) ** 2 + (ally.y - y) ** 2;
			if (d < bestD) {
				best = ally;
				bestD = d;
			}
		}
		return best;
	},
	bodyHit(x, y, rad) {
		if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away && this.player.iframes <= 0) {
			if (Math.hypot(x - this.player.x, y - this.player.y) < rad) return this.player;
		}
		for (const ally of this.allies) {
			if (!ally.connected || !ally.alive || ally.dying || ally.iframes > 0 || ally.away) continue;
			if (Math.hypot(x - ally.x, y - ally.y) < rad) return ally;
		}
		return null;
	}
};
var movementMethods = {
	steer(p, mx, my, dt, dodge) {
		let popped = false;
		if (dodge && p.dodgeCd <= 0 && !this.attract) {
			p.dodgeT = .3;
			const boots = this.passives.boots ?? 0;
			p.dodgeCd = Math.max(.42, .85 - boots * .09);
			p.iframes = Math.max(p.iframes, .34);
			p.dodgeAng = (mx || my ? Math.atan2(my, mx) : p.facing) + Math.PI;
			popped = true;
		}
		const speed = 248 * (p.speedMul ?? this.player.speedMul) * (p === this.player && this.player.hp > 0 && this.player.hp <= 22 ? 1.18 : 1) * (this.street && p === this.player && my > .2 ? 1.16 : 1);
		if (p.dodgeT > 0) {
			p.moveAng = p.dodgeAng;
			p.cruise = 420;
			p.vx = Math.cos(p.dodgeAng) * 420;
			p.vy = Math.sin(p.dodgeAng) * 420;
		} else {
			const moving = mx !== 0 || my !== 0;
			if (moving) {
				const want = Math.atan2(my, mx);
				if (p.cruise < 28) p.moveAng = want;
				const diff = Math.atan2(Math.sin(want - p.moveAng), Math.cos(want - p.moveAng));
				const rate = 6.2 * dt;
				p.moveAng += Math.abs(diff) <= rate ? diff : Math.sign(diff) * rate;
			}
			const ease = 1 - Math.exp(-(moving ? 5.5 : 7) * dt);
			p.cruise += ((moving ? speed : 0) - p.cruise) * ease;
			p.vx = Math.cos(p.moveAng) * p.cruise;
			p.vy = Math.sin(p.moveAng) * p.cruise;
		}
		p.x += p.vx * dt;
		p.y += p.vy * dt;
		if (this.indoors) {
			const c = this.clampBox(p.x, p.y, 24);
			if (c.x !== p.x) p.vx = 0;
			if (c.y !== p.y) p.vy = 0;
			p.x = c.x;
			p.y = c.y;
		} else {
			const lim = this.edgeR(p.x, p.y) - 16 - 4;
			const pd = Math.hypot(p.x, p.y);
			if (pd > lim) {
				const k = lim / pd;
				p.x *= k;
				p.y *= k;
				const nx = p.x / lim;
				const ny = p.y / lim;
				const vn = p.vx * nx + p.vy * ny;
				if (vn > 0) {
					p.vx -= vn * nx;
					p.vy -= vn * ny;
				}
			}
		}
		const spd = Math.hypot(p.vx, p.vy);
		p.animT += dt * (spd > 18 ? Math.max(1.3, Math.min(2.8, spd / 100)) * 18 : 0);
		const aim = this.closest(p.x, p.y, 520, false);
		const want = aim ? Math.atan2(aim.y - p.y, aim.x - p.x) : mx || my ? Math.atan2(my, mx) : p.facing;
		const turn = Math.atan2(Math.sin(want - p.facing), Math.cos(want - p.facing));
		const maxTurn = 7.2 * dt;
		p.facing += Math.abs(turn) <= maxTurn ? turn : Math.sign(turn) * maxTurn;
		return popped;
	},
	/** Кухня лечит куском, лазарет — пока стоишь, склад даёт патроны. */
	stepRooms(events) {
		if (!this.indoors || this.street || this.tunnel || this.attract || !this.player.alive) return;
		const p = this.player;
		if (this.ration && p.x < -190 && Math.hypot(p.x + 360, p.y + 8) < 42) {
			this.ration = false;
			p.hp = Math.min(p.maxHp, p.hp + 22);
			this.banner = "ЕДА";
			this.bannerT = 1.3;
			events.push({
				type: "sfx",
				name: "pickup"
			});
		}
		if (this.crate && p.x > 210 && Math.hypot(p.x - 310, p.y - 16) < 46) {
			this.crate = false;
			p.damageMul *= 1.12;
			this.banner = "ПАТРОНЫ";
			this.bannerT = 1.3;
			events.push({
				type: "sfx",
				name: "pickup"
			});
		}
		if (this.gunL && Math.hypot(p.x + 460, p.y + 500) < 40) {
			this.gunL = false;
			this.giveMg();
			this.banner = "ПУЛЕМЁТ";
			this.bannerT = 1.3;
			events.push({
				type: "sfx",
				name: "pickup"
			});
		}
		if (this.gunR && Math.hypot(p.x - 460, p.y + 500) < 40) {
			this.gunR = false;
			this.giveMg();
			this.banner = "ПУЛЕМЁТ";
			this.bannerT = 1.3;
			events.push({
				type: "sfx",
				name: "pickup"
			});
		}
	},
	shoveDodge(body, events) {
		const boots = this.passives.boots ?? 0;
		const reach = 78 + boots * 16;
		const reach2 = reach * reach;
		const kick = 230 + boots * 46;
		let n = 0;
		for (const e of this.enemies) {
			if (!e.alive || e.prize) continue;
			const dx = e.x - body.x;
			const dy = e.y - body.y;
			const d2 = dx * dx + dy * dy;
			if (d2 > reach2 || d2 < 1) continue;
			const d = Math.sqrt(d2);
			e.kx += dx / d * kick;
			e.ky += dy / d * kick;
			e.x += dx / d * 10;
			e.y += dy / d * 10;
			if (e.poke <= 0) {
				e.poke = .22;
				this.hurtEnemy(e, 6 + this.player.level * .4, e.x, e.y, events, false);
			}
			n += 1;
		}
		this.toss(body.x, body.y, 5, 226, 214, 186);
		const swat2 = 9216;
		for (const b of this.bullets) {
			if (!b.alive || b.friend) continue;
			const dx = b.x - body.x;
			const dy = b.y - body.y;
			if (dx * dx + dy * dy > swat2) continue;
			b.alive = false;
			n += 1;
		}
		if (n > 0) events.push({
			type: "sfx",
			name: "hit"
		});
	},
	followNet(dt, slot, mx, my, dodge = false) {
		this.netClock += dt * 1e3;
		let dashed = false;
		const pull = (body, index) => {
			if (!body.alive) return;
			if (body.away) {
				body.vx = 0;
				body.vy = 0;
				return;
			}
			if (index === slot && !body.dying) {
				if (this.steer(body, mx, my, dt, dodge)) dashed = true;
				this.shoveCover(body, 16);
				const gx = this.ghostX[index];
				const gy = this.ghostY[index];
				if (!this.ghostOn[index] || gx === void 0 || gy === void 0) return;
				if (Math.hypot(gx - body.x, gy - body.y) > 900) {
					body.x = gx;
					body.y = gy;
				}
				return;
			}
			if (!this.ghostOn[index]) {
				body.x += body.vx * dt;
				body.y += body.vy * dt;
				return;
			}
			const at = this.present(this.ghostPX[index], this.ghostPY[index], this.ghostPT[index], this.ghostX[index], this.ghostY[index], this.ghostT[index], body.vx, body.vy);
			const moved = this.glide(body.x, body.y, at.x, at.y, body.vx, body.vy, dt);
			body.x = moved.x;
			body.y = moved.y;
		};
		pull(this.player, 0);
		for (const ally of this.allies) pull(ally, ally.slot);
		for (const e of this.enemies) {
			if (!e.alive) continue;
			if (e.netT <= 0) {
				e.x += e.vx * dt;
				e.y += e.vy * dt;
				continue;
			}
			const at = this.present(e.prevX, e.prevY, e.prevT, e.netX, e.netY, e.netT, e.vx, e.vy);
			const moved = this.glide(e.x, e.y, at.x, at.y, e.vx, e.vy, dt);
			e.x = moved.x;
			e.y = moved.y;
		}
		for (const b of this.bullets) {
			if (!b.alive) continue;
			if (b.netT <= 0) {
				b.x += b.vx * dt;
				b.y += b.vy * dt;
				continue;
			}
			const at = this.present(b.prevX, b.prevY, b.prevT, b.netX, b.netY, b.netT, b.vx, b.vy);
			b.x = at.x;
			b.y = at.y;
		}
		return dashed;
	},
	present(x0, y0, t0, x1, y1, t1, vx, vy) {
		const view = this.netClock - this.netDelay;
		if (t1 <= 0) return {
			x: x1,
			y: y1
		};
		const span = t1 - t0;
		if (t0 <= 0 || span < 1) {
			const over = Math.max(0, (view - t1) / 1e3);
			const extra = over < .45 ? over : .45 + (over - .45) * .4;
			return {
				x: x1 + vx * extra,
				y: y1 + vy * extra
			};
		}
		if (view <= t0) return {
			x: x0,
			y: y0
		};
		if (view >= t1) {
			const over = Math.max(0, (view - t1) / 1e3);
			const extra = over < .45 ? over : .45 + (over - .45) * .4;
			return {
				x: x1 + vx * extra,
				y: y1 + vy * extra
			};
		}
		const u = (view - t0) / span;
		return {
			x: x0 + (x1 - x0) * u,
			y: y0 + (y1 - y0) * u
		};
	},
	glide(x, y, tx, ty, vx, vy, dt) {
		const dx = tx - x;
		const dy = ty - y;
		const d2 = dx * dx + dy * dy;
		if (d2 < 16 || d2 > 409600) return {
			x: tx,
			y: ty
		};
		const d = Math.sqrt(d2);
		const cap = Math.max(720, Math.hypot(vx, vy) * 2) * dt;
		if (d <= cap) return {
			x: tx,
			y: ty
		};
		const k = cap / d;
		return {
			x: x + dx * k,
			y: y + dy * k
		};
	},
	cdsFor(slot) {
		let row = this.gunCds[slot];
		if (!row) {
			row = [];
			this.gunCds[slot] = row;
		}
		while (row.length < this.weapons.length) row.push(0);
		return row;
	},
	stepCoopGuns(dt, events) {
		const actors = [];
		if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) actors.push({
			slot: 0,
			x: this.player.x,
			y: this.player.y,
			facing: this.player.facing,
			shootT: this.player.shootT,
			held: this.player.held,
			heldT: this.player.heldT
		});
		for (const ally of this.allies) {
			if (!ally.connected || !ally.alive || ally.dying || ally.away) continue;
			actors.push({
				slot: ally.slot,
				x: ally.x,
				y: ally.y,
				facing: ally.facing,
				shootT: ally.shootT,
				held: ally.held,
				heldT: ally.heldT,
				ally
			});
		}
		const saved = {
			x: this.player.x,
			y: this.player.y,
			facing: this.player.facing,
			shootT: this.player.shootT,
			held: this.player.held,
			heldT: this.player.heldT
		};
		let shoot0 = saved.shootT;
		let held0 = saved.held;
		let heldT0 = saved.heldT;
		let faced0 = false;
		for (const actor of actors) {
			this.player.x = actor.x;
			this.player.y = actor.y;
			this.player.facing = actor.facing;
			this.player.shootT = actor.shootT;
			this.player.held = actor.held;
			this.player.heldT = actor.heldT;
			this.shotOwner = actor.slot;
			if (actor.ally) {
				this.withAlly(actor.ally, () => {
					const row = this.cdsFor(actor.slot);
					for (let i = 0; i < this.weapons.length; i++) this.weapons[i].cd = row[i] ?? 0;
					this.weaponPass(dt, events);
					for (let i = 0; i < this.weapons.length; i++) row[i] = this.weapons[i].cd;
				});
				actor.ally.shootT = this.player.shootT;
				actor.ally.facing = this.player.facing;
				actor.ally.held = this.player.held;
				actor.ally.heldT = this.player.heldT;
			} else {
				const row = this.cdsFor(0);
				for (let i = 0; i < this.weapons.length; i++) this.weapons[i].cd = row[i] ?? 0;
				this.weaponPass(dt, events);
				for (let i = 0; i < this.weapons.length; i++) row[i] = this.weapons[i].cd;
				shoot0 = this.player.shootT;
				held0 = this.player.held;
				heldT0 = this.player.heldT;
				faced0 = true;
			}
		}
		this.player.x = saved.x;
		this.player.y = saved.y;
		this.player.facing = saved.facing;
		this.player.shootT = faced0 ? shoot0 : saved.shootT;
		this.player.held = faced0 ? held0 : saved.held;
		this.player.heldT = faced0 ? heldT0 : saved.heldT;
		this.shotOwner = 0;
	}
};
var loopMethods = {
	step(dt, actions) {
		this.plantPonds();
		if (this.passives.back) delete this.passives.back;
		if (this.passives.multi) delete this.passives.multi;
		if (this.passives.regen) delete this.passives.regen;
		const burst = Math.max(0, Math.floor((Math.max(1, this.stageN) - 1) / 2));
		this.player.extra = burst + (this.passives["c-sx"] ?? 0);
		for (const ally of this.allies) {
			if (ally.passives.multi) delete ally.passives.multi;
			ally.extra = burst + (ally.passives["c-sx"] ?? 0);
		}
		const events = [];
		if (this.offers.size > 0 && !this.attract) dt *= .18;
		if (this.frozen) return events;
		const p = this.player;
		if (!this.coop && p.dying) {
			p.deadT -= dt;
			this.stepParticles(dt);
			this.stepFloaters(dt);
			if (p.deadT <= 0 && p.alive) {
				p.alive = false;
				if (!this.attract) events.push({
					type: "gameover",
					stats: this.stats()
				});
				else this.reset({
					starter: this.weapons[0]?.id ?? "pulse",
					attract: true,
					mobile: this.mobile
				});
			}
			return events;
		}
		if (!this.coop && !p.alive) return events;
		if (this.coop && this.coopOver) return events;
		this.gridReady = false;
		p.time += dt;
		this.wave = this.stageN;
		p.comboT -= dt;
		if (p.comboT <= 0) p.combo = 0;
		p.novaFlash = Math.max(0, p.novaFlash - dt);
		if (p.alive && !p.dying) {
			p.iframes = Math.max(0, p.iframes - dt);
			p.shootT = Math.max(0, p.shootT - dt);
			p.heldT = Math.max(0, p.heldT - dt);
			if (p.heldT <= 0) p.held = "";
			p.hurtT = Math.max(0, p.hurtT - dt);
			p.dodgeT = Math.max(0, p.dodgeT - dt);
			p.dodgeCd = Math.max(0, p.dodgeCd - dt);
		}
		let mx = actions.mx;
		let my = actions.my;
		if (this.exitWalk > 0 && p.alive && !p.dying && !p.away) {
			this.exitWalk = Math.max(0, this.exitWalk - dt);
			const gx = -16;
			const gy = 158;
			const dx = gx - p.x;
			const dy = gy - p.y;
			const dist = Math.hypot(dx, dy) || 1;
			if (dist > 8) {
				const step = Math.min(dist, 150 * dt);
				p.x += dx / dist * step;
				p.y += dy / dist * step;
				p.vx = dx / dist * 150;
				p.vy = dy / dist * 150;
				p.animT += dt * 16;
			} else {
				p.vx = 0;
				p.vy = 0;
			}
			p.facing = Math.PI / 2;
			p.moveAng = Math.PI / 2;
		} else if (!this.ending && !this.arrival) {
			if (this.attract) {
				const ai = this.attractMove(dt);
				mx = ai.x;
				my = ai.y;
			}
			if (p.alive && !p.dying && !p.away && this.slot0in && this.steer(p, mx, my, dt, actions.dodge)) {
				this.shoveDodge(p, events);
				events.push({
					type: "sfx",
					name: "dash"
				});
				this.toss(p.x, p.y, 5, 190, 184, 160);
			}
		}
		if (!this.ending && !this.arrival) this.shoveCover(p, 16);
		this.stepRooms(events);
		if (p.alive && !p.dying && !p.away && p.dodgeT <= 0 && actions.mx === 0 && actions.my === 0) this.standingKit(p, dt);
		for (let i = 0; i < 4; i++) {
			this.skillCd[i] = Math.max(0, (this.skillCd[i] ?? 0) - dt);
			this.skillLeft[i] = Math.max(0, (this.skillLeft[i] ?? 0) - dt);
		}
		if (actions.skill) this.castSkill(this.coop ? 0 : 0, events);
		if (this.coop) for (const ally of this.allies) {
			if (!ally.connected || !ally.alive || ally.dying) continue;
			if (ally.away) {
				ally.vx = 0;
				ally.vy = 0;
				ally.cruise = 0;
				continue;
			}
			ally.iframes = Math.max(0, ally.iframes - dt);
			ally.shootT = Math.max(0, ally.shootT - dt);
			ally.heldT = Math.max(0, ally.heldT - dt);
			if (ally.heldT <= 0) ally.held = "";
			ally.hurtT = Math.max(0, ally.hurtT - dt);
			ally.dodgeT = Math.max(0, ally.dodgeT - dt);
			ally.dodgeCd = Math.max(0, ally.dodgeCd - dt);
			ally.popT = Math.max(0, ally.popT - dt);
			const dodge = ally.dodge;
			ally.dodge = false;
			if (this.steer(ally, ally.mx, ally.my, dt, dodge)) {
				this.shoveDodge(ally, events);
				events.push({
					type: "sfx",
					name: "dash"
				});
			}
			if (ally.dodgeT <= 0 && ally.mx === 0 && ally.my === 0) this.standingKit(ally, dt);
			if (ally.have) {
				const age = Math.min(1.1, Math.max(0, p.time - ally.rt));
				const tx = ally.rx + ally.rvx * age;
				const ty = ally.ry + ally.rvy * age;
				const dx = tx - ally.x;
				const dy = ty - ally.y;
				const d = Math.hypot(dx, dy);
				if (d > 640) {
					ally.x = tx;
					ally.y = ty;
				} else if (d > 10) {
					const step = Math.min(d, Math.max(160, d * 4) * dt);
					ally.x += dx / d * step;
					ally.y += dy / d * step;
				}
			}
			this.shoveCover(ally, 16);
			if (this.indoors) {
				const c = this.clampBox(ally.x, ally.y, 24);
				ally.x = c.x;
				ally.y = c.y;
			} else {
				const lim = this.edgeR(ally.x, ally.y) - 16 - 4;
				const ad = Math.hypot(ally.x, ally.y);
				if (ad > lim && ad > 0) {
					ally.x *= lim / ad;
					ally.y *= lim / ad;
				}
			}
			if (ally.skill) {
				ally.skill = false;
				this.castSkill(ally.slot, events);
			}
		}
		this.stepDirector(dt, events);
		this.stepGroans(dt, events);
		this.stepEnemies(dt, events);
		this.rebuildGrid();
		this.stepWeapons(dt, events);
		this.stepRear(dt, events);
		this.stylePop = Math.max(0, this.stylePop - dt);
		this.stepTurrets(dt, events);
		this.stepWells(dt);
		this.stepGlows(dt);
		this.stepBullets(dt, events);
		this.stirScenery(dt, true);
		this.stepGems(dt, events);
		this.stepDrops(events);
		this.stepParticles(dt);
		this.stepFloaters(dt);
		this.stepZone(dt, events);
		this.bannerT = Math.max(0, this.bannerT - dt);
		if (this.bannerT <= 0) this.banner = "";
		this.warnT = Math.max(0, this.warnT - dt);
		this.eclipseT = Math.max(0, this.eclipseT - dt);
		this.light = 0;
		if (this.biome === "night" && this.stageT >= 2.5 && !this.nightLatch) {
			this.nightLatch = true;
			this.advanceGround();
		}
		if (this.biome !== "night") this.nightLatch = false;
		this.groundMix = Math.min(1, this.groundMix + dt * .32);
		this.shake = Math.max(0, this.shake - dt * 18);
		this.punch = Math.max(0, this.punch - dt * 1.6);
		this.flash = Math.max(0, this.flash - dt * 1.7);
		this.flameT = Math.max(0, this.flameT - dt);
		this.stepScorches(dt);
		this.rush = Math.max(0, this.rush - dt);
		p.popT = Math.max(0, p.popT - dt);
		this.rumble = 0;
		if (!this.coop) {
			if (p.hp <= 0 && !p.dying) {
				p.hp = 0;
				p.dying = true;
				p.deadT = 1.2;
				p.vx = 0;
				p.vy = 0;
				this.burst(p.x, p.y, 24, 238, 238, 245, .7, 220);
				if (!this.attract) events.push({
					type: "sfx",
					name: "explode"
				});
			}
			return events;
		}
		this.tickDown(p, dt, events);
		for (const ally of this.allies) {
			if (!ally.connected) continue;
			this.tickDown(ally, dt, events);
		}
		if (!this.someoneUp() && !this.coopOver) {
			this.coopOver = true;
			events.push({
				type: "gameover",
				stats: this.stats()
			});
		}
		return events;
	},
	someoneUp() {
		if (this.slot0in && !this.player.away && (this.player.alive || this.player.dying)) return true;
		for (const ally of this.allies) if (ally.connected && !ally.away && (ally.alive || ally.dying)) return true;
		return false;
	},
	tickDown(body, dt, events) {
		if (body.hp <= 0 && body.alive && !body.dying) {
			body.hp = 0;
			body.dying = true;
			body.deadT = 1.05;
			body.vx = 0;
			body.vy = 0;
			this.burst(body.x, body.y, 16, 238, 238, 245, .55, 160);
			events.push({
				type: "sfx",
				name: "explode"
			});
		}
		if (!body.dying) return;
		const slotId = body === this.player ? 0 : body.slot ?? -1;
		if (slotId >= 0 && this.offers.has(slotId)) {
			this.offers.delete(slotId);
			events.push({
				type: "offerEnd",
				slot: slotId
			});
		}
		body.deadT -= dt;
		if (body.deadT > 0) return;
		body.dying = false;
		body.alive = false;
		body.hp = 0;
		body.away = true;
	},
	tryRevive(body) {
		const host = this.slot0in && this.player.alive && body !== this.player ? this.player : this.allies.find((a) => a.connected && a.alive);
		const anchor = body === this.player ? this.allies.find((a) => a.connected && a.alive) : host;
		if (!anchor) return;
		body.x = anchor.x + 28;
		body.y = anchor.y + 12;
		body.hp = Math.max(20, body.maxHp * .5);
		body.alive = true;
		body.dying = false;
		body.iframes = 1.5;
		body.vx = 0;
		body.vy = 0;
	},
	attractMove(dt) {
		this.aiT -= dt;
		if (this.aiT <= 0) {
			this.aiT = 1.4 + this.rng() * 1.6;
			const a = this.rng() * Math.PI * 2;
			this.aiTx = Math.cos(a);
			this.aiTy = Math.sin(a);
		}
		const near = this.nearest();
		if (near) {
			const dx = near.x - this.player.x;
			const dy = near.y - this.player.y;
			const d = Math.hypot(dx, dy) || 1;
			if (d < 90) return {
				x: -dx / d,
				y: -dy / d
			};
		}
		return {
			x: this.aiTx,
			y: this.aiTy
		};
	}
};
var STAGE_LOOP = [
	{
		biome: "day",
		name: {
			ru: "Улица",
			en: "Street"
		},
		wave: 16,
		boss: "titan",
		bossTitle: {
			ru: "Улица",
			en: "Street"
		},
		rule: "slow"
	},
	{
		biome: "day",
		name: {
			ru: "Улица",
			en: "Street"
		},
		wave: 22,
		boss: "hydra",
		bossTitle: {
			ru: "Погоня",
			en: "Chase"
		},
		rule: "fast"
	},
	{
		biome: "day",
		name: {
			ru: "Туннель",
			en: "Tunnel"
		},
		wave: 18,
		boss: "elite",
		bossTitle: {
			ru: "Заслон",
			en: "Block"
		},
		rule: "spit"
	},
	{
		biome: "day",
		name: {
			ru: "Поле",
			en: "Field"
		},
		wave: 18,
		boss: "titan",
		bossTitle: {
			ru: "Поле",
			en: "Field"
		},
		rule: "slow"
	},
	{
		biome: "day",
		name: {
			ru: "Бункер",
			en: "Bunker"
		},
		wave: 28,
		boss: "core",
		bossTitle: {
			ru: "Бункер",
			en: "Bunker"
		},
		rule: "hop"
	},
	{
		biome: "day",
		name: {
			ru: "Бункер",
			en: "Bunker"
		},
		wave: 44,
		boss: "howler",
		bossTitle: {
			ru: "Рёв",
			en: "Howl"
		},
		rule: "fat"
	},
	{
		biome: "day",
		name: {
			ru: "Медленные",
			en: "Slow"
		},
		wave: 36,
		boss: "titan",
		bossTitle: {
			ru: "Глыба",
			en: "Hulk"
		},
		rule: "slow"
	},
	{
		biome: "dusk",
		name: {
			ru: "Бегуны",
			en: "Runners"
		},
		wave: 40,
		boss: "hydra",
		bossTitle: {
			ru: "Рывок",
			en: "Rush"
		},
		rule: "fast"
	},
	{
		biome: "dusk",
		name: {
			ru: "Плевальщики",
			en: "Spitters"
		},
		wave: 36,
		boss: "core",
		bossTitle: {
			ru: "Рой",
			en: "Swarm"
		},
		rule: "spit"
	},
	{
		biome: "night",
		name: {
			ru: "Толстые",
			en: "Brutes"
		},
		wave: 32,
		boss: "howler",
		bossTitle: {
			ru: "Тень",
			en: "Shade"
		},
		rule: "fat"
	},
	{
		biome: "night",
		name: {
			ru: "Все сразу",
			en: "All of them"
		},
		wave: 44,
		boss: "elite",
		bossTitle: {
			ru: "Финал",
			en: "Final"
		},
		rule: "mix"
	}
];
function stageDef(n) {
	return STAGE_LOOP[Math.min(STAGE_LOOP.length, Math.max(1, n)) - 1];
}
function stageScale(n) {
	return 1 + Math.max(0, n - 1) * .2;
}
var BIOME_GROUND = {
	day: "#3a2e22",
	dusk: "#4a3424",
	night: "#141816",
	dawn: "#3e3428"
};
var directorMethods = {
	stepDirector(dt, events) {
		if (this.attract) {
			this.spawnAcc += dt;
			while (this.spawnAcc >= .7) {
				this.spawnAcc -= .7;
				if (this.aliveEnemies() >= 12) break;
				this.spawnEnemy(this.rng() < .7 ? "wisp" : "dart", false);
			}
			if (this.player.time >= this.nextApe) {
				let has = false;
				for (const e of this.enemies) if (e.alive && e.kind === "ape") has = true;
				if (!has) this.spawnEnemy("ape", false);
				this.nextApe += 48;
			}
			return;
		}
		if (this.bossRetry > 0) this.bossRetry = Math.max(0, this.bossRetry - dt);
		const def = stageDef(this.stageN);
		if (this.eclipseT <= 0) this.biome = def.biome;
		this.stageT += dt;
		if (this.arrival) {
			this.stepArrival(dt, events);
			return;
		}
		if (this.phase === "clear") {
			if (this.cleared) {
				if (Math.floor(this.stageT * 3) !== Math.floor((this.stageT - dt) * 3) && this.stageT < 2.4) {
					const q = this.pickAnchor() ?? this.player;
					this.ringBurst(q.x + (this.rng() - .5) * 360, q.y + (this.rng() - .5) * 260, 60 + this.rng() * 50);
					events.push({
						type: "sfx",
						name: "levelup"
					});
				}
				if (this.stageT >= 3.2) {
					this.frozen = true;
					events.push({
						type: "gameover",
						stats: this.stats()
					});
				}
				return;
			}
			this.phase = "wave";
			this.restT = 0;
			this.stageT = 0;
			this.spawnAcc = .62;
			this.banner = this.waveTitle(this.stageN);
			this.bannerT = 2.8;
		}
		if (this.phase === "warn") {
			if (this.bossRetry > 0) return;
			if (!this.beginFinal(events)) this.bossMissed();
			return;
		}
		if (this.phase === "boss") {
			if (!this.bossAlive) {
				if (this.stageN >= 11) {
					this.cleared = true;
					this.bossKills += 1;
					this.phase = "clear";
					this.stageT = 0;
					this.tele = null;
					this.banner = "ПОБЕДА";
					this.bannerT = 4;
					this.bossName = null;
				} else {
					this.bossName = null;
					this.nextWave(events);
				}
			}
			return;
		}
		this.nextHeart -= dt;
		if (this.nextHeart <= 0 && this.phase === "wave") {
			this.spawnHeart();
			this.nextHeart = 52 + this.rng() * 36;
		}
		this.nextMg -= dt;
		if (this.nextMg <= 0 && this.phase === "wave") {
			this.spawnMg(this.player.x, this.player.y);
			this.nextMg = 110 + this.rng() * 50;
		}
		this.nextPrize -= dt;
		if (this.nextPrize <= 0 && this.phase === "wave" && this.stageT > 8) {
			let hasPrize = false;
			for (const e of this.enemies) if (e.alive && e.prize) {
				hasPrize = true;
				break;
			}
			if (!hasPrize && this.waveSpawned < this.waveBudget - 2) this.spawnPrize();
			this.nextPrize = 24 + this.rng() * 16;
		}
		if (this.phase !== "wave") return;
		if (this.exitWalk > 0) return;
		this.stepObjective(dt, events);
		if (this.street) {
			const moving = Math.hypot(this.player.vx, this.player.vy) > 36;
			this.stillT = moving ? Math.max(0, this.stillT - dt * 2.2) : Math.min(2.4, this.stillT + dt);
		} else this.stillT = 0;
		if (!this.indoors && this.player.time >= this.nextApe) {
			let hasApe = false;
			for (const e of this.enemies) if (e.alive && e.kind === "ape") {
				hasApe = true;
				break;
			}
			if (!hasApe) {
				this.spawnEnemy("ape", false);
				events.push({
					type: "sfx",
					name: "ape"
				});
			}
			this.nextApe = this.player.time + 42 + this.rng() * 22;
		}
		if (this.waveSpawned >= this.waveBudget && this.fieldClear()) {
			for (const e of this.enemies) if (e.alive && e.bits === 1) e.alive = false;
			if (this.street) {
				if (this.stageN < 2) {
					this.startWave(2);
					return;
				}
				if (!this.ending) this.startGetaway();
				if (this.ending) this.stepGetaway(dt, events);
				else this.startWave(3);
				return;
			}
			if (this.tunnel) {
				this.holdSeal(dt);
				return;
			}
			if (this.indoors) {
				if (this.stageN < 6) {
					this.startWave(6);
					return;
				}
				this.holdDoor(dt, events);
				return;
			}
			if (this.stageN - 6 < 1) {
				this.nextWave(events);
				return;
			}
			if (this.bossRetry > 0) return;
			if (!(this.stageN >= 11 ? this.beginFinal(events) : this.beginStageBoss(events))) this.bossMissed();
			return;
		}
		const scaleN = this.fightN();
		const band = (scaleN - 1) % 5 + 1;
		const early = scaleN === 1 && this.stageT < 4;
		const opening = this.street && this.stageN <= 1 && this.stageT < 5;
		const bunker = this.indoors && !this.street && !this.tunnel;
		const packed = this.street ? this.stageN >= 2 : this.stageN >= 6;
		const rate = this.tunnel ? .42 : bunker ? this.stageN >= 6 ? .32 : .4 : this.indoors ? packed ? .7 : .95 : early ? .32 : band === 1 ? .46 : band === 2 ? .5 : band === 3 ? .42 : band === 4 ? .36 : .32;
		const burst = this.tunnel ? 2 : bunker ? 3 : this.indoors ? packed ? 2 : 1 : (early ? 1 : band === 1 ? 2 : band >= 4 ? 3 : 2) * 2;
		if (opening) this.spawnAcc = 0;
		else this.spawnAcc += dt;
		let alive = this.aliveEnemies();
		this.countSpawn = true;
		while (!opening && this.spawnAcc >= rate && this.waveSpawned < this.waveBudget) {
			this.spawnAcc -= rate;
			if (alive >= this.enemyCap) break;
			for (let i = 0; i < burst && this.waveSpawned < this.waveBudget; i++) if (this.spawnEnemy(this.pickKind(this.stageT), false)) alive++;
		}
		this.countSpawn = false;
	},
	fightN() {
		if (this.street || this.tunnel) return Math.max(1, this.street ? this.stageN : 1);
		if (this.indoors) return Math.max(1, this.stageN - 4);
		return Math.max(1, this.stageN - 6);
	},
	waveTitle(n) {
		if (n === 1) return "БЕГИ ИЗ ГОРОДА";
		if (n === 2) return "МАШИНА ЖДЁТ";
		if (n === 3) return "МАШИНА ВСТАЛА";
		if (n === 4) return "К БУНКЕРУ";
		if (n === 5) return "ОНИ В БУНКЕРЕ";
		if (n === 6) return "ЕЩЁ ИДУТ";
		return stageDef(n).name.ru.toUpperCase();
	},
	bossMissed() {
		this.phase = "wave";
		this.bossAlive = false;
		this.bossName = null;
		this.banner = "БОСС НЕ ВЫШЕЛ";
		this.bannerT = 2.2;
		this.bossRetry = 1.6;
	},
	storyLine() {
		if (this.arrival) return this.arrival.where === "field" ? this.arrival.stage === "inside" || this.arrival.stage === "door" ? "Заходишь в бункер" : this.arrival.stage === "out" ? "Выйди у бункера" : "Едешь к бункеру" : this.arrival.stage === "out" ? "Выйди из машины" : "Въезжаешь в туннель";
		if (this.ending) return this.ending.stage === "leave" || this.ending.stage === "board" ? "Уезжай из города" : "Сядь в машину";
		if (this.street) return "Пробейся к машине";
		if (this.tunnel) return this.bunkerWait ? "Завали выезд" : "Отбей туннель";
		if (this.indoors) return this.bunkerWait ? "К выходу, дверь чинят" : "Зачисти бункер";
		if (this.stageN === 4) return "Один раунд у бункера";
		if (this.stageN >= 7) return "Не пускай их к бункеру";
		return "";
	}
};
function mulberry(a) {
	let s = a >>> 0;
	return () => {
		s = s + 1831565813 >>> 0;
		let t = Math.imul(s ^ s >>> 15, 1 | s);
		t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
		return ((t ^ t >>> 14) >>> 0) / 4294967296;
	};
}
function hash$5(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
var SPEC = {
	hatch: {
		len: 90,
		wid: 44,
		hp: 140
	},
	sedan: {
		len: 106,
		wid: 46,
		hp: 150
	},
	suv: {
		len: 110,
		wid: 51,
		hp: 170
	},
	pickup: {
		len: 114,
		wid: 51,
		hp: 170
	},
	van: {
		len: 118,
		wid: 53,
		hp: 180
	},
	taxi: {
		len: 106,
		wid: 46,
		hp: 150
	},
	police: {
		len: 108,
		wid: 47,
		hp: 160
	},
	ambulance: {
		len: 126,
		wid: 55,
		hp: 190
	},
	truck: {
		len: 176,
		wid: 59,
		hp: 240
	},
	bus: {
		len: 204,
		wid: 61,
		hp: 260
	}
};
var PAINT = [
	"#c0453a",
	"#d4b13a",
	"#3b6ea8",
	"#4a8a58",
	"#d8d4c8",
	"#2b2f36",
	"#8f949c",
	"#a85a2a",
	"#6a4a8a",
	"#cfd8dc",
	"#e07a3a",
	"#7a2a32"
];
function isVehicle(t) {
	return t in SPEC;
}
function pickVehicle(r) {
	const x = r();
	if (x < .27) return "hatch";
	if (x < .55) return "sedan";
	if (x < .69) return "suv";
	if (x < .77) return "pickup";
	if (x < .85) return "van";
	if (x < .9) return "taxi";
	if (x < .935) return "police";
	if (x < .955) return "ambulance";
	if (x < .98) return "truck";
	return "bus";
}
function mkRoad(pts, w, main) {
	const cum = [0];
	for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
	return {
		pts,
		w,
		main,
		cum,
		len: cum[cum.length - 1]
	};
}
function roadAt(road, s) {
	const t = Math.max(0, Math.min(road.len, s));
	let i = 1;
	while (i < road.pts.length - 1 && road.cum[i] < t) i++;
	const a = road.pts[i - 1];
	const b = road.pts[i];
	const seg = road.cum[i] - road.cum[i - 1] || 1;
	const k = (t - road.cum[i - 1]) / seg;
	const dx = b[0] - a[0];
	const dy = b[1] - a[1];
	const d = Math.hypot(dx, dy) || 1;
	return {
		x: a[0] + dx * k,
		y: a[1] + dy * k,
		tx: dx / d,
		ty: dy / d
	};
}
function distToRoad(road, x, y) {
	let best = 1e9;
	for (let i = 1; i < road.pts.length; i++) {
		const a = road.pts[i - 1];
		const b = road.pts[i];
		const dx = b[0] - a[0];
		const dy = b[1] - a[1];
		const l2 = dx * dx + dy * dy || 1;
		const k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / l2));
		best = Math.min(best, Math.hypot(x - (a[0] + dx * k), y - (a[1] + dy * k)));
	}
	return best;
}
function bendRoad(r, cx, cy, th, reach, bend) {
	const tx = Math.cos(th);
	const ty = Math.sin(th);
	const nx = -ty;
	const ny = tx;
	const pts = [];
	let lat = 0;
	const steps = 6;
	for (let i = 0; i <= steps; i++) {
		const u = -reach + i / steps * reach * 2;
		lat += (r() - .5) * bend;
		lat *= .85;
		pts.push([cx + tx * u + nx * lat, cy + ty * u + ny * lat]);
	}
	return pts;
}
function carCircles(type, x, y, ang) {
	const sp = SPEC[type];
	const n = sp.len > 190 ? 4 : sp.len > 140 ? 3 : 2;
	const r = sp.wid * .36;
	const span = sp.len * .5 - r - 2;
	const out = [];
	for (let i = 0; i < n; i++) {
		const t = i / (n - 1) * 2 - 1;
		out.push({
			x: x + Math.cos(ang) * span * t,
			y: y + Math.sin(ang) * span * t,
			r
		});
	}
	return out;
}
function generateCity(seed, hw, hh, gen = 1) {
	const r = mulberry(seed * 7919 + 13);
	const props = [];
	const decals = [];
	const roads = [];
	const taken = [{
		x: 0,
		y: 0,
		r: 150
	}, {
		x: 0,
		y: 90,
		r: 90
	}];
	const lot = {
		x: 0,
		y: 0,
		r: 270
	};
	const inside = (x, y, m) => Math.abs(x) < hw - m && Math.abs(y) < hh - m;
	const side = r() < .5 ? -1 : 1;
	const mx = side * (190 + r() * 230);
	roads.push(mkRoad(bendRoad(r, mx, 0, Math.PI / 2, hh + 150, 36), 214 + r() * 40, true));
	const ys = [-(360 + r() * 330), 340 + r() * 340];
	for (const y of ys) roads.push(mkRoad(bendRoad(r, 0, y, 0, hw + 150, 28), 138 + r() * 36, false));
	if (r() < .6) roads.push(mkRoad(bendRoad(r, -side * (230 + r() * 280), 0, Math.PI / 2, hh + 150, 22), 92 + r() * 22, false));
	const crossings = [];
	for (let i = 0; i < roads.length; i++) for (let j = i + 1; j < roads.length; j++) {
		const A = roads[i];
		const B = roads[j];
		for (let s = 0; s < A.len; s += 14) {
			const p = roadAt(A, s);
			if (distToRoad(B, p.x, p.y) < 7 && inside(p.x, p.y, -20)) {
				if (!crossings.some((c) => Math.hypot(c.x - p.x, c.y - p.y) < 90)) crossings.push({
					x: p.x,
					y: p.y,
					r: Math.max(A.w, B.w) * .62,
					a: Math.atan2(p.ty, p.tx)
				});
				break;
			}
		}
	}
	const gates = [];
	roads.forEach((road, ri) => {
		for (const end of [0, 1]) {
			let s = end === 0 ? 0 : road.len;
			const step = end === 0 ? 6 : -6;
			for (let k = 0; k < road.len / 6; k++, s += step) {
				const c = roadAt(road, s);
				if (inside(c.x, c.y, 0)) {
					const nearV = Math.abs(Math.abs(c.y) - hh) < Math.abs(Math.abs(c.x) - hw);
					const sd = nearV ? c.y < 0 ? 0 : 1 : c.x < 0 ? 2 : 3;
					gates.push({
						x: nearV ? c.x : sd === 2 ? -hw : hw,
						y: nearV ? sd === 0 ? -hh : hh : c.y,
						w: road.w + 40,
						side: sd,
						exit: ri === 0 && end === 1,
						open: 0
					});
					break;
				}
			}
		}
	});
	const free = (x, y, rad, margin = 6) => {
		for (const c of taken) if (Math.hypot(c.x - x, c.y - y) < c.r + rad + margin) return false;
		return inside(x, y, 60 + rad);
	};
	let nid = 1;
	const add = (type, x, y, ang, o = {}, force = false) => {
		let solids = [];
		if (isVehicle(type)) solids = carCircles(type, x, y, ang);
		else if (type === "barrier") solids = [
			-1,
			0,
			1
		].map((k) => ({
			x: x + Math.cos(ang) * 17 * k,
			y: y + Math.sin(ang) * 17 * k,
			r: 10
		}));
		else if (type === "dumpster") solids = [-1, 1].map((k) => ({
			x: x + Math.cos(ang) * 11 * k,
			y: y + Math.sin(ang) * 11 * k,
			r: 14
		}));
		else if (type === "kiosk") solids = [{
			x,
			y,
			r: 22
		}];
		else if (type === "busstop") solids = [-1, 1].map((k) => ({
			x: x + Math.cos(ang) * 24 * k,
			y: y + Math.sin(ang) * 24 * k,
			r: 12
		}));
		if (!force) {
			for (const c of solids) if (!free(c.x, c.y, c.r, 4)) return null;
		}
		if (!force && solids.length === 0 && !free(x, y, 6, 2)) return null;
		const prop = {
			id: nid++,
			type,
			x,
			y,
			ang,
			seed: Math.floor(r() * 1e6),
			hue: Math.floor(r() * PAINT.length),
			dmg: 0,
			door: 0,
			trunk: false,
			hood: false,
			flat: false,
			lights: false,
			fire: false,
			solids,
			covers: [],
			...o
		};
		for (const c of solids) taken.push({ ...c });
		if (!isVehicle(type) && solids.length === 0) taken.push({
			x,
			y,
			r: type === "lamp" ? 6 : 8
		});
		props.push(prop);
		return prop;
	};
	/** Состояние машины: большинство целые, у остальных своя история. */
	const wear = (type) => {
		const q = r();
		const dmg = q < .5 ? r() * .18 : q < .78 ? .25 + r() * .3 : q < .93 ? .55 + r() * .3 : .9 + r() * .1;
		return {
			dmg,
			door: r() < .14 ? r() < .5 ? -1 : 1 : 0,
			trunk: r() < .07,
			hood: r() < .06,
			flat: r() < .12,
			lights: (type === "police" || type === "ambulance") && r() < .4,
			fire: dmg > .9 && r() < .18
		};
	};
	const main = roads[0];
	let getaway = -1;
	{
		const c = roadAt(main, 340);
		const lane = main.w * .375;
		const p = add("sedan", c.x - c.ty * lane, c.y + c.tx * lane, Math.atan2(c.ty, c.tx), {
			dmg: .03,
			hue: 0,
			role: "getaway",
			door: 0,
			flat: false,
			hood: false,
			trunk: false
		}, true);
		if (p) {
			getaway = props.length - 1;
			p.hue = 0;
		}
	}
	for (const g of gates) {
		const inward = g.side === 0 ? [0, 1] : g.side === 1 ? [0, -1] : g.side === 2 ? [1, 0] : [-1, 0];
		const along = [-inward[1], inward[0]];
		const n = g.exit ? 1 : 2;
		let placed = 0;
		for (let i = 0; i < n * 8 && placed < n; i++) {
			const dist = 70 + r() * 150;
			const off = (r() - .5) * (g.exit ? g.w * 1.7 : g.w * .95);
			if (g.exit && Math.abs(off) < g.w * .55) continue;
			const x = g.x + inward[0] * dist + along[0] * off;
			const y = g.y + inward[1] * dist + along[1] * off;
			const type = r() < .18 ? "truck" : pickVehicle(r);
			const p = add(type, x, y, Math.atan2(along[1], along[0]) + (r() - .5) * (g.exit ? .9 : 2.2), {
				...wear(type),
				dmg: .4 + r() * .6,
				door: r() < .4 ? r() < .5 ? -1 : 1 : 0
			});
			if (p) {
				placed++;
				if (p.dmg > .9 && r() < .4) p.fire = true;
			}
		}
	}
	for (const road of roads) for (const sd of [-1, 1]) {
		let s = 200 + r() * 160;
		while (s < road.len - 200) {
			const gap = 220 + r() * 260;
			s += gap;
			if (s > road.len - 220) break;
			const type = pickVehicle(r);
			const sp = SPEC[type];
			const c = roadAt(road, s);
			const nx = -c.ty;
			const ny = c.tx;
			let lat = sd * (road.w / 2 - sp.wid / 2 - 4 - r() * 14);
			let ang = Math.atan2(c.ty, c.tx) + (sd > 0 ? Math.PI : 0) + (r() - .5) * (r() < .2 ? .7 : .14);
			const q = r();
			if (q < .1) lat = sd * (road.w / 2 + sp.wid * .12 + r() * 14);
			if (q > .95) ang += (r() < .5 ? 1 : -1) * (.7 + r() * .5);
			if (add(type, c.x + nx * lat, c.y + ny * lat, ang, wear(type))) s += sp.len * .7;
		}
	}
	for (const road of roads) {
		const jams = road.main ? 1 : 0;
		for (let j = 0; j < jams; j++) {
			const lanes = road.main ? [
				-.375,
				-.125,
				.125,
				.375
			] : [-.25, .25];
			const s0 = 360 + r() * Math.max(100, road.len - 1e3);
			const jamLen = 160 + r() * 180;
			const lane = lanes[Math.floor(r() * lanes.length)];
			const dir = lane < 0 ? 1 : -1;
			let s = s0;
			while (s < s0 + jamLen) {
				s += 70 + r() * 110;
				if (r() < .12) continue;
				const type = pickVehicle(r);
				const sp = SPEC[type];
				const c = roadAt(road, s);
				const nx = -c.ty;
				const ny = c.tx;
				const lat = lane * road.w + (r() - .5) * 18;
				const ang = Math.atan2(c.ty, c.tx) + (dir < 0 ? Math.PI : 0) + (r() - .5) * (r() < .15 ? .9 : .12);
				add(type, c.x + nx * lat, c.y + ny * lat, ang, wear(type));
				s += sp.len * .35;
			}
		}
	}
	const crashes = 1;
	for (let k = 0; k < crashes; k++) {
		const road = roads[Math.floor(r() * roads.length)];
		const c = roadAt(road, 420 + r() * Math.max(100, road.len - 1e3));
		const base = Math.atan2(c.ty, c.tx);
		const n = 2;
		let placed = 0;
		for (let i = 0; i < 6 && placed < n; i++) {
			const type = r() < .22 ? "truck" : pickVehicle(r);
			const a = base + (r() - .5) * (placed === 0 ? .4 : 2.6);
			const ox = (r() - .5) * 120;
			const oy = (r() - .5) * road.w * .55;
			const p = add(type, c.x - c.ty * oy + c.tx * ox, c.y + c.tx * oy + c.ty * ox, a, {
				...wear(type),
				dmg: .45 + r() * .55,
				door: r() < .4 ? r() < .5 ? -1 : 1 : 0,
				hood: r() < .4
			});
			if (p) {
				placed++;
				if (p.dmg > .9 && r() < .5) p.fire = true;
			}
		}
		for (let i = 0; i < 2; i++) decals.push({
			kind: "skid",
			x: c.x - c.tx * (80 + i * 40),
			y: c.y - c.ty * (80 + i * 40) + (r() - .5) * 40,
			a: base + (r() - .5) * .3,
			len: 70 + r() * 40,
			seed: r() * 100
		});
	}
	{
		const road = roads[1 + Math.floor(r() * (roads.length - 1))];
		const c = roadAt(road, road.len * (.3 + r() * .4));
		const base = Math.atan2(c.ty, c.tx) + Math.PI / 2 + (r() - .5) * .5;
		const n = 3;
		for (let i = 0; i < n; i++) {
			const t = i / 2 * 2 - 1;
			const px = c.x + Math.cos(base) * t * road.w * .46 + (r() - .5) * 16;
			const py = c.y + Math.sin(base) * t * road.w * .46 + (r() - .5) * 16;
			if (r() < .7) add("barrier", px, py, base + Math.PI / 2 + (r() - .5) * .4);
		}
	}
	for (const road of roads) {
		if (!road.main) continue;
		for (const sd of [-1, 1]) {
			let s = 320;
			while (s < road.len - 320) {
				s += 640;
				const c = roadAt(road, s);
				add("lamp", c.x - c.ty * sd * (road.w / 2 + 26), c.y + c.tx * sd * (road.w / 2 + 26), sd > 0 ? Math.PI : 0, { dmg: 0 });
			}
		}
	}
	{
		const road = roads[0];
		let s = 520;
		let n = 0;
		while (s < road.len - 520 && n < 6) {
			s += 560;
			const c = roadAt(road, s);
			const sd = n % 2 === 0 ? 1 : -1;
			const x = c.x - c.ty * sd * (road.w / 2 + 30);
			const y = c.y + c.tx * sd * (road.w / 2 + 30);
			const q = n % 3;
			if (q === 0) add("bench", x, y, Math.atan2(c.ty, c.tx));
			else if (q === 1) add("bin", x, y, 0);
			else add("hydrant", x, y, 0);
			n++;
		}
	}
	let weeds = 0;
	for (let i = 0; i < 40 && weeds < 8; i++) {
		const x = (r() * 2 - 1) * (hw - 100);
		const y = (r() * 2 - 1) * (hh - 100);
		let nearRoad = false;
		for (const road of roads) if (distToRoad(road, x, y) < road.w / 2 + 40) nearRoad = true;
		if (nearRoad || Math.hypot(x, y) < 180) continue;
		add("weeds", x, y, r() * 6);
		weeds++;
	}
	for (let i = 0; i < 4; i++) {
		const a = r() * Math.PI * 2;
		const rad = 175 + r() * 90;
		const type = pickVehicle(r);
		if (type === "bus" || type === "truck") continue;
		add(type, Math.cos(a) * rad, Math.sin(a) * rad, a + Math.PI / 2 + (r() - .5) * .9, wear(type));
	}
	if (getaway >= 0) {
		const car = props[getaway];
		const lane = main.w * .375;
		const path = [];
		for (let s = 150; s < main.len; s += 16) {
			const c = roadAt(main, s);
			path.push([c.x - c.ty * lane, c.y + c.tx * lane]);
		}
		const near = (x, y, rad) => {
			for (const q of path) if (Math.hypot(q[0] - x, q[1] - y) < rad + 40) return true;
			return false;
		};
		const keep = props.filter((p) => p === car || !(p.solids.length ? p.solids.some((s) => near(s.x, s.y, s.r)) : near(p.x, p.y, 6)));
		props.length = 0;
		props.push(...keep);
		getaway = props.indexOf(car);
	}
	const blocks = [];
	const GAP = 20;
	const gapAt = (sd, t) => gates.some((g) => g.side === sd && Math.abs((sd < 2 ? g.x : g.y) - t) < g.w / 2 + 34);
	const row = (sd) => {
		const span = sd < 2 ? hw + 330 : hh + 20;
		const depth = 230 + r() * 50;
		let t = -span;
		while (t < span) {
			const w = 150 + r() * 120;
			const mid = t + w / 2;
			if (gapAt(sd, mid) || gapAt(sd, t) || gapAt(sd, t + w)) {
				t += 40;
				continue;
			}
			const h = 80 + r() * 160;
			const d = depth + (r() - .5) * 40;
			let x;
			let y;
			let bw;
			let bd;
			if (sd === 0) {
				bw = w;
				bd = d;
				x = mid;
				y = -hh - GAP - d / 2;
			} else if (sd === 1) {
				bw = w;
				bd = d;
				x = mid;
				y = hh + GAP + h + d / 2;
			} else {
				bw = d;
				bd = w;
				x = sd === 2 ? -hw - GAP - d / 2 : hw + GAP + d / 2;
				y = mid;
			}
			blocks.push({
				x,
				y,
				w: bw,
				d: bd,
				rot: 0,
				side: sd,
				h,
				seed: Math.floor(r() * 1e6),
				tone: Math.floor(r() * 6),
				roof: Math.floor(r() * 5)
			});
			t += w + (r() < .55 ? 0 : 6 + r() * 30);
		}
	};
	row(0);
	row(1);
	row(2);
	row(3);
	const walls = [];
	const wallLine = (x0, y0, x1, y1, sd) => {
		const len = Math.hypot(x1 - x0, y1 - y0);
		const ux = (x1 - x0) / len;
		const uy = (y1 - y0) / len;
		let t = 0;
		while (t < len - 1) {
			const l = Math.min(len - t, 60 + r() * 90);
			const mt = t + l / 2;
			const px = x0 + ux * mt;
			const py = y0 + uy * mt;
			if (!gates.find((q) => q.side === sd && Math.hypot(q.x - px, q.y - py) < q.w / 2 + l / 2 - 6)) walls.push({
				x0: x0 + ux * t,
				y0: y0 + uy * t,
				x1: x0 + ux * (t + l),
				y1: y0 + uy * (t + l),
				kind: Math.floor(r() * 4),
				seed: Math.floor(r() * 1e6)
			});
			t += l;
		}
	};
	wallLine(-hw, -hh, hw, -hh, 0);
	wallLine(-hw, hh, hw, hh, 1);
	wallLine(-hw, -hh, -hw, hh, 2);
	wallLine(hw, -hh, hw, hh, 3);
	return {
		seed,
		gen,
		roads,
		props,
		decals,
		blocks,
		crossings,
		lot,
		hw,
		hh,
		gates,
		walls,
		getaway,
		main: 0
	};
}
/** Твёрдые «покрытия» для мира: круги машин и баррикад. */
function citySolids(city) {
	const out = [];
	city.props.forEach((p, i) => {
		const hp = SPEC[p.type]?.hp ?? (p.type === "barrier" ? 400 : p.type === "dumpster" ? 120 : 90);
		for (const c of p.solids) out.push({
			x: c.x,
			y: c.y,
			r: c.r,
			hp,
			prop: i,
			ghost: isVehicle(p.type)
		});
	});
	return out;
}
var ASPHALT = "#3c3f45";
var CURB = "#b8b4a8";
var CH$1 = 512;
var chunks = /* @__PURE__ */ new Map();
var chunkOrder = [];
var CHUNK_CAP = 16;
var chunkGen = -1;
function strokeRoad(g, road, width, color) {
	g.strokeStyle = color;
	g.lineWidth = width;
	g.lineJoin = "round";
	g.lineCap = "round";
	g.beginPath();
	road.pts.forEach((p, i) => i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]));
	g.stroke();
}
function offsetLine(road, off, s0, s1, step = 18) {
	const out = [];
	for (let s = s0; s <= s1; s += step) {
		const c = roadAt(road, s);
		out.push([c.x - c.ty * off, c.y + c.tx * off]);
	}
	return out;
}
function nearCrossing(city, x, y, pad = 0) {
	for (const c of city.crossings) if (Math.hypot(c.x - x, c.y - y) < c.r + pad) return c;
	return null;
}
function paintChunk(city, cx, cy, s) {
	const pad = 40;
	const cv = document.createElement("canvas");
	cv.width = Math.ceil(592 * s);
	cv.height = Math.ceil(592 * s);
	const g = cv.getContext("2d");
	g.scale(s, s);
	g.translate(pad - cx * CH$1, pad - cy * CH$1);
	const x0 = cx * CH$1 - pad;
	const y0 = cy * CH$1 - pad;
	const x1 = x0 + CH$1 + 80;
	const y1 = y0 + CH$1 + 80;
	const inView = (x, y, r = 0) => x > x0 - r && x < x1 + r && y > y0 - r && y < y1 + r;
	const rr = mulberry(city.seed * 31 + cx * 7919 + cy * 104729);
	g.lineCap = "round";
	for (let i = 0; i < 16; i++) {
		let x = x0 + rr() * (x1 - x0);
		let y = y0 + rr() * (y1 - y0);
		let a = rr() * 6;
		g.strokeStyle = `rgba(36,34,30,${(.22 + rr() * .3).toFixed(3)})`;
		g.lineWidth = .9 + rr() * 1.2;
		g.beginPath();
		g.moveTo(x, y);
		const steps = 4 + Math.floor(rr() * 7);
		for (let k = 0; k < steps; k++) {
			a += (rr() - .5) * 1.1;
			x += Math.cos(a) * (10 + rr() * 22);
			y += Math.sin(a) * (10 + rr() * 22);
			g.lineTo(x, y);
		}
		g.stroke();
	}
	for (let i = 0; i < 26; i++) {
		const x = x0 + rr() * (x1 - x0);
		const y = y0 + rr() * (y1 - y0);
		const q = rr();
		g.save();
		g.translate(x, y);
		g.rotate(rr() * 3);
		if (q < .4) {
			g.fillStyle = rr() < .5 ? "rgba(30,28,24,0.12)" : "rgba(255,255,255,0.07)";
			g.beginPath();
			g.ellipse(0, 0, 10 + rr() * 34, 6 + rr() * 20, 0, 0, Math.PI * 2);
			g.fill();
		} else if (q < .55) {
			g.fillStyle = "rgba(90,70,40,0.16)";
			g.beginPath();
			g.ellipse(0, 0, 14 + rr() * 30, 8 + rr() * 16, 0, 0, Math.PI * 2);
			g.fill();
		} else if (q < .68) {
			const pr = 10 + rr() * 22;
			g.fillStyle = "rgba(40,56,70,0.55)";
			g.beginPath();
			g.ellipse(0, 0, pr, pr * .6, 0, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "rgba(170,200,220,0.32)";
			g.beginPath();
			g.ellipse(-pr * .25, -pr * .15, pr * .5, pr * .2, 0, 0, Math.PI * 2);
			g.fill();
		} else if (q < .84) {
			g.strokeStyle = "rgba(40,38,34,0.4)";
			g.lineWidth = 1.2;
			const sw = 24 + rr() * 30;
			const sh = 18 + rr() * 24;
			g.strokeRect(-sw / 2, -sh / 2, sw, sh);
			g.beginPath();
			g.moveTo(-sw / 2, -sh / 2);
			g.lineTo(sw * .1, sh * .1);
			g.lineTo(sw / 2, sh / 2);
			g.stroke();
		} else for (let k = 0; k < 7; k++) {
			g.fillStyle = k % 3 ? "rgba(70,68,62,0.5)" : "rgba(130,100,50,0.5)";
			g.fillRect((rr() - .5) * 24, (rr() - .5) * 16, 1.8 + rr() * 2, 1.6 + rr() * 1.6);
		}
		g.restore();
	}
	for (let i = 0; i < 6; i++) {
		const x = x0 + rr() * (x1 - x0);
		const y = y0 + rr() * (y1 - y0);
		g.strokeStyle = i % 2 ? "#5a8a3a" : "#7aa04a";
		g.lineWidth = 1.4;
		g.beginPath();
		for (let k = 0; k < 6; k++) {
			g.moveTo(x, y);
			g.lineTo(x + (k - 2.5) * 2.6, y - 4 - rr() * 5);
		}
		g.stroke();
	}
	for (const road of city.roads) {
		strokeRoad(g, road, road.w + 70, "rgba(120, 118, 108, 0.35)");
		strokeRoad(g, road, road.w + 14, CURB);
		strokeRoad(g, road, road.w + 6, "#6a6a64");
		strokeRoad(g, road, road.w, ASPHALT);
	}
	for (const road of city.roads) {
		const n = Math.floor(road.len / 120);
		for (let i = 0; i < n; i++) {
			const c = roadAt(road, (i + hash$5(i + road.len)) * 120);
			if (!inView(c.x, c.y, 80)) continue;
			const lat = (hash$5(i * 3 + road.len) - .5) * road.w * .8;
			const px = c.x - c.ty * lat;
			const py = c.y + c.tx * lat;
			const q = hash$5(i * 7 + road.w);
			g.save();
			g.translate(px, py);
			g.rotate(Math.atan2(c.ty, c.tx));
			if (q < .3) {
				g.fillStyle = hash$5(i) > .5 ? "rgba(20,22,26,0.28)" : "rgba(80,84,90,0.25)";
				g.fillRect(-18 - q * 40, -10, 36 + q * 80, 20 + q * 10);
			} else if (q < .55) {
				g.fillStyle = "rgba(14,14,16,0.4)";
				g.beginPath();
				g.ellipse(0, 0, 14 + q * 20, 9 + q * 10, 0, 0, Math.PI * 2);
				g.fill();
				g.strokeStyle = "rgba(160,160,150,0.3)";
				g.lineWidth = 1.6;
				g.stroke();
			} else if (q < .8) {
				g.fillStyle = "rgba(10,10,12,0.18)";
				g.beginPath();
				g.ellipse(0, 0, 30 + q * 24, 12 + q * 6, 0, 0, Math.PI * 2);
				g.fill();
			} else {
				g.strokeStyle = "rgba(10,10,12,0.5)";
				g.lineWidth = 1.5;
				g.beginPath();
				g.moveTo(-30, 0);
				for (let k = 1; k < 6; k++) g.lineTo(-30 + k * 12, (hash$5(i * 5 + k) - .5) * 16);
				g.stroke();
			}
			g.restore();
		}
		for (let s = 180; s < road.len; s += 330 + hash$5(s) * 120) {
			const c = roadAt(road, s);
			if (!inView(c.x, c.y, 20)) continue;
			const lat = (hash$5(s * 3) - .5) * road.w * .5;
			const mx = c.x - c.ty * lat;
			const my = c.y + c.tx * lat;
			g.fillStyle = "rgba(20,22,26,0.7)";
			g.beginPath();
			g.arc(mx, my, 11, 0, Math.PI * 2);
			g.fill();
			g.strokeStyle = "rgba(120,124,128,0.6)";
			g.lineWidth = 1.4;
			g.beginPath();
			g.arc(mx, my, 8, 0, Math.PI * 2);
			g.moveTo(mx - 8, my);
			g.lineTo(mx + 8, my);
			g.moveTo(mx, my - 8);
			g.lineTo(mx, my + 8);
			g.stroke();
		}
	}
	for (const road of city.roads) {
		const lanes = road.main ? [-.25, .25] : [];
		const dash = (off, yellow, dashed) => {
			g.strokeStyle = yellow ? "rgba(232,188,52,0.9)" : "rgba(236,234,224,0.85)";
			g.lineWidth = yellow ? 2.8 : 2.4;
			g.lineCap = "butt";
			for (let s = 0; s < road.len; s += dashed ? 64 : 40) {
				const c = roadAt(road, s);
				if (!inView(c.x, c.y, 70)) continue;
				if (nearCrossing(city, c.x, c.y, 8)) continue;
				if (hash$5(s * 1.7 + off * 9 + road.len) < .14) continue;
				g.globalAlpha = .3 + hash$5(s + off * 5) * .7;
				const seg = offsetLine(road, off, s, s + (dashed ? 30 : 40), 14);
				g.beginPath();
				seg.forEach((p, i) => i === 0 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]));
				g.stroke();
			}
			g.globalAlpha = 1;
		};
		if (road.main) {
			dash(-3, true, false);
			dash(3, true, false);
			for (const l of lanes) dash(l * road.w, false, true);
		} else dash(0, hash$5(road.w) > .5, true);
		for (const sd of [-1, 1]) dash(sd * (road.w / 2 - 6), false, false);
	}
	for (const cr of city.crossings) {
		if (!inView(cr.x, cr.y, cr.r + 60)) continue;
		for (const road of city.roads) {
			if (distToRoad(road, cr.x, cr.y) > 12) continue;
			for (const sd of [-1, 1]) for (let k = -4; k <= 4; k++) {
				if (hash$5(k * 7 + sd * 3 + cr.x) < .2) continue;
				let best = 0;
				let sFound = 0;
				for (let s = 0; s < road.len; s += 10) {
					const c = roadAt(road, s);
					const dd = Math.hypot(c.x - cr.x, c.y - cr.y);
					if (best === 0 || dd < best) {
						best = dd;
						sFound = s;
					}
				}
				const c = roadAt(road, sFound + sd * (cr.r + 28));
				const lat = k / 4 * road.w * .42;
				g.fillStyle = `rgba(236,232,220,${(.25 + hash$5(k + sd + cr.y) * .5).toFixed(3)})`;
				g.save();
				g.translate(c.x - c.ty * lat, c.y + c.tx * lat);
				g.rotate(Math.atan2(c.ty, c.tx));
				g.fillRect(-14, -5, 28, 10);
				g.restore();
			}
		}
	}
	for (const d of city.decals) {
		if (!inView(d.x, d.y, d.len + 30)) continue;
		g.save();
		g.translate(d.x, d.y);
		g.rotate(d.a);
		if (d.kind === "skid") {
			g.strokeStyle = "rgba(8,8,10,0.45)";
			g.lineWidth = 3.4;
			g.lineCap = "round";
			for (const off of [-9, 9]) {
				g.beginPath();
				g.moveTo(0, off);
				g.quadraticCurveTo(d.len * .5, off + d.seed % 7 - 3, d.len, off + d.seed * 3 % 11 - 5);
				g.stroke();
			}
		} else if (d.kind === "scorch") {
			g.fillStyle = "rgba(6,6,8,0.38)";
			g.beginPath();
			g.ellipse(0, 0, d.len, d.len * .62, 0, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "rgba(6,6,8,0.22)";
			g.beginPath();
			g.ellipse(d.len * .2, 0, d.len * 1.3, d.len * .85, 0, 0, Math.PI * 2);
			g.fill();
		} else if (d.kind === "glass") {
			g.fillStyle = "rgba(190,230,240,0.7)";
			g.fillRect(0, 0, d.len, d.len * .6);
		}
		g.restore();
	}
	g.lineCap = "round";
	for (const road of city.roads) for (let s = 0; s < road.len; s += 26) {
		if (hash$5(s * 1.3 + road.w) > .16) continue;
		const c = roadAt(road, s);
		if (!inView(c.x, c.y, 30)) continue;
		const lat = (hash$5(s * 2.1) > .5 ? 1 : -1) * (road.w / 2 + 1 + hash$5(s) * 3);
		const x = c.x - c.ty * lat;
		const y = c.y + c.tx * lat;
		g.strokeStyle = hash$5(s + 3) > .5 ? "#5a8a3a" : "#7aa04a";
		g.lineWidth = 1.5;
		g.beginPath();
		for (let k = 0; k < 4; k++) {
			g.moveTo(x, y);
			g.lineTo(x + (k - 1.5) * 2.4, y - 5 - hash$5(k + s) * 4);
		}
		g.stroke();
	}
	return cv;
}
/** Дороги и участки под ногами. Куски строятся один раз и дальше просто копируются. */
function paintCityGround(ctx, city, x0, y0, x1, y1, alpha, pxPerWorld, budget = 2) {
	if (chunkGen !== city.gen) {
		chunks.clear();
		chunkOrder.length = 0;
		chunkGen = city.gen;
	}
	const s = Math.max(.75, Math.min(1.6, Math.round(pxPerWorld * 4) / 4));
	const pad = 40;
	const cx0 = Math.floor(x0 / CH$1);
	const cx1 = Math.floor(x1 / CH$1);
	const cy0 = Math.floor(y0 / CH$1);
	const cy1 = Math.floor(y1 / CH$1);
	let built = 0;
	const first = chunks.size === 0;
	ctx.save();
	ctx.globalAlpha = alpha;
	for (let cy = cy0; cy <= cy1; cy++) for (let cx = cx0; cx <= cx1; cx++) {
		const key = `${cx},${cy}`;
		let ch = chunks.get(key);
		if (!ch || ch.s !== s) {
			if (built >= (first ? 9 : budget)) continue;
			ch = {
				cv: paintChunk(city, cx, cy, s),
				s
			};
			chunks.set(key, ch);
			chunkOrder.push(key);
			built++;
			while (chunkOrder.length > CHUNK_CAP) chunks.delete(chunkOrder.shift());
		}
		ctx.drawImage(ch.cv, cx * CH$1 - pad, cy * CH$1 - pad, 592, 592);
	}
	ctx.restore();
}
function hashSeed(s) {
	return hash$5(s * .0137);
}
var OUT$2 = "#1d252d";
function paintOf(p) {
	const type = p.type;
	if (type === "taxi") return "#e8b920";
	if (type === "police") return "#e8ecef";
	if (type === "ambulance") return "#f0f2f2";
	if (type === "bus") return [
		"#d8a02a",
		"#c0453a",
		"#3b6ea8",
		"#4a8a58"
	][p.hue % 4];
	if (type === "truck") return [
		"#d8d4c8",
		"#3b6ea8",
		"#c0453a",
		"#8f949c"
	][p.hue % 4];
	return PAINT[p.hue % PAINT.length];
}
function shadeHex(hex, k) {
	const n = parseInt(hex.slice(1), 16);
	return `rgb(${Math.max(0, Math.min(255, Math.round((n >> 16 & 255) * k)))},${Math.max(0, Math.min(255, Math.round((n >> 8 & 255) * k)))},${Math.max(0, Math.min(255, Math.round((n & 255) * k)))})`;
}
function drawVehicle(g, p, wreck) {
	const sp = SPEC[p.type];
	const L = sp.len;
	const W = sp.wid;
	const hl = L / 2;
	const hw = W / 2;
	const rnd = mulberry(p.seed);
	const burnt = wreck || p.dmg > .85;
	const base = burnt ? "#1c1c1e" : paintOf(p);
	const dmg = wreck ? 1 : p.dmg;
	g.fillStyle = "rgba(10,10,8,0.36)";
	g.beginPath();
	g.ellipse(3, 5, hl + 3, hw + 2, 0, 0, Math.PI * 2);
	g.fill();
	if (burnt) {
		g.fillStyle = "rgba(8,8,10,0.34)";
		g.beginPath();
		g.ellipse(2, 3, hl + 14, hw + 12, 0, 0, Math.PI * 2);
		g.fill();
	}
	const wheels = [
		[hl * .58, -hw + 1],
		[hl * .58, hw - 1],
		[-hl * .58, -hw + 1],
		[-hl * .58, hw - 1]
	];
	if (L > 140) wheels.push([-hl * .3, -hw + 1], [-hl * .3, hw - 1]);
	const missing = burnt ? -1 : p.flat ? Math.floor(rnd() * wheels.length) : -2;
	wheels.forEach(([wx, wy], i) => {
		const flat = i === missing;
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(wx - 8.4, wy - (flat ? 3.2 : 4.4), 16.8, flat ? 6.4 : 8.8, 2.4);
		g.fill();
		g.fillStyle = flat ? "#3c3c3e" : "#2a2c30";
		g.beginPath();
		g.roundRect(wx - 7, wy - (flat ? 2.2 : 3.4), 14, flat ? 4.4 : 6.8, 2);
		g.fill();
		if (burnt) {
			g.fillStyle = "#6a6a6c";
			g.fillRect(wx - 3, wy - 1, 6, 2);
		}
	});
	const gradient = g.createLinearGradient(0, -hw, 0, hw);
	gradient.addColorStop(0, burnt ? "#3a3a3d" : shadeHex(base, 1.18));
	gradient.addColorStop(.5, base);
	gradient.addColorStop(1, burnt ? "#101012" : shadeHex(base, .7));
	g.fillStyle = OUT$2;
	g.beginPath();
	g.roundRect(-hl - 1.6, -hw - 1.6, L + 3.2, W + 3.2, W * .3);
	g.fill();
	g.fillStyle = gradient;
	g.beginPath();
	g.roundRect(-hl, -hw, L, W, W * .28);
	g.fill();
	g.strokeStyle = "rgba(0,0,0,0.28)";
	g.lineWidth = 1.1;
	g.beginPath();
	g.moveTo(hl * .36, -hw + 3);
	g.lineTo(hl * .36, hw - 3);
	g.moveTo(-hl * .62, -hw + 3);
	g.lineTo(-hl * .62, hw - 3);
	g.stroke();
	g.fillStyle = "rgba(255,255,255,0.16)";
	g.beginPath();
	g.roundRect(hl * .4, -hw + 3, hl * .5, 4, 2);
	g.fill();
	const t = p.type;
	let cab0 = -hl * .3;
	let cab1 = hl * .22;
	if (t === "hatch") {
		cab0 = -hl * .46;
		cab1 = hl * .2;
	} else if (t === "suv") {
		cab0 = -hl * .5;
		cab1 = hl * .24;
	} else if (t === "pickup") {
		cab0 = hl * 0;
		cab1 = hl * .36;
	} else if (t === "van" || t === "ambulance") {
		cab0 = -hl * .62;
		cab1 = hl * .5;
	} else if (t === "truck") {
		cab0 = hl * .46;
		cab1 = hl * .92;
	} else if (t === "bus") {
		cab0 = -hl * .92;
		cab1 = hl * .84;
	}
	const roofCol = burnt ? "#232326" : shadeHex(base, 1.08);
	if (t === "truck") {
		g.fillStyle = burnt ? "#1a1a1c" : shadeHex(PAINT[(p.hue + 4) % PAINT.length], 1.1);
		g.beginPath();
		g.roundRect(-hl + 3, -hw + 3, L * .5, W - 6, 4);
		g.fill();
		g.strokeStyle = "rgba(0,0,0,0.3)";
		g.lineWidth = 1.2;
		g.beginPath();
		for (let x = -hl + 16; x < -hl + L * .5; x += 14) {
			g.moveTo(x, -hw + 4);
			g.lineTo(x, hw - 4);
		}
		g.stroke();
	}
	g.fillStyle = OUT$2;
	g.beginPath();
	g.roundRect(cab0 - 1.2, -hw + 3.2, cab1 - cab0 + 2.4, W - 6.4, 7);
	g.fill();
	g.fillStyle = roofCol;
	g.beginPath();
	g.roundRect(cab0, -hw + 4.4, cab1 - cab0, W - 8.8, 6);
	g.fill();
	if (!burnt) {
		g.fillStyle = dmg > .45 ? "#6e8794" : "#4f7a8e";
		if (t !== "bus" && t !== "van" && t !== "ambulance") {
			g.beginPath();
			g.moveTo(cab1 - 1, -hw + 6);
			g.lineTo(cab1 + 9, -hw + 9);
			g.lineTo(cab1 + 9, hw - 9);
			g.lineTo(cab1 - 1, hw - 6);
			g.closePath();
			g.fill();
			g.beginPath();
			g.moveTo(cab0 + 1, -hw + 6);
			g.lineTo(cab0 - 7, -hw + 9);
			g.lineTo(cab0 - 7, hw - 9);
			g.lineTo(cab0 + 1, hw - 6);
			g.closePath();
			g.fill();
		} else {
			g.beginPath();
			g.roundRect(cab1 - 4, -hw + 6, 10, W - 12, 3);
			g.fill();
		}
		g.fillStyle = "rgba(255,255,255,0.32)";
		g.beginPath();
		g.moveTo(cab1 + 1, -hw + 8);
		g.lineTo(cab1 + 6, -hw + 10);
		g.lineTo(cab1 + 6, -hw + 16);
		g.closePath();
		g.fill();
		if (dmg > .4) {
			g.strokeStyle = "rgba(220,240,246,0.8)";
			g.lineWidth = .9;
			const cx = cab1 + 4;
			const cy = (rnd() - .5) * (W - 22);
			g.beginPath();
			for (let k = 0; k < 7; k++) {
				const a = rnd() * Math.PI * 2;
				g.moveTo(cx, cy);
				g.lineTo(cx + Math.cos(a) * (4 + rnd() * 6), cy + Math.sin(a) * (4 + rnd() * 6));
			}
			g.stroke();
			g.fillStyle = "rgba(10,14,18,0.8)";
			g.beginPath();
			g.arc(cx, cy, 2.2, 0, Math.PI * 2);
			g.fill();
		}
	} else {
		g.fillStyle = "rgba(10,10,12,0.85)";
		g.beginPath();
		g.roundRect(cab1 - 1, -hw + 6, 9, W - 12, 3);
		g.roundRect(cab0 - 7, -hw + 6, 8, W - 12, 3);
		g.fill();
	}
	if (!burnt) {
		if (t === "taxi") {
			g.fillStyle = "#1d252d";
			for (let i = 0; i < 8; i++) if (i % 2 === 0) g.fillRect(-hl * .4 + i * 6, -hw + 1.6, 6, 3);
			g.fillStyle = "#f4efd8";
			g.fillRect(-4, -4, 12, 8);
			g.fillStyle = "#1d252d";
			g.fillRect(-2, -2, 8, 1.6);
		}
		if (t === "police") {
			g.fillStyle = "#2b3a8a";
			g.fillRect(-hl * .7, -hw + 2, L * .7, 3);
			g.fillRect(-hl * .7, hw - 5, L * .7, 3);
			g.fillStyle = "#c4483c";
			g.fillRect(-6, -hw + 8, 8, 6);
			g.fillStyle = "#4a7ab0";
			g.fillRect(-6, hw - 14, 8, 6);
		}
		if (t === "ambulance") {
			g.fillStyle = "#c4483c";
			g.fillRect(-hl * .7, -hw + 2, L * .7, 3);
			g.fillRect(-hl * .7, hw - 5, L * .7, 3);
			g.fillRect(-9, -3, 18, 6);
			g.fillRect(-3, -9, 6, 18);
		}
		if (t === "bus") {
			g.fillStyle = "rgba(0,0,0,0.22)";
			for (let i = 0; i < 5; i++) g.fillRect(-hl * .8 + i * 26, -4, 14, 8);
			g.fillStyle = "rgba(255,255,255,0.25)";
			g.fillRect(-hl * .92, -hw + 9, L * .9, 2);
		}
		if (t === "pickup") {
			g.fillStyle = "#26292d";
			g.beginPath();
			g.roundRect(-hl * .92, -hw + 4, hl * .86, W - 8, 3);
			g.fill();
			g.fillStyle = "rgba(255,255,255,0.1)";
			g.fillRect(-hl * .9, -hw + 5, hl * .82, 2);
			if (rnd() < .5) {
				g.fillStyle = "#8a6a40";
				g.fillRect(-hl * .7, -6, 16, 12);
				g.fillStyle = "#6a4c28";
				g.fillRect(-hl * .4, -3, 12, 9);
			}
		}
		if (t === "suv") {
			g.strokeStyle = "rgba(0,0,0,0.5)";
			g.lineWidth = 1.2;
			g.beginPath();
			g.moveTo(cab0 + 4, -hw + 6);
			g.lineTo(cab1 - 6, -hw + 6);
			g.moveTo(cab0 + 4, hw - 6);
			g.lineTo(cab1 - 6, hw - 6);
			g.stroke();
		}
		g.fillStyle = dmg > .5 && rnd() < .6 ? "#4a4a4a" : "#fff2b8";
		g.fillRect(hl - 5, -hw + 3, 4.4, 6);
		g.fillStyle = dmg > .5 && rnd() < .6 ? "#4a4a4a" : "#fff2b8";
		g.fillRect(hl - 5, hw - 9, 4.4, 6);
		g.fillStyle = "#c4483c";
		g.fillRect(-hl + .6, -hw + 3, 3.6, 6);
		g.fillRect(-hl + .6, hw - 9, 3.6, 6);
	}
	if (p.door !== 0 && !burnt) {
		const sd = p.door;
		g.save();
		g.translate(cab1 - 8, sd * (hw - 1));
		g.rotate(sd * 1.1);
		g.fillStyle = OUT$2;
		g.fillRect(-1.2, sd < 0 ? -1.2 : -1.2, 26, 5.4);
		g.fillStyle = burnt ? "#2a2a2c" : base;
		g.fillRect(0, 0, 24, 3);
		g.fillStyle = "#4f7a8e";
		g.fillRect(4, .4, 14, 2);
		g.restore();
	}
	if (p.hood && !burnt) {
		g.fillStyle = "rgba(10,10,12,0.5)";
		g.beginPath();
		g.roundRect(hl * .38, -hw + 4, hl * .52, W - 8, 4);
		g.fill();
		g.fillStyle = base;
		g.beginPath();
		g.moveTo(hl * .9, -hw + 5);
		g.lineTo(hl * 1.18, -hw - 6);
		g.lineTo(hl * 1.18, hw + 6);
		g.lineTo(hl * .9, hw - 5);
		g.closePath();
		g.fill();
		g.strokeStyle = OUT$2;
		g.lineWidth = 1.4;
		g.stroke();
	}
	if (p.trunk && !burnt) {
		g.fillStyle = "rgba(10,10,12,0.55)";
		g.beginPath();
		g.roundRect(-hl + 3, -hw + 5, hl * .3, W - 10, 3);
		g.fill();
		g.fillStyle = base;
		g.beginPath();
		g.moveTo(-hl + 3, -hw + 6);
		g.lineTo(-hl - 15, -hw - 3);
		g.lineTo(-hl - 15, hw + 3);
		g.lineTo(-hl + 3, hw - 6);
		g.closePath();
		g.fill();
		g.strokeStyle = OUT$2;
		g.lineWidth = 1.4;
		g.stroke();
	}
	const dents = Math.floor(dmg * 6);
	for (let i = 0; i < dents; i++) {
		const dx = (rnd() - .5) * (L - 20);
		const dy = (rnd() - .5) * (W - 10);
		g.fillStyle = "rgba(0,0,0,0.2)";
		g.beginPath();
		g.ellipse(dx, dy, 5 + rnd() * 9, 3 + rnd() * 5, rnd() * 3, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "rgba(255,255,255,0.1)";
		g.beginPath();
		g.ellipse(dx - 1.5, dy - 1.2, 3 + rnd() * 5, 1.4 + rnd() * 2, rnd() * 3, 0, Math.PI * 2);
		g.fill();
	}
	if (dmg > .3 || burnt) {
		g.strokeStyle = burnt ? "rgba(150,70,24,0.7)" : "rgba(190,200,210,0.45)";
		g.lineWidth = 1.1;
		g.beginPath();
		for (let i = 0; i < 3 + dents; i++) {
			const sx = (rnd() - .5) * (L - 24);
			const sy = (rnd() - .5) * (W - 12);
			g.moveTo(sx, sy);
			g.lineTo(sx + 6 + rnd() * 12, sy + (rnd() - .5) * 8);
		}
		g.stroke();
	}
	if (dmg > .55 && !burnt) {
		g.fillStyle = "rgba(140,70,28,0.55)";
		for (let i = 0; i < 4; i++) {
			g.beginPath();
			g.ellipse((rnd() - .5) * (L - 20), (rnd() - .5) * (W - 10), 3 + rnd() * 6, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
			g.fill();
		}
	}
	if (burnt) {
		g.fillStyle = "rgba(160,74,24,0.5)";
		for (let i = 0; i < 6; i++) {
			g.beginPath();
			g.ellipse((rnd() - .5) * (L - 16), (rnd() - .5) * (W - 8), 4 + rnd() * 8, 2 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
			g.fill();
		}
	}
	g.fillStyle = `rgba(160,140,100,${(.08 + (1 - Math.min(1, dmg)) * .1).toFixed(3)})`;
	g.beginPath();
	g.roundRect(cab0, -hw + 4.4, cab1 - cab0, W - 8.8, 6);
	g.fill();
	g.fillStyle = "rgba(150,110,40,0.7)";
	for (let i = 0; i < 4; i++) {
		g.beginPath();
		g.ellipse(cab0 + rnd() * (cab1 - cab0), (rnd() - .5) * (W - 14), 2.4, 1.2, rnd() * 3, 0, Math.PI * 2);
		g.fill();
	}
}
function drawSmall(g, p, wreck) {
	const rnd = mulberry(p.seed);
	const t = p.type;
	g.lineJoin = "round";
	const shadow = (rx, ry, ox = 2, oy = 3) => {
		g.fillStyle = "rgba(10,10,8,0.32)";
		g.beginPath();
		g.ellipse(ox, oy, rx, ry, 0, 0, Math.PI * 2);
		g.fill();
	};
	if (t === "barrier") {
		shadow(30, 11);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-30, -10.5, 60, 21, 3);
		g.fill();
		g.fillStyle = "#b9b6ac";
		g.beginPath();
		g.roundRect(-28.6, -9.2, 57.2, 18.4, 2.4);
		g.fill();
		g.fillStyle = "#d6d3c8";
		g.fillRect(-26, -7.6, 52, 5);
		g.fillStyle = "#e8b920";
		for (let i = 0; i < 4; i++) g.fillRect(-24 + i * 13, 3, 6, 4);
		if (hashSeed(p.seed) > .5) {
			g.strokeStyle = "rgba(40,38,34,0.6)";
			g.lineWidth = 1.2;
			g.beginPath();
			g.moveTo(-6, -9);
			g.lineTo(-2, 0);
			g.lineTo(-8, 9);
			g.stroke();
		}
	} else if (t === "sawhorse") {
		shadow(20, 8);
		g.strokeStyle = OUT$2;
		g.lineWidth = 8;
		g.beginPath();
		g.moveTo(-18, 0);
		g.lineTo(18, 0);
		g.stroke();
		g.strokeStyle = "#e8e4d8";
		g.lineWidth = 5.4;
		g.beginPath();
		g.moveTo(-18, 0);
		g.lineTo(18, 0);
		g.stroke();
		g.strokeStyle = "#c4483c";
		g.lineWidth = 5.4;
		g.setLineDash([5, 5]);
		g.beginPath();
		g.moveTo(-18, 0);
		g.lineTo(18, 0);
		g.stroke();
		g.setLineDash([]);
		g.strokeStyle = OUT$2;
		g.lineWidth = 2.4;
		g.beginPath();
		g.moveTo(-14, -8);
		g.lineTo(-14, 8);
		g.moveTo(14, -8);
		g.lineTo(14, 8);
		g.stroke();
	} else if (t === "cone") {
		const down = p.door === 1;
		shadow(6, 3.4, 1.4, 2.4);
		g.fillStyle = OUT$2;
		g.beginPath();
		if (down) g.ellipse(0, 0, 9, 5.4, .3, 0, Math.PI * 2);
		else g.arc(0, 0, 6.4, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#e8742a";
		g.beginPath();
		if (down) g.ellipse(0, 0, 7.6, 4.2, .3, 0, Math.PI * 2);
		else g.arc(0, 0, 5, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#f4efd8";
		g.beginPath();
		if (down) g.ellipse(-1, 0, 2.6, 4, .3, 0, Math.PI * 2);
		else g.arc(0, 0, 2.6, 0, Math.PI * 2);
		g.fill();
	} else if (t === "dumpster") {
		shadow(30, 17, 3, 4);
		const col = [
			"#3f7a4a",
			"#3b6ea8",
			"#6a6a6e"
		][p.hue % 3];
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-27, -16, 54, 32, 3);
		g.fill();
		g.fillStyle = shadeHex(col, .8);
		g.beginPath();
		g.roundRect(-25.6, -14.6, 51.2, 29.2, 2);
		g.fill();
		if (p.door === 1) {
			g.fillStyle = "#26231e";
			g.fillRect(-23, -12, 46, 24);
			for (let i = 0; i < 10; i++) {
				g.fillStyle = [
					"#d8d2c4",
					"#6a8a48",
					"#c4483c",
					"#8a6a40"
				][i % 4];
				g.beginPath();
				g.ellipse(-18 + rnd() * 36, -9 + rnd() * 18, 3 + rnd() * 4, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
				g.fill();
			}
			g.fillStyle = col;
			g.save();
			g.translate(-25, -14);
			g.rotate(-.5);
			g.fillRect(0, -3, 22, 4);
			g.restore();
		} else {
			g.fillStyle = col;
			g.beginPath();
			g.roundRect(-24, -13, 48, 26, 2);
			g.fill();
			g.fillStyle = "rgba(255,255,255,0.2)";
			g.fillRect(-22, -11, 44, 3);
			g.strokeStyle = "rgba(0,0,0,0.3)";
			g.lineWidth = 1.2;
			g.beginPath();
			g.moveTo(0, -13);
			g.lineTo(0, 13);
			g.stroke();
		}
	} else if (t === "lamp") {
		const broken = p.dmg > .4;
		shadow(5, 2.6, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.arc(0, 0, 5.4, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#5a636a";
		g.beginPath();
		g.arc(0, 0, 3.6, 0, Math.PI * 2);
		g.fill();
		g.strokeStyle = "rgba(10,10,8,0.3)";
		g.lineWidth = 3.4;
		g.beginPath();
		g.moveTo(0, 0);
		g.lineTo(34, 8);
		g.stroke();
		g.fillStyle = "rgba(10,10,8,0.3)";
		g.beginPath();
		g.ellipse(36, 9, 7, 3.4, .2, 0, Math.PI * 2);
		g.fill();
		g.strokeStyle = OUT$2;
		g.lineWidth = 4.2;
		g.beginPath();
		g.moveTo(0, -2);
		g.lineTo(0, -34);
		g.stroke();
		g.strokeStyle = "#7c868e";
		g.lineWidth = 2.4;
		g.beginPath();
		g.moveTo(0, -2);
		g.lineTo(0, -34);
		g.stroke();
		g.strokeStyle = OUT$2;
		g.lineWidth = 4;
		g.beginPath();
		g.moveTo(0, -34);
		g.lineTo(broken ? 7 : 14, broken ? -30 : -37);
		g.stroke();
		g.fillStyle = OUT$2;
		g.beginPath();
		g.ellipse(broken ? 9 : 17, broken ? -29 : -37, 7.4, 4.2, 0, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = broken ? "#3a3a3c" : "#e8e4d8";
		g.beginPath();
		g.ellipse(broken ? 9 : 17, broken ? -29 : -37, 5.6, 2.8, 0, 0, Math.PI * 2);
		g.fill();
	} else if (t === "hydrant") {
		shadow(7, 4, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.arc(0, 0, 7.6, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#c4483c";
		g.beginPath();
		g.arc(0, 0, 6, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#e0a0a0";
		g.beginPath();
		g.arc(-1.6, -1.6, 2, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#8a2a24";
		g.fillRect(-9, -2, 18, 4);
	} else if (t === "bin") {
		shadow(9, 5, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.arc(0, 0, 8.6, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#4a5560";
		g.beginPath();
		g.arc(0, 0, 7, 0, Math.PI * 2);
		g.fill();
		g.fillStyle = "#1c2024";
		g.beginPath();
		g.arc(0, 0, 4.8, 0, Math.PI * 2);
		g.fill();
		if (p.door === 1) for (let i = 0; i < 5; i++) {
			g.fillStyle = [
				"#d8d2c4",
				"#c4483c",
				"#6a8a48"
			][i % 3];
			g.beginPath();
			g.ellipse((rnd() - .5) * 24, (rnd() - .5) * 20, 2.6, 1.8, rnd() * 3, 0, Math.PI * 2);
			g.fill();
		}
	} else if (t === "bench") {
		shadow(26, 9, 2, 4);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-24, -8, 48, 16, 3);
		g.fill();
		g.fillStyle = "#8a6038";
		for (let i = 0; i < 4; i++) g.fillRect(-22, -7 + i * 3.6, 44, 3);
		g.fillStyle = "#5a4a38";
		g.fillRect(-22, -8, 3, 16);
		g.fillRect(19, -8, 3, 16);
	} else if (t === "kiosk") {
		shadow(26, 20, 3, 4);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-24, -19, 48, 38, 3);
		g.fill();
		g.fillStyle = [
			"#c9a24a",
			"#5a8a6a",
			"#a8484a"
		][p.hue % 3];
		g.beginPath();
		g.roundRect(-22.6, -17.6, 45.2, 35.2, 2);
		g.fill();
		for (let i = 0; i < 6; i++) {
			g.fillStyle = i % 2 ? "#f4efd8" : "#c4483c";
			g.fillRect(-22 + i * 7.4, -17, 7.4, 12);
		}
		g.fillStyle = "#1c2024";
		g.fillRect(-14, -3, 28, 12);
		g.fillStyle = "rgba(255,255,255,0.18)";
		g.fillRect(-14, -3, 28, 3);
	} else if (t === "cart") {
		shadow(15, 8, 2, 3);
		g.strokeStyle = "#aab4ba";
		g.lineWidth = 1.4;
		g.beginPath();
		g.roundRect(-13, -8, 26, 16, 2);
		for (let i = -2; i <= 2; i++) {
			g.moveTo(i * 5, -8);
			g.lineTo(i * 5, 8);
		}
		g.moveTo(-13, 0);
		g.lineTo(13, 0);
		g.moveTo(13, -8);
		g.lineTo(21, -10);
		g.stroke();
		g.fillStyle = OUT$2;
		for (const [wx, wy] of [
			[-11, -8],
			[11, -8],
			[-11, 8],
			[11, 8]
		]) {
			g.beginPath();
			g.arc(wx, wy, 1.8, 0, Math.PI * 2);
			g.fill();
		}
	} else if (t === "tires") {
		shadow(15, 9, 2, 3);
		for (let i = 0; i < 3; i++) {
			const tx = (i - 1) * 10 + (rnd() - .5) * 4;
			const ty = (rnd() - .5) * 6;
			g.fillStyle = OUT$2;
			g.beginPath();
			g.arc(tx, ty, 9, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "#2a2c30";
			g.beginPath();
			g.arc(tx, ty, 7.6, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "#6a6a6e";
			g.beginPath();
			g.arc(tx, ty, 3.2, 0, Math.PI * 2);
			g.fill();
		}
	} else if (t === "crate") {
		shadow(12, 9, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-11, -9, 22, 18, 2);
		g.fill();
		g.fillStyle = "#a47a44";
		g.beginPath();
		g.roundRect(-9.6, -7.6, 19.2, 15.2, 1.4);
		g.fill();
		g.strokeStyle = "#6a4c28";
		g.lineWidth = 1.4;
		g.beginPath();
		g.moveTo(-9, -7);
		g.lineTo(9, 7);
		g.moveTo(9, -7);
		g.lineTo(-9, 7);
		g.stroke();
	} else if (t === "debris") {
		for (let i = 0; i < 9; i++) {
			g.fillStyle = [
				"#6a6a64",
				"#8a8982",
				"#5a5650",
				"#7a5a38",
				"#b0aea4"
			][i % 5];
			g.beginPath();
			g.ellipse((rnd() - .5) * 34, (rnd() - .5) * 22, 2 + rnd() * 6, 1.6 + rnd() * 4, rnd() * 3, 0, Math.PI * 2);
			g.fill();
		}
		g.fillStyle = "rgba(240,236,220,0.8)";
		for (let i = 0; i < 4; i++) g.fillRect((rnd() - .5) * 30, (rnd() - .5) * 20, 5, 3.4);
	} else if (t === "stopsign") {
		const bent = p.dmg > .4;
		shadow(5, 2.6, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.arc(0, 0, 3.6, 0, Math.PI * 2);
		g.fill();
		g.strokeStyle = "#7c868e";
		g.lineWidth = 2.4;
		g.beginPath();
		g.moveTo(0, 0);
		g.lineTo(bent ? 8 : 0, -26);
		g.stroke();
		g.fillStyle = OUT$2;
		g.beginPath();
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2 + Math.PI / 8;
			const px = (bent ? 8 : 0) + Math.cos(a) * 10;
			const py = -30 + Math.sin(a) * 10;
			if (i === 0) g.moveTo(px, py);
			else g.lineTo(px, py);
		}
		g.fill();
		g.fillStyle = "#c4483c";
		g.beginPath();
		for (let i = 0; i < 8; i++) {
			const a = i / 8 * Math.PI * 2 + Math.PI / 8;
			const px = (bent ? 8 : 0) + Math.cos(a) * 8.2;
			const py = -30 + Math.sin(a) * 8.2;
			if (i === 0) g.moveTo(px, py);
			else g.lineTo(px, py);
		}
		g.fill();
		g.fillStyle = "#f4efd8";
		g.fillRect((bent ? 8 : 0) - 5, -32, 10, 3);
	} else if (t === "mailbox") {
		shadow(8, 5, 2, 3);
		g.fillStyle = OUT$2;
		g.beginPath();
		g.roundRect(-7, -6, 14, 12, 3);
		g.fill();
		g.fillStyle = "#3b6ea8";
		g.beginPath();
		g.roundRect(-5.6, -4.6, 11.2, 9.2, 2.4);
		g.fill();
		g.fillStyle = "rgba(255,255,255,0.3)";
		g.fillRect(-4, -4, 8, 2);
	} else if (t === "busstop") {
		shadow(34, 14, 3, 4);
		g.strokeStyle = OUT$2;
		g.lineWidth = 3;
		g.strokeRect(-30, -11, 60, 22);
		g.fillStyle = "rgba(150,200,216,0.3)";
		g.fillRect(-30, -11, 60, 22);
		g.fillStyle = "#5a6670";
		g.fillRect(-30, -11, 3, 22);
		g.fillRect(27, -11, 3, 22);
		g.fillStyle = "#8a6038";
		g.fillRect(-18, 3, 36, 5);
		g.fillStyle = "#e8b920";
		g.fillRect(-26, -9, 14, 5);
		g.fillStyle = "rgba(255,255,255,0.4)";
		g.fillRect(-4, -9, 30, 2);
		g.strokeStyle = "rgba(220,240,246,0.8)";
		g.lineWidth = 1;
		g.beginPath();
		g.moveTo(8, -6);
		g.lineTo(14, 2);
		g.lineTo(6, 8);
		g.moveTo(14, 2);
		g.lineTo(22, 6);
		g.stroke();
	} else if (t === "fence") {
		const len = 90 + p.seed % 80;
		const n = Math.max(3, Math.round(len / 26));
		const sag = hashSeed(p.seed) > .55 ? 1 + Math.floor(rnd() * (n - 2)) : -1;
		g.strokeStyle = "rgba(10,10,8,0.28)";
		g.lineWidth = 3;
		g.beginPath();
		g.moveTo(-len / 2 + 2, 4);
		g.lineTo(len / 2 + 2, 4);
		g.stroke();
		for (let i = 0; i < n; i++) {
			const x0 = -len / 2 + i / n * len;
			const x1 = -len / 2 + (i + 1) / n * len;
			const down = i === sag;
			g.strokeStyle = "rgba(170,180,188,0.75)";
			g.lineWidth = .9;
			g.beginPath();
			for (let k = 0; k <= 6; k++) {
				const xx = x0 + (x1 - x0) * k / 6;
				const yy = down ? 6 + (k % 2 ? 3 : -2) + rnd() * 3 : k % 2 ? -3 : 3;
				if (k === 0) g.moveTo(xx, yy);
				else g.lineTo(xx, yy);
			}
			g.stroke();
		}
		for (let i = 0; i <= n; i++) {
			const x = -len / 2 + i / n * len;
			const lean = i === sag || i === sag + 1 ? .5 : 0;
			g.fillStyle = OUT$2;
			g.fillRect(x - 2.2, -6, 4.4, 12 + lean * 4);
			g.fillStyle = "#7c868e";
			g.fillRect(x - 1.2, -5, 2.4, 10);
		}
	} else if (t === "rubble") {
		shadow(44, 24, 4, 5);
		const tones = [
			"#6a6a64",
			"#8a8982",
			"#5a5650",
			"#7a5a38",
			"#a09e94",
			"#4a4a46"
		];
		for (let i = 0; i < 18; i++) {
			const cx = (rnd() - .5) * 84 * (1 - i / 18 * .5);
			const cy = (rnd() - .5) * 44 * (1 - i / 18 * .5);
			const sz = 5 + rnd() * 9;
			g.save();
			g.translate(cx, cy);
			g.rotate(rnd() * 6);
			g.fillStyle = OUT$2;
			g.fillRect(-sz - 1, -sz * .7 - 1, sz * 2 + 2, sz * 1.4 + 2);
			g.fillStyle = tones[i % tones.length];
			g.fillRect(-sz, -sz * .7, sz * 2, sz * 1.4);
			g.fillStyle = "rgba(255,255,255,0.14)";
			g.fillRect(-sz, -sz * .7, sz * 2, 2.4);
			g.restore();
		}
		g.strokeStyle = "#9a5a30";
		g.lineWidth = 1.6;
		g.beginPath();
		for (let i = 0; i < 4; i++) {
			const rx = (rnd() - .5) * 60;
			const ry = (rnd() - .5) * 26;
			g.moveTo(rx, ry);
			g.lineTo(rx + (rnd() - .5) * 34, ry + (rnd() - .5) * 24);
		}
		g.stroke();
	} else if (t === "weeds") {
		for (let i = 0; i < 11; i++) {
			const cx = (rnd() - .5) * 50;
			const cy = (rnd() - .5) * 30;
			const rr = 7 + rnd() * 9;
			g.fillStyle = "rgba(10,18,8,0.28)";
			g.beginPath();
			g.arc(cx + 2, cy + 3, rr, 0, Math.PI * 2);
			g.fill();
		}
		for (let i = 0; i < 11; i++) {
			const cx = (rnd() - .5) * 50;
			const cy = (rnd() - .5) * 30;
			const rr = 7 + rnd() * 9;
			g.fillStyle = "#1f4a22";
			g.beginPath();
			g.arc(cx, cy, rr + 1.4, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = [
				"#3a7a34",
				"#4a8a3a",
				"#5a9a40"
			][i % 3];
			g.beginPath();
			g.arc(cx, cy, rr, 0, Math.PI * 2);
			g.fill();
			g.fillStyle = "rgba(170,220,110,0.5)";
			g.beginPath();
			g.arc(cx - rr * .3, cy - rr * .3, rr * .5, 0, Math.PI * 2);
			g.fill();
		}
		for (let i = 0; i < 5; i++) {
			g.fillStyle = [
				"#fff6fa",
				"#ffd86a",
				"#ffc2d8"
			][i % 3];
			g.beginPath();
			g.arc((rnd() - .5) * 46, (rnd() - .5) * 26, 2, 0, Math.PI * 2);
			g.fill();
		}
	} else if (t === "pallet") {
		shadow(21, 17, 3, 4);
		g.fillStyle = OUT$2;
		g.fillRect(-19, -16, 38, 32);
		for (let i = 0; i < 4; i++) {
			g.fillStyle = i % 2 ? "#a47a44" : "#98703f";
			g.fillRect(-17.6, -14.6 + i * 7.4, 35.2, 6);
		}
		g.fillStyle = "#6a4c28";
		g.fillRect(-17.6, -15, 3, 30);
		g.fillRect(14.6, -15, 3, 30);
		if (hashSeed(p.seed) > .45) {
			g.fillStyle = OUT$2;
			g.fillRect(-12, -11, 24, 22);
			g.fillStyle = [
				"#b08650",
				"#5e6e46",
				"#8a98a4"
			][p.hue % 3];
			g.fillRect(-10.6, -9.6, 21.2, 19.2);
			g.strokeStyle = "rgba(0,0,0,0.3)";
			g.lineWidth = 1.2;
			g.beginPath();
			g.moveTo(-10, 0);
			g.lineTo(10, 0);
			g.stroke();
		}
	}
}
var SK = 2;
var spriteGen = -1;
var sprites = /* @__PURE__ */ new Map();
function spriteFor(p, wreck) {
	const key = `${p.id}:${wreck ? 1 : 0}`;
	const hit = sprites.get(key);
	if (hit) return hit;
	const isVeh = isVehicle(p.type);
	const sp = SPEC[p.type];
	const w = isVeh ? sp.len + 70 : p.type === "lamp" ? 96 : p.type === "busstop" ? 100 : p.type === "fence" ? 230 : p.type === "rubble" ? 130 : 90;
	const h = isVeh ? sp.wid + 56 : p.type === "lamp" ? 96 : p.type === "fence" ? 50 : p.type === "rubble" ? 90 : 70;
	const cv = document.createElement("canvas");
	cv.width = Math.ceil(w * SK);
	cv.height = Math.ceil(h * SK);
	const g = cv.getContext("2d");
	g.scale(SK, SK);
	g.translate(w / 2, h / 2);
	if (isVeh) drawVehicle(g, p, wreck);
	else drawSmall(g, p, wreck);
	const e = {
		cv,
		w,
		h,
		k: SK
	};
	sprites.set(key, e);
	return e;
}
var spriteBudget = { n: 0 };
/**
* Предметы города: каждый нарисован в свою картинку при первом показе и дальше копируется.
* alive(i, j) — стоит ли круг-«покрытие» j у предмета i (сломанные машины превращаются в обгоревшие остовы).
*/
function paintCityProps(ctx, city, x0, y0, x1, y1, t, standing, budget = 6) {
	if (spriteGen !== city.gen) {
		sprites.clear();
		spriteGen = city.gen;
	}
	spriteBudget.n = 0;
	const list = [];
	for (const p of city.props) {
		const reach = isVehicle(p.type) ? SPEC[p.type].len : 80;
		if (p.x < x0 - reach || p.x > x1 + reach || p.y < y0 - reach || p.y > y1 + reach) continue;
		list.push(p);
	}
	list.sort((a, b) => a.y - b.y);
	for (const p of list) {
		const wreck = isVehicle(p.type) && !standing(p);
		const key = `${p.id}:${wreck ? 1 : 0}`;
		if (!sprites.has(key)) {
			if (spriteBudget.n >= budget) continue;
			spriteBudget.n++;
		}
		const s = spriteFor(p, wreck);
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate(p.ang);
		ctx.drawImage(s.cv, -s.w / 2, -s.h / 2, s.w, s.h);
		ctx.restore();
	}
	for (const p of list) {
		if (!p.drive || p.drive <= .05) continue;
		const k = Math.min(1, p.drive);
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		const fx = p.x + Math.cos(p.ang) * SPEC[p.type].len * .5;
		const fy = p.y + Math.sin(p.ang) * SPEC[p.type].len * .5;
		const cone = ctx.createRadialGradient(fx, fy, 4, fx + Math.cos(p.ang) * 60, fy + Math.sin(p.ang) * 60, 130);
		cone.addColorStop(0, `rgba(255, 244, 190, ${(.5 * k).toFixed(3)})`);
		cone.addColorStop(1, "rgba(255, 244, 190, 0)");
		ctx.fillStyle = cone;
		ctx.beginPath();
		ctx.moveTo(fx, fy);
		ctx.arc(fx, fy, 150, p.ang - .38, p.ang + .38);
		ctx.closePath();
		ctx.fill();
		ctx.restore();
		for (let i = 0; i < 6; i++) {
			const q = (t * 2.2 + i / 6) % 1;
			const bx = p.x - Math.cos(p.ang) * (SPEC[p.type].len * .5 + q * 90);
			const by = p.y - Math.sin(p.ang) * (SPEC[p.type].len * .5 + q * 90);
			ctx.fillStyle = `rgba(170, 156, 130, ${((1 - q) * .4 * k).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(bx + Math.sin(i * 2.1) * 8, by + Math.cos(i * 1.7) * 6, 5 + q * 22, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	for (const p of list) {
		if (!isVehicle(p.type)) continue;
		const wreck = !standing(p);
		const sp = SPEC[p.type];
		const burning = p.fire || wreck;
		if (p.lights && !wreck) {
			const ph = Math.floor(t * 4 + p.seed) % 2;
			for (const sd of [-1, 1]) {
				const on = sd > 0 === (ph === 0);
				const px = p.x + Math.cos(p.ang + Math.PI / 2) * sd * 9 + Math.cos(p.ang) * 2;
				const py = p.y + Math.sin(p.ang + Math.PI / 2) * sd * 9 + Math.sin(p.ang) * 2;
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				const col = sd > 0 ? "255, 60, 50" : "70, 130, 255";
				const gr = ctx.createRadialGradient(px, py, 1, px, py, on ? 46 : 8);
				gr.addColorStop(0, `rgba(${col}, ${on ? .7 : .15})`);
				gr.addColorStop(1, `rgba(${col}, 0)`);
				ctx.fillStyle = gr;
				ctx.fillRect(px - 48, py - 48, 96, 96);
				ctx.restore();
			}
		}
		if (burning && (p.fire || hashSeed(p.seed) < .4)) for (let i = 0; i < 4; i++) {
			const k = (t * .35 + i / 4 + hashSeed(p.seed + i)) % 1;
			ctx.fillStyle = `rgba(70, 70, 74, ${((1 - k) * .32).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(p.x + Math.cos(p.ang) * (hashSeed(p.seed + i * 3) - .5) * sp.len * .5 + Math.sin(t + i) * 4 * k, p.y - 14 - k * 70, 6 + k * 16, 0, Math.PI * 2);
			ctx.fill();
		}
		if (p.fire && !wreck) {
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			for (let i = 0; i < 3; i++) {
				const fx = p.x + Math.cos(p.ang) * (i - 1) * sp.len * .22;
				const fy = p.y + Math.sin(p.ang) * (i - 1) * sp.len * .22;
				const h = 14 + Math.sin(t * 13 + i * 2 + p.seed) * 4;
				ctx.fillStyle = "rgba(255, 120, 30, 0.7)";
				ctx.beginPath();
				ctx.moveTo(fx - 6, fy);
				ctx.quadraticCurveTo(fx - 2, fy - h * .7, fx + Math.sin(t * 8 + i) * 2, fy - h);
				ctx.quadraticCurveTo(fx + 3, fy - h * .5, fx + 6, fy);
				ctx.closePath();
				ctx.fill();
				ctx.fillStyle = "rgba(255, 230, 150, 0.75)";
				ctx.beginPath();
				ctx.ellipse(fx, fy - 3, 2.2, h * .3, 0, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		}
	}
}
var WALLS = [
	["#a4604a", "#7e4a38"],
	["#c9b88a", "#a2926a"],
	["#8a9098", "#6a7078"],
	["#b07a52", "#8a5e3c"],
	["#7a8a86", "#5c6a66"],
	["#c4a89a", "#9c8274"]
];
var ROOFS = [
	"#4a4e54",
	"#5a4a42",
	"#3e4a46",
	"#58585c",
	"#4e463e"
];
/** Здания: крыша, видимая южная стена с окнами, у каждого своя высота, цвет и повреждения. */
function paintCityRim(ctx, city, x0, y0, x1, y1, light, t) {
	const list = city.blocks.filter((b) => b.x > x0 - 400 && b.x < x1 + 400 && b.y > y0 - 500 && b.y < y1 + 400);
	list.sort((a, b) => a.y - b.y);
	for (const b of list) {
		const rnd = mulberry(b.seed);
		const cos = Math.cos(b.rot);
		const sin = Math.sin(b.rot);
		const hw = b.w / 2;
		const hd = b.d / 2;
		const corners = [
			[-hw, -hd],
			[hw, -hd],
			[hw, hd],
			[-hw, hd]
		].map(([px, py]) => [b.x + px * cos - py * sin, b.y + px * sin + py * cos]);
		const roofC = corners.map(([px, py]) => [px, py - b.h]);
		const [wallLit, wallDark] = WALLS[b.tone % WALLS.length];
		ctx.fillStyle = "rgba(8,8,6,0.3)";
		ctx.beginPath();
		corners.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px + 20, py + 14) : ctx.lineTo(px + 20, py + 14));
		ctx.closePath();
		ctx.fill();
		for (let i = 0; i < 4; i++) {
			const a = corners[i];
			const c = corners[(i + 1) % 4];
			const ex = c[0] - a[0];
			const ey = c[1] - a[1];
			const nxn = ey;
			const nyn = -ex;
			const mx = (a[0] + c[0]) / 2 - b.x;
			const my = (a[1] + c[1]) / 2 - b.y;
			if (nyn * (nxn * mx + nyn * my > 0 ? 1 : -1) <= 0) continue;
			const sh = Math.abs(nxn) / (Math.hypot(nxn, nyn) || 1);
			ctx.fillStyle = OUT$2;
			ctx.beginPath();
			ctx.moveTo(a[0], a[1]);
			ctx.lineTo(c[0], c[1]);
			ctx.lineTo(c[0], c[1] - b.h);
			ctx.lineTo(a[0], a[1] - b.h);
			ctx.closePath();
			ctx.fill();
			ctx.fillStyle = sh > .5 ? wallDark : wallLit;
			ctx.beginPath();
			ctx.moveTo(a[0], a[1]);
			ctx.lineTo(c[0], c[1]);
			ctx.lineTo(c[0], c[1] - b.h + 2);
			ctx.lineTo(a[0], a[1] - b.h + 2);
			ctx.closePath();
			ctx.fill();
			const cols = Math.max(2, Math.floor(Math.hypot(ex, ey) / 26));
			const rows = Math.max(2, Math.floor(b.h / 30));
			const lit = new Path2D();
			const dark = new Path2D();
			const broken = new Path2D();
			for (let rw = 0; rw < rows; rw++) for (let cl = 0; cl < cols; cl++) {
				const u0 = (cl + .2) / cols;
				const u1 = (cl + .78) / cols;
				const v0 = (rw + .62) / rows;
				const v1 = (rw + .2) / rows;
				const q = hash$5(b.seed + rw * 17 + cl * 5);
				const pathW = q > .82 ? broken : q > .78 - light * .28 ? lit : dark;
				const P0 = [a[0] + ex * u0, a[1] + ey * u0 - b.h * v0 * 1];
				const P1 = [a[0] + ex * u1, a[1] + ey * u1 - b.h * v0];
				const P2 = [a[0] + ex * u1, a[1] + ey * u1 - b.h * v1];
				const P3 = [a[0] + ex * u0, a[1] + ey * u0 - b.h * v1];
				pathW.moveTo(P0[0], P0[1]);
				pathW.lineTo(P1[0], P1[1]);
				pathW.lineTo(P2[0], P2[1]);
				pathW.lineTo(P3[0], P3[1]);
				pathW.closePath();
			}
			ctx.fillStyle = "#2a3440";
			ctx.fill(dark);
			ctx.fillStyle = light > .3 ? "#ffd070" : "#6f8ea0";
			ctx.fill(lit);
			ctx.fillStyle = "#0a0c10";
			ctx.fill(broken);
			if (rnd() < .5) {
				const stripes = 5;
				for (let k = 0; k < stripes; k++) {
					const u0 = k / stripes;
					const u1 = (k + 1) / stripes;
					ctx.fillStyle = k % 2 ? "#f4efd8" : [
						"#c4483c",
						"#3b6ea8",
						"#4a8a58"
					][b.tone % 3];
					ctx.beginPath();
					ctx.moveTo(a[0] + ex * u0, a[1] + ey * u0 - 14);
					ctx.lineTo(a[0] + ex * u1, a[1] + ey * u1 - 14);
					ctx.lineTo(a[0] + ex * u1, a[1] + ey * u1 - 4);
					ctx.lineTo(a[0] + ex * u0, a[1] + ey * u0 - 4);
					ctx.closePath();
					ctx.fill();
				}
			}
		}
		ctx.fillStyle = OUT$2;
		ctx.beginPath();
		roofC.forEach(([px, py], i) => i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py));
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = ROOFS[b.roof % ROOFS.length];
		ctx.beginPath();
		roofC.forEach(([px, py], i) => {
			const cxr = b.x;
			const cyr = b.y - b.h;
			const k = .94;
			const qx = cxr + (px - cxr) * k;
			const qy = cyr + (py - cyr) * k;
			if (i === 0) ctx.moveTo(qx, qy);
			else ctx.lineTo(qx, qy);
		});
		ctx.closePath();
		ctx.fill();
		for (let i = 0; i < 2 + Math.floor(rnd() * 4); i++) {
			const lx = (rnd() - .5) * (b.w - 40);
			const ly = (rnd() - .5) * (b.d - 40);
			const rx = b.x + lx * cos - ly * sin;
			const ry = b.y + lx * sin + ly * cos - b.h;
			const k = rnd();
			if (k < .45) {
				ctx.fillStyle = "#7c868e";
				ctx.fillRect(rx - 10, ry - 8, 20, 16);
				ctx.fillStyle = "#4a5560";
				ctx.beginPath();
				ctx.arc(rx, ry, 5.4, 0, Math.PI * 2);
				ctx.fill();
			} else if (k < .7) {
				ctx.fillStyle = "#6a4a34";
				ctx.beginPath();
				ctx.arc(rx, ry, 11, 0, Math.PI * 2);
				ctx.fill();
				ctx.fillStyle = "#8a6446";
				ctx.beginPath();
				ctx.arc(rx - 2, ry - 2, 8, 0, Math.PI * 2);
				ctx.fill();
			} else {
				ctx.strokeStyle = "#aab4ba";
				ctx.lineWidth = 1.6;
				ctx.beginPath();
				ctx.moveTo(rx, ry);
				ctx.lineTo(rx + 3, ry - 26);
				ctx.moveTo(rx - 8, ry - 18);
				ctx.lineTo(rx + 8, ry - 14);
				ctx.stroke();
			}
		}
		if (b.seed % 5 === 0) {
			ctx.fillStyle = "rgba(6,6,8,0.5)";
			const p0 = roofC[0];
			ctx.beginPath();
			ctx.moveTo(p0[0], p0[1]);
			ctx.lineTo(p0[0] + 40 * cos, p0[1] + 40 * sin);
			ctx.lineTo(p0[0] - 22 * sin + 20 * cos, p0[1] + 22 * cos + 20 * sin);
			ctx.closePath();
			ctx.fill();
		}
		if (b.seed % 7 === 0) for (let i = 0; i < 3; i++) {
			const k = (t * .2 + i / 3) % 1;
			ctx.fillStyle = `rgba(70,70,74,${((1 - k) * .35).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(b.x + Math.sin(t + i) * 6, b.y - b.h - k * 70, 8 + k * 20, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}
/** Забор по краю карты: бетон, кирпич, сетка, профнастил — у каждого куска свой, где-то дыры и граффити. */
function paintCityWalls(ctx, city, x0, y0, x1, y1, t) {
	ctx.lineCap = "butt";
	for (const w of city.walls) {
		const mx = (w.x0 + w.x1) / 2;
		const my = (w.y0 + w.y1) / 2;
		if (mx < x0 - 160 || mx > x1 + 160 || my < y0 - 160 || my > y1 + 160) continue;
		const dx = w.x1 - w.x0;
		const dy = w.y1 - w.y0;
		const len = Math.hypot(dx, dy);
		const ux = dx / len;
		const uy = dy / len;
		const rnd = mulberry(w.seed);
		const thick = w.kind === 2 ? 5 : 15;
		ctx.strokeStyle = "rgba(8,8,6,0.35)";
		ctx.lineWidth = thick + 2;
		ctx.beginPath();
		ctx.moveTo(w.x0 + 3, w.y0 + 6);
		ctx.lineTo(w.x1 + 3, w.y1 + 6);
		ctx.stroke();
		ctx.strokeStyle = OUT$2;
		ctx.lineWidth = thick + 3;
		ctx.beginPath();
		ctx.moveTo(w.x0, w.y0);
		ctx.lineTo(w.x1, w.y1);
		ctx.stroke();
		if (w.kind === 0) {
			ctx.strokeStyle = "#8f8d84";
			ctx.lineWidth = thick;
			ctx.beginPath();
			ctx.moveTo(w.x0, w.y0);
			ctx.lineTo(w.x1, w.y1);
			ctx.stroke();
			ctx.strokeStyle = "rgba(255,255,255,0.22)";
			ctx.lineWidth = 3;
			ctx.beginPath();
			ctx.moveTo(w.x0, w.y0 - thick * .28);
			ctx.lineTo(w.x1, w.y1 - thick * .28);
			ctx.stroke();
			ctx.strokeStyle = "rgba(30,28,24,0.6)";
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			for (let s = 30; s < len; s += 34 + rnd() * 10) {
				ctx.moveTo(w.x0 + ux * s - uy * thick * .5, w.y0 + uy * s + ux * thick * .5);
				ctx.lineTo(w.x0 + ux * s + uy * thick * .5, w.y0 + uy * s - ux * thick * .5);
			}
			ctx.stroke();
		} else if (w.kind === 1) {
			ctx.strokeStyle = "#a4604a";
			ctx.lineWidth = thick;
			ctx.beginPath();
			ctx.moveTo(w.x0, w.y0);
			ctx.lineTo(w.x1, w.y1);
			ctx.stroke();
			ctx.strokeStyle = "rgba(60,30,22,0.5)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			for (let k = -1; k <= 1; k += 2) {
				ctx.moveTo(w.x0 + -uy * k * thick * .18, w.y0 + ux * k * thick * .18);
				ctx.lineTo(w.x1 + -uy * k * thick * .18, w.y1 + ux * k * thick * .18);
			}
			for (let s = 6; s < len; s += 11) {
				ctx.moveTo(w.x0 + ux * s - uy * thick * .5, w.y0 + uy * s + ux * thick * .5);
				ctx.lineTo(w.x0 + ux * s + uy * thick * .5, w.y0 + uy * s - ux * thick * .5);
			}
			ctx.stroke();
		} else if (w.kind === 2) {
			ctx.strokeStyle = "rgba(170,180,188,0.85)";
			ctx.lineWidth = 3.6;
			ctx.beginPath();
			ctx.moveTo(w.x0, w.y0);
			ctx.lineTo(w.x1, w.y1);
			ctx.stroke();
			ctx.strokeStyle = "rgba(60,66,72,0.8)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			for (let s = 0; s < len; s += 6) {
				ctx.moveTo(w.x0 + ux * s, w.y0 + uy * s - 2);
				ctx.lineTo(w.x0 + ux * (s + 6), w.y0 + uy * (s + 6) + 2);
			}
			ctx.stroke();
			for (let s = 0; s <= len; s += 28) {
				ctx.fillStyle = OUT$2;
				ctx.fillRect(w.x0 + ux * s - 2.4, w.y0 + uy * s - 7, 4.8, 12);
				ctx.fillStyle = "#7c868e";
				ctx.fillRect(w.x0 + ux * s - 1.4, w.y0 + uy * s - 6, 2.8, 10);
			}
		} else {
			ctx.strokeStyle = [
				"#6a7a86",
				"#7a6a5a",
				"#5a6a62"
			][w.seed % 3];
			ctx.lineWidth = thick;
			ctx.beginPath();
			ctx.moveTo(w.x0, w.y0);
			ctx.lineTo(w.x1, w.y1);
			ctx.stroke();
			ctx.strokeStyle = "rgba(0,0,0,0.22)";
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			for (let s = 4; s < len; s += 8) {
				ctx.moveTo(w.x0 + ux * s - uy * thick * .5, w.y0 + uy * s + ux * thick * .5);
				ctx.lineTo(w.x0 + ux * s + uy * thick * .5, w.y0 + uy * s - ux * thick * .5);
			}
			ctx.stroke();
			ctx.fillStyle = "rgba(150,80,32,0.5)";
			for (let k = 0; k < 4; k++) {
				const s = rnd() * len;
				ctx.beginPath();
				ctx.ellipse(w.x0 + ux * s, w.y0 + uy * s, 4 + rnd() * 8, 2 + rnd() * 3, rnd() * 3, 0, Math.PI * 2);
				ctx.fill();
			}
		}
		if (w.seed % 3 === 0) {
			ctx.strokeStyle = "rgba(40,44,48,0.9)";
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			for (let s = 0; s < len; s += 5) {
				const o = Math.sin(s * .9) * 3;
				const px = w.x0 + ux * s - uy * o;
				const py = w.y0 + uy * s + ux * o - thick * .6;
				if (s === 0) ctx.moveTo(px, py);
				else ctx.lineTo(px, py);
			}
			ctx.stroke();
		}
	}
	for (const g of city.gates) {
		if (g.x < x0 - 220 || g.x > x1 + 220 || g.y < y0 - 220 || g.y > y1 + 220) continue;
		const horizontal = g.side < 2;
		const half = g.w / 2;
		const open = g.open;
		ctx.save();
		ctx.translate(g.x, g.y);
		if (!horizontal) ctx.rotate(Math.PI / 2);
		for (const sd of [-1, 1]) {
			ctx.fillStyle = OUT$2;
			ctx.fillRect(sd * half - 11, -14, 22, 28);
			ctx.fillStyle = "#8f8d84";
			ctx.fillRect(sd * half - 9, -12, 18, 24);
			ctx.fillStyle = "#e8b920";
			for (let i = 0; i < 3; i++) ctx.fillRect(sd * half - 9, -10 + i * 8, 18, 4);
		}
		for (const sd of [-1, 1]) {
			const leaf = half - 10;
			const ang = open * 1.45 * sd;
			ctx.save();
			ctx.translate(sd * (half - 10), 0);
			ctx.rotate(sd < 0 ? ang : -ang);
			const x = sd < 0 ? 0 : -leaf;
			ctx.fillStyle = OUT$2;
			ctx.fillRect(x - 1.5, -8, leaf + 3, 16);
			ctx.fillStyle = g.exit ? "#5e8a6a" : "#56626c";
			ctx.fillRect(x, -6.4, leaf, 12.8);
			ctx.fillStyle = "rgba(255,255,255,0.18)";
			ctx.fillRect(x, -6.4, leaf, 3);
			ctx.strokeStyle = "rgba(0,0,0,0.4)";
			ctx.lineWidth = 1.4;
			ctx.beginPath();
			for (let k = 1; k < 6; k++) {
				ctx.moveTo(x + leaf * k / 6, -6);
				ctx.lineTo(x + leaf * k / 6, 6);
			}
			ctx.stroke();
			ctx.restore();
		}
		if (g.exit) {
			const blink = open > .05 ? Math.sin(t * 9) > 0 ? 1 : .4 : .8;
			ctx.fillStyle = OUT$2;
			ctx.fillRect(-34, -34, 68, 18);
			ctx.fillStyle = `rgba(40, 120, 70, ${blink})`;
			ctx.fillRect(-32, -32, 64, 14);
			ctx.fillStyle = `rgba(210, 255, 220, ${blink})`;
			ctx.font = "bold 11px system-ui, sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("ВЫЕЗД", 0, -25);
		} else {
			ctx.strokeStyle = "#c9a24a";
			ctx.lineWidth = 2.4;
			ctx.beginPath();
			ctx.moveTo(-14, 0);
			ctx.quadraticCurveTo(0, 8, 14, 0);
			ctx.stroke();
			ctx.fillStyle = "#c4483c";
			ctx.fillRect(-3, 1, 6, 7);
		}
		ctx.restore();
	}
}
var locationsMethods = {
	clampBox(x, y, pad) {
		if (this.street) {
			const hw = (this.city?.hw ?? 800) - pad;
			const hh = (this.city?.hh ?? 1e3) - pad;
			return {
				x: Math.max(-hw, Math.min(hw, x)),
				y: Math.max(-hh, Math.min(hh, y))
			};
		}
		if (this.tunnel) return {
			x: Math.max(TUNNEL_L + pad, Math.min(118 - pad, x)),
			y: Math.max(TUNNEL_T + pad, Math.min(460 - pad, y))
		};
		const l = BUNKER_L;
		const r = 520;
		const t = BUNKER_T;
		return {
			x: Math.max(l + pad, Math.min(r - pad, x)),
			y: Math.max(t + pad, Math.min(620 - pad, y))
		};
	},
	streetSpot() {
		const p = this.player;
		const min = 1150;
		const hw = (this.city?.hw ?? 800) - 80;
		const hh = (this.city?.hh ?? 1e3) - 80;
		const place = (ang, dist) => {
			let x = p.x + Math.cos(ang) * dist;
			let y = p.y + Math.sin(ang) * dist;
			x = Math.max(-hw, Math.min(hw, x));
			y = Math.max(-hh, Math.min(hh, y));
			return {
				x,
				y
			};
		};
		for (let i = 0; i < 10; i++) {
			const spot = place(this.rng() * Math.PI * 2, min + this.rng() * 280);
			if (Math.hypot(spot.x - p.x, spot.y - p.y) >= min * .9) return spot;
		}
		let best = {
			x: 0,
			y: -hh
		};
		let bestD = -1;
		for (const x of [-hw, hw]) for (const y of [-hh, hh]) {
			const d = Math.hypot(x - p.x, y - p.y);
			if (d > bestD) {
				bestD = d;
				best = {
					x,
					y
				};
			}
		}
		return best;
	},
	/** После туннеля — дойти до светлого выезда и завалить его. */
	holdSeal(dt) {
		if (!this.bunkerWait) {
			this.bunkerWait = true;
			this.fixT = 0;
			this.banner = "ЗАВАЛИ ВЫЕЗД";
			this.bannerT = 3.2;
		}
		if (!(this.player.y > 350 && Math.abs(this.player.x) < 72)) return;
		if (this.fixT <= 0) {
			this.banner = "ЗАВАЛ";
			this.bannerT = 1.6;
		}
		this.fixT += dt;
		if (this.fixT < 1.5) return;
		this.bunkerWait = false;
		this.fixT = 0;
		this.startWave(4);
	},
	/** Приезд из туннеля: машина едет по полю и встаёт у бункера. */
	enterFieldDrive() {
		this.showOutdoor();
		this.arrival = {
			stage: "drive",
			t: 0,
			v: 120,
			where: "field"
		};
		this.tunnelCar = {
			x: 0,
			y: 860,
			ang: -Math.PI / 2
		};
		this.heroHidden = true;
		this.player.x = 0;
		this.player.y = 860;
		this.player.vx = 0;
		this.player.vy = 0;
		this.player.facing = -Math.PI / 2;
		this.player.iframes = 99;
		this.banner = "К БУНКЕРУ";
		this.bannerT = 2.2;
	},
	holdDoor(dt, events) {
		if (this.fieldCard) return;
		if (!this.bunkerWait) {
			this.bunkerWait = true;
			this.fixT = 0;
			this.banner = "К ВЫХОДУ";
			this.bannerT = 3.2;
		}
		if (!(Math.hypot(this.player.x, this.player.y - 530) < 110 && Math.abs(this.player.x) < 160)) return;
		if (this.fixT <= 0) {
			this.banner = "ДРУГ ЧИНИТ";
			this.bannerT = 2;
		}
		this.fixT += dt;
		if (this.fixT < 1.8) return;
		this.bunkerWait = false;
		this.fixT = 0;
		this.fieldCard = true;
		this.offerPicks(events);
		if (!this.offers.has(0)) this.leaveBunker();
	},
	leaveBunker() {
		this.fieldCard = false;
		this.stepOut();
		this.startWave(7);
		this.banner = "НЕ ПУСКАЙ ИХ";
		this.bannerT = 2.4;
	},
	/** Единственный вход в бункер: пролом в южной стене. */
	doorSpot() {
		return {
			x: (this.rng() < .5 ? -1 : 1) * (16 + this.rng() * 30),
			y: 548 - this.rng() * 40
		};
	},
	wallAt(x, y) {
		this.covers.push({
			alive: true,
			x,
			y,
			r: 16,
			hp: 9999,
			max: 9999,
			hit: 0,
			burn: 0,
			tree: false,
			wall: true
		});
	},
	wallLine(x0, y0, x1, y1, gapX = 0, gapY = 0, gap = 0) {
		const d = Math.hypot(x1 - x0, y1 - y0);
		const n = Math.max(1, Math.round(d / 30));
		for (let i = 0; i <= n; i++) {
			const x = x0 + (x1 - x0) * i / n;
			const y = y0 + (y1 - y0) * i / n;
			if (gap > 0 && Math.hypot(x - gapX, y - gapY) < gap) continue;
			this.wallAt(x, y);
		}
	},
	buildBunkerWalls() {
		this.covers = [];
		const l = BUNKER_L + 20;
		const r = 500;
		const t = BUNKER_T + 20;
		const b = 600;
		this.wallLine(l, t, r, t);
		this.wallLine(l, b, r, b, 0, b, 56);
		this.wallLine(l, t, l, b);
		this.wallLine(r, t, r, b);
		this.wallLine(-190, -250, -190, 220, -190, 30, 48);
		this.wallLine(210, -250, 210, b, 210, 140, 48);
		this.wallLine(l, -250, 210, -250, 0, -250, 52);
	},
	/** Прячем поле. Улица: дом сзади, бункер впереди. */
	enterStreet(seed) {
		this.indoors = true;
		this.street = true;
		this.tunnel = false;
		this.ending = null;
		this.heroHidden = false;
		this.zoneR = 1;
		this.zonePhase = "idle";
		for (const bit of this.scenery) bit.alive = false;
		this.ponds.length = 0;
		this.ensureCity();
		if (seed && this.city && this.city.getaway >= 0) {
			const car = this.city.props[this.city.getaway];
			const main = this.city.roads[this.city.main];
			if (car && main) {
				const c = roadAt(main, Math.min(main.len * .12, 180));
				const lane = main.w * .375;
				car.x = c.x - c.ty * lane;
				car.y = c.y + c.tx * lane;
				car.ang = Math.atan2(c.ty, c.tx);
				car.drive = 0;
			}
			for (const g of this.city.gates) g.open = 0;
		}
		this.buildStreetWalls();
		this.bunkerWait = false;
		this.fixT = 0;
		if (!seed) {
			for (const e of this.enemies) e.alive = false;
			return;
		}
		for (const e of this.enemies) e.alive = false;
		this.waveSpawned = 0;
		this.player.vx = 0;
		this.player.vy = 0;
		const road = this.city?.roads[0];
		if (road) {
			const spot = roadAt(road, road.len * .08);
			this.player.x = spot.x;
			this.player.y = spot.y;
			this.player.facing = Math.atan2(-spot.y, -spot.x);
		}
		const inside = this.clampBox(this.player.x, this.player.y, 24);
		this.player.x = inside.x;
		this.player.y = inside.y;
		this.clearOfHouses(this.player);
		if (road) {
			const startS = road.len * .08;
			const kinds = [
				"wisp",
				"wisp",
				"dart",
				"dart"
			];
			for (let i = 0; i < kinds.length; i++) {
				const c = roadAt(road, Math.min(road.len - 80, startS + 1400 + i * 150));
				const side = i % 2 === 0 ? 1 : -1;
				const lane = 40 + i % 2 * 46;
				const e = this.spawnEnemy(kinds[i], false, {
					x: c.x - c.ty * side * lane,
					y: c.y + c.tx * side * lane
				});
				if (!e) continue;
				this.clearOfHouses(e);
				const dx = e.x - this.player.x;
				const dy = e.y - this.player.y;
				const d = Math.hypot(dx, dy) || 1;
				if (d < 1080) {
					const box = this.clampBox(this.player.x + dx / d * 1200, this.player.y + dy / d * 1200, 36);
					e.x = box.x;
					e.y = box.y;
				}
			}
		}
	},
	buildStreetWalls() {
		this.ensureCity();
		this.placeCityCovers();
	},
	ensureCity() {
		if (this.city && this.city.gen === 4) return;
		this.city = generateCity(7, 800, 1e3, 4);
	},
	/** Машины и баррикады становятся укрытиями. */
	placeCityCovers() {
		const city = this.city;
		if (!city) return;
		this.covers = [];
		for (const p of city.props) p.covers = [];
		for (const sp of citySolids(city)) {
			const idx = this.covers.push({
				alive: true,
				x: sp.x,
				y: sp.y,
				r: sp.r,
				hp: sp.hp,
				max: sp.hp,
				hit: 0,
				burn: 0,
				tree: false,
				prop: sp.prop,
				ghost: sp.ghost
			}) - 1;
			city.props[sp.prop].covers.push(idx);
		}
		this.blockFence();
	},
	/** Забор по краю. В воротах проход уже вырезан. */
	blockFence() {
		const city = this.city;
		if (!city) return;
		for (const w of city.walls) {
			const len = Math.hypot(w.x1 - w.x0, w.y1 - w.y0);
			const n = Math.max(1, Math.round(len / 28));
			for (let i = 0; i <= n; i++) {
				const x = w.x0 + (w.x1 - w.x0) * i / n;
				const y = w.y0 + (w.y1 - w.y0) * i / n;
				this.covers.push({
					alive: true,
					x,
					y,
					r: 14,
					hp: 9999,
					max: 9999,
					hit: 0,
					burn: 0,
					tree: false,
					wall: true,
					prop: -1
				});
			}
		}
	},
	clearOfHouses(body) {
		for (let n = 0; n < 8; n++) {
			let hit = false;
			for (const c of this.covers) {
				if (!c.alive || !c.wall) continue;
				const dx = body.x - c.x;
				const dy = body.y - c.y;
				const need = c.r + 22;
				const d = Math.hypot(dx, dy) || .001;
				if (d >= need) continue;
				body.x += dx / d * (need - d + 4);
				body.y += dy / d * (need - d + 4);
				body.x *= .97;
				body.y *= .97;
				hit = true;
			}
			if (!hit) break;
		}
	},
	/** После города машина подъезжает, герой садится и уезжает в туннель. */
	startGetaway() {
		const city = this.city;
		if (!city || city.getaway < 0) return;
		const car = city.props[city.getaway];
		const road = city.roads[city.main];
		if (!car || !road) return;
		const p = this.player;
		let s0 = 0;
		let bd = 1e9;
		for (let s = 0; s < road.len; s += 8) {
			const c = roadAt(road, s);
			const d = Math.hypot(c.x - car.x, c.y - car.y);
			if (d < bd) {
				bd = d;
				s0 = s;
			}
		}
		let sT = s0;
		bd = 1e9;
		for (let s = s0; s < road.len - 300; s += 8) {
			const c = roadAt(road, s);
			const d = Math.hypot(c.x - p.x, c.y - p.y);
			if (d < bd) {
				bd = d;
				sT = s;
			}
		}
		sT = Math.max(sT, s0 + 30);
		for (const e of this.enemies) e.alive = false;
		for (const ci of car.covers) if (this.covers[ci]) this.covers[ci].alive = false;
		p.iframes = 99;
		this.ending = {
			stage: "arrive",
			t: 0,
			s: s0,
			v: 0,
			sT,
			out: 0
		};
		this.banner = "К МАШИНЕ";
		this.bannerT = 2.4;
	},
	stepGetaway(dt, events) {
		const e = this.ending;
		const city = this.city;
		if (!e || !city || city.getaway < 0) return;
		const car = city.props[city.getaway];
		const road = city.roads[city.main];
		if (!car || !road) return;
		const p = this.player;
		const lane = road.w * .375;
		const place = (s) => {
			const c = roadAt(road, Math.max(0, Math.min(road.len, s)));
			car.x = c.x - c.ty * lane;
			car.y = c.y + c.tx * lane;
			car.ang = Math.atan2(c.ty, c.tx);
		};
		e.t += dt;
		const exitGate = city.gates.find((g) => g.exit);
		if (e.stage === "arrive") {
			const rem = e.sT - e.s;
			const want = Math.min(680, Math.sqrt(1040 * Math.max(0, rem)) + 26);
			e.v = Math.min(want, e.v + 560 * dt);
			e.s = Math.min(e.sT, e.s + e.v * dt);
			place(e.s);
			car.drive = e.v / 680;
			if (e.sT - e.s < 3) {
				e.stage = "walk";
				e.t = 0;
				e.v = 0;
				car.drive = 0;
				this.banner = "САДИСЬ";
				this.bannerT = 1.6;
			}
		} else if (e.stage === "walk") {
			const nx = -Math.sin(car.ang);
			const ny = Math.cos(car.ang);
			const side = (p.x - car.x) * nx + (p.y - car.y) * ny >= 0 ? 1 : -1;
			const tx = car.x + nx * side * 36;
			const ty = car.y + ny * side * 36;
			const d = Math.hypot(tx - p.x, ty - p.y);
			const step = Math.min(d, 320 * dt);
			if (d > 1) {
				p.x += (tx - p.x) / d * step;
				p.y += (ty - p.y) / d * step;
				p.facing = Math.atan2(ty - p.y, tx - p.x);
				p.animT += dt * 16;
			}
			if (d < 10 || e.t > 7) {
				e.stage = "board";
				e.t = 0;
				p.vx = 0;
				p.vy = 0;
			}
		} else if (e.stage === "board") {
			if (e.t > .2) this.heroHidden = true;
			if (exitGate) exitGate.open = Math.min(1, exitGate.open + dt * 1.2);
			p.x = car.x;
			p.y = car.y;
			if (e.t > .7) {
				e.stage = "leave";
				e.t = 0;
				this.banner = "УЕЗЖАЕМ";
				this.bannerT = 1.8;
				events.push({
					type: "sfx",
					name: "levelup"
				});
			}
		} else {
			if (exitGate) exitGate.open = Math.min(1, exitGate.open + dt * 1.2);
			e.v = Math.min(780, e.v + 360 * dt);
			e.s += e.v * dt;
			place(e.s);
			car.drive = Math.min(1, e.v / 520);
			p.x = car.x;
			p.y = car.y;
			p.facing = car.ang;
			if (e.s > road.len - 180) e.out += dt;
			if (e.out > .45) {
				this.ending = null;
				this.heroHidden = false;
				car.drive = 0;
				this.startWave(3);
			}
		}
	},
	/** Затор: машина поперёк, зомби только из тёмного конца. */
	enterTunnel() {
		this.indoors = true;
		this.street = false;
		this.tunnel = true;
		this.ending = null;
		this.zoneR = 1;
		this.zonePhase = "idle";
		for (const bit of this.scenery) bit.alive = false;
		this.ponds.length = 0;
		this.covers = [];
		this.wallLine(TUNNEL_L, TUNNEL_T, TUNNEL_L, 460);
		this.wallLine(118, TUNNEL_T, 118, 460);
		for (const c of this.covers) c.prop = -3;
		for (const w of TUNNEL_WRECKS) {
			const c = Math.cos(w.ang);
			const s = Math.sin(w.ang);
			for (const t of [-.28, .28]) this.covers.push({
				alive: true,
				x: w.x + c * w.len * t,
				y: w.y + s * w.len * t,
				r: 15,
				hp: 9999,
				max: 9999,
				hit: 0,
				burn: 0,
				tree: false,
				wall: true,
				prop: -2
			});
		}
		this.bunkerWait = false;
		this.fixT = 0;
		for (const e of this.enemies) e.alive = false;
		this.waveSpawned = 0;
		this.arrival = {
			stage: "drive",
			t: 0,
			v: 90,
			where: "tunnel"
		};
		this.tunnelCar = {
			x: 0,
			y: 496,
			ang: -Math.PI / 2
		};
		this.heroHidden = true;
		this.player.x = 0;
		this.player.y = 496;
		this.player.vx = 0;
		this.player.vy = 0;
		this.player.facing = -Math.PI / 2;
		this.player.iframes = 99;
		this.banner = "ВЪЕЗД";
		this.bannerT = 1.6;
	},
	stepArrival(dt, events) {
		const ride = this.arrival;
		const car = this.tunnelCar;
		if (!ride || !car) return;
		const p = this.player;
		const stopY = ride.where === "field" ? 230 : 188;
		ride.t += dt;
		if (ride.stage === "drive") {
			ride.v = Math.min(340, ride.v + 260 * dt);
			car.y = Math.max(stopY, car.y - ride.v * dt);
			p.x = car.x;
			p.y = car.y;
			p.facing = -Math.PI / 2;
			if (car.y <= stopY + .5) {
				ride.stage = "stop";
				ride.t = 0;
				this.banner = "МАШИНА ВСТАЛА";
				this.bannerT = 2;
				events.push({
					type: "sfx",
					name: "levelup"
				});
			}
		} else if (ride.stage === "stop") {
			p.x = car.x;
			p.y = car.y;
			if (ride.t > .4) {
				ride.stage = "out";
				ride.t = 0;
				this.heroHidden = false;
				this.banner = "ВЫХОДИ";
				this.bannerT = 1.4;
			}
		} else if (ride.stage === "out") {
			const tx = car.x - 48;
			const ty = car.y + 6;
			const d = Math.hypot(tx - p.x, ty - p.y) || 1;
			if (d > 4) {
				const step = Math.min(d, 150 * dt);
				p.x += (tx - p.x) / d * step;
				p.y += (ty - p.y) / d * step;
				p.facing = Math.atan2(ty - p.y, tx - p.x);
				p.animT += dt * 14;
			}
			if (d < 8 || ride.t > 1.3) {
				if (ride.where === "field") {
					ride.stage = "door";
					ride.t = 0;
					p.iframes = 99;
					this.banner = "В БУНКЕР";
					this.bannerT = 1.8;
				} else {
					this.arrival = null;
					this.heroHidden = false;
					p.iframes = .6;
					p.vx = 0;
					p.vy = 0;
					p.facing = -Math.PI / 2;
					const spots = [
						[
							-30,
							TUNNEL_T + 70,
							"wisp"
						],
						[
							34,
							TUNNEL_T + 110,
							"dart"
						],
						[
							0,
							TUNNEL_T + 160,
							"wisp"
						],
						[
							-18,
							TUNNEL_T + 210,
							"dart"
						]
					];
					for (const [x, y, kind] of spots) this.spawnEnemy(kind, false, {
						x,
						y
					});
				}
			}
		} else if (ride.stage === "door") {
			const tx = -48;
			const ty = 22;
			const d = Math.hypot(tx - p.x, ty - p.y) || 1;
			if (d > 6) {
				const step = Math.min(d, 210 * dt);
				p.x += (tx - p.x) / d * step;
				p.y += (ty - p.y) / d * step;
				p.facing = Math.atan2(ty - p.y, tx - p.x);
				p.animT += dt * 14;
			}
			if (d < 12 || ride.t > 4.5) {
				this.enterBunker(false);
				p.x = 0;
				p.y = 542;
				p.vx = 0;
				p.vy = 0;
				p.facing = -Math.PI / 2;
				p.moveAng = -Math.PI / 2;
				ride.stage = "inside";
				ride.t = 0;
				this.banner = "БУНКЕР";
				this.bannerT = 1.6;
			}
		} else {
			const d = p.y - 80;
			if (d > 8) {
				const step = Math.min(d, 170 * dt);
				p.y -= step;
				p.facing = -Math.PI / 2;
				p.animT += dt * 14;
			}
			if (d <= 8 || ride.t > 3.4) {
				this.arrival = null;
				this.heroHidden = false;
				p.iframes = .8;
				p.vx = 0;
				p.vy = 0;
				p.facing = -Math.PI / 2;
			}
		}
	},
	tunnelSpot() {
		return {
			x: (this.rng() - .5) * 150,
			y: TUNNEL_T + 24 + this.rng() * 46
		};
	},
	enterBunker(seed) {
		this.indoors = true;
		this.street = false;
		this.tunnel = false;
		this.zoneR = 1;
		this.zonePhase = "idle";
		for (const bit of this.scenery) bit.alive = false;
		this.ponds.length = 0;
		this.buildBunkerWalls();
		this.bunkerWait = false;
		this.fixT = 0;
		this.fieldCard = false;
		if (seed) {
			this.ration = true;
			this.crate = true;
			this.gunL = true;
			this.gunR = true;
		}
		if (!seed) {
			for (const e of this.enemies) e.alive = false;
			return;
		}
		for (const e of this.enemies) e.alive = false;
		this.waveSpawned = 0;
		this.player.x = 0;
		this.player.y = 40;
		this.player.vx = 0;
		this.player.vy = 0;
		this.player.facing = Math.PI / 2;
		for (const [x, y, kind] of [
			[
				-34,
				480,
				"wisp"
			],
			[
				38,
				460,
				"dart"
			],
			[
				-160,
				350,
				"wisp"
			],
			[
				168,
				330,
				"dart"
			]
		]) this.spawnEnemy(kind, false, {
			x,
			y
		});
	},
	showOutdoor() {
		this.indoors = false;
		this.street = false;
		this.tunnel = false;
		if (!this.scenery.length) this.plantScenery();
		for (const bit of this.scenery) {
			bit.alive = bit.k === 7 || bit.max > 0;
			if (bit.max > 0) bit.hp = bit.max;
		}
		this.plantPonds();
		this.placeCovers();
	},
	stepOut() {
		for (const e of this.enemies) e.alive = false;
		this.showOutdoor();
		this.player.x = -48;
		this.player.y = 18;
		this.player.vx = 0;
		this.player.vy = 0;
		this.player.facing = Math.PI / 2;
		this.player.moveAng = Math.PI / 2;
		this.exitWalk = 1.15;
		this.toss(this.player.x, this.player.y, 8, 170, 160, 140);
	}
};
var wavesMethods = {
	startWave(n) {
		this.stageN = n;
		this.wave = n;
		this.biome = stageDef(n).biome;
		this.phase = "wave";
		this.stageT = 0;
		this.waveBudget = waveBudget(n);
		this.waveSpawned = 0;
		this.spawnAcc = n === 1 ? .5 : .62;
		this.banner = this.waveTitle(n);
		this.bannerT = 2.8;
		this.restT = 0;
		if (n <= 2) this.enterStreet(n === 1);
		else if (n === 3) this.enterTunnel();
		else if (n === 4) this.enterFieldDrive();
		else if (n <= 6) this.enterBunker(n === 5);
		else this.showOutdoor();
		this.reviveCovers();
		this.startObjective();
		this.markSave();
	},
	reviveCovers() {
		for (const c of this.covers) {
			c.alive = true;
			c.hp = c.max;
			c.hit = 0;
			c.burn = 0;
		}
	},
	nextWave(events) {
		this.endBreak(events);
		this.restoreCrew();
		this.offerPicks(events);
		if (this.stageN >= 11) {
			this.reviveCovers();
			if (!this.beginFinal(events)) this.bossMissed();
			else {
				this.banner = "ФИНАЛЬНЫЙ БОСС";
				this.bannerT = 4;
			}
		} else this.startWave(this.stageN + 1);
	},
	restoreCrew() {
		for (const i of [
			0,
			1,
			2,
			3
		]) this.skillCd[i] = 0;
		const heal = (body) => {
			if (!body.alive || body.away || body.dying) return;
			body.hp = Math.min(body.maxHp, body.hp + body.maxHp * .3);
		};
		heal(this.player);
		for (const ally of this.allies) heal(ally);
	},
	endBreak(events) {
		for (const [slot, cards] of Array.from(this.offers.entries())) {
			const card = cards[Math.floor(this.rng() * cards.length)];
			if (card) this.applyCard(card, slot);
			this.offers.delete(slot);
			events.push({
				type: "offerEnd",
				slot
			});
		}
		this.pendingCards = [];
	},
	beginStageBoss(events) {
		const def = stageDef(this.stageN);
		const kit = this.bossKit(def.boss);
		const name = def.bossTitle.ru;
		this.allowBoss = true;
		let boss = this.spawnEnemy(kit.kind, true);
		if (!boss) {
			const spare = this.enemies.find((e) => e.alive && !e.boss);
			if (spare) spare.alive = false;
			boss = this.spawnEnemy(kit.kind, true);
		}
		this.allowBoss = false;
		if (!boss) return false;
		this.phase = "boss";
		const grown = .85 + .28 * Math.max(1, this.livingCount());
		boss.hp = kit.hp * grown;
		boss.maxHp = boss.hp;
		boss.r = kit.r;
		boss.speed = kit.speed;
		boss.dmg = kit.dmg;
		boss.skin = kit.skin;
		boss.atk = 0;
		boss.atkT = 1.4;
		boss.seq = 0;
		boss.cd = 1.2;
		this.bossAlive = true;
		this.bossNo = Math.max(1, this.stageN - 6);
		this.bossName = name;
		this.banner = name;
		this.bannerT = 2.4;
		this.stageT = 0;
		events.push({
			type: "sfx",
			name: "boss",
			cry: kit.kind
		});
		events.push({
			type: "boss",
			name
		});
		return true;
	},
	bossKit(kind) {
		if (kind === "hydra") return {
			kind,
			hp: 2600,
			r: 40,
			speed: 104,
			dmg: 16,
			skin: 1
		};
		if (kind === "core") return {
			kind,
			hp: 4200,
			r: 60,
			speed: 26,
			dmg: 18,
			skin: 2
		};
		if (kind === "howler") return {
			kind,
			hp: 3600,
			r: 46,
			speed: 74,
			dmg: 20,
			skin: 3
		};
		if (kind === "elite") return {
			kind,
			hp: 6400,
			r: 72,
			speed: 40,
			dmg: 24,
			skin: 9
		};
		return {
			kind: "titan",
			hp: 3e3,
			r: 66,
			speed: 30,
			dmg: 20,
			skin: 0
		};
	},
	beginFinal(events) {
		const def = stageDef(11);
		const kit = this.bossKit(def.boss);
		this.allowBoss = true;
		let boss = this.spawnEnemy(kit.kind, true);
		if (!boss) {
			const spare = this.enemies.find((e) => e.alive && !e.boss);
			if (spare) spare.alive = false;
			boss = this.spawnEnemy(kit.kind, true);
		}
		this.allowBoss = false;
		if (!boss) return false;
		this.phase = "boss";
		this.stageT = 0;
		this.bossNo = 5;
		this.bossName = def.bossTitle.ru;
		this.banner = def.bossTitle.ru;
		this.bannerT = 2.4;
		const n = Math.max(1, this.livingCount());
		boss.hp = kit.hp * (.7 + .45 * n);
		boss.maxHp = boss.hp;
		boss.dmg = kit.dmg;
		boss.r = kit.r;
		boss.speed = kit.speed;
		boss.skin = kit.skin;
		boss.atk = 0;
		boss.atkT = 2.2;
		boss.seq = 0;
		this.bossAlive = true;
		events.push({
			type: "sfx",
			name: "boss",
			cry: kit.kind
		});
		events.push({
			type: "boss",
			name: def.bossTitle.ru
		});
		return true;
	},
	pickAnchor() {
		const list = [];
		if (this.slot0in && this.player.alive && !this.player.dying && !this.player.away) list.push(this.player);
		for (const a of this.allies) if (a.connected && a.alive && !a.dying && !a.away) list.push(a);
		if (!list.length) return null;
		return list[Math.floor(this.rng() * list.length)];
	},
	hurtBodiesIn(x, y, r, dmg, events) {
		const hit = (body) => {
			if (!body.alive || body.dying || body.away) return;
			if (Math.hypot(body.x - x, body.y - y) > r + 16) return;
			this.hurtBody(body, dmg, events);
		};
		if (this.slot0in) hit(this.player);
		for (const a of this.allies) if (a.connected) hit(a);
	}
};
var KILL_TARGET = {
	fat: {
		kind: "brute",
		name: "Толстяки"
	},
	spit: {
		kind: "spitter",
		name: "Плевальщики"
	},
	bomb: {
		kind: "bomber",
		name: "Подрывники"
	},
	split: {
		kind: "splitter",
		name: "Делящиеся"
	},
	fast: {
		kind: "dart",
		name: "Бегуны"
	},
	back: {
		kind: "crawler",
		name: "Ползуны"
	}
};
var objectiveMethods = {
	startObjective() {
		this.objKind = "";
		this.objProg = 0;
		this.objDone = false;
		this.objT = 0;
		if (this.stageN < 7 || this.attract) return;
		const target = KILL_TARGET[stageDef(this.stageN).rule];
		if (target) {
			this.objKind = "kills";
			this.objEnemy = target.kind;
			this.objName = target.name;
			this.objGoal = 6 + Math.floor(this.stageN / 2);
		} else {
			this.objKind = "nohit";
			this.objName = "Без урона";
			this.objGoal = 20 + this.stageN;
		}
	},
	objectiveKill(e, events) {
		if (this.objKind !== "kills" || this.objDone || this.phase !== "wave") return;
		if (e.kind !== this.objEnemy || e.boss || e.prize) return;
		this.objProg += 1;
		if (this.objProg >= this.objGoal) this.finishObjective(events);
	},
	objectiveHurt() {
		if (this.objKind === "nohit" && !this.objDone) this.objProg = 0;
	},
	stepObjective(dt, events) {
		if (this.objKind !== "nohit" || this.objDone || this.phase !== "wave") return;
		this.objProg += dt;
		if (this.objProg >= this.objGoal) this.finishObjective(events);
	},
	finishObjective(events) {
		this.objDone = true;
		const p = this.player;
		for (let i = 0; i < 3; i++) this.dropGems(p.x + (i - 1) * 24, p.y - 20, 16);
		if (p.alive && !p.dying) p.hp = Math.min(p.maxHp, p.hp + p.maxHp * .2);
		this.ringBurst(p.x, p.y, 70);
		this.banner = "ЗАДАНИЕ ВЫПОЛНЕНО";
		this.bannerT = 2.4;
		events.push({
			type: "sfx",
			name: "levelup"
		});
	},
	objectiveText() {
		if (!this.objKind || this.phase !== "wave") return "";
		if (this.objDone) return "Задание выполнено";
		if (this.objKind === "kills") return `Задание: ${this.objName} ${this.objProg}/${this.objGoal}`;
		return `Задание: ${this.objName} ${Math.floor(this.objProg)}/${this.objGoal} с`;
	}
};
var heroMethods = {
	livingCount() {
		let n = 0;
		if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) n += 1;
		for (const ally of this.allies) if (ally.connected && ally.alive && !ally.away && !ally.dying) n += 1;
		return n;
	},
	offerPicks(events) {
		const slots = [];
		if (this.slot0in && this.player.alive && !this.player.away && !this.player.dying) slots.push(0);
		for (const a of this.allies) if (a.connected && a.alive && !a.away && !a.dying) slots.push(a.slot);
		for (const slot of slots) {
			const cards = slot === 0 ? this.draft() : this.draftFor(this.allies.find((a) => a.slot === slot));
			if (!cards.length) continue;
			this.offers.set(slot, cards);
			if (slot === 0) this.pendingCards = cards;
			events.push({
				type: "levelup",
				slot,
				cards
			});
		}
	},
	placeCovers() {
		this.covers = [];
		for (const ring of [210, 340]) {
			const n = ring < 250 ? 4 : 5;
			for (let i = 0; i < n; i++) {
				const a = i / n * Math.PI * 2 + ring * .002;
				this.covers.push({
					alive: true,
					x: Math.cos(a) * ring,
					y: Math.sin(a) * ring,
					r: 22,
					hp: 46,
					max: 46,
					hit: 0,
					burn: 0,
					tree: false
				});
			}
		}
		this.placeTrees();
	},
	placeTrees() {
		const rnd = (i) => {
			const n = Math.sin(i * 19.19 + 4.17) * 43758.5453;
			return n - Math.floor(n);
		};
		let placed = 0;
		for (let i = 0; placed < 14 && i < 48; i++) {
			const a = rnd(i) * Math.PI * 2;
			const rad = 280 + rnd(i + 30) * 980;
			const x = Math.cos(a) * rad;
			const y = Math.sin(a) * rad * .9;
			if (inCinemaZone(x, y, 50)) continue;
			let ok = true;
			for (const c of this.covers) if (Math.hypot(c.x - x, c.y - y) < 120) {
				ok = false;
				break;
			}
			if (!ok) continue;
			const r = 24 + rnd(i + 9) * 10;
			this.covers.push({
				alive: true,
				x,
				y,
				r,
				hp: 84,
				max: 84,
				hit: 0,
				burn: 0,
				tree: true
			});
			placed++;
		}
	},
	setupHero(slot) {
		const arm = () => {
			const body = this.player;
			body.maxHp = HERO.hp;
			body.hp = HERO.hp;
			body.speedMul = HERO.speed;
			body.damageMul = 1;
			body.cooldownMul = HERO.cd;
			body.regen = 0;
			body.extra = 0;
			body.thorns = 0;
			this.passives = {};
			this.weapons = [{
				id: "pulse",
				level: 1,
				cd: .2,
				ammo: -1,
				mag: -1
			}];
			this.orbit.count = 0;
			this.orbit.dmg = 0;
		};
		this.skillCd[slot] = 0;
		this.skillLeft[slot] = 0;
		if (slot <= 0) {
			arm();
			return;
		}
		this.ensureAlly(slot);
		const ally = this.allies.find((a) => a.slot === slot);
		if (ally) this.withAlly(ally, arm);
	},
	bumpUpgrade(id) {
		this.passives[id] = (this.passives[id] ?? 0) + 1;
		const p = this.player;
		if (id === "c-sd") p.damageMul *= 1.12;
		if (id === "c-sr") p.cooldownMul *= .88;
		if (id === "c-sx") p.extra += 1;
		if (id === "c-sw") p.speedMul *= 1.08;
		if (id === "c-hp") {
			const add = Math.round(p.maxHp * .15);
			p.maxHp += add;
			p.hp = Math.min(p.maxHp, p.hp + add + 10);
		}
	},
	skillMax(_slot) {
		return 12;
	},
	castSkill(slot, events) {
		if ((this.skillCd[slot] ?? 0) > 0 || this.attract) return;
		const body = slot === 0 ? this.slot0in ? this.player : null : this.allies.find((a) => a.slot === slot && a.connected);
		if (!body || !body.alive || body.dying || body.away) return;
		this.skillCd[slot] = 12;
		this.skillLeft[slot] = 5;
		this.asActor(slot, () => {
			this.ringBurst(this.player.x, this.player.y, 36);
			events.push({
				type: "sfx",
				name: "levelup"
			});
		});
	},
	asActor(slot, fn) {
		const p = this.player;
		const saved = {
			x: p.x,
			y: p.y,
			facing: p.facing,
			shootT: p.shootT,
			owner: this.shotOwner
		};
		this.shotOwner = slot;
		if (slot <= 0) {
			fn();
			this.shotOwner = saved.owner;
			return;
		}
		const ally = this.allies.find((a) => a.slot === slot);
		if (!ally) {
			this.shotOwner = saved.owner;
			return;
		}
		p.x = ally.x;
		p.y = ally.y;
		p.facing = ally.facing;
		this.withAlly(ally, fn);
		p.x = saved.x;
		p.y = saved.y;
		p.facing = saved.facing;
		p.shootT = saved.shootT;
		this.shotOwner = saved.owner;
	}
};
var sceneryMethods = {
	/** Если зомби застрял в машине или стене, сдвигает его вбок. К герою он не прыгает. */
	loose(e, p, dt) {
		if (e.boss || e.prize || e.kind === "ape" || e.kind === "block" || e.atk !== 0) {
			e.prevX = e.x;
			e.prevY = e.y;
			e.lag = 0;
			return;
		}
		const moved = Math.hypot(e.x - e.prevX, e.y - e.prevY);
		const dx = p.x - e.x;
		const dy = p.y - e.y;
		const far = Math.hypot(dx, dy);
		if (far > 130 && moved < 20 * dt) e.lag += dt;
		else e.lag = Math.max(0, e.lag - dt);
		if (e.lag > .85 && far > 1) {
			const side = (e.gid & 1) === 0 ? -1 : 1;
			const step = 42;
			e.x += -dy / far * side * step;
			e.y += dx / far * side * step;
			if (this.indoors) {
				const c = this.clampBox(e.x, e.y, e.r + 8);
				e.x = c.x;
				e.y = c.y;
			}
			this.shoveCover(e, e.r);
			e.heading = Math.atan2(p.y - e.y, p.x - e.x);
			e.lag = 0;
		}
		e.prevX = e.x;
		e.prevY = e.y;
	},
	/** Зомби обходят машины, а не стоят в них. */
	steerAround(e, tx, ty) {
		if (!this.street && !this.tunnel) return [tx, ty];
		const sp = Math.hypot(tx, ty);
		if (sp < 4) return [tx, ty];
		const hx = tx / sp;
		const hy = ty / sp;
		const look = e.r + 80;
		let sx = 0;
		let sy = 0;
		for (const c of this.covers) {
			if (!c.alive || c.prop === void 0) continue;
			const dx = c.x - e.x;
			const dy = c.y - e.y;
			const reach = look + c.r;
			if (dx * dx + dy * dy > reach * reach) continue;
			const ahead = dx * hx + dy * hy;
			if (ahead < -c.r * .5) continue;
			const side = dx * -hy + dy * hx;
			const clear = c.r + e.r + 10;
			if (Math.abs(side) > clear) continue;
			const dir = Math.abs(side) < 4 ? (e.gid & 1) === 0 ? -1 : 1 : side > 0 ? -1 : 1;
			const w = (1 - Math.max(0, ahead) / reach) * (1.2 - Math.abs(side) / clear * .6);
			sx += -hy * dir * w;
			sy += hx * dir * w;
		}
		if (sx === 0 && sy === 0) return [tx, ty];
		const nx = hx + sx * 1.8;
		const ny = hy + sy * 1.8;
		const nl = Math.hypot(nx, ny) || 1;
		return [nx / nl * sp, ny / nl * sp];
	},
	shoveCover(body, rad) {
		for (const c of this.covers) {
			if (!c.alive) continue;
			const dx = body.x - c.x;
			const dy = body.y - c.y;
			const d = Math.hypot(dx, dy) || .001;
			const need = c.r + rad;
			if (d >= need) continue;
			const nx = dx / d;
			const ny = dy / d;
			body.x = c.x + nx * need;
			body.y = c.y + ny * need;
			const vn = body.vx * nx + body.vy * ny;
			if (vn < 0) {
				body.vx -= vn * nx;
				body.vy -= vn * ny;
			}
			body.vx += -ny * 40;
			body.vy += nx * 40;
		}
		for (const bit of this.scenery) {
			if (!bit.alive) continue;
			if (bit.k === 7) {
				this.shoveScreen(body, bit, rad);
				continue;
			}
			const dx = body.x - bit.x;
			const dy = body.y - bit.y;
			const need = this.sceneryR(bit) + rad;
			if (Math.abs(dx) > need || Math.abs(dy) > need) continue;
			const d = Math.hypot(dx, dy) || .001;
			if (d >= need) continue;
			const nx = dx / d;
			const ny = dy / d;
			body.x = bit.x + nx * need;
			body.y = bit.y + ny * need;
			const vn = body.vx * nx + body.vy * ny;
			if (vn < 0) {
				body.vx -= vn * nx;
				body.vy -= vn * ny;
			}
		}
		this.shovePond(body, rad);
	},
	plantPonds() {
		const have = this.ponds[0];
		if (this.ponds.length === 1 && have && have.rx > 140) return;
		this.ponds.length = 0;
		this.ponds.push({
			x: 540,
			y: -280,
			rx: 176,
			ry: 118,
			rot: -.4
		});
	},
	shovePond(body, rad) {
		for (const p of this.ponds) {
			const dx = body.x - p.x;
			const dy = body.y - p.y;
			const cs = Math.cos(-p.rot);
			const sn = Math.sin(-p.rot);
			const lx = dx * cs - dy * sn;
			const ly = dx * sn + dy * cs;
			const rx = p.rx + rad;
			const ry = p.ry + rad;
			const q = Math.hypot(lx / rx, ly / ry);
			if (q >= 1 || q < .001) continue;
			const ox = lx / q;
			const oy = ly / q;
			const wx = ox * cs + oy * sn;
			const wy = -ox * sn + oy * cs;
			body.x = p.x + wx;
			body.y = p.y + wy;
			const d = Math.hypot(wx, wy) || 1;
			const unx = wx / d;
			const uny = wy / d;
			const vn = body.vx * unx + body.vy * uny;
			if (vn < 0) {
				body.vx -= vn * unx;
				body.vy -= vn * uny;
			}
		}
	},
	plantScenery() {
		if (!this.scenery.length) {
			const rnd = (i) => {
				const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
				return n - Math.floor(n);
			};
			for (let i = 0; i < 64; i++) {
				const a = rnd(i) * Math.PI * 2;
				const rad = (460 + rnd(i + 80) * 1e3) * arenaShape(a);
				this.scenery.push({
					x: Math.cos(a) * rad,
					y: Math.sin(a) * rad * .92,
					k: i % 7,
					s: .75 + rnd(i + 20) * .7,
					hit: 0,
					burn: 0,
					hp: 1,
					max: 1,
					alive: true
				});
			}
			for (const bit of this.scenery) {
				bit.max = this.sceneryHp(bit.k);
				bit.hp = bit.max;
				bit.alive = true;
			}
			this.placeCinema();
			this.clearCinemaLot();
			return;
		}
		this.placeCinema();
		for (const bit of this.scenery) {
			bit.hit = 0;
			bit.burn = 0;
			bit.hp = bit.max || this.sceneryHp(bit.k);
			bit.max = bit.hp;
			bit.alive = true;
		}
		this.clearCinemaLot();
	},
	placeCinema() {
		const x = CINEMA_X;
		const y = 460;
		let bit = this.scenery.find((item) => item.k === 7);
		if (!bit) {
			const hp = this.sceneryHp(7);
			bit = {
				x,
				y,
				k: 7,
				s: 1,
				hit: 0,
				burn: 0,
				hp,
				max: hp,
				alive: true
			};
			this.scenery.push(bit);
		} else {
			bit.x = x;
			bit.y = y;
			bit.alive = true;
		}
		this.placeSeats(x, y);
	},
	placeSeats(cx, cy) {
		const spots = [];
		for (let row = 0; row < 4; row++) {
			const by = cy + 28 + row * 30;
			spots.push({
				x: cx - 72,
				y: by
			});
			spots.push({
				x: cx + 72,
				y: by
			});
		}
		const seats = this.scenery.filter((bit) => bit.k === 8);
		if (seats.length === spots.length) {
			seats.forEach((bit, i) => {
				const spot = spots[i];
				bit.x = spot.x;
				bit.y = spot.y;
			});
			return;
		}
		for (let i = this.scenery.length - 1; i >= 0; i--) if (this.scenery[i].k === 8) this.scenery.splice(i, 1);
		const hp = this.sceneryHp(8);
		for (const spot of spots) this.scenery.push({
			x: spot.x,
			y: spot.y,
			k: 8,
			s: 1,
			hit: 0,
			burn: 0,
			hp,
			max: hp,
			alive: true
		});
	},
	touchScreen(bit, x, y, rad) {
		return x > bit.x - 288 - rad && x < bit.x + 288 + rad && y > bit.y - 364 - rad && y < bit.y - 30 + rad;
	},
	shoveScreen(body, bit, rad) {
		const left = bit.x - 288 - rad;
		const right = bit.x + 288 + rad;
		const top = bit.y - 364 - rad;
		const bottom = bit.y - 30 + rad;
		if (body.x <= left || body.x >= right || body.y <= top || body.y >= bottom) return;
		const dl = body.x - left;
		const dr = right - body.x;
		const dt = body.y - top;
		const db = bottom - body.y;
		const m = Math.min(dl, dr, dt, db);
		if (m === dl) {
			body.x = left;
			if (body.vx > 0) body.vx = 0;
		} else if (m === dr) {
			body.x = right;
			if (body.vx < 0) body.vx = 0;
		} else if (m === dt) {
			body.y = top;
			if (body.vy > 0) body.vy = 0;
		} else {
			body.y = bottom;
			if (body.vy < 0) body.vy = 0;
		}
	},
	clearCinemaLot() {
		const lot = this.scenery.find((item) => item.k === 7);
		if (!lot) return;
		for (const other of this.scenery) {
			if (other === lot || other.k === 7 || other.k === 8) continue;
			if (Math.hypot(other.x - lot.x, other.y - lot.y) < 280 || inCinemaZone(other.x, other.y, 20)) other.alive = false;
		}
		for (const c of this.covers) if (inCinemaZone(c.x, c.y, 40)) c.alive = false;
	},
	sceneryHp(k) {
		if (k === 8) return 36;
		if (k === 7) return 110;
		if (k === 2 || k === 3) return 90;
		if (k === 4) return 18;
		if (k === 5) return 36;
		if (k === 6) return 54;
		return 42;
	},
	sceneryR(bit) {
		if (bit.k === 8) return 20;
		if (bit.k === 7) return 0;
		if (bit.k === 6) return 20 * bit.s;
		if (bit.k === 4) return 8 * bit.s;
		if (bit.k === 5) return 9;
		if (bit.k === 2 || bit.k === 3) return 13 * bit.s;
		return 15 * bit.s;
	},
	wood(k) {
		return k === 0 || k === 1 || k === 4 || k === 6 || k === 8;
	},
	stirScenery(dt, eat = false) {
		const lit = this.flameT > 0;
		const cosA = Math.cos(this.flameAng);
		const sinA = Math.sin(this.flameAng);
		for (const bit of this.scenery) {
			if (!bit.alive) continue;
			bit.hit = Math.max(0, bit.hit - dt);
			if (bit.burn > 0 && bit.k !== 7) {
				bit.burn -= dt;
				bit.hp -= (this.wood(bit.k) ? 22 : 8) * dt;
				if (bit.hp <= 0) {
					this.breakScenery(bit);
					continue;
				}
				if (this.rng() < dt * 7) this.burst(bit.x, bit.y - 16 * bit.s, 1, 255, 120 + this.rng() * 80, 30, .32, 36);
			}
			if (!lit) continue;
			const dx = bit.x - this.flameX;
			const dy = bit.y - this.flameY;
			const dist = Math.hypot(dx, dy);
			if (dist > this.flameReach + 16 * bit.s || dist < 18 || bit.k === 7) continue;
			if (dx / dist * cosA + dy / dist * sinA < this.flameDot) continue;
			bit.burn = Math.max(bit.burn, this.wood(bit.k) ? 2.6 : 1.5);
			bit.hit = Math.max(bit.hit, .16);
		}
		if (lit) for (const c of this.covers) {
			if (!c.alive) continue;
			const dx = c.x - this.flameX;
			const dy = c.y - this.flameY;
			const dist = Math.hypot(dx, dy);
			if (dist > this.flameReach + c.r || dist < 18) continue;
			if (dx / dist * cosA + dy / dist * sinA < this.flameDot) continue;
			c.burn = Math.max(c.burn, 2.2);
			c.hit = Math.max(c.hit, .16);
		}
		for (const c of this.covers) {
			if (!c.alive) continue;
			c.hit = Math.max(0, c.hit - dt);
			if (c.burn > 0) {
				c.burn -= dt;
				if (c.tree && eat) {
					c.hp -= 26 * dt;
					if (c.hp <= 0) this.fellTree(c);
				}
				if (c.alive && this.rng() < dt * 6) this.burst(c.x, c.y - c.r, 1, 255, 110, 30, .3, 30);
			}
		}
	},
	hitPond(x, y, rad) {
		for (const p of this.ponds) {
			const dx = x - p.x;
			const dy = y - p.y;
			const cs = Math.cos(-p.rot);
			const sn = Math.sin(-p.rot);
			const lx = dx * cs - dy * sn;
			const ly = dx * sn + dy * cs;
			if ((lx / (p.rx + rad)) ** 2 + (ly / (p.ry + rad)) ** 2 < 1) return true;
		}
		return false;
	},
	hitScenery(x, y, rad, dmg) {
		for (const bit of this.scenery) {
			if (!bit.alive) continue;
			if (bit.k === 7) {
				if (this.touchScreen(bit, x, y, rad)) return true;
				continue;
			}
			const need = this.sceneryR(bit) + rad;
			const dx = x - bit.x;
			const dy = y - bit.y;
			if (dx * dx + dy * dy > need * need) continue;
			bit.hit = .26;
			bit.hp -= dmg;
			if (this.wood(bit.k)) this.burst(bit.x, bit.y - 8, 3, 70, 140, 40, .28, 70);
			else this.burst(bit.x, bit.y - 4, 2, 170, 164, 150, .2, 90);
			if (bit.hp <= 0) this.breakScenery(bit);
			return true;
		}
		return false;
	},
	breakScenery(bit) {
		if (!bit.alive) return;
		bit.alive = false;
		bit.hp = 0;
		bit.burn = 0;
		this.burst(bit.x, bit.y, 6, this.wood(bit.k) ? 90 : 160, this.wood(bit.k) ? 120 : 150, 50, .32, 80);
	},
	scorch(x, y, rad) {
		const r2 = (rad + 8) * (rad + 8);
		for (const bit of this.scenery) {
			if (!bit.alive || bit.k === 7) continue;
			const dx = bit.x - x;
			const dy = bit.y - y;
			if (dx * dx + dy * dy > r2) continue;
			bit.burn = Math.max(bit.burn, 2.2);
			bit.hit = Math.max(bit.hit, .3);
			bit.hp -= 18;
			if (bit.hp <= 0) this.breakScenery(bit);
		}
		for (const c of this.covers) {
			if (!c.alive || c.wall) continue;
			const dx = c.x - x;
			const dy = c.y - y;
			if (dx * dx + dy * dy > (rad + c.r) * (rad + c.r)) continue;
			c.burn = Math.max(c.burn, 1.8);
			c.hit = Math.max(c.hit, .3);
		}
	},
	fellTree(c) {
		if (!c.alive && c.hp <= 0) return;
		c.alive = false;
		c.hp = 0;
		c.burn = 0;
		this.burst(c.x, c.y - c.r * .4, 8, 90, 140, 48, .4, 80);
		this.burst(c.x, c.y, 4, 110, 72, 36, .35, 60);
	},
	hitCover(x, y, rad, dmg) {
		for (const c of this.covers) {
			if (!c.alive || c.wall) continue;
			if (Math.hypot(x - c.x, y - c.y) > c.r + rad) continue;
			c.hp -= dmg;
			c.hit = .28;
			if (c.hp <= 0) {
				if (c.tree) this.fellTree(c);
				else {
					c.alive = false;
					this.burst(c.x, c.y, 8, 120, 86, 48, .35, 90);
				}
			}
			return true;
		}
		return false;
	}
};
var spawningMethods = {
	beginZone(events) {
		this.zonePhase = "shrink";
		this.zoneAnim = 0;
		this.zoneHold = 10;
		this.banner = "ОПАСНОСТЬ! ЗОНА СЖИМАЕТСЯ!";
		this.bannerT = 2.8;
		this.nextZone = 120 + this.rng() * 80;
		events.push({
			type: "sfx",
			name: "rocket"
		});
	},
	stepZone(dt, events) {
		if (this.surgeT > 0) {
			this.surgeT -= dt;
			if (this.surgeT <= 0 && this.surgeOn) {
				this.player.damageMul /= 1.35;
				this.player.speedMul /= 1.1;
				this.surgeOn = false;
			}
		}
		if (this.attract || this.indoors) return;
		if (this.zonePhase === "idle") {
			if (this.phase === "boss" || this.phase === "clear") return;
			this.nextZone -= dt;
			if (this.nextZone <= 0) this.beginZone(events);
			return;
		}
		const shrinkTo = .4;
		if (this.zonePhase === "shrink") {
			this.zoneAnim = Math.min(1, this.zoneAnim + dt / 2.5);
			const u = this.zoneAnim;
			const t = 1 - (1 - u) * (1 - u);
			this.zoneR = 1 + -.6 * t;
			if (this.zoneAnim >= 1) {
				this.zoneR = shrinkTo;
				this.zonePhase = "hold";
				this.zoneHold = 10;
			}
		} else if (this.zonePhase === "hold") {
			this.zoneR = shrinkTo;
			this.zoneHold -= dt;
			if (this.zoneHold <= 0) {
				if (!this.surgeOn && this.player.alive && !this.player.dying) {
					this.player.damageMul *= 1.35;
					this.player.speedMul *= 1.1;
					this.surgeOn = true;
				}
				this.surgeT = 12;
				this.banner = "УСИЛЕНИЕ";
				this.bannerT = 1.6;
				this.zonePhase = "open";
				this.zoneAnim = 0;
				events.push({
					type: "sfx",
					name: "levelup"
				});
				if (!this.attract) events.push({
					type: "feat",
					name: "zone"
				});
			}
		} else if (this.zonePhase === "open") {
			this.zoneAnim = Math.min(1, this.zoneAnim + dt / 2.2);
			const t = this.zoneAnim * this.zoneAnim * (3 - 2 * this.zoneAnim);
			this.zoneR = shrinkTo + .6 * t;
			if (this.zoneAnim >= 1) {
				this.zoneR = 1;
				this.zonePhase = "idle";
			}
		}
	},
	arenaR() {
		if (this.indoors) return 4e3;
		return ARENA * this.zoneR;
	},
	edgeR(x, y) {
		if (this.indoors) return 4e3;
		return this.arenaR() * arenaShape(Math.atan2(y, x));
	},
	rollEvent(events) {
		const r = this.rng();
		if (r < .22) {
			const ang = this.player.facing + Math.PI;
			for (let i = 0; i < 4; i++) {
				const a = ang + (i - 1.5) * .4;
				const spot = clampDisk(this.player.x + Math.cos(a) * 380, this.player.y + Math.sin(a) * 380, 24, this.arenaR());
				const kind = i === 0 && this.stageN >= 4 ? "spitter" : this.pickKind(this.player.time);
				this.spawnEnemy(kind, false, spot);
			}
		} else if (r < .46) for (let i = 0; i < 8; i++) this.spawnEnemy(this.pickKind(this.player.time), false);
		else if (r < .64) {
			this.spawnEnemy("elite", false);
			let last = null;
			for (const e of this.enemies) if (e.alive && e.kind === "elite") last = e;
			if (last) {
				last.hp *= 2.4;
				last.maxHp = last.hp;
				last.r *= 1.25;
				last.xp += 18;
			}
		} else if (r < .68) this.eclipseT = 1.2;
		else if (r < .84) {
			this.dropGems(this.player.x + 40, this.player.y, 16);
			this.spawnLauncher(this.player.x, this.player.y);
			for (const w of this.weapons) if (w.mag > 0 && w.id !== "gl" && w.id !== "mg") w.ammo = w.mag;
			events.push({
				type: "sfx",
				name: "pickup"
			});
		} else for (let i = 0; i < 5; i++) this.spawnEnemy("swarm", false);
	},
	pickKind(t) {
		if (!this.indoors && this.fightN() >= 2 && this.rng() < (this.fightN() >= 6 ? .2 : .13)) return "block";
		const rule = stageDef(this.stageN).rule;
		const bias = this.rng();
		if (rule === "slow") {
			const roll = this.rng();
			if (roll < .4) return "wisp";
			if (roll < .68) return "dart";
			if (roll < .86) return "brute";
			return "crawler";
		}
		if (rule === "fast" && bias < .62) return "dart";
		if (rule === "fat" && bias < .55) return "brute";
		if (rule === "spit" && bias < .35) return "spitter";
		if (rule === "bomb" && bias < .55) return "bomber";
		if (rule === "hop" && bias < .58) return "crawler";
		if (rule === "split" && bias < .6) return "splitter";
		if (rule === "elite" && bias < .42) return "brute";
		if (rule === "back" && bias < .34) return "dart";
		const r = this.rng();
		const band = (this.fightN() - 1) % 5 + 1;
		if (band === 1) return t < 12 ? r < .62 ? "wisp" : "dart" : t < 20 || r < .8 ? "wisp" : r < .92 ? "splitter" : "crawler";
		if (band === 2) return r < .46 ? "dart" : r < .66 ? "wisp" : r < .84 ? "splitter" : "bomber";
		if (band === 3) return r < .2 ? "brute" : r < .36 ? "spitter" : r < .52 ? "wisp" : r < .7 ? "splitter" : r < .88 ? "bomber" : "crawler";
		if (band === 4) return r < .22 ? "dart" : r < .38 ? "spitter" : r < .54 ? "bomber" : r < .72 ? "splitter" : r < .86 ? "crawler" : "swarm";
		if (r < .14) return "brute";
		if (r < .28) return "spitter";
		if (r < .44) return "splitter";
		if (r < .58) return "crawler";
		if (r < .72) return "dart";
		if (r < .9) return "bomber";
		return "wisp";
	},
	/** На «плевке» и «делении» зомби только сбавляют шаг. С места они не прыгают. */
	trickMove(e, fx, fy, _dist, _dt) {
		const rule = stageDef(this.stageN).rule;
		const blink = rule === "spit";
		const dig = rule === "split";
		if (e.hide >= 2) e.hide = 0;
		if (!blink && !dig) return null;
		e.hide = 0;
		const mul = blink && e.phase % 2.5 < .45 ? .55 : .9;
		return {
			tx: fx * e.speed * mul,
			ty: fy * e.speed * mul
		};
	},
	splitPurple(parent) {
		const kids = [];
		for (let i = 0; i < 3; i++) {
			const ang = Math.PI * 2 * i / 3;
			const child = this.spawnEnemy(parent.kind, false, {
				x: parent.x + Math.cos(ang) * 18,
				y: parent.y + Math.sin(ang) * 18
			}, false, true);
			if (child) kids.push(child);
		}
		if (kids.length < 2) {
			for (const child of kids) child.alive = false;
			parent.cd = 1.4;
			return false;
		}
		for (const child of kids) {
			child.kind = parent.kind;
			child.skin = parent.skin;
			child.r = Math.max(26, parent.r * .46);
			child.hp = Math.max(6, parent.hp * .34);
			child.maxHp = child.hp;
			child.speed = parent.speed * 2.45;
			child.dmg = Math.max(3, parent.dmg * .5);
			child.xp = 1;
			child.bits = 4;
			child.seen = parent.gid;
			child.ax = parent.r;
			child.ay = parent.hp;
			child.atk = 0;
			child.atkT = parent.speed;
			child.boss = false;
			child.hide = 0;
			child.cd = .3;
			child.prize = 0;
		}
		parent.alive = false;
		return true;
	},
	purplePull(e, fx, fy, dist) {
		let core = null;
		for (const o of this.enemies) if (o.alive && o.bits === 5 && o.seen === e.seen) {
			core = o;
			break;
		}
		if (e.bits === 4 && dist < 84 && !core) {
			e.bits = 5;
			e.speed = Math.max(26, (e.atkT || e.speed) * .4);
			core = e;
		}
		if (e.bits === 5) {
			let left = 0;
			for (const o of this.enemies) if (o.alive && o !== e && o.seen === e.seen && (o.bits === 4 || o.bits === 5)) left++;
			if (left === 0) {
				e.bits = 0;
				e.r = e.ax || e.r * 2.1;
				e.hp = Math.max(e.hp, e.ay || e.hp);
				e.maxHp = Math.max(e.maxHp, e.hp);
				e.speed = e.atkT || e.speed;
				e.seen = 0;
				e.cd = 3.4;
				e.hide = 0;
				return {
					tx: fx * e.speed * .65,
					ty: fy * e.speed * .65
				};
			}
			return {
				tx: fx * 36,
				ty: fy * 36
			};
		}
		if (core && core !== e) {
			const dx = core.x - e.x;
			const dy = core.y - e.y;
			const d = Math.hypot(dx, dy) || 1;
			if (d < e.r + core.r + 8) {
				core.hp += e.hp * .45;
				core.maxHp = Math.max(core.maxHp, core.hp);
				e.alive = false;
				return {
					tx: 0,
					ty: 0
				};
			}
			return {
				tx: dx / d * e.speed * 1.4,
				ty: dy / d * e.speed * 1.4
			};
		}
		return {
			tx: fx * e.speed * 1.65,
			ty: fy * e.speed * 1.65
		};
	},
	chaseGait(e, fx, fy) {
		const rule = stageDef(this.stageN).rule;
		const base = e.speed;
		if (rule === "slow") return {
			tx: fx * base,
			ty: fy * base
		};
		if (rule === "fast") return {
			tx: fx * base * 1.15,
			ty: fy * base * 1.15
		};
		if (rule === "fat" || rule === "elite") return {
			tx: fx * base * .62,
			ty: fy * base * .62
		};
		if (rule === "back") {
			const weave = Math.sin(e.phase * 2.6 + e.gid);
			return {
				tx: fx * base * .9 - fy * base * .7 * weave,
				ty: fy * base * .9 + fx * base * .7 * weave
			};
		}
		if (rule === "mix" && e.gid % 2 === 0) {
			const period = .95;
			const mul = e.phase % period > period * .42 ? 2.4 : .05;
			return {
				tx: fx * base * mul,
				ty: fy * base * mul
			};
		}
		if (rule === "bomb") return {
			tx: fx * base * 1.2,
			ty: fy * base * 1.2
		};
		return {
			tx: fx * base,
			ty: fy * base
		};
	},
	/** Зомби на поле. Стрелки за краем арену не держат. */
	fieldClear() {
		for (const e of this.enemies) if (e.alive && e.bits !== 1) return false;
		return true;
	},
	aliveEnemies() {
		let n = 0;
		for (const e of this.enemies) if (e.alive) n++;
		return n;
	},
	offscreenPoint() {
		if (this.street) return this.streetSpot();
		if (this.tunnel) return this.tunnelSpot();
		if (this.indoors) return this.doorSpot();
		const p = (this.coop ? this.pickAnchor() : null) ?? this.player;
		const limit = this.arenaR() - 48;
		const squeezed = this.zoneR < .95;
		if (!squeezed && stageDef(this.stageN).rule === "back") {
			const ang = this.player.facing + Math.PI + (this.rng() - .5) * 1.2;
			const dist = 460 + this.rng() * 220;
			const x = p.x + Math.cos(ang) * dist;
			const y = p.y + Math.sin(ang) * dist;
			if (Math.hypot(x, y) <= this.edgeR(x, y) - 48) return {
				x,
				y
			};
		}
		for (let i = 0; i < 12; i++) {
			const ang = this.rng() * Math.PI * 2;
			const dist = squeezed ? limit * (.55 + this.rng() * .35) : this.player.time < 16 ? 480 + this.rng() * 200 : 720 + this.rng() * 260;
			const x = p.x + Math.cos(ang) * dist;
			const y = p.y + Math.sin(ang) * dist;
			if (Math.hypot(x, y) <= this.edgeR(x, y) - 48) return {
				x,
				y
			};
		}
		const d = Math.hypot(p.x, p.y) || 1;
		const step = Math.min(720, Math.max(180, d * .55));
		return clampDisk(p.x - p.x / d * step, p.y - p.y / d * step, 48, this.arenaR());
	},
	spawnEnemy(kind, boss, at, baby = false, loose = false) {
		if ((kind === "titan" || kind === "hydra" || kind === "core" || kind === "howler") && !(boss && (this.allowBoss || this.phase === "boss"))) return;
		if (boss && !this.allowBoss && this.phase !== "boss") boss = false;
		if (!loose && !boss && kind !== "ape" && !this.attract && this.phase === "wave" && this.waveSpawned >= this.waveBudget) return;
		const slot = this.enemies.find((e) => !e.alive);
		if (!slot) return;
		const spec = KIND$1[kind];
		const ang = this.rng() * Math.PI * 2;
		const grown = 1 + Math.min(1.2, this.player.time / 520);
		const wave = this.fightN();
		const band = (wave - 1) % 5 + 1;
		const scale = kind === "ape" ? 1 : stageScale(wave) * (boss ? 1.05 : grown);
		const spot = at ? clampDisk(at.x + Math.cos(ang) * (18 + this.rng() * 16), at.y + Math.sin(ang) * (18 + this.rng() * 16), 18, this.arenaR()) : this.offscreenPoint();
		slot.alive = true;
		slot.kind = kind;
		slot.x = spot.x;
		slot.y = spot.y;
		slot.vx = 0;
		slot.vy = 0;
		slot.r = spec.r * (boss ? 1.05 : at ? .82 : 1);
		slot.hp = spec.hp * scale * (at ? .55 : 1) * (band === 1 && !boss ? 1.45 : 1) * (band === 3 && !boss ? 1.2 : 1) * (band === 5 && !boss ? 1.35 : 1) * (wave >= 6 && !boss ? 1.12 + (wave - 6) * .06 : 1);
		slot.maxHp = slot.hp;
		const pace = band === 1 ? .95 : band === 2 ? 1.22 : band === 3 ? .92 : band === 4 ? 1.4 : 1.05;
		slot.speed = kind === "ape" ? spec.speed : spec.speed * (.92 + this.rng() * .16) * pace * (wave >= 6 ? 1.05 : 1);
		const rule = stageDef(this.stageN).rule;
		if (kind !== "ape" && !boss) {
			if (rule === "slow") slot.speed *= 1.05;
			if (rule === "fast") slot.speed *= 1.28;
			if (rule === "fat") slot.xp = Math.round(spec.xp * 1.85);
			if (rule === "elite") {
				slot.hp *= 1.28;
				slot.maxHp = slot.hp;
				slot.r *= 1.1;
				slot.xp = Math.round(spec.xp * 1.4);
			}
		}
		slot.dmg = spec.dmg * (band === 1 ? 1.15 : band === 4 ? 1.15 : band === 5 ? 1.2 : 1) * (wave >= 8 ? 1.1 : 1);
		slot.xp = spec.xp;
		slot.flash = 0;
		slot.burn = 0;
		slot.kx = 0;
		slot.ky = 0;
		slot.boss = boss;
		slot.cd = kind === "ape" ? .2 : 1.1;
		slot.phase = kind === "ape" ? 0 : 0;
		slot.skin = wave - 1;
		slot.heading = Math.atan2(this.player.y - slot.y, this.player.x - slot.x);
		slot.cruise = 0;
		slot.hide = 0;
		slot.bits = 0;
		slot.prize = 0;
		slot.mark = 0;
		slot.seen = 0;
		slot.poke = 0;
		slot.gag = 0;
		slot.told = 0;
		slot.gid = ++this.nextGid;
		slot.atk = 0;
		slot.atkT = 0;
		slot.bite = 0;
		slot.ax = 0;
		slot.ay = 0;
		slot.seq = 0;
		slot.lag = 0;
		slot.prevX = slot.x;
		slot.prevY = slot.y;
		if (!boss && !at && !baby && kind === "spitter" && this.stageN > 6 && this.rng() < .7) {
			const ang = Math.atan2(this.player.y, this.player.x) + (this.rng() - .5) * 1.8;
			const rad = this.edgeR(Math.cos(ang), Math.sin(ang)) + 28 + this.rng() * 54;
			slot.x = Math.cos(ang) * rad;
			slot.y = Math.sin(ang) * rad;
			slot.bits = 1;
		}
		if (kind === "ape") {
			slot.r = 18;
			slot.speed = 480;
			slot.hp = 170;
			slot.maxHp = 170;
			slot.dmg = 14;
			slot.skin = 3;
			slot.xp = 28;
		}
		if (boss) {
			const grownBoss = stageScale(this.stageN);
			if (band === 1) {
				slot.hp = 1200 * grownBoss;
				slot.r = 50;
				slot.speed = 26;
				slot.dmg = 14;
			} else if (band === 2) {
				slot.hp = 860 * grownBoss;
				slot.r = 34;
				slot.speed = 112;
				slot.dmg = 12;
			} else if (band === 3) {
				slot.hp = 1500 * grownBoss;
				slot.r = 54;
				slot.speed = 24;
				slot.dmg = 16;
			} else if (band === 4) {
				slot.hp = 1080 * grownBoss;
				slot.r = 40;
				slot.speed = 76;
				slot.dmg = 16;
			} else {
				slot.hp = 1900 * grownBoss * (wave >= 10 ? 1.35 : 1);
				slot.r = 62;
				slot.speed = wave >= 10 ? 28 : 34;
				slot.dmg = wave >= 10 ? 22 : 18;
			}
			slot.maxHp = slot.hp;
			slot.skin = wave - 1;
			if (wave < 10) {
				slot.hp *= .46 + (wave - 1) * .07;
				slot.maxHp = slot.hp;
			}
		}
		if (kind !== "ape" && wave >= 6 && !baby) slot.r *= 1.22 + (wave - 6) * .16;
		if (baby) {
			slot.kind = "swarm";
			slot.r = 7;
			slot.hp = 8;
			slot.maxHp = 8;
			slot.speed = 148;
			slot.dmg = 4;
			slot.xp = 1;
			slot.boss = false;
		}
		if (!boss && slot.kind !== "block") slot.r = Math.max(slot.r, 26);
		if (!loose && !boss && kind !== "ape" && !this.attract && this.phase === "wave") this.waveSpawned += 1;
		return slot;
	},
	spawnPrize() {
		const slot = this.spawnEnemy("dart", false);
		if (!slot) return;
		slot.prize = 1;
		slot.hp = 28;
		slot.maxHp = 28;
		slot.r = 26;
		slot.speed = 210;
		slot.dmg = 0;
		slot.xp = 36;
		slot.skin = 1;
		slot.bits = 0;
		slot.burn = 0;
		if (this.phase === "wave" && !this.attract) this.waveSpawned = Math.max(0, this.waveSpawned - 1);
	},
	spawnHalf(parent) {
		const child = this.spawnEnemy("wisp", false, {
			x: parent.x,
			y: parent.y
		});
		if (!child) return;
		child.kind = "wisp";
		child.r = Math.max(26, parent.r * .78);
		child.hp = Math.max(16, parent.maxHp * .55);
		child.maxHp = child.hp;
		child.speed = Math.max(70, parent.speed * 1.05);
		child.dmg = Math.max(5, parent.dmg * .75);
		child.xp = Math.max(2, Math.round(parent.xp * .5));
		child.boss = false;
		child.skin = parent.skin;
	}
};
var enemiesMethods = { stepEnemies(dt, events) {
	this.tele = null;
	for (const e of this.enemies) {
		if (!e.alive) continue;
		e.flash = Math.max(0, e.flash - dt);
		e.poke = Math.max(0, e.poke - dt);
		e.gag = Math.max(0, e.gag - dt);
		e.burn = Math.max(0, e.burn - dt);
		if (e.burn > 0 && e.kind !== "ape") {
			e.hp -= 9 * dt;
			if (e.hp <= 0) this.hurtEnemy(e, .01, e.x, e.y, [], false);
		}
		if (!e.boss && e.seq > 0) e.seq = Math.max(0, e.seq - dt);
		e.cd -= dt;
		e.mark = 0;
		if (e.kind !== "ape" && e.gag <= 0) e.phase += dt;
		const hunt = this.coop ? this.nearestBody(e.x, e.y) : this.player.away ? null : this.player;
		const p = hunt ?? this.player;
		let ax = hunt ? hunt.x : 0;
		let ay = hunt ? hunt.y : 0;
		if (hunt && !e.boss && !e.prize && e.kind !== "block") {
			if (this.street) {
				const side = e.gid % 2 === 0 ? -1 : 1;
				ax += side * (this.stillT > .85 ? 88 : 34);
			} else if (this.indoors && !this.tunnel && e.y > 420) {
				ax = (e.gid % 2 === 0 ? -1 : 1) * 170;
				ay = 370;
			}
		}
		let fx = ax - e.x;
		let fy = ay - e.y;
		const dist = Math.hypot(fx, fy) || 1;
		fx /= dist;
		fy /= dist;
		let tx = fx * e.speed;
		let ty = fy * e.speed;
		if (e.prize) {
			tx = -fx * e.speed;
			ty = -fy * e.speed;
			if (this.rng() < dt * 10) this.burst(e.x, e.y, 1, 255, 210, 70, .25, 24);
			if (dist > 980) {
				e.alive = false;
				continue;
			}
		} else if (e.kind === "titan" && e.boss) {
			const period = 2.15;
			const wind = Math.floor(e.phase / period);
			const prev = Math.floor((e.phase - dt) / period);
			const slam = wind % 2 === 1;
			const left = period - e.phase % period;
			if (!slam && left < .8) {
				tx = fx * e.speed * .08;
				ty = fy * e.speed * .08;
				this.arm(e, left, .8);
				this.tele = {
					k: 1,
					x: e.x,
					y: e.y,
					r: 190,
					a: 0,
					t: left,
					max: .8
				};
			} else {
				tx = fx * e.speed * (slam ? .16 : .9);
				ty = fy * e.speed * (slam ? .16 : .9);
				if (!slam) this.tele = null;
			}
			if (wind !== prev && slam) {
				this.hitCircle(e.x, e.y, 190, e.dmg * 1.4, events, 220);
				this.ringBurst(e.x, e.y, 180);
				this.fan(e, fx, fy, 8, 1.7, 210);
				this.tele = null;
				events.push({
					type: "sfx",
					name: "explode"
				});
			}
		} else if (e.kind === "hydra" && e.boss) {
			const beat = Math.floor(e.phase / 1.15);
			const dash = beat % 3 === 2;
			tx = fx * e.speed * (dash ? 3.1 : .85);
			ty = fy * e.speed * (dash ? 3.1 : .85);
			if (dash && beat !== Math.floor((e.phase - dt) / 1.15)) {
				this.ringBurst(e.x, e.y, 36);
				this.fan(e, fx, fy, 6, 1.15, 280);
				this.tele = null;
			}
			if (beat % 3 === 1) {
				const left = 1.15 - e.phase % 1.15;
				tx = fx * e.speed * .12;
				ty = fy * e.speed * .12;
				this.arm(e, left, .7);
				this.tele = {
					k: 2,
					x: e.x,
					y: e.y,
					r: 460,
					a: Math.atan2(fy, fx),
					t: Math.max(0, left),
					max: .7
				};
			} else if (!dash) this.tele = null;
		} else if (e.kind === "core" && e.boss) {
			if (e.cd <= 0) {
				e.cd = 2.4;
				for (let i = 0; i < 5; i++) this.spawnEnemy("swarm", false, {
					x: e.x,
					y: e.y
				}, true);
				this.spray(e, 10, 170, e.phase);
				this.hitCircle(e.x, e.y, 120, e.dmg, events, 80);
				this.ringBurst(e.x, e.y, 110);
				this.tele = null;
			} else if (e.cd < .85) {
				tx *= .08;
				ty *= .08;
				this.arm(e, e.cd, .85);
				this.tele = {
					k: 1,
					x: e.x,
					y: e.y,
					r: 120,
					a: 0,
					t: e.cd,
					max: .85
				};
			}
		} else if (e.kind === "howler" && e.boss) {
			const cloaked = e.phase % 7 > 4.6;
			e.hide = cloaked ? 1 : 0;
			if (cloaked) {
				tx = fx * e.speed * 2.1;
				ty = fy * e.speed * 2.1;
				this.tele = null;
			} else {
				const period = 1.15;
				const now = Math.floor(e.phase / period);
				const prev = Math.floor((e.phase - dt) / period);
				const air = now % 2 === 1;
				tx = fx * e.speed * (air ? 2.8 : .32);
				ty = fy * e.speed * (air ? 2.8 : .32);
				if (prev !== now && !air) {
					this.hitCircle(e.x, e.y, 175, e.dmg * 1.25, events, 200);
					this.ringBurst(e.x, e.y, 165);
					this.fan(e, fx, fy, 8, 2.2, 240);
					this.tele = null;
					events.push({
						type: "sfx",
						name: "explode"
					});
				}
				if (air) {
					const left = period - e.phase % period;
					if (left < .7) {
						tx = fx * e.speed * .2;
						ty = fy * e.speed * .2;
					}
					this.arm(e, left, .7);
					this.tele = {
						k: 1,
						x: e.x + fx * 36,
						y: e.y + fy * 36,
						r: 175,
						a: 0,
						t: Math.max(0, left),
						max: .7
					};
				}
			}
		} else if (e.kind === "elite" && e.boss) {
			const rage = e.hp / e.maxHp < .34 ? 2 : e.hp / e.maxHp < .66 ? 1 : 0;
			const variant = e.skin >= 9 ? 2 : e.skin >= 6 ? 1 : 0;
			{
				const tgt = hunt ?? this.player;
				const rest = (rage === 2 ? 1.1 : rage === 1 ? 1.6 : 2.2) * (variant === 0 ? 1.3 : 1);
				if (e.atk === 0) {
					tx = fx * e.speed * (.9 + rage * .25);
					ty = fy * e.speed * (.9 + rage * .25);
					e.atkT -= dt;
					if (e.atkT <= 0) {
						const order = variant === 0 ? [
							1,
							2,
							1,
							2
						] : variant === 1 ? [
							3,
							2,
							3,
							1
						] : [
							1,
							2,
							3,
							2,
							1,
							3
						];
						e.atk = order[e.seq % order.length];
						if (variant === 2 && rage === 2 && e.seq % 3 === 2) e.atk = 5;
						e.seq += 1;
						e.ax = tgt.x;
						e.ay = tgt.y;
						e.atkT = e.atk === 1 ? 1.2 : e.atk === 2 ? .9 : e.atk === 5 ? 1.1 : 1.05;
					}
				} else if (e.atk <= 3 || e.atk === 5) {
					tx = 0;
					ty = 0;
					const wind = e.atk === 1 ? 1.2 : e.atk === 2 ? .9 : e.atk === 5 ? 1.1 : 1.05;
					e.atkT -= dt;
					this.arm(e, e.atkT, wind);
					const slamR = 135 + rage * 15;
					if (e.atk === 1) this.tele = {
						k: 1,
						x: e.ax,
						y: e.ay,
						r: slamR,
						a: 0,
						t: Math.max(0, e.atkT),
						max: wind
					};
					else if (e.atk === 5) this.tele = {
						k: 1,
						x: e.x,
						y: e.y,
						r: 210,
						a: 0,
						t: Math.max(0, e.atkT),
						max: wind
					};
					else if (e.atk === 2) {
						if (e.atkT > .25) {
							e.ax = tgt.x;
							e.ay = tgt.y;
						}
						this.tele = {
							k: 2,
							x: e.x,
							y: e.y,
							r: 480,
							a: Math.atan2(e.ay - e.y, e.ax - e.x),
							t: Math.max(0, e.atkT),
							max: wind
						};
					} else {
						if (e.atkT > .3) {
							e.ax = tgt.x;
							e.ay = tgt.y;
						}
						this.tele = {
							k: 3,
							x: e.x,
							y: e.y,
							r: e.r,
							a: Math.atan2(e.ay - e.y, e.ax - e.x),
							t: Math.max(0, e.atkT),
							max: wind
						};
					}
					if (e.atkT <= 0) {
						if (e.atk === 1) {
							this.hurtBodiesIn(e.ax, e.ay, slamR, e.dmg * 1.3, events);
							this.ringBurst(e.ax, e.ay, slamR);
							this.addGlow(e.ax, e.ay, slamR * 1.3, .5);
							this.kick(3, 4);
							events.push({
								type: "sfx",
								name: "explode"
							});
							if (rage >= 1) {
								const ang0 = e.phase;
								for (let i = 0; i < 8 + rage * 4; i++) {
									const a = ang0 + i / (8 + rage * 4) * Math.PI * 2;
									this.shootEnemy({
										...e,
										x: e.ax,
										y: e.ay,
										r: 0
									}, Math.cos(a), Math.sin(a), 200);
								}
							}
							e.atk = 0;
							e.atkT = rest;
							this.tele = null;
						} else if (e.atk === 5) {
							this.hurtBodiesIn(e.x, e.y, 210, e.dmg * 1.2, events);
							this.ringBurst(e.x, e.y, 210);
							this.addGlow(e.x, e.y, 260, .5);
							this.kick(3, 4);
							for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 14; i++) {
								const a = i / 14 * Math.PI * 2 + ring * .22;
								this.shootEnemy(e, Math.cos(a), Math.sin(a), 170 + ring * 60);
							}
							events.push({
								type: "sfx",
								name: "explode"
							});
							e.atk = 0;
							e.atkT = rest;
							this.tele = null;
						} else if (e.atk === 2) {
							const base = Math.atan2(e.ay - e.y, e.ax - e.x);
							const n = (variant === 0 ? 5 : 7) + rage * 2;
							for (let i = 0; i < n; i++) {
								const a = base - .55 + 1.1 * i / (n - 1);
								this.shootEnemy(e, Math.cos(a), Math.sin(a), 230);
							}
							events.push({
								type: "sfx",
								name: "rocket"
							});
							e.atk = 0;
							e.atkT = rest;
							this.tele = null;
						} else {
							e.ax = Math.atan2(e.ay - e.y, e.ax - e.x);
							e.atk = 4;
							e.atkT = .7;
							e.heading = e.ax;
							e.cruise = 520;
							this.tele = null;
						}
					}
				} else {
					e.atkT -= dt;
					e.heading = e.ax;
					tx = Math.cos(e.ax) * 520;
					ty = Math.sin(e.ax) * 520;
					if (e.atkT <= 0) {
						e.atk = 0;
						e.atkT = rest;
						e.cruise = e.speed;
						this.ringBurst(e.x, e.y, 60);
					}
				}
				if (variant >= 1 && rage >= 1 && e.atk === 0) {
					if (Math.floor(e.phase / 6.5) !== Math.floor((e.phase - dt) / 6.5)) {
						let minions = 0;
						for (const o of this.enemies) if (o.alive && !o.boss) minions++;
						if (minions < 12 && this.aliveEnemies() < this.enemyCap - 4) for (let i = 0; i < 2 + rage; i++) this.spawnEnemy(rage === 2 ? "dart" : "wisp", false, {
							x: e.x,
							y: e.y
						});
					}
				}
			}
		} else if (e.atk === 6) {
			e.atkT -= dt;
			const lx = e.ax - e.x;
			const ly = e.ay - e.y;
			const ld = Math.hypot(lx, ly) || 1;
			tx = lx / ld * 460;
			ty = ly / ld * 460;
			if (e.atkT <= 0 || ld < 18) {
				e.atk = 0;
				e.seq = 1.35;
			}
		} else if (e.kind === "spitter") {
			const outside = e.bits === 1;
			const reach = outside ? 760 : 320;
			const back = dist < 150 ? -.55 : dist > (outside ? 520 : 260) ? 1 : .2;
			tx = fx * e.speed * (outside ? .35 : back);
			ty = fy * e.speed * (outside ? .35 : back);
			if (outside) {
				tx += -fy * e.speed * .85;
				ty += fx * e.speed * .85;
			}
			if (e.cd <= 0 && dist < reach) {
				e.cd = outside ? 1.15 : 1.45;
				this.shootEnemy(e, fx, fy, outside ? 210 : 188);
			}
			if (dist < reach && e.cd < .55) {
				tx *= .12;
				ty *= .12;
			}
			if (dist < reach) this.arm(e, e.cd, .55);
		} else if (e.kind === "bomber") {
			const near = dist < e.r + 34;
			tx = fx * e.speed * (near ? 1.65 : 1.28);
			ty = fy * e.speed * (near ? 1.65 : 1.28);
			if (near && e.cd > .38) e.cd = .38;
			if (!near && e.cd < .9) e.cd = 1.1;
			if (near && e.cd <= 0) {
				e.cd = 99;
				this.detonate(e.x, e.y, 74, 18, events);
				this.hurtEnemy(e, e.hp + 1, e.x, e.y, events, true);
				continue;
			}
			if (near) this.arm(e, e.cd, .38);
		} else if (e.kind === "ape") {
			const flee = e.phase >= 1;
			const spd = flee ? 540 : 460;
			tx = (flee ? -fx : fx) * spd;
			ty = (flee ? -fy : fy) * spd;
			if (flee && (dist > 980 || e.cd <= 0)) e.alive = false;
		} else if (e.bits === 4 || e.bits === 5) {
			const pull = this.purplePull(e, fx, fy, dist);
			if (!e.alive) continue;
			tx = pull.tx;
			ty = pull.ty;
		} else if (stageDef(this.stageN).rule === "hop" && !e.boss && !e.prize && dist > 230 && e.cd <= 0 && e.r >= 12) {
			if (this.splitPurple(e)) continue;
			const gait = this.chaseGait(e, fx, fy);
			tx = gait.tx;
			ty = gait.ty;
		} else {
			const trick = this.trickMove(e, fx, fy, dist, dt);
			if (trick) {
				tx = trick.tx;
				ty = trick.ty;
			} else {
				const gait = this.chaseGait(e, fx, fy);
				tx = gait.tx;
				ty = gait.ty;
			}
		}
		if (e.alive && !e.boss && !e.prize && e.kind !== "ape" && e.bits !== 1 && e.bits < 4 && this.orbit.count > 0 && e.atk !== 6 && e.seq <= 0 && dist < 118) {
			const body = hunt ?? this.player;
			const rear = body.facing + Math.PI + (this.rng() - .5) * .7;
			e.atk = 6;
			e.atkT = .42;
			e.ax = body.x + Math.cos(rear) * 24;
			e.ay = body.y + Math.sin(rear) * 24;
			const lx = e.ax - e.x;
			const ly = e.ay - e.y;
			const ld = Math.hypot(lx, ly) || 1;
			tx = lx / ld * 460;
			ty = ly / ld * 460;
		}
		if (this.stageN > 6 && !e.boss && !e.prize && e.kind !== "ape" && e.kind !== "bomber" && e.kind !== "block" && (e.kind === "dart" || e.gid % 4 === 0)) {
			const side = e.poke <= 0 ? this.dodgeShot(e) : null;
			if (side) {
				tx = side.x * e.speed * 1.85;
				ty = side.y * e.speed * 1.85;
				e.kx += side.x * 240;
				e.ky += side.y * 240;
				e.poke = .42;
			} else if (e.poke > .16) {
				tx *= .28;
				ty *= .28;
			}
		}
		if (e.gag > 0) {
			tx *= .22;
			ty *= .22;
		} else if (this.street && !e.boss && !e.prize && e.kind !== "block" && e.kind !== "ape") {
			if (Math.hypot(e.x, e.y) > Math.hypot(this.player.x, this.player.y) + 50) {
				tx *= .7;
				ty *= .7;
			}
			if (this.stillT > .85) {
				tx *= 1.34;
				ty *= 1.34;
			}
		}
		if (e.boss && e.mark > .16) {
			if (e.told === 0) {
				e.told = 1;
				events.push({
					type: "sfx",
					name: "wind"
				});
			}
		} else e.told = 0;
		if (this.street || this.tunnel) {
			const turned = this.steerAround(e, tx, ty);
			tx = turned[0];
			ty = turned[1];
		}
		if (e.kind === "ape") {
			e.heading = Math.atan2(ty, tx);
			e.cruise = Math.hypot(tx, ty);
		} else {
			const wantSpd = Math.hypot(tx, ty);
			if (wantSpd > 4) {
				const wantAng = Math.atan2(ty, tx);
				const diff = Math.atan2(Math.sin(wantAng - e.heading), Math.cos(wantAng - e.heading));
				const rate = (e.kind === "block" ? 2.3 : wantSpd > e.speed * 1.7 ? 8 : 3.1) * dt;
				e.heading += Math.abs(diff) <= rate ? diff : Math.sign(diff) * rate;
			}
			const snap = wantSpd > e.speed * 1.7 || wantSpd < e.cruise * .35 ? 12 : 3.4;
			const ease = 1 - Math.exp(-snap * dt);
			e.cruise += (wantSpd - e.cruise) * ease;
		}
		e.vx = Math.cos(e.heading) * e.cruise + e.kx;
		e.vy = Math.sin(e.heading) * e.cruise + e.ky;
		e.kx *= Math.max(0, 1 - 8 * dt);
		e.ky *= Math.max(0, 1 - 8 * dt);
		e.x += e.vx * dt;
		e.y += e.vy * dt;
		this.shoveCover(e, e.r);
		if (this.indoors) {
			const c = this.clampBox(e.x, e.y, e.r + 6);
			e.x = c.x;
			e.y = c.y;
		} else if (e.bits === 1 && this.zoneR > .92) {
			const ed = Math.hypot(e.x, e.y) || 1;
			const minR = this.edgeR(e.x, e.y) + 22;
			const maxR = this.edgeR(e.x, e.y) + 96;
			const want = Math.min(maxR, Math.max(minR, ed));
			e.x = e.x / ed * want;
			e.y = e.y / ed * want;
		} else {
			const lim = this.edgeR(e.x, e.y) - e.r - 2;
			const ed = Math.hypot(e.x, e.y);
			if (ed > lim && ed > 0) {
				const k = lim / ed;
				e.x *= k;
				e.y *= k;
				const nx = e.x / lim;
				const ny = e.y / lim;
				const vn = e.vx * nx + e.vy * ny;
				if (vn > 0) {
					e.vx -= vn * nx;
					e.vy -= vn * ny;
				}
			}
		}
		this.loose(e, p, dt);
		if (Math.hypot(e.x - p.x, e.y - p.y) > 3600) {
			e.alive = false;
			if (e.boss) this.bossAlive = false;
			continue;
		}
		if (e.bite > 0) e.bite = Math.max(0, e.bite - dt);
		const touching = dist < e.r + 16 + (e.atk === 6 ? 12 : 0);
		if (hunt && hunt.iframes <= 0 && touching && !e.prize && e.hide < 2 && !(e.kind === "ape" && e.phase >= 1)) {
			this.hurtBody(hunt, e.dmg, events);
			e.bite = .3;
			if (!e.boss) this.zsfx("zbite", e, events);
			if (e.atk !== 6) {
				e.kx -= fx * 90;
				e.ky -= fy * 90;
			}
		}
		if (e.kind === "ape" && e.phase < 1 && touching && !this.bladeTouches(e)) {
			e.phase = 1;
			e.cd = 2.4;
			events.push({
				type: "sfx",
				name: "ape"
			});
		}
		this.biteTurret(e);
	}
	const near = this.sepBuf;
	near.length = 0;
	const anchor = (this.coop ? this.nearestBody(this.player.x, this.player.y) : this.player) ?? this.player;
	for (const e of this.enemies) if (e.alive && Math.abs(e.x - anchor.x) < 420 && Math.abs(e.y - anchor.y) < 420) near.push(e);
	const n = near.length;
	const lim = Math.min(n, 28);
	const off = n > lim ? this.sepOff = (this.sepOff + lim) % n : 0;
	const gain = n > lim ? .36 : .3;
	for (let k = 0; k < lim; k++) {
		const a = near[(off + k) % n];
		for (let j = 0; j < n; j++) {
			const b = near[j];
			if (b === a) continue;
			const dx = a.x - b.x;
			const dy = a.y - b.y;
			const min = (a.r + b.r) * .65;
			const d2 = dx * dx + dy * dy;
			if (d2 > 0 && d2 < min * min) {
				const d = Math.sqrt(d2) || 1;
				const push = (min - d) / d * gain;
				a.x += dx * push;
				a.y += dy * push;
			}
		}
	}
	for (const e of near) {
		if (e.bits === 1 || e.atk === 6) continue;
		const held = clampDisk(e.x, e.y, e.r + 2, this.arenaR());
		e.x = held.x;
		e.y = held.y;
	}
} };
var weaponsMethods = {
	shootEnemy(e, fx, fy, spd) {
		const b = this.bullets.find((x) => !x.alive);
		if (!b) return;
		b.alive = true;
		b.friend = false;
		b.x = e.x + fx * (e.r + 6);
		b.y = e.y + fy * (e.r + 6);
		b.vx = fx * spd;
		b.vy = fy * spd;
		b.r = 5;
		b.dmg = e.dmg * .7;
		b.ttl = 2.4;
		b.pierce = 0;
		b.homing = 0;
		b.kind = 2;
		b.owner = -1;
		b.nid = ++this.nextNid;
	},
	spray(e, n, spd, spin = 0) {
		for (let i = 0; i < n; i++) {
			const a = spin + i / n * Math.PI * 2;
			this.shootEnemy(e, Math.cos(a), Math.sin(a), spd);
		}
	},
	fan(e, fx, fy, n, spread, spd) {
		const base = Math.atan2(fy, fx);
		for (let i = 0; i < n; i++) {
			const a = n === 1 ? base : base - spread * .5 + spread * i / (n - 1);
			this.shootEnemy(e, Math.cos(a), Math.sin(a), spd);
		}
	},
	aimBayonets(dt) {
		const n = this.orbit.count;
		if (n <= 0) return;
		const p = this.player;
		while (this.bayonetAng.length < n) this.bayonetAng.push(this.orbit.ang + this.bayonetAng.length / n * Math.PI * 2);
		let best = 0xe8d4a51000;
		let face = this.orbit.ang;
		let found = false;
		for (const e of this.enemies) {
			if (!e.alive || e.prize) continue;
			const dx = e.x - p.x;
			const dy = e.y - p.y;
			const d = dx * dx + dy * dy;
			if (d < best) {
				best = d;
				face = Math.atan2(dy, dx);
				found = true;
			}
		}
		const wantR = 36 + this.orbit.level * 2;
		this.bayonetReach += (wantR - this.bayonetReach) * Math.min(1, dt * 6);
		const braced = p.cruise < 24 && p.alive && !p.dying;
		if (!found) this.orbit.ang += dt * .85;
		else {
			const diff = Math.atan2(Math.sin(face - this.orbit.ang), Math.cos(face - this.orbit.ang));
			const turn = (braced ? 9 : 5.5) * dt;
			this.orbit.ang += Math.max(-turn, Math.min(turn, diff));
		}
		const gap = found ? Math.min(.48, 1.5 / n) : Math.PI * 2 / n;
		const step = 11 * dt;
		for (let i = 0; i < n; i++) {
			const want = this.orbit.ang + (i - (n - 1) / 2) * gap;
			const cur = this.bayonetAng[i] ?? want;
			const diff = Math.atan2(Math.sin(want - cur), Math.cos(want - cur));
			this.bayonetAng[i] = cur + Math.max(-step, Math.min(step, diff));
		}
	},
	bladeTouches(e) {
		const n = this.orbit.count;
		if (n <= 0) return false;
		const p = this.player;
		const rad = this.orbit.size + e.r * .45;
		const rad2 = rad * rad;
		const R = this.bayonetReach;
		for (let i = 0; i < n; i++) {
			const a = this.bayonetAng[i] ?? 0;
			const dx = e.x - (p.x + Math.cos(a) * R);
			const dy = e.y - (p.y + Math.sin(a) * R);
			if (dx * dx + dy * dy < rad2) return true;
		}
		return false;
	},
	stabBayonets(events) {
		if (this.orbit.count <= 0) return;
		const p = this.player;
		for (const e of this.enemies) {
			if (!e.alive || e.prize || e.atk === 6) continue;
			if (!this.bladeTouches(e)) continue;
			const dx = e.x - p.x;
			const dy = e.y - p.y;
			const d = Math.hypot(dx, dy) || 1;
			e.kx += dx / d * 70;
			e.ky += dy / d * 70;
			if (e.poke > 0) continue;
			e.poke = .4;
			this.hurtEnemy(e, this.orbit.dmg * p.damageMul, e.x, e.y, events, false);
			const flame = this.weapons.find((w) => w.id === "well");
			if (flame) {
				e.burn = Math.max(e.burn, 1.4 + flame.level * .35);
				this.dropScorch(e.x, e.y, 12);
			}
		}
	},
	stepWeapons(dt, events) {
		if (this.ending || this.arrival) return;
		this.aimBayonets(dt);
		this.stabBayonets(events);
		if (this.coop) {
			this.stepCoopGuns(dt, events);
			return;
		}
		this.weaponPass(dt, events);
	},
	stepRear(dt, events) {
		const n = this.passives.back ?? 0;
		if (n <= 0) return;
		this.rearT -= dt;
		if (this.rearT > 0) return;
		this.rearT = Math.max(.26, .52 - n * .04);
		const p = this.player;
		const back = p.facing + Math.PI;
		const reach = 150 + n * 24;
		const reach2 = reach * reach;
		let best = null;
		let bestD = reach2;
		for (const e of this.enemies) {
			if (!e.alive || e.prize) continue;
			const dx = e.x - p.x;
			const dy = e.y - p.y;
			const d2 = dx * dx + dy * dy;
			if (d2 > bestD || d2 < 16) continue;
			const ang = Math.atan2(dy, dx);
			if (Math.abs(Math.atan2(Math.sin(ang - back), Math.cos(ang - back))) > .85) continue;
			bestD = d2;
			best = e;
		}
		if (!best) return;
		const dx = best.x - p.x;
		const dy = best.y - p.y;
		const d = Math.hypot(dx, dy) || 1;
		best.kx += dx / d * (90 + n * 24);
		best.ky += dy / d * (90 + n * 24);
		this.hurtEnemy(best, (8 + n * 3) * p.damageMul, best.x, best.y, events, false);
	},
	weaponPass(dt, events) {
		const p = this.player;
		for (const w of this.weapons) {
			w.cd -= dt;
			if (w.cd > 0) continue;
			const lv = w.level;
			let haste = p.cooldownMul * (p.combo >= 12 ? .68 : p.combo >= 6 ? .82 : 1);
			if (this.rush > 0) haste *= .48;
			if (w.id === "pulse") {
				const burst = (this.skillLeft[this.shotOwner] ?? 0) > 0;
				const gap = .62 * (burst ? .55 : 1);
				const vel = this.passives["c-ss"] ?? 0;
				const spd = 740 * (1 + .12 * vel);
				const pierce = (this.passives["c-sp"] ?? 0) + (burst ? 1 : 0);
				const count = 1 + p.extra + (burst ? 1 : 0);
				w.cd = this.fireAimed(spd, 11 + (burst ? 3 : 0), 3.2, .46 * (1 + .1 * vel), pierce, 0, count, events, burst ? "auto" : "blaster", 330 + 30 * vel) ? gap * haste : .1;
			} else if (w.id === "mg") {
				if (w.ammo <= 0) continue;
				const through = this.weapons.find((x) => x.id === "lance")?.level ?? 0;
				if (!this.fireAimed(700, 7 + lv, 3.2, .5, through, 0, 1, events, "auto")) {
					w.cd = .08;
					continue;
				}
				w.cd = .05 * haste;
				w.ammo -= 1;
				p.shootT = .12;
				this.flashGun("mg");
			} else if (w.id === "bazooka") {
				if (w.ammo <= 0) {
					w.cd = 3.2 * haste;
					w.ammo = w.mag;
					continue;
				}
				if (!this.fireRocket(28 + lv * 10, events)) {
					w.cd = .1;
					continue;
				}
				w.cd = .9 * haste;
				w.ammo -= 1;
			} else if (w.id === "lance") {
				const fired = this.fireAimed(520, 16 + lv * 7, 6, .55, lv >= 3 ? 2 : 1, 0, 1, events, "shotgun");
				if (fired) this.flashGun("lance");
				w.cd = fired ? .95 * haste : .1;
			} else if (w.id === "nova") {
				const rad = 72 + lv * 10;
				const fired = this.throwGrenade(20 + lv * 8, rad, events);
				w.cd = fired ? (1.9 - lv * .1) * haste : .12;
				if (fired) p.shootT = .32;
			} else if (w.id === "gl") {
				if (!this.fireLauncher(events)) {
					w.cd = .1;
					continue;
				}
				w.ammo -= 1;
				w.cd = .85 * haste;
				p.shootT = .34;
			} else if (w.id === "well") {
				const shape = lv <= 1 ? {
					reach: 70,
					dot: .96
				} : lv === 2 ? {
					reach: 114,
					dot: .9
				} : {
					reach: 158 + (lv - 3) * 28,
					dot: Math.max(.58, .76 - (lv - 3) * .06)
				};
				if (!this.targetWithin(shape.reach)) {
					w.cd = .12;
					continue;
				}
				const aim = this.nearest();
				if (aim && !this.barrelReady(Math.atan2(aim.y - p.y, aim.x - p.x))) {
					w.cd = .08;
					continue;
				}
				w.cd = Math.max(.48, .86 - lv * .06) * haste;
				this.breatheFire(shape.reach, 5 + lv * 2, shape.dot, events);
				p.shootT = .16;
			} else if (w.id === "arc") {
				if (!this.targetWithin(260)) {
					w.cd = .12;
					continue;
				}
				const arc = this.nearest();
				if (arc && !this.barrelReady(Math.atan2(arc.y - p.y, arc.x - p.x))) {
					w.cd = .08;
					continue;
				}
				w.cd = (1.05 - lv * .06) * haste;
				this.castArc(2 + lv, (12 + lv * 5) * p.damageMul, events);
			} else if (w.id === "turret" || w.id === "orbit") w.cd = 999;
		}
		if (this.weapons.some((w) => (w.id === "gl" || w.id === "mg") && w.ammo <= 0)) this.weapons = this.weapons.filter((w) => w.id !== "gl" && w.id !== "mg" || w.ammo > 0);
	},
	flashGun(kind) {
		const p = this.player;
		if (kind === "lance") {
			p.held = "lance";
			p.heldT = .52;
			return;
		}
		if (p.held === "lance" && p.heldT > .1) return;
		p.held = "mg";
		p.heldT = .18;
	},
	fireCannon(dmg, events) {
		const p = this.player;
		const target = this.targetWithin(380);
		if (!target) return false;
		const base = Math.atan2(target.y - p.y, target.x - p.x);
		if (!this.barrelReady(base)) return false;
		const aim = p.facing;
		const mx = p.x + Math.cos(aim) * 28;
		const my = p.y + Math.sin(aim) * 28;
		this.spawnBullet(true, mx, my, Math.cos(aim) * 520, Math.sin(aim) * 520, dmg * p.damageMul, 6, .9, 1, 0, 3);
		events.push({
			type: "sfx",
			name: "shot",
			gun: "shotgun"
		});
		p.shootT = .28;
		this.kick(.85, 1.5);
		return true;
	},
	fireAimed(spd, dmg, r, ttl, pierce, homing, count, events, gun = "pistol", reach) {
		const p = this.player;
		const target = this.targetWithin(reach ?? spd * ttl * .9);
		if (!target) return false;
		const base = Math.atan2(target.y - p.y, target.x - p.x);
		if (!this.barrelReady(base)) return false;
		const aim = p.facing;
		const mx = p.x + Math.cos(aim) * 28;
		const my = p.y + Math.sin(aim) * 28 - 11;
		for (let i = 0; i < count; i++) {
			const a = aim + (i - (count - 1) / 2) * .08;
			this.spawnBullet(true, mx, my, Math.cos(a) * spd, Math.sin(a) * spd, dmg * p.damageMul, r, ttl, pierce, homing, 0);
		}
		events.push({
			type: "sfx",
			name: "shot",
			gun
		});
		p.shootT = gun === "shotgun" ? .28 : .12;
		this.kick(.55, 1.3);
		return true;
	},
	placeTurret(lv) {
		const t = this.turrets.find((s) => s.alive) ?? this.turrets.find((s) => !s.alive);
		if (!t) return;
		for (const other of this.turrets) if (other !== t) other.alive = false;
		const stats = this.turretStats(lv);
		if (!t.alive) {
			t.x = 0;
			t.y = -6;
			t.ang = this.player.facing;
			t.cd = .8;
			t.rise = 0;
			this.ringBurst(t.x, t.y, 22);
		}
		this.turretRespawn = 0;
		t.alive = true;
		t.level = stats.level;
		t.dmg = stats.dmg;
		t.r = stats.r;
		t.maxHp = stats.hp;
		t.hp = stats.hp;
		t.ttl = 9999;
		t.hurt = 0;
		t.iframe = .4;
		t.park = 0;
		t.hop = 0;
		t.kick = 0;
		t.calm = 0;
	},
	turretStats(lv) {
		const level = Math.max(1, lv);
		return {
			level,
			hp: 36 + level * 28,
			dmg: (7 + level * 4) * this.player.damageMul,
			r: 8 + level * 2.6,
			cd: Math.max(.16, .62 - level * .08),
			range: 220 + level * 40,
			shots: 1 + Math.floor(level / 2)
		};
	},
	biteTurret(e) {
		for (const t of this.turrets) {
			if (!t.alive || t.iframe > 0) continue;
			if (Math.hypot(e.x - t.x, e.y - t.y) > e.r + t.r) continue;
			t.hp -= e.dmg;
			t.hurt = .22;
			t.iframe = .32;
			t.calm = 0;
			const nx = t.x - e.x;
			const ny = t.y - e.y;
			const nd = Math.hypot(nx, ny) || 1;
			e.kx -= nx / nd * 90;
			e.ky -= ny / nd * 90;
			if (t.hp <= 0) {
				t.alive = false;
				t.hp = 0;
				this.burst(t.x, t.y, 8, 90, 80, 70, .3, 90);
				this.turretRespawn = 16;
			}
			break;
		}
	},
	stepTurrets(dt, events) {
		const owned = this.weapons.find((w) => w.id === "turret");
		if (owned && this.turretRespawn > 0 && !this.turrets.some((t) => t.alive)) {
			this.turretRespawn -= dt;
			if (this.turretRespawn <= 0) {
				this.turretRespawn = 0;
				this.placeTurret(owned.level);
				events.push({
					type: "sfx",
					name: "shot",
					gun: "thud"
				});
			}
		}
		for (const t of this.turrets) {
			if (!t.alive) continue;
			const heldT = clampDisk(t.x, t.y, t.r + 4, this.arenaR());
			t.x = heldT.x;
			t.y = heldT.y;
			t.hurt = Math.max(0, t.hurt - dt);
			t.iframe = Math.max(0, t.iframe - dt);
			t.hop = Math.max(0, t.hop - dt);
			t.park = Math.max(0, t.park - dt);
			t.cd -= dt;
			t.rise = Math.min(1, t.rise + dt / .9);
			t.kick = Math.max(0, t.kick - dt * 7);
			t.calm += dt;
			if (t.calm > 3 && t.hp < t.maxHp) t.hp = Math.min(t.maxHp, t.hp + t.maxHp * .04 * dt);
			if (t.ttl < 80) {
				t.ttl -= dt;
				if (t.ttl <= 0) {
					t.alive = false;
					continue;
				}
			}
			const stats = this.turretStats(t.level);
			if (t.rise < 1) continue;
			const best = this.closest(t.x, t.y, stats.range, true);
			if (!best) continue;
			t.ang = Math.atan2(best.y - t.y, best.x - t.x);
			if (t.cd > 0) continue;
			t.cd = stats.cd;
			t.kick = 1;
			const fx = Math.cos(t.ang);
			const fy = Math.sin(t.ang);
			for (let i = 0; i < stats.shots; i++) {
				const spread = (i - (stats.shots - 1) / 2) * .12;
				const a = t.ang + spread;
				this.spawnBullet(true, t.x + fx * (t.r + 6), t.y + fy * (t.r + 6), Math.cos(a) * 520, Math.sin(a) * 520, stats.dmg, 3 + t.level * .35, 1.15, 0, 0, 0, false, 15);
			}
			events.push({
				type: "sfx",
				name: "shot",
				gun: "blaster"
			});
		}
	}
};
var projectilesMethods = {
	throwGrenade(dmg, rad, events) {
		const p = this.player;
		const target = this.targetWithin(190);
		if (!target) return false;
		const base = Math.atan2(target.y - p.y, target.x - p.x);
		if (!this.barrelReady(base)) return false;
		const aim = p.facing;
		this.spawnBullet(true, p.x + Math.cos(aim) * 22, p.y + Math.sin(aim) * 22 - 8, Math.cos(aim) * 250, Math.sin(aim) * 250, dmg * p.damageMul, 7, .78, rad, 0, 4);
		events.push({
			type: "sfx",
			name: "shot",
			gun: "thud"
		});
		return true;
	},
	fireLauncher(events) {
		const p = this.player;
		const target = this.targetWithin(280);
		if (!target) return false;
		const base = Math.atan2(target.y - p.y, target.x - p.x);
		if (!this.barrelReady(base)) return false;
		const aim = p.facing;
		this.spawnBullet(true, p.x + Math.cos(aim) * 26, p.y + Math.sin(aim) * 26 - 8, Math.cos(aim) * 300, Math.sin(aim) * 300, 70 * p.damageMul, 9, .62, 130, 0, 5);
		events.push({
			type: "sfx",
			name: "rocket"
		});
		return true;
	},
	fireRocket(dmg, events) {
		const p = this.player;
		const target = this.targetWithin(420);
		if (!target) return false;
		const base = Math.atan2(target.y - p.y, target.x - p.x);
		if (!this.barrelReady(base)) return false;
		const aim = p.facing;
		this.spawnBullet(true, p.x + Math.cos(aim) * 30, p.y + Math.sin(aim) * 30 - 11, Math.cos(aim) * 340, Math.sin(aim) * 340, dmg * p.damageMul, 8, 1.4, 0, .08, 3);
		events.push({
			type: "sfx",
			name: "rocket"
		});
		p.shootT = .32;
		return true;
	},
	spawnBullet(friend, x, y, vx, vy, dmg, r, ttl, pierce, homing, kind, fromGun = true, lift = 0) {
		const b = this.bullets.find((s) => !s.alive);
		if (!b) return;
		b.alive = true;
		b.friend = friend;
		b.x = x;
		b.y = y;
		b.vx = vx;
		b.vy = vy;
		b.dmg = dmg;
		b.r = r;
		b.ttl = ttl;
		b.pierce = pierce;
		b.homing = homing;
		b.kind = kind;
		b.owner = friend ? this.shotOwner : -1;
		b.nid = ++this.nextNid;
		b.ox = 0;
		b.oy = 0;
		b.age = 1;
		const m = friend && fromGun ? this.muzzleOff[this.shotOwner] : void 0;
		if (m) {
			b.ox = this.player.x + m.x - x;
			b.oy = this.player.y + m.y - y;
			b.age = 0;
		} else if (lift > 0) {
			b.oy = -lift;
			b.age = 0;
		}
	},
	advanceGround() {
		const next = this.ground === "field" ? "desert" : this.ground === "desert" ? "meadow" : "field";
		this.groundFrom = this.ground;
		this.ground = next;
		this.groundMix = 0;
	},
	dodgeShot(e) {
		let bx = 0;
		let by = 0;
		let best = 16900;
		for (const b of this.bullets) {
			if (!b.alive || !b.friend) continue;
			const dx = e.x - b.x;
			const dy = e.y - b.y;
			const d2 = dx * dx + dy * dy;
			if (d2 > best || d2 < 36) continue;
			const d = Math.sqrt(d2);
			if ((b.vx * dx + b.vy * dy) / d < 90) continue;
			best = d2;
			bx = dx / d;
			by = dy / d;
		}
		if (best > 14400) return null;
		const side = (e.gid & 1) === 0 ? 1 : -1;
		return {
			x: -by * side,
			y: bx * side
		};
	},
	breatheFire(reach, dmg, gate, events) {
		const p = this.player;
		const ang = p.facing;
		const cosA = Math.cos(ang);
		const sinA = Math.sin(ang);
		this.forNear(p.x, p.y, reach, (e) => {
			if (e.kind === "ape") return;
			const dx = e.x - p.x;
			const dy = e.y - p.y;
			const dist2 = dx * dx + dy * dy;
			const reachHit = reach + e.r;
			if (dist2 > reachHit * reachHit || dist2 < 36) return;
			const dist = Math.sqrt(dist2);
			if (dx / dist * cosA + dy / dist * sinA < gate) return;
			this.hurtEnemy(e, dmg * p.damageMul, e.x, e.y, events, true);
			e.kx += cosA * 28;
			e.ky += sinA * 28;
			e.burn = Math.max(e.burn, 2.1);
		});
		this.flameT = .28;
		this.flameReach = reach;
		this.flameDot = gate;
		this.flameX = p.x;
		this.flameY = p.y;
		this.flameAng = ang;
		const fan = Math.acos(Math.min(.99, gate));
		for (let i = 0; i < 7; i++) {
			const t = .2 + i / 6 * .75;
			const spread = (this.rng() - .5) * fan * 1.6;
			const d = reach * t;
			this.burst(p.x + Math.cos(ang + spread) * d, p.y + Math.sin(ang + spread) * d, 1, 255, 140 + this.rng() * 80, 30, .22, 30);
		}
		this.addGlow(p.x + cosA * reach * .45, p.y + sinA * reach * .45, 70, .28);
		for (let i = 0; i < 4; i++) {
			const t = .28 + i / 3 * .62;
			const spread = (this.rng() - .5) * fan;
			this.dropScorch(p.x + Math.cos(ang + spread) * reach * t, p.y + Math.sin(ang + spread) * reach * t, 16 + i * 3);
		}
	},
	dropScorch(x, y, r) {
		const s = this.scorches.find((q) => !q.alive) ?? this.scorches[0];
		if (!s) return;
		s.alive = true;
		s.x = x;
		s.y = y;
		s.r = r;
		s.max = 1.15 + this.rng() * .45;
		s.ttl = s.max;
	},
	stepScorches(dt) {
		for (const s of this.scorches) {
			if (!s.alive) continue;
			s.ttl -= dt;
			if (s.ttl <= 0) {
				s.alive = false;
				continue;
			}
			const r2 = (s.r + 8) * (s.r + 8);
			for (const e of this.enemies) {
				if (!e.alive || e.kind === "ape") continue;
				const dx = e.x - s.x;
				const dy = e.y - s.y;
				if (dx * dx + dy * dy > r2) continue;
				e.burn = Math.max(e.burn, .35);
				e.hp -= 6 * dt;
			}
		}
	},
	campSpot() {
		const p = this.player;
		let bestN = 0;
		let cx = 0;
		let cy = 0;
		for (const e of this.enemies) {
			if (!e.alive || e.kind === "ape") continue;
			const pd = Math.hypot(e.x - p.x, e.y - p.y);
			if (pd > 380 || pd < 56) continue;
			let n = 0;
			let sx = 0;
			let sy = 0;
			for (const o of this.enemies) {
				if (!o.alive || o.kind === "ape") continue;
				if (Math.hypot(o.x - e.x, o.y - e.y) < 84) {
					n += o.boss ? 3 : 1;
					sx += o.x;
					sy += o.y;
				}
			}
			if (n > bestN) {
				bestN = n;
				cx = sx / Math.max(1, n);
				cy = sy / Math.max(1, n);
			}
		}
		if (bestN < 2) return null;
		for (const w of this.wells) if (w.alive && Math.hypot(w.x - cx, w.y - cy) < w.r * .8) return null;
		const dx = cx - p.x;
		const dy = cy - p.y;
		const dist = Math.hypot(dx, dy) || 1;
		const place = Math.max(78, Math.min(dist - 20, 260));
		return {
			x: p.x + dx / dist * place,
			y: p.y + dy / dist * place
		};
	},
	spawnWell(x, y, r, ttl, dps, pull) {
		const w = this.wells.find((s) => !s.alive);
		if (!w) return;
		w.alive = true;
		w.x = x;
		w.y = y;
		w.r = r;
		w.ttl = ttl;
		w.dps = dps;
		w.pull = pull;
	},
	stepWells(dt) {
		for (const w of this.wells) {
			if (!w.alive) continue;
			w.ttl -= dt;
			if (w.ttl <= 0) {
				w.alive = false;
				continue;
			}
			const reach = w.r * .78;
			const reach2 = reach * reach;
			this.forNear(w.x, w.y, reach, (e) => {
				const dx = w.x - e.x;
				const dy = w.y - e.y;
				if (dx * dx + dy * dy >= reach2) return;
				e.burn = .35;
				e.flash = Math.max(e.flash, .08);
				if (this.rng() < dt * 10) this.burst(e.x + (this.rng() - .5) * 10, e.y - 12, 3, 255, 90 + this.rng() * 80, 20, .4, 70);
				this.hurtEnemy(e, w.dps * dt, e.x, e.y, [], false);
			});
			if (this.rng() < dt * 10) this.burst(w.x + (this.rng() - .5) * 16, w.y - 8, 1, 255, 150, 40, .4, 40);
		}
	},
	castArc(jumps, dmg, events) {
		const p = this.player;
		const hit = [];
		const m = this.muzzleOff[this.shotOwner];
		let cx = p.x + (m?.x ?? 0);
		let cy = p.y + (m?.y ?? 0);
		for (let n = 0; n < jumps; n++) {
			let best = null;
			let bestD = 48400;
			for (const e of this.enemies) {
				if (!e.alive || hit.includes(e)) continue;
				const dx = e.x - cx;
				const dy = e.y - cy;
				const d2 = dx * dx + dy * dy;
				if (d2 < bestD) {
					bestD = d2;
					best = e;
				}
			}
			if (!best) break;
			hit.push(best);
			this.hurtEnemy(best, dmg, best.x, best.y, events, true);
			this.sparkLine(cx, cy, best.x, best.y);
			cx = best.x;
			cy = best.y;
		}
		if (hit.length) events.push({
			type: "sfx",
			name: "hit"
		});
	},
	sparkLine(x0, y0, x1, y1) {
		for (let i = 0; i < 5; i++) {
			const t = i / 4;
			this.burst(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 1, 210, 230, 255, .18, 30);
		}
	},
	stepBullets(dt, events) {
		const p = this.player;
		for (const b of this.bullets) {
			if (!b.alive) continue;
			b.ttl -= dt;
			b.age += dt;
			if (b.ttl <= 0) {
				if (b.kind === 3 && b.friend) this.detonate(b.x, b.y, 82, b.dmg, events);
				if (b.kind === 4 && b.friend) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
				if (b.kind === 5 && b.friend) this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
				b.alive = false;
				continue;
			}
			b.x += b.vx * dt;
			b.y += b.vy * dt;
			if (this.hitCover(b.x, b.y, b.r, 8 + b.dmg * .15)) {
				b.alive = false;
				continue;
			}
			if (b.friend && b.kind !== 3 && b.kind !== 4 && b.kind !== 5 && b.kind !== 7 && this.hitScenery(b.x, b.y, b.r, 8 + b.dmg * .22)) {
				if (b.pierce > 0) b.pierce -= 1;
				else {
					b.alive = false;
					continue;
				}
			}
			if (this.hitPond(b.x, b.y, b.r)) {
				this.burst(b.x, b.y, 4, 180, 210, 220, .25, 40);
				b.alive = false;
				continue;
			}
			const edge = this.edgeR(b.x, b.y);
			if (b.x * b.x + b.y * b.y > edge * edge) {
				if (b.friend && b.kind === 3) this.detonate(b.x, b.y, 82, b.dmg, events);
				if (b.friend && b.kind === 4) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
				if (b.friend && b.kind === 7) this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
				if (b.friend && b.kind === 5) this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
				b.alive = false;
				continue;
			}
			if (Math.hypot(b.x - p.x, b.y - p.y) > 3600) {
				b.alive = false;
				continue;
			}
			if (b.friend) {
				if (b.kind === 3) {
					if (this.anyEnemy(b.x, b.y, b.r + 6)) {
						this.detonate(b.x, b.y, 82, b.dmg, events);
						b.alive = false;
					}
				} else if (b.kind === 4) {
					if (b.ttl < .62 && this.anyEnemy(b.x, b.y, b.r + 8)) {
						this.detonate(b.x, b.y, b.pierce || 78, b.dmg, events, "nade");
						b.alive = false;
					}
				} else if (b.kind === 5) {
					if (b.ttl < .5 && this.anyEnemy(b.x, b.y, b.r + 10)) {
						this.detonate(b.x, b.y, b.pierce || 130, b.dmg, events, "nade");
						b.alive = false;
					}
				} else {
					const shot = this.bulletCrit(b.dmg);
					if (this.hitCircle(b.x, b.y, b.r, shot, events, 12)) {
						if (b.pierce > 0) b.pierce -= 1;
						else b.alive = false;
					}
					this.critFlash = false;
				}
			} else if (this.coop) {
				const hit = this.bodyHit(b.x, b.y, b.r + 16);
				if (hit) {
					this.hurtBody(hit, b.dmg, events);
					b.alive = false;
				}
			} else if (p.iframes <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < b.r + 16) {
				this.hurtPlayer(b.dmg, events);
				b.alive = false;
			}
		}
		this.clashShots();
	},
	clashShots() {
		const foe = this.foeBuf;
		const pal = this.palBuf;
		foe.length = 0;
		pal.length = 0;
		for (const b of this.bullets) {
			if (!b.alive) continue;
			if (b.friend) {
				if (b.kind < 3) pal.push(b);
			} else foe.push(b);
		}
		if (!foe.length) return;
		for (const a of pal) for (const b of foe) {
			if (!a.alive || !b.alive) continue;
			const dx = a.x - b.x;
			const dy = a.y - b.y;
			const rad = a.r + b.r + 6;
			if (dx * dx + dy * dy > rad * rad) continue;
			b.alive = false;
			this.toss(b.x, b.y, 2, 255, 196, 130);
			if (a.pierce > 0) a.pierce -= 1;
			else a.alive = false;
		}
		const n = this.orbit.count;
		if (n <= 0) return;
		const p = this.player;
		const hit = this.orbit.size + 10;
		const hit2 = hit * hit;
		for (let i = 0; i < n; i++) {
			const a = this.bayonetAng[i] ?? 0;
			const x = p.x + Math.cos(a) * this.bayonetReach;
			const y = p.y + Math.sin(a) * this.bayonetReach;
			for (const b of foe) {
				if (!b.alive) continue;
				const dx = b.x - x;
				const dy = b.y - y;
				if (dx * dx + dy * dy > hit2) continue;
				b.alive = false;
				this.toss(b.x, b.y, 2, 236, 226, 200);
			}
		}
	},
	detonate(x, y, rad, dmg, events, sound = "explode") {
		this.hitCircle(x, y, rad, dmg, events, 70);
		const r2 = rad * rad;
		for (const b of this.bullets) {
			if (!b.alive || b.friend) continue;
			const dx = b.x - x;
			const dy = b.y - y;
			if (dx * dx + dy * dy <= r2) b.alive = false;
		}
		this.ringBurst(x, y, rad * .6);
		this.scorch(x, y, rad);
		if (sound === "nade" && this.weapons.some((w) => w.id === "well")) {
			const n = 4;
			for (let i = 0; i < n; i++) {
				const a = i / n * Math.PI * 2 + this.rng();
				const d = rad * (.25 + this.rng() * .45);
				this.dropScorch(x + Math.cos(a) * d, y + Math.sin(a) * d, 14 + this.rng() * 8);
			}
		}
		if (sound === "nade") this.addGlow(x, y, rad * 1.6, .7);
		events.push({
			type: "sfx",
			name: sound
		});
	},
	addGlow(x, y, r, life) {
		const g = this.glows.find((s) => !s.alive);
		if (!g) return;
		g.alive = true;
		g.x = x;
		g.y = y;
		g.r = r;
		g.life = life;
		g.max = life;
	},
	stepGlows(dt) {
		for (const g of this.glows) {
			if (!g.alive) continue;
			g.life -= dt;
			if (g.life <= 0) g.alive = false;
		}
	}
};
var combatMethods = {
	rebuildGrid() {
		for (let i = 0; i < this.binUsed.length; i++) this.bins[this.binUsed[i]].length = 0;
		this.binUsed.length = 0;
		let n = 0;
		const enemies = this.enemies;
		for (let i = 0; i < enemies.length; i++) {
			const e = enemies[i];
			if (!e.alive) continue;
			n++;
			const cx = Math.floor(e.x / 160);
			const cy = Math.floor(e.y / 160);
			const idx = (cx * 73856093 ^ cy * 19349663) >>> 0 & 127;
			const bin = this.bins[idx];
			if (bin.length === 0) this.binUsed.push(idx);
			bin.push(e);
		}
		this.aliveN = n;
		this.gridReady = true;
	},
	forNear(x, y, rad, fn) {
		const stamp = ++this.stamp;
		const pad = rad + 72;
		const x0 = Math.floor((x - pad) / 160);
		const x1 = Math.floor((x + pad) / 160);
		const y0 = Math.floor((y - pad) / 160);
		const y1 = Math.floor((y + pad) / 160);
		for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) {
			const bin = this.bins[(cx * 73856093 ^ cy * 19349663) >>> 0 & 127];
			for (let i = 0; i < bin.length; i++) {
				const e = bin[i];
				if (!e.alive || e.seen === stamp) continue;
				e.seen = stamp;
				fn(e);
			}
		}
	},
	closest(x, y, range, skipApe) {
		const box = {
			best: null,
			bestD: range * range
		};
		const take = (e) => {
			if (skipApe && e.kind === "ape") return;
			const dx = e.x - x;
			const dy = e.y - y;
			const d2 = dx * dx + dy * dy;
			if (d2 < box.bestD) {
				box.bestD = d2;
				box.best = e;
			}
		};
		if (!this.gridReady) {
			for (const e of this.enemies) if (e.alive) take(e);
			return box.best;
		}
		this.forNear(x, y, range, take);
		return box.best;
	},
	anyEnemy(x, y, r) {
		const r2pad = (e) => {
			const dx = e.x - x;
			const dy = e.y - y;
			const hit = e.r + r;
			return dx * dx + dy * dy <= hit * hit;
		};
		if (!this.gridReady) {
			for (const e of this.enemies) if (e.alive && r2pad(e)) return true;
			return false;
		}
		let found = false;
		this.forNear(x, y, r, (e) => {
			if (!found && r2pad(e)) found = true;
		});
		return found;
	},
	hitCircle(x, y, r, dmg, events, knock) {
		let hit = false;
		const apply = (e) => {
			const dx = e.x - x;
			const dy = e.y - y;
			const reach = e.r + r;
			if (dx * dx + dy * dy > reach * reach) return;
			this.hurtEnemy(e, dmg, x, y, events, true);
			if (knock > 0) {
				const d = Math.hypot(dx, dy) || 1;
				e.kx += dx / d * knock;
				e.ky += dy / d * knock;
			}
			hit = true;
		};
		if (!this.gridReady) {
			for (const e of this.enemies) if (e.alive) apply(e);
			return hit;
		}
		this.forNear(x, y, r, apply);
		return hit;
	},
	hurtEnemy(e, dmg, hx, hy, events, juice) {
		if (!e.alive || dmg <= 0 || e.hide >= 2) return;
		if (e.kind === "block" && !e.boss) {
			const dx = hx - e.x;
			const dy = hy - e.y;
			const dist = Math.hypot(dx, dy);
			if (dist > e.r * .55) {
				if (dx / dist * Math.cos(e.heading) + dy / dist * Math.sin(e.heading) > .35) {
					dmg *= .12;
					this.burst(e.x + Math.cos(e.heading) * e.r, e.y + Math.sin(e.heading) * e.r, 3, 210, 196, 150, .18, 70);
					e.flash = .1;
					if (dmg < .8) return;
				}
			}
		}
		const focus = this.passives.focus ?? 0;
		if (focus > 0 && e.mark > .15) dmg *= 1 + focus * .22;
		const crit = this.critFlash;
		this.critFlash = false;
		e.hp -= dmg;
		this.player.dmgDealt += dmg;
		e.flash = .16;
		this.kick(e.boss ? 2.4 : crit ? 1.4 : .85, e.boss ? 3.2 : 2.2);
		if (crit) {
			this.float(`${Math.round(dmg)}`, e.x, e.y - e.r, 255, 214, 80);
			this.toss(e.x, e.y, 3, 255, 210, 80);
		} else if (juice && dmg >= 8 && (e.boss || this.aliveN < 42)) this.float(`${Math.round(dmg)}`, e.x, e.y - e.r, 236, 228, 210);
		if (e.hp > 0) {
			if (e.boss && e.mark > .18) {
				if (e.gag <= 0) events.push({
					type: "sfx",
					name: "stagger"
				});
				e.gag = Math.max(e.gag, .7);
				e.cd = Math.max(e.cd, 1.15);
				e.mark = 0;
			}
			if (juice && !events.some((ev) => ev.type === "sfx" && ev.name === "hit")) events.push({
				type: "sfx",
				name: "hit"
			});
			if (!e.boss && this.rng() < .07) this.zsfx("zhurt", e, events);
			return;
		}
		e.alive = false;
		this.zsfx("zdie", e, events);
		const crumbs = [
			[
				124,
				191,
				69
			],
			[
				240,
				200,
				74
			],
			[
				239,
				138,
				52
			],
			[
				226,
				75,
				60
			],
			[
				141,
				74,
				212
			],
			[
				62,
				200,
				194
			],
			[
				232,
				106,
				168
			],
			[
				61,
				116,
				230
			],
			[
				230,
				224,
				210
			],
			[
				90,
				80,
				110
			]
		];
		const crumb = e.kind === "ape" ? [
			160,
			110,
			70
		] : crumbs[e.skin] ?? crumbs[0];
		this.toss(e.x, e.y, e.boss ? 8 : 5, crumb[0], crumb[1], crumb[2]);
		if (e.boss) {
			this.bossAlive = false;
			if (e.skin < 9) {
				this.bossKills += 1;
				this.banner = "БОСС ПОВЕРЖЕН";
				this.bannerT = 2.4;
				this.bossName = null;
				for (const o of this.enemies) if (o.alive && !o.boss) o.hp = Math.min(o.hp, 1);
			}
		}
		const p = this.player;
		p.kills += 1;
		p.combo += 1;
		if (p.combo > this.maxCombo) this.maxCombo = p.combo;
		p.comboT = 2.7;
		p.score += e.xp * 8 + p.combo;
		if (!e.boss && p.combo > 0 && p.combo % 8 === 0) {
			this.vacuum(p.x, p.y, 380 + Math.min(260, p.combo * 8));
			this.ringBurst(p.x, p.y, 40);
		}
		this.dropGems(e.x, e.y, e.xp + (e.boss ? 20 : 0) + (e.prize ? 22 : 0));
		if (!e.boss && !e.prize) this.ripple(e.x, e.y);
		this.burst(e.x, e.y, e.boss ? 18 : e.prize ? 12 : 6, e.prize ? 255 : 120, e.prize ? 200 : 90, e.prize ? 60 : 70, .35, e.prize ? 180 : 120);
		if (e.prize) {
			this.rush = 6.5;
			this.vacuum(e.x, e.y, 520);
			this.ringBurst(e.x, e.y, 64);
			this.dropGems(e.x + 10, e.y - 8, 18);
			events.push({
				type: "sfx",
				name: "pickup"
			});
		}
		if (!this.chaining && !e.boss && !e.prize && p.combo >= 6 && p.combo % 6 === 0 && this.aliveN < 72) {
			this.chaining = true;
			this.hitCircle(e.x, e.y, 84, 7 + p.level * .7, events, 100);
			this.ringBurst(e.x, e.y, 72);
			this.chaining = false;
		}
		this.objectiveKill(e, events);
		if (e.kind === "splitter" && !e.boss && e.r >= 15 && this.aliveEnemies() < this.enemyCap - 2) {
			this.spawnHalf(e);
			this.spawnHalf(e);
		}
		if (e.kind === "bomber" && e.cd < 50 && e.mark > 0) this.detonate(e.x, e.y, 58, 14, events);
		else if (e.kind === "bomber" && !e.boss && e.mark <= 0 && e.cd < 50) {
			this.dropGems(e.x, e.y, 8);
			if (p.hp < p.maxHp && this.rng() < .14) this.dropHeartAt(e.x, e.y);
		}
		if (e.kind === "spitter" && !e.boss && e.mark > .2) this.dropGems(e.x, e.y, 6);
		if (e.kind === "ape") {
			this.dropGems(e.x, e.y, 18);
			events.push({
				type: "sfx",
				name: "explode"
			});
			if (!this.attract) events.push({
				type: "feat",
				name: "ape"
			});
		}
		if (e.boss) {
			this.vacuum(e.x, e.y, 980);
			events.push({
				type: "sfx",
				name: "explode"
			});
			if (!this.attract) events.push({
				type: "feat",
				name: "boss"
			});
		}
	},
	ripple(x, y) {
		const reach = 72;
		const reach2 = 5184;
		for (const o of this.enemies) {
			if (!o.alive || o.boss || o.prize) continue;
			const dx = o.x - x;
			const dy = o.y - y;
			const d2 = dx * dx + dy * dy;
			if (d2 > reach2 || d2 < 4) continue;
			const d = Math.sqrt(d2);
			const push = (1 - d / reach) * 150;
			o.kx += dx / d * push;
			o.ky += dy / d * push;
		}
	},
	arm(e, left, window) {
		if (e.gag > 0) return;
		if (left > 0 && left < window) e.mark = 1 - left / window;
	},
	bulletCrit(dmg) {
		this.critFlash = false;
		if (this.attract || this.player.combo < 8 || dmg < 4) return dmg;
		this.critRoll = (this.critRoll + 1) % 5;
		if (this.critRoll !== 0) return dmg;
		this.critFlash = true;
		return dmg * 1.7;
	},
	vacuum(x, y, rad) {
		const r2 = rad * rad;
		for (const g of this.gems) {
			if (!g.alive || g.heart) continue;
			const dx = g.x - x;
			const dy = g.y - y;
			if (dx * dx + dy * dy > r2) continue;
			g.mag = true;
			if (g.age < .52) g.age = .52;
		}
	},
	/** Голос зомби: громкость зависит от расстояния до героя. */
	zsfx(name, e, events) {
		if (this.attract || e.kind === "block") return;
		const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
		if (d > 640) return;
		events.push({
			type: "sfx",
			name,
			vol: Math.max(.22, 1 - d / 640),
			big: e.boss || e.r > 40
		});
	},
	/** Время от времени кто-то из ближних зомби стонет. Чем больше толпа, тем чаще. */
	stepGroans(dt, events) {
		this.nextGroan -= dt;
		if (this.nextGroan > 0 || this.attract) return;
		const crowd = Math.min(1, this.aliveEnemies() / 60);
		this.nextGroan = 3.6 - crowd * .8 + this.rng() * 2.6;
		const p = this.player;
		let pick = null;
		let n = 0;
		for (const e of this.enemies) {
			if (!e.alive || e.prize || e.boss || e.kind === "block" || e.hide >= 2) continue;
			if (Math.hypot(e.x - p.x, e.y - p.y) > 560) continue;
			n += 1;
			if (this.rng() < 1 / n) pick = e;
		}
		if (pick) this.zsfx("zgroan", pick, events);
	}
};
var lootMethods = {
	hurtPlayer(dmg, events) {
		this.hurtBody(this.player, dmg, events);
	},
	hurtBody(body, dmg, events) {
		if (body.away || body.iframes > 0 || this.attract || body.dying || !body.alive) return;
		const bag = body === this.player || !("passives" in body) ? this.passives : body.passives;
		const hit = dmg * (1 - Math.min(.5, bag.arm ?? 0));
		body.hp -= hit;
		if (body === this.player) {
			this.player.dmgTaken += hit;
			this.player.combo = 0;
			this.objectiveHurt();
			this.kick(3.4, 4.6);
			this.flash = Math.min(.4, this.flash + .24);
		}
		body.iframes = .95;
		body.hurtT = .42;
		this.burst(body.x, body.y, 8, 240, 220, 200, .28, 120);
		events.push({
			type: "sfx",
			name: "hurt"
		});
	},
	dropGems(x, y, val) {
		const n = Math.min(4, 1 + Math.floor(val / 4));
		for (let i = 0; i < n; i++) {
			const g = this.gems.find((s) => !s.alive);
			if (!g) return;
			const a = this.rng() * Math.PI * 2;
			const spd = 70 + this.rng() * 50;
			g.alive = true;
			const spot = this.offScreen(x, y);
			g.x = spot.x;
			g.y = spot.y;
			g.vx = Math.cos(a) * spd;
			g.vy = Math.sin(a) * spd - 80;
			g.age = 0;
			g.val = Math.max(1, Math.round(val / n));
			g.mag = false;
			g.bag = g.val >= 4;
			g.heart = false;
		}
	},
	spawnHeart() {
		let n = 0;
		for (const g of this.gems) if (g.alive && g.heart) n++;
		if (n >= 1) return;
		const g = this.gems.find((s) => !s.alive);
		if (!g) return;
		const p = this.player;
		const ang = this.rng() * Math.PI * 2;
		const dist = 200 + this.rng() * 280;
		const spot = this.offScreen(clampDisk(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, 24, this.arenaR()).x, clampDisk(p.x + Math.cos(ang) * dist, p.y + Math.sin(ang) * dist, 24, this.arenaR()).y);
		g.alive = true;
		g.x = spot.x;
		g.y = spot.y;
		g.vx = 0;
		g.vy = 0;
		g.age = 1;
		g.val = 12;
		g.mag = false;
		g.bag = false;
		g.heart = true;
	},
	dropHeartAt(x, y) {
		let n = 0;
		for (const g of this.gems) if (g.alive && g.heart) n++;
		if (n >= 1) return;
		const g = this.gems.find((s) => !s.alive);
		if (!g) return;
		const spot = this.offScreen(x, y);
		g.alive = true;
		g.x = spot.x;
		g.y = spot.y;
		g.vx = 0;
		g.vy = -30;
		g.age = .5;
		g.val = 8;
		g.mag = false;
		g.bag = false;
		g.heart = true;
	},
	stepDrops(events) {
		const bodies = this.coop ? [this.player, ...this.allies] : [this.player];
		for (const d of this.drops) {
			if (!d.alive) continue;
			const clear = this.offScreen(d.x, d.y);
			d.x = clear.x;
			d.y = clear.y;
			for (const p of bodies) {
				if (!p.alive || p.dying || p.away) continue;
				if (this.coop && "connected" in p && !p.connected) continue;
				if (Math.hypot(d.x - p.x, d.y - p.y) < 28) {
					d.alive = false;
					if (d.kind === "mg") this.giveMg();
					else this.giveLauncher();
					events.push({
						type: "sfx",
						name: "pickup"
					});
					break;
				}
			}
		}
	},
	spawnLauncher(x, y) {
		let has = false;
		for (const d of this.drops) if (d.alive) has = true;
		for (const w of this.weapons) if (w.id === "gl" && w.ammo > 0) has = true;
		if (has) return;
		const slot = this.drops.find((d) => !d.alive);
		if (!slot) return;
		const a = this.rng() * Math.PI * 2;
		const dist = 160 + this.rng() * 90;
		slot.alive = true;
		slot.kind = "gl";
		const raw = clampDisk(x + Math.cos(a) * dist, y + Math.sin(a) * dist, 18, this.arenaR());
		const spot = this.offScreen(raw.x, raw.y);
		slot.x = spot.x;
		slot.y = spot.y;
	},
	spawnMg(x, y) {
		for (const d of this.drops) if (d.alive && d.kind === "mg") return;
		const slot = this.drops.find((d) => !d.alive);
		if (!slot) return;
		const a = this.rng() * Math.PI * 2;
		const dist = 220 + this.rng() * 160;
		const raw = clampDisk(x + Math.cos(a) * dist, y + Math.sin(a) * dist, 18, this.arenaR());
		const spot = this.offScreen(raw.x, raw.y);
		slot.alive = true;
		slot.kind = "mg";
		slot.x = spot.x;
		slot.y = spot.y;
	},
	giveMg() {
		const have = this.weapons.find((w) => w.id === "mg");
		this.grantClip("mg", have);
	},
	giveLauncher() {
		const have = this.weapons.find((w) => w.id === "gl");
		this.grantClip("gl", have);
	},
	grantClip(id, existing) {
		const prev = existing?.level ?? this.clipRank[id] ?? 0;
		const level = Math.min(5, prev + 1);
		const mag = clipSize(id, level);
		this.clipRank[id] = Math.max(this.clipRank[id] ?? 0, level);
		if (existing) {
			const gain = Math.max(0, mag - existing.mag);
			existing.level = level;
			existing.mag = mag;
			existing.ammo += gain;
			return;
		}
		this.weapons.push({
			id,
			level,
			cd: id === "gl" ? .25 : .2,
			ammo: mag,
			mag
		});
	},
	offScreen(x, y) {
		const left = CINEMA_X - 288;
		const right = CINEMA_X + 288;
		const top = 96;
		const bottom = 430;
		if (x <= left || x >= right || y <= top || y >= bottom) return {
			x,
			y
		};
		const dl = x - left;
		const dr = right - x;
		const dt = y - top;
		const db = bottom - y;
		const m = Math.min(dl, dr, dt, db);
		if (m === dl) return {
			x: left - 16,
			y
		};
		if (m === dr) return {
			x: right + 16,
			y
		};
		if (m === dt) return {
			x,
			y: 80
		};
		return {
			x,
			y: 446
		};
	},
	stepGems(dt, events) {
		for (const g of this.gems) {
			if (!g.alive) continue;
			g.age += dt;
			const parked = this.offScreen(g.x, g.y);
			g.x = parked.x;
			g.y = parked.y;
			const p = this.coop ? this.nearestBody(g.x, g.y) : this.player.away ? null : this.player;
			if (!p) continue;
			const ranks = "passives" in p ? p.passives.magnet ?? 0 : this.passives.magnet ?? 0;
			const reach = this.tunnel ? 780 : 74 + Math.max(0, p.level - 1) * 7 + ranks * 42;
			const dx = p.x - g.x;
			const dy = p.y - g.y;
			const d = Math.hypot(dx, dy) || 1;
			if (g.heart) {
				if (d < 26 && p.alive && !p.dying) {
					g.alive = false;
					const gain = Math.min(g.val, Math.max(0, p.maxHp - p.hp));
					if (gain > 0) {
						p.hp += gain;
						this.float(`+${Math.round(gain)}`, p.x, p.y - 18, 90, 210, 110);
					}
					events.push({
						type: "sfx",
						name: "pickup"
					});
				} else if (d < 120 && g.age > .4 && p.alive && !p.dying) {
					const s = 70 + (1 - d / 120) * 150;
					g.x += dx / d * s * dt;
					g.y += dy / d * s * dt;
				}
				const heart = this.offScreen(g.x, g.y);
				g.x = heart.x;
				g.y = heart.y;
				continue;
			}
			if (g.age < .32 && !g.mag) {
				g.x += g.vx * dt;
				g.y += g.vy * dt;
				g.vy += 420 * dt;
				g.vx *= 1 - Math.min(1, dt * 3);
			} else if (d < reach) {
				const pull = Math.min(1, (g.age - .14) / .16);
				const s = (150 + (1 - d / reach) * 240) * (.5 + pull * .5);
				g.x += dx / d * s * dt;
				g.y += dy / d * s * dt;
			}
			const held = this.tunnel ? {
				x: Math.max(TUNNEL_L + 24, Math.min(94, g.x)),
				y: Math.max(TUNNEL_T + 40, Math.min(432, g.y))
			} : clampDisk(g.x, g.y, 8, this.arenaR());
			const clear = this.offScreen(held.x, held.y);
			g.x = clear.x;
			g.y = clear.y;
			if (d < 28 && p.alive && !p.dying) {
				g.alive = false;
				const slot = p === this.player ? 0 : "slot" in p ? p.slot : 0;
				this.addXp(g.val, events, slot);
				events.push({
					type: "sfx",
					name: "pickup"
				});
			}
		}
	}
};
var progressMethods = {
	addXp(val, events, slot = 0) {
		if (this.attract) return;
		const body = this.coop && slot > 0 ? this.allies.find((a) => a.slot === slot) : this.player;
		if (!body) return;
		body.xp += val;
		this.pumpOffers(events);
	},
	gainXp(slot, val, events) {
		const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
		if (!body) return;
		body.xp += val;
		this.pumpOffers(events);
	},
	pumpOffers(events) {
		if (this.attract) return;
		const slots = [];
		if (!this.coop || this.slot0in && this.player.alive && !this.player.away && !this.player.dying) slots.push(0);
		if (this.coop) {
			for (const a of this.allies) if (a.connected && a.alive && !a.away && !a.dying) slots.push(a.slot);
		}
		for (const slot of slots) {
			if (this.offers.has(slot)) continue;
			const body = slot === 0 ? this.player : this.allies.find((a) => a.slot === slot);
			if (!body || !body.alive || body.dying) continue;
			if (body.xp < STEP_XP(body.level)) continue;
			body.xp -= STEP_XP(body.level);
			body.level += 1;
			body.cooldownMul = Math.max(.62, body.cooldownMul * .975);
			body.speedMul *= 1.018;
			body.hp = Math.min(body.maxHp, body.hp + 8);
			body.popT = .46;
			if (slot === 0) {
				this.kick(1.8, 3);
				this.flash = Math.min(.28, this.flash + .12);
			}
			this.openSlotOffer(slot, events);
		}
	},
	openSlotOffer(slot, events) {
		const cards = slot === 0 ? this.draft() : this.draftFor(this.allies.find((a) => a.slot === slot));
		if (!cards.length) return;
		this.offers.set(slot, cards);
		if (slot === 0) this.pendingCards = cards;
		events.push({
			type: "levelup",
			slot,
			cards
		});
	},
	pumpLevel(slot) {
		const leftover = [];
		this.gainXp(slot, 0, leftover);
		const hit = leftover.find((ev) => ev.type === "levelup");
		return hit && hit.type === "levelup" ? hit.cards : null;
	},
	draftFor(ally) {
		if (!ally) return this.draft();
		let cards = [];
		this.withAlly(ally, () => {
			cards = this.draft();
		});
		return cards;
	},
	withAlly(ally, fn) {
		const p = this.player;
		const saved = {
			weapons: this.weapons,
			passives: this.passives,
			damageMul: p.damageMul,
			cooldownMul: p.cooldownMul,
			speedMul: p.speedMul,
			magnet: p.magnet,
			extra: p.extra,
			regen: p.regen,
			thorns: p.thorns,
			maxHp: p.maxHp,
			hp: p.hp,
			level: p.level
		};
		this.weapons = ally.weapons;
		this.passives = ally.passives;
		p.damageMul = ally.damageMul;
		p.cooldownMul = ally.cooldownMul;
		p.speedMul = ally.speedMul;
		p.magnet = ally.magnet;
		p.extra = ally.extra;
		p.regen = ally.regen;
		p.thorns = ally.thorns;
		p.maxHp = ally.maxHp;
		p.hp = ally.hp;
		p.level = ally.level;
		fn();
		ally.weapons = this.weapons;
		ally.passives = this.passives;
		ally.damageMul = p.damageMul;
		ally.cooldownMul = p.cooldownMul;
		ally.speedMul = p.speedMul;
		ally.magnet = p.magnet;
		ally.extra = p.extra;
		ally.regen = p.regen;
		ally.thorns = p.thorns;
		ally.maxHp = p.maxHp;
		ally.hp = Math.min(p.hp, p.maxHp);
		ally.level = p.level;
		this.weapons = saved.weapons;
		this.passives = saved.passives;
		p.damageMul = saved.damageMul;
		p.cooldownMul = saved.cooldownMul;
		p.speedMul = saved.speedMul;
		p.magnet = saved.magnet;
		p.extra = saved.extra;
		p.regen = saved.regen;
		p.thorns = saved.thorns;
		p.maxHp = saved.maxHp;
		p.hp = saved.hp;
		p.level = saved.level;
	},
	xpNext(level) {
		return STEP_XP(level ?? this.player.level);
	},
	barrelReady(angle) {
		const d = Math.atan2(Math.sin(angle - this.player.facing), Math.cos(angle - this.player.facing));
		return Math.abs(d) < .2;
	},
	targetWithin(dist) {
		const t = this.nearest();
		if (!t) return null;
		const dx = t.x - this.player.x;
		const dy = t.y - this.player.y;
		if (dx * dx + dy * dy > dist * dist) return null;
		return t;
	},
	nearest() {
		return this.closest(this.player.x, this.player.y, 520, false);
	},
	addWeapon(id) {
		if (id === "mg") {
			const existing = this.weapons.find((w) => w.id === "mg");
			if (!existing && this.weapons.length >= 6) return;
			this.grantClip("mg", existing);
			return;
		}
		const existing = this.weapons.find((w) => w.id === id);
		if (existing) {
			existing.level = Math.min(5, existing.level + 1);
			if (id === "orbit") this.syncOrbit(existing.level);
			if (id === "turret") this.placeTurret(existing.level);
			return;
		}
		if (this.weapons.length >= 6) return;
		this.weapons.push({
			id,
			level: 1,
			cd: .2,
			ammo: magFor(id),
			mag: magFor(id)
		});
		if (id === "orbit") this.syncOrbit(1);
		if (id === "turret") this.placeTurret(1);
	},
	syncOrbit(level) {
		this.orbit.level = level;
		this.orbit.count = level;
		this.orbit.radius = 36 + level * 2;
		this.orbit.dmg = 14 + level * 4;
		this.orbit.size = 12 + level;
	},
	/** Стоя лечит до полного. В лазарете — быстрее. */
	standingKit(body, dt) {
		if (this.attract || body.hp <= 0) return;
		const max = body.maxHp ?? body.hp;
		if (body.hp >= max) return;
		const med = this.indoors && !this.street && !this.tunnel && (body.y ?? 99) < -260 && (body.x ?? 0) < 200;
		const rate = (.45 + (Math.max(1, Math.min(10, this.stageN)) - 1) * .35) * (med ? 5 : 1);
		body.hp = Math.min(max, body.hp + rate * dt);
	},
	addPassive(id) {
		this.passives[id] = (this.passives[id] ?? 0) + 1;
		const p = this.player;
		if (id === "damage") p.damageMul *= 1.18;
		if (id === "haste") p.cooldownMul *= .88;
		if (id === "hull") {
			p.maxHp += 25;
			p.hp += 25;
		}
		if (id === "swift") p.speedMul *= 1.12;
		if (id === "magnet") p.magnet += 42;
	},
	draft() {
		const bag = [];
		const arms = [
			"mg",
			"bazooka",
			"orbit",
			"nova",
			"lance",
			"well"
		];
		if (!this.street && !this.tunnel && !this.indoors) arms.push("turret");
		for (const id of arms) {
			const owned = this.weapons.find((w) => w.id === id);
			const level = owned?.level ?? 0;
			if (level >= 5) continue;
			if (!owned && this.weapons.length >= 6) continue;
			const next = level + 1;
			bag.push({
				key: `${id}-${next}-${Math.floor(this.rng() * 9999)}`,
				kind: "weapon",
				weaponId: id,
				level: next,
				rarity: next >= 4 ? "epic" : next >= 2 ? "rare" : "common"
			});
		}
		for (let i = bag.length - 1; i > 0; i--) {
			const j = Math.floor(this.rng() * (i + 1));
			const swap = bag[i];
			bag[i] = bag[j];
			bag[j] = swap;
		}
		return bag.slice(0, 3);
	},
	applyCard(card, slot = 0) {
		if (!this.coop) this.frozen = false;
		this.offers.delete(slot);
		const use = () => {
			if (card.kind === "weapon" && card.weaponId) this.addWeapon(card.weaponId);
			if (card.kind === "passive" && card.passiveId) {
				if (card.passiveId.startsWith("c-")) this.bumpUpgrade(card.passiveId);
				else this.addPassive(card.passiveId);
				if (card.passiveId === "back" || card.passiveId === "boots" || card.passiveId === "focus") {
					this.stylePop = .65;
					this.stylePopId = card.passiveId;
				}
			}
		};
		if (slot > 0) {
			const ally = this.allies.find((a) => a.slot === slot);
			if (ally) this.withAlly(ally, use);
			return;
		}
		use();
		if (this.fieldCard) this.leaveBunker();
	}
};
var persistenceMethods = {
	stampRound() {
		this.markSave();
	},
	markSave() {
		if (this.attract || this.coop) return;
		this.checkpoint = this.capture();
		this.savePulse += 1;
	},
	capture() {
		const p = this.player;
		const gems = [];
		for (const g of this.gems) {
			if (!g.alive || gems.length >= 80) continue;
			gems.push({
				x: g.x,
				y: g.y,
				val: g.val,
				bag: g.bag,
				heart: g.heart
			});
		}
		return {
			v: 1,
			stageN: this.stageN,
			wave: this.wave,
			stageT: this.stageT,
			phase: this.phase,
			bossNo: this.bossNo,
			biome: this.biome,
			light: this.light,
			ground: this.ground,
			groundFrom: this.groundFrom,
			groundMix: this.groundMix,
			nightLatch: this.nightLatch,
			score: p.score,
			xp: p.xp,
			level: p.level,
			hp: p.hp,
			maxHp: p.maxHp,
			kills: p.kills,
			time: p.time,
			x: p.x,
			y: p.y,
			facing: p.facing,
			damageMul: p.damageMul,
			cooldownMul: p.cooldownMul,
			speedMul: p.speedMul,
			extra: p.extra,
			regen: p.regen,
			thorns: p.thorns,
			magnet: p.magnet,
			dmgDealt: p.dmgDealt,
			dmgTaken: p.dmgTaken,
			weapons: this.weapons.map((w) => ({
				id: w.id,
				level: w.level,
				cd: w.cd,
				ammo: w.ammo,
				mag: w.mag
			})),
			clips: {
				mg: this.clipRank.mg,
				gl: this.clipRank.gl
			},
			passives: { ...this.passives },
			orbit: { ...this.orbit },
			nextElite: this.nextElite,
			nextApe: this.nextApe,
			nextEvent: this.nextEvent,
			nextGl: this.nextGl,
			nextHeart: this.nextHeart,
			gems,
			offer: (() => {
				const pending = this.offers.get(0);
				return pending?.length ? pending.map((c) => ({ ...c })) : void 0;
			})(),
			turret: (() => {
				const live = this.turrets.find((t) => t.alive);
				if (live) return {
					alive: true,
					x: live.x,
					y: live.y,
					ang: live.ang,
					hp: live.hp,
					maxHp: live.maxHp,
					level: live.level
				};
				if (this.weapons.some((w) => w.id === "turret")) return {
					alive: false,
					x: 0,
					y: 0,
					ang: 0,
					hp: 0,
					maxHp: 1,
					level: 1
				};
				return null;
			})()
		};
	},
	restore(data) {
		for (const e of this.enemies) e.alive = false;
		for (const b of this.bullets) b.alive = false;
		for (const g of this.gems) g.alive = false;
		const p = this.player;
		const spot = clampDisk(data.x, data.y, 24);
		p.x = spot.x;
		p.y = spot.y;
		p.vx = 0;
		p.vy = 0;
		p.hp = Math.min(data.hp, data.maxHp);
		p.maxHp = data.maxHp;
		p.iframes = 1.1;
		p.facing = data.facing;
		p.magnet = data.magnet;
		p.damageMul = data.damageMul;
		p.cooldownMul = data.cooldownMul;
		p.speedMul = data.speedMul;
		p.extra = data.extra;
		p.regen = data.regen;
		p.thorns = data.thorns;
		p.xp = data.xp;
		p.level = data.level;
		p.kills = data.kills;
		p.score = data.score;
		p.time = data.time;
		p.alive = true;
		p.dmgDealt = data.dmgDealt;
		p.dmgTaken = data.dmgTaken;
		p.dying = false;
		p.deadT = 0;
		this.weapons = data.weapons.map((w) => ({ ...w }));
		this.clipRank = {
			mg: Math.max(0, Math.min(5, data.clips?.mg ?? 0)),
			gl: Math.max(0, Math.min(5, data.clips?.gl ?? 0))
		};
		for (const w of this.weapons) {
			if (w.id !== "mg" && w.id !== "gl") continue;
			this.clipRank[w.id] = Math.max(this.clipRank[w.id], Math.min(5, w.level));
			const mag = clipSize(w.id, w.level);
			if (w.mag < mag) {
				w.ammo += mag - Math.max(0, w.mag);
				w.mag = mag;
			}
		}
		this.passives = { ...data.passives };
		delete this.passives.back;
		delete this.passives.multi;
		delete this.passives.thorns;
		this.player.thorns = 0;
		this.orbit = { ...data.orbit };
		this.bayonetAng = [];
		this.bayonetReach = this.orbit.radius;
		this.stageN = Math.min(11, Math.max(1, data.stageN));
		this.wave = this.stageN;
		this.waveBudget = waveBudget(this.stageN);
		this.waveSpawned = 0;
		this.stageT = 0;
		this.phase = "wave";
		this.bossNo = data.bossNo;
		this.bossAlive = false;
		this.bossName = null;
		this.bossRetry = 0;
		this.biome = data.biome;
		this.light = data.light;
		this.ground = data.ground;
		this.groundFrom = data.groundFrom;
		this.groundMix = data.groundMix;
		this.nightLatch = data.nightLatch;
		this.nextElite = data.nextElite;
		this.nextApe = data.nextApe;
		this.nextEvent = data.nextEvent;
		this.nextGl = data.nextGl;
		this.nextHeart = data.nextHeart;
		this.cleared = false;
		this.frozen = false;
		this.spawnAcc = .4;
		this.offers.clear();
		this.pendingCards = [];
		if (data.offer?.length) {
			const cards = data.offer.map((c) => ({ ...c }));
			this.offers.set(0, cards);
			this.pendingCards = cards;
		}
		this.banner = this.waveTitle(this.stageN);
		this.bannerT = 2.8;
		this.startObjective();
		if (this.stageN <= 2) this.enterStreet(this.stageN <= 1);
		else if (this.stageN === 3) this.enterTunnel();
		else if (this.stageN === 4) this.enterFieldDrive();
		else if (this.stageN <= 6) this.enterBunker(this.stageN === 5);
		else this.showOutdoor();
		for (const g of data.gems) {
			const slot = this.gems.find((s) => !s.alive);
			if (!slot) break;
			slot.alive = true;
			slot.x = g.x;
			slot.y = g.y;
			slot.vx = 0;
			slot.vy = 0;
			slot.val = g.val;
			slot.mag = false;
			slot.bag = g.bag;
			slot.heart = g.heart;
			slot.age = .4;
		}
		const owned = data.weapons.find((w) => w.id === "turret");
		if (data.turret?.alive) {
			const t = this.turrets[0];
			if (t) {
				const stats = this.turretStats(data.turret.level);
				t.alive = true;
				t.x = data.turret.x;
				t.y = data.turret.y;
				t.ang = data.turret.ang;
				t.level = data.turret.level;
				t.hp = Math.min(data.turret.hp, data.turret.maxHp);
				t.maxHp = data.turret.maxHp;
				t.r = stats.r;
				t.dmg = stats.dmg;
				t.cd = .4;
				t.ttl = 9999;
				t.hurt = 0;
				t.iframe = .6;
				t.park = 0;
				t.hop = 0;
				t.x = 0;
				t.y = -6;
				t.rise = 1;
				t.kick = 0;
				t.calm = 0;
			}
		} else if (owned && data.turret === void 0) this.placeTurret(owned.level);
		else if (owned) this.turretRespawn = 6;
	},
	stats() {
		const p = this.player;
		return {
			time: p.time,
			kills: p.kills,
			score: p.score | 0,
			level: p.level,
			damage: p.dmgDealt | 0,
			taken: p.dmgTaken | 0,
			weapons: this.loadout(),
			newBest: false,
			unlocked: [],
			cleared: this.cleared,
			wave: this.stageN,
			bosses: this.bossKills,
			combo: this.maxCombo
		};
	}
};
var fxMethods = {
	kick(add, cap) {
		this.shake = Math.min(cap, this.shake + add);
	},
	toss(x, y, n, r, g, b) {
		const count = this.aliveN > 40 ? Math.min(n, 3) : n;
		let spawned = 0;
		const list = this.particles;
		const start = this.pCursor;
		for (let k = 0; k < list.length && spawned < count; k++) {
			const q = list[(start + k) % list.length];
			if (q.alive) continue;
			q.alive = true;
			q.x = x;
			q.y = y;
			q.vx = (this.rng() - .5) * 160;
			q.vy = -70 - this.rng() * 90;
			q.life = .42 + this.rng() * .16;
			q.max = q.life;
			q.size = 2.4 + this.rng() * 2.2;
			q.r = r;
			q.g = g;
			q.b = b;
			q.add = false;
			q.grav = 520;
			spawned++;
			this.pCursor = (start + k + 1) % list.length;
		}
	},
	burst(x, y, n, r, g, b, life, spd) {
		const count = this.aliveN > 36 ? Math.min(n, 2) : n;
		let spawned = 0;
		const list = this.particles;
		const start = this.pCursor;
		for (let k = 0; k < list.length && spawned < count; k++) {
			const q = list[(start + k) % list.length];
			if (q.alive) continue;
			const a = this.rng() * Math.PI * 2;
			const s = this.rng() * spd;
			q.alive = true;
			q.x = x;
			q.y = y;
			q.vx = Math.cos(a) * s;
			q.vy = Math.sin(a) * s;
			q.life = life * (.6 + this.rng() * .5);
			q.max = q.life;
			q.size = 1.4 + this.rng() * 2.4;
			q.r = r;
			q.g = g;
			q.b = b;
			q.add = true;
			q.grav = 0;
			spawned++;
			this.pCursor = (start + k + 1) % list.length;
		}
	},
	ringBurst(x, y, rad) {
		const n = this.aliveN > 36 ? 4 : 8;
		for (let i = 0; i < n; i++) {
			const a = i / n * Math.PI * 2;
			this.burst(x + Math.cos(a) * rad * .25, y + Math.sin(a) * rad * .25, 1, 230, 140, 60, .28, 50);
		}
	},
	float(text, x, y, r, g, b) {
		const f = this.floaters.find((s) => !s.alive);
		if (!f) return;
		f.alive = true;
		f.x = x;
		f.y = y;
		f.vy = -28;
		f.life = .6;
		f.text = text;
		f.r = r;
		f.g = g;
		f.b = b;
	},
	stepParticles(dt) {
		for (const q of this.particles) {
			if (!q.alive) continue;
			q.life -= dt;
			if (q.life <= 0) {
				q.alive = false;
				continue;
			}
			q.x += q.vx * dt;
			q.y += q.vy * dt;
			if (q.grav) q.vy += q.grav * dt;
			else {
				q.vx *= .96;
				q.vy *= .96;
			}
		}
	},
	stepFloaters(dt) {
		for (const f of this.floaters) {
			if (!f.alive) continue;
			f.life -= dt;
			f.y += f.vy * dt;
			if (f.life <= 0) f.alive = false;
		}
	}
};
var Sim = class {
	rng = mulberry32(1);
	attract = false;
	frozen = false;
	player = makePlayer();
	weapons = [];
	clipRank = {
		mg: 0,
		gl: 0
	};
	enemies = [];
	bullets = [];
	gems = [];
	drops = [];
	wells = [];
	glows = [];
	turrets = [];
	particles = [];
	floaters = [];
	orbit = {
		count: 0,
		radius: 58,
		dmg: 0,
		ang: 0,
		size: 8,
		level: 0
	};
	bayonetAng = [];
	bayonetReach = 62;
	spawnAcc = 0;
	nextElite = 55;
	nextApe = 28;
	bossAlive = false;
	bossName = null;
	bossNo = 0;
	/** Пауза перед повторной попыткой выпустить босса. */
	bossRetry = 0;
	wave = 1;
	stageN = 1;
	/** Первая волна: внутри бункера или на улице, карта меньше поля. */
	indoors = false;
	/** Волны 1–2: улица от дома к бункеру. */
	street = false;
	/** Волна 3: затор в туннеле. */
	tunnel = false;
	/** После города: машина подъезжает, герой садится и уезжает. */
	ending = null;
	heroHidden = false;
	/** Въезд в туннель: та же машина, потом герой выходит. */
	arrival = null;
	tunnelCar = null;
	/** Бункер зачищен — ждём, пока герой дойдёт до двери. */
	bunkerWait = false;
	/** 0..1.7 — друг чинит дверь. */
	fixT = 0;
	/** Сколько герой стоит на улице. Чем дольше, тем плотнее обхват. */
	stillT = 0;
	/** Еда и ящик в бункере, по одному разу. */
	ration = true;
	crate = true;
	/** Пулемёты в верхних углах бункера. */
	gunL = true;
	gunR = true;
	/** После починки двери ждём выбор карты, потом выход. */
	fieldCard = false;
	/** Секунды, пока герой сам выходит из двери бункера. */
	exitWalk = 0;
	cleared = false;
	stageT = 0;
	waveBudget = 36;
	waveSpawned = 0;
	objKind = "";
	objEnemy = "wisp";
	objName = "";
	objGoal = 0;
	objProg = 0;
	objDone = false;
	objT = 0;
	countSpawn = false;
	restT = 0;
	allowBoss = false;
	bossKills = 0;
	maxCombo = 0;
	tele = null;
	netOffer = [
		false,
		false,
		false,
		false
	];
	netSkillMax = [
		9,
		9,
		9,
		9
	];
	skillCd = [
		0,
		0,
		0,
		0
	];
	skillLeft = [
		0,
		0,
		0,
		0
	];
	covers = [];
	scenery = [];
	ponds = [];
	phase = "wave";
	biome = "day";
	light = 0;
	ground = "field";
	groundFrom = "field";
	groundMix = 1;
	/** Город на первых волнах: дороги, машины, дома. */
	city = null;
	nightLatch = false;
	banner = "";
	bannerT = 0;
	zoneR = 1;
	zonePhase = "idle";
	zoneAnim = 0;
	zoneHold = 0;
	nextZone = 90;
	surgeT = 0;
	surgeOn = false;
	passives = {};
	stylePop = 0;
	stylePopId = "";
	pendingCards = [];
	aiTx = 0;
	aiTy = 0;
	aiT = 0;
	rumble = 0;
	shake = 0;
	punch = 0;
	flash = 0;
	flameT = 0;
	flameReach = 120;
	flameX = 0;
	flameY = 0;
	flameAng = 0;
	flameDot = .94;
	scorches = Array.from({ length: 28 }, () => ({
		alive: false,
		x: 0,
		y: 0,
		r: 0,
		ttl: 0,
		max: 1
	}));
	mobile = false;
	enemyCap = 130;
	aliveN = 0;
	bins = Array.from({ length: 128 }, () => []);
	binUsed = [];
	gridReady = false;
	stamp = 1;
	sepBuf = [];
	sepOff = 0;
	foeBuf = [];
	palBuf = [];
	pCursor = 0;
	particleCap = 420;
	warnT = 0;
	nextEvent = 36;
	eclipseT = 0;
	nextGl = 28;
	nextHeart = 16;
	nextGroan = 2;
	/** Секунды до отстройки разбитой турели (0 — не отстраивается). */
	turretRespawn = 0;
	nextMg = 90;
	rearT = 0;
	nextPrize = 22;
	rush = 0;
	chaining = false;
	coop = false;
	allies = [];
	shotOwner = 0;
	/** Где у героя кончик ствола относительно его позиции (по слотам). Заполняет отрисовка. */
	muzzleOff = [];
	gunCds = [];
	slot0in = true;
	playerWait = 0;
	coopOver = false;
	viewSlot = 0;
	offers = /* @__PURE__ */ new Map();
	tints = [
		0,
		1,
		2,
		3
	];
	ghostX = [
		0,
		0,
		0,
		0
	];
	ghostY = [
		0,
		0,
		0,
		0
	];
	ghostPX = [
		0,
		0,
		0,
		0
	];
	ghostPY = [
		0,
		0,
		0,
		0
	];
	ghostT = [
		0,
		0,
		0,
		0
	];
	ghostPT = [
		0,
		0,
		0,
		0
	];
	ghostOn = [
		false,
		false,
		false,
		false
	];
	netClock = 0;
	netSeq = 0;
	netSeen = 0;
	netDelay = 48;
	netMark = 0;
	matchId = 0;
	freshBoot = false;
	nextGid = 0;
	nextNid = 0;
	savePulse = 0;
	checkpoint = null;
	critRoll = 1;
	critFlash = false;
	constructor() {
		this.alloc();
	}
};
Object.assign(Sim.prototype, lifecycleMethods, coopMethods, movementMethods, loopMethods, directorMethods, locationsMethods, wavesMethods, objectiveMethods, heroMethods, sceneryMethods, spawningMethods, enemiesMethods, weaponsMethods, projectilesMethods, combatMethods, lootMethods, progressMethods, persistenceMethods, fxMethods);
var KEY = "pulsar-save-v1";
var RUN_KEY = "zachistka-run-v1";
var DEFAULT_SETTINGS = {
	master: .8,
	music: .45,
	sfx: .85,
	shake: .7,
	reducedMotion: false,
	lang: "ru"
};
var DEFAULT_META = {
	version: 1,
	bestTime: 0,
	bestScore: 0,
	bestKills: 0,
	unlocked: ["pulse"],
	runs: [],
	settings: { ...DEFAULT_SETTINGS },
	life: { ...EMPTY_LIFE },
	achievements: []
};
function migrate(raw) {
	const settings = {
		...DEFAULT_SETTINGS,
		...raw.settings ?? {}
	};
	const unlocked = Array.from(/* @__PURE__ */ new Set(["pulse", ...raw.unlocked ?? []])).filter((id) => WEAPONS.has(id));
	return {
		version: 1,
		bestTime: raw.bestTime ?? 0,
		bestScore: raw.bestScore ?? 0,
		bestKills: raw.bestKills ?? 0,
		unlocked,
		runs: Array.isArray(raw.runs) ? raw.runs.slice(0, 8) : [],
		settings,
		life: cleanLife(raw.life),
		achievements: cleanAchievements(raw.achievements)
	};
}
function loadMeta() {
	try {
		const raw = localStorage.getItem(KEY);
		if (!raw) return structuredClone(DEFAULT_META);
		return migrate(JSON.parse(raw));
	} catch {
		return structuredClone(DEFAULT_META);
	}
}
function saveMeta(meta) {
	try {
		localStorage.setItem(KEY, JSON.stringify(meta));
	} catch {}
}
var WEAPONS = /* @__PURE__ */ new Set([
	"pulse",
	"mg",
	"bazooka",
	"orbit",
	"nova",
	"lance",
	"well",
	"arc",
	"gl",
	"turret"
]);
function num(v, fallback) {
	return typeof v === "number" && Number.isFinite(v) ? v : fallback;
}
function cleanOffer(raw) {
	if (!Array.isArray(raw)) return void 0;
	const out = [];
	for (const item of raw) {
		if (!item || typeof item !== "object") continue;
		const card = item;
		if (card.kind !== "weapon" && card.kind !== "passive") continue;
		if (card.rarity !== "common" && card.rarity !== "rare" && card.rarity !== "epic") continue;
		if (card.kind === "weapon") {
			if (!card.weaponId || !WEAPONS.has(card.weaponId)) continue;
		} else {
			const id = card.passiveId;
			if (id === "regen" || id === "back" || id === "multi" || id === "thorns") continue;
			if (!(typeof id === "string" && id.startsWith("c-"))) continue;
		}
		out.push({
			key: typeof card.key === "string" ? card.key.slice(0, 48) : `c${out.length}`,
			kind: card.kind,
			weaponId: card.kind === "weapon" ? card.weaponId : void 0,
			passiveId: card.kind === "passive" ? card.passiveId : void 0,
			level: typeof card.level === "number" ? card.level : void 0,
			rarity: card.rarity
		});
		if (out.length >= 3) break;
	}
	return out.length ? out : void 0;
}
function loadRun() {
	try {
		const raw = localStorage.getItem(RUN_KEY);
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (data.v !== 1 || !Array.isArray(data.weapons) || data.weapons.length === 0) return null;
		if (!(Number(data.hp) > 0)) {
			clearRun();
			return null;
		}
		const weapons = data.weapons.filter((w) => !!w && WEAPONS.has(w.id) && num(w.level, 0) >= 1 && num(w.level, 0) <= 8);
		if (!weapons.length) return null;
		const grounds = /* @__PURE__ */ new Set([
			"field",
			"desert",
			"meadow"
		]);
		const ground = grounds.has(String(data.ground)) ? data.ground : "field";
		const groundFrom = grounds.has(String(data.groundFrom)) ? data.groundFrom : ground;
		const phase = (/* @__PURE__ */ new Set([
			"wave",
			"warn",
			"boss",
			"clear"
		])).has(data.phase) ? data.phase : "wave";
		const biome = (/* @__PURE__ */ new Set([
			"day",
			"dusk",
			"night",
			"dawn"
		])).has(data.biome) ? data.biome : "day";
		const passives = {};
		if (data.passives && typeof data.passives === "object") for (const [k, v] of Object.entries(data.passives)) {
			if (k === "back" || k === "multi" || k === "thorns") continue;
			if (typeof v === "number" && v > 0 && v < 12) passives[k] = v;
		}
		const gems = Array.isArray(data.gems) ? data.gems.slice(0, 80).flatMap((g) => {
			if (!g || !Number.isFinite(g.x) || !Number.isFinite(g.y)) return [];
			return [{
				x: g.x,
				y: g.y,
				val: num(g.val, 1),
				bag: !!g.bag,
				heart: !!g.heart
			}];
		}) : [];
		return {
			v: 1,
			stageN: Math.min(10, Math.max(1, num(data.stageN, 1) | 0)),
			wave: Math.max(1, num(data.wave, 1) | 0),
			stageT: Math.max(0, num(data.stageT, 0)),
			phase,
			bossNo: Math.max(0, num(data.bossNo, 0) | 0),
			biome,
			light: Math.max(0, Math.min(1, num(data.light, 0))),
			ground,
			groundFrom,
			groundMix: Math.max(0, Math.min(1, num(data.groundMix, 1))),
			nightLatch: !!data.nightLatch,
			score: Math.max(0, num(data.score, 0)),
			xp: Math.max(0, num(data.xp, 0)),
			level: Math.max(1, num(data.level, 1) | 0),
			hp: Math.max(1, num(data.hp, 100)),
			maxHp: Math.max(1, num(data.maxHp, 100)),
			kills: Math.max(0, num(data.kills, 0) | 0),
			time: Math.max(0, num(data.time, 0)),
			x: num(data.x, 0),
			y: num(data.y, 0),
			facing: num(data.facing, 0),
			damageMul: Math.max(.2, num(data.damageMul, 1)),
			cooldownMul: Math.max(.2, num(data.cooldownMul, 1)),
			speedMul: Math.max(.2, num(data.speedMul, 1)),
			extra: Math.max(0, num(data.extra, 0) | 0),
			regen: Math.max(0, num(data.regen, 0)),
			thorns: Math.max(0, num(data.thorns, 0)),
			magnet: Math.max(40, num(data.magnet, 90)),
			dmgDealt: Math.max(0, num(data.dmgDealt, 0)),
			dmgTaken: Math.max(0, num(data.dmgTaken, 0)),
			weapons: weapons.map((w) => ({
				id: w.id,
				level: Math.min(8, Math.max(1, w.level | 0)),
				cd: Math.max(0, num(w.cd, .2)),
				ammo: num(w.ammo, 0),
				mag: num(w.mag, 0)
			})),
			clips: {
				mg: Math.max(0, Math.min(5, num(data.clips?.mg, 0) | 0)),
				gl: Math.max(0, Math.min(5, num(data.clips?.gl, 0) | 0))
			},
			passives,
			orbit: {
				count: Math.max(0, num(data.orbit?.count, 0) | 0),
				radius: Math.max(20, num(data.orbit?.radius, 62)),
				dmg: Math.max(0, num(data.orbit?.dmg, 0)),
				ang: num(data.orbit?.ang, 0),
				size: Math.max(4, num(data.orbit?.size, 9)),
				level: Math.max(0, num(data.orbit?.level, 0) | 0)
			},
			nextElite: Math.max(0, num(data.nextElite, 55)),
			nextApe: Math.max(0, num(data.nextApe, 78)),
			nextEvent: Math.max(4, num(data.nextEvent, 36)),
			nextGl: Math.max(4, num(data.nextGl, 26)),
			nextHeart: Math.max(4, num(data.nextHeart, 18)),
			gems,
			offer: cleanOffer(data.offer),
			turret: data.turret && typeof data.turret === "object" ? {
				alive: !!data.turret.alive,
				x: num(data.turret.x, 0),
				y: num(data.turret.y, 0),
				ang: num(data.turret.ang, 0),
				hp: Math.max(0, num(data.turret.hp, 1)),
				maxHp: Math.max(1, num(data.turret.maxHp, 1)),
				level: Math.max(1, num(data.turret.level, 1) | 0)
			} : "turret" in data ? null : void 0
		};
	} catch {
		return null;
	}
}
function saveRun(run) {
	try {
		localStorage.setItem(RUN_KEY, JSON.stringify(run));
	} catch {}
}
function clearRun() {
	try {
		localStorage.removeItem(RUN_KEY);
	} catch {}
}
var EMPTY_HUD = {
	hp: 100,
	maxHp: 100,
	xp: 0,
	xpNext: 10,
	level: 1,
	time: 0,
	kills: 0,
	combo: 0,
	score: 0,
	weapons: [],
	bossName: null,
	wave: 1,
	stage: 1,
	stageName: "",
	rule: "",
	bossNo: 0,
	banner: null,
	phase: "wave",
	rest: 0,
	wavesTotal: 14,
	skillCd: 0,
	skillMax: 9,
	skillLeft: 0,
	ghost: false,
	bossHp: 0,
	bossMax: 0,
	left: 0,
	pending: false,
	goal: ""
};
var useGameStore = create((set, get) => ({
	ready: false,
	screen: "menu",
	hud: EMPTY_HUD,
	cards: [],
	run: null,
	meta: DEFAULT_META,
	starter: "pulse",
	hint: true,
	achieveOpen: false,
	toast: null,
	toastQueue: [],
	setReady: (ready) => set({ ready }),
	setScreen: (screen) => set({ screen }),
	setHud: (hud) => set({ hud }),
	setCards: (cards) => set({ cards }),
	setRun: (run) => set({ run }),
	setMeta: (meta) => {
		saveMeta(meta);
		set({ meta });
	},
	setStarter: (starter) => set({ starter }),
	setHint: (hint) => set({ hint }),
	setAchieve: (achieveOpen) => set({ achieveOpen }),
	pushToasts: (ids) => {
		const seen = new Set([get().toast, ...get().toastQueue].filter(Boolean));
		const add = ids.filter((id) => id && !seen.has(id));
		const pending = [...get().toastQueue, ...add];
		if (get().toast) {
			if (add.length) set({ toastQueue: pending });
			return;
		}
		const [id, ...rest] = pending;
		if (!id) return;
		set({
			toast: id,
			toastQueue: rest
		});
		window.setTimeout(() => {
			set({ toast: null });
			if (get().toastQueue.length) get().pushToasts([]);
		}, 2600);
	},
	patchSettings: (p) => {
		const meta = {
			...get().meta,
			settings: {
				...get().meta.settings,
				...p
			}
		};
		saveMeta(meta);
		set({ meta });
	}
}));
function hydrateStore() {
	const meta = loadMeta();
	useGameStore.setState({
		meta,
		starter: meta.unlocked.includes("pulse") ? "pulse" : meta.unlocked[0] ?? "pulse",
		ready: true
	});
}
var PILOT_COLORS = [
	"#3d7dff",
	"#3dce6e",
	"#f0c84a",
	"#e24b3c"
];
var KIND_IDS = [
	"wisp",
	"dart",
	"brute",
	"splitter",
	"spitter",
	"swarm",
	"elite",
	"crawler",
	"bomber",
	"howler",
	"titan",
	"hydra",
	"core",
	"ape",
	"block"
];
function kindId(kind) {
	const i = KIND_IDS.indexOf(kind);
	return i < 0 ? 0 : i;
}
function Hud({ onPause, onAchieve, onSkill }) {
	const hud = useGameStore((s) => s.hud);
	const lang = useGameStore((s) => s.meta.settings.lang);
	const skillReady = hud.skillCd <= 0;
	const skillPct = hud.skillMax > 0 ? Math.max(0, Math.min(1, 1 - hud.skillCd / hud.skillMax)) : 1;
	const hp = Math.max(0, hud.hp / hud.maxHp);
	const xp = hud.xpNext > 0 ? hud.xp / hud.xpNext : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute inset-0 z-10 p-3 pt-[max(12px,env(safe-area-inset-top))] pr-[max(12px,env(safe-area-inset-right))] pb-[max(12px,env(safe-area-inset-bottom))] pl-[max(12px,env(safe-area-inset-left))] sm:p-5 sm:pt-[max(20px,env(safe-area-inset-top))]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 w-[42%] max-w-xs space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-1 flex items-center justify-between font-mono text-xs tabular-nums text-fg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
								className: "size-3.5 text-danger",
								strokeWidth: 1.8
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								Math.ceil(hud.hp),
								"/",
								hud.maxHp
							] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-1.5 overflow-hidden rounded-full bg-surface-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-fg transition-[width] duration-150",
								style: { width: `${hp * 100}%` }
							})
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mb-1 flex items-center justify-between font-mono text-xs tabular-nums text-fg",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, {
									className: "size-3.5 text-accent",
									strokeWidth: 1.8
								}), hud.level]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-1 overflow-hidden rounded-full bg-surface-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-accent",
								style: { width: `${xp * 100}%` }
							})
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-center gap-1 font-mono text-2xl tabular-nums tracking-tight text-fg sm:text-3xl",
								children: [hud.bossName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skull, {
									className: "size-5 text-danger",
									strokeWidth: 1.8
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [hud.stage, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-base text-muted",
									children: ["/", hud.wavesTotal]
								})] })]
							}),
							hud.phase === "wave" && hud.left > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "font-mono text-[11px] tabular-nums text-muted",
								children: [
									lang === "ru" ? "врагов" : "enemies",
									" ",
									hud.left
								]
							}) : null,
							hud.stageName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-[10px] uppercase tracking-[0.18em] text-muted",
								children: hud.stageName
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "text-right",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-end gap-1 font-mono text-lg tabular-nums text-fg",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skull, {
											className: "size-4 text-muted",
											strokeWidth: 1.8
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hud.kills }),
										hud.combo > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-sm text-muted",
											children: ["×", hud.combo]
										}) : null
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onAchieve,
								className: "pointer-events-auto flex size-11 items-center justify-center rounded-[14px] border border-border bg-surface text-fg",
								"aria-label": "achievements",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
									className: "size-4",
									strokeWidth: 1.8
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: onPause,
								className: "pointer-events-auto flex size-11 items-center justify-center rounded-[14px] border border-border bg-surface text-fg",
								"aria-label": "pause",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {
									className: "size-4",
									strokeWidth: 1.8
								})
							})
						]
					})
				]
			}),
			hud.goal ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-center text-xs font-medium tracking-wide text-fg/80",
				children: hud.goal
			}) : null,
			hud.banner ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-center font-display text-xl font-semibold tracking-tight text-danger sm:text-2xl",
				children: hud.banner
			}) : null,
			hud.bossMax > 0 && hud.bossHp > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto mt-3 w-full max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-1 flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-danger",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "flex items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skull, {
							className: "size-3.5",
							strokeWidth: 1.8
						}), hud.bossName ?? (lang === "ru" ? "Босс" : "Boss")]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono tabular-nums",
						children: [Math.ceil(hud.bossHp / hud.bossMax * 100), "%"]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2.5 overflow-hidden rounded-full bg-surface-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-danger transition-[width] duration-150",
						style: { width: `${Math.max(0, hud.bossHp / hud.bossMax * 100)}%` }
					})
				})]
			}) : null,
			hud.ghost ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-center font-display text-lg font-semibold text-muted",
				children: lang === "ru" ? "Вы погибли — наблюдаете за командой" : "You fell — spectating"
			}) : null,
			!hud.ghost ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute bottom-[max(16px,env(safe-area-inset-bottom))] right-[max(16px,env(safe-area-inset-right))]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: onSkill,
					className: "pointer-events-auto relative flex size-16 items-center justify-center overflow-hidden rounded-full border-2 border-accent font-mono text-sm tabular-nums text-fg",
					style: { background: skillReady ? "#3d7dff" : "rgba(20,24,32,0.8)" },
					"aria-label": "skill",
					children: [!skillReady ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-x-0 bottom-0 bg-white/20",
						style: { height: `${skillPct * 100}%` }
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative",
						children: hud.skillLeft > 0 ? Math.ceil(hud.skillLeft) : skillReady ? "★" : Math.ceil(hud.skillCd)
					})]
				})
			}) : null
		]
	});
}
function SettingsOverlay({ onBack }) {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const settings = useGameStore((s) => s.meta.settings);
	const patch = useGameStore((s) => s.patchSettings);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-display text-3xl font-semibold tracking-tight",
			children: t("settings", lang)
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 w-full max-w-sm space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: t("master", lang),
					value: settings.master,
					onChange: (v) => patch({ master: v })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: t("music", lang),
					value: settings.music,
					onChange: (v) => patch({ music: v })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
					label: t("sfx", lang),
					value: settings.sfx,
					onChange: (v) => patch({ sfx: v })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center justify-between text-sm text-fg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("motion", lang) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: settings.reducedMotion,
						onChange: (e) => patch({ reducedMotion: e.target.checked }),
						className: "size-4 accent-fg"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("lang", lang) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1",
						children: ["ru", "en"].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => patch({ lang: l }),
							className: cn("h-9 rounded-[10px] px-3 text-xs uppercase tracking-wider", settings.lang === l ? "bg-fg text-accent-fg" : "border border-border text-muted"),
							children: l
						}, l))
					})]
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			className: "mt-8",
			variant: "ghost",
			onClick: onBack,
			children: t("back", lang)
		})
	] });
}
function Slider({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-1.5 flex justify-between text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-2 text-fg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Volume2, {
					className: "size-3.5 text-muted",
					strokeWidth: 1.8
				}), label]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-mono text-xs tabular-nums text-muted",
				children: Math.round(value * 100)
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "range",
			min: 0,
			max: 1,
			step: .01,
			value,
			onChange: (e) => onChange(Number(e.target.value)),
			className: "w-full accent-fg"
		})]
	});
}
function PauseOverlay({ onResume, onMenu, onSettings, onAchieve, room, error, onCreate, onJoin, onStart, onLeaveRoom, onColor, fullscreen, onFullscreen }) {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const got = useGameStore((s) => s.meta.achievements.length);
	const [draft, setDraft] = (0, import_react.useState)("");
	const [copied, setCopied] = (0, import_react.useState)(false);
	const copyCode = () => {
		const code = room?.code;
		if (!code) return;
		navigator.clipboard?.writeText(code).then(() => setCopied(true)).catch(() => setCopied(false));
	};
	const mine = room ? room.colors[room.slots.indexOf(room.slot)] ?? room.slot : 0;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		dim: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl font-semibold tracking-tight",
				children: t("pause", lang)
			}),
			room ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 w-full max-w-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: copyCode,
						className: "font-mono text-4xl tracking-[0.18em] text-fg",
						children: room.code
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: copied ? "Скопировано" : "Нажми на код, чтобы скопировать"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 font-mono text-lg tabular-nums text-muted",
						children: [room.n, "/4"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex justify-center gap-3",
						children: PILOT_COLORS.map((color, i) => {
							const taken = room.colors.includes(i) && i !== mine;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								disabled: taken || room.live,
								"aria-label": taken ? "занят" : "цвет",
								onClick: () => onColor(i),
								className: "size-16 rounded-full border-4 disabled:opacity-30",
								style: {
									background: color,
									borderColor: i === mine ? "#f4efe4" : "transparent"
								}
							}, color);
						})
					}),
					room.live ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						className: "mt-4 w-full",
						onClick: onResume,
						children: t("resume", lang)
					}) : room.host ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						className: "mt-4 w-full",
						disabled: room.n < 2,
						onClick: onStart,
						children: "Начать"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-4 text-sm text-muted",
						children: "Ждём, пока создатель начнёт"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						className: "mt-3 w-full",
						onClick: onLeaveRoom,
						children: "Выйти"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex w-full max-w-xs flex-col gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						size: "lg",
						onClick: onResume,
						children: t("resume", lang)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onCreate,
						children: "Создать комнату"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "flex gap-2",
						onSubmit: (e) => {
							e.preventDefault();
							if (draft.trim().length >= 4) onJoin(draft);
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: draft,
							onChange: (e) => setDraft(e.target.value.toUpperCase().slice(0, 4)),
							placeholder: "Код",
							maxLength: 4,
							autoCapitalize: "characters",
							className: "h-12 min-w-0 flex-1 rounded-[14px] border border-border bg-bg px-3 text-center font-mono text-lg tracking-[0.2em] uppercase text-fg outline-none"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							variant: "ghost",
							className: "shrink-0",
							children: "Войти"
						})]
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-danger",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						onClick: onAchieve,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
								className: "size-4",
								strokeWidth: 1.8
							}),
							t("achievements", lang),
							" ",
							got,
							"/",
							ACHIEVEMENTS.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onSettings,
						children: t("settings", lang)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: onMenu,
						children: t("retry", lang)
					})
				]
			}),
			onFullscreen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				className: "mt-3 w-full max-w-xs",
				onClick: onFullscreen,
				children: fullscreen ? t("exitFull", lang) : t("fullscreen", lang)
			}) : null
		]
	});
}
function AchievementsOverlay({ onBack }) {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const have = useGameStore((s) => s.meta.achievements);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, {
		dim: true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-3xl font-semibold tracking-tight",
				children: t("achievements", lang)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 font-mono text-xs tabular-nums text-muted",
				children: [
					have.length,
					"/",
					ACHIEVEMENTS.length
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 grid max-h-[58vh] w-full max-w-sm gap-2 overflow-y-auto pr-1 text-left",
				children: ACHIEVEMENTS.map((a) => {
					const on = have.includes(a.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: cn("flex items-center gap-3 rounded-[16px] border border-border bg-surface px-3 py-2", on ? "" : "opacity-45"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
							className: cn("size-4 shrink-0", on ? "text-accent" : "text-muted"),
							strokeWidth: 1.8
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-base font-semibold text-fg",
								children: a.name[lang]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted",
								children: a.hint[lang]
							})]
						})]
					}, a.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "ghost",
				className: "mt-4",
				onClick: onBack,
				children: t("back", lang)
			})
		]
	});
}
function AchievementToast() {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const toast = useGameStore((s) => s.toast);
	const item = ACHIEVEMENTS.find((a) => a.id === toast);
	if (!item) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-none absolute left-1/2 top-[18%] z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border border-border bg-surface/90 px-4 py-2 shadow-lg",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
			className: "size-4 text-accent",
			strokeWidth: 1.8
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-display text-sm font-semibold text-fg",
			children: item.name[lang]
		})]
	});
}
function LevelUpOverlay({ onPick }) {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const cards = useGameStore((s) => s.cards);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center p-3 pb-[max(12px,env(safe-area-inset-bottom))]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-auto w-full max-w-3xl rounded-[26px] border border-border bg-bg/92 p-3 backdrop-blur-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-2 text-center text-[11px] uppercase tracking-[0.24em] text-muted",
				children: t("pick", lang)
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-3 gap-2",
				children: cards.map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpgradeCard, {
					card: c,
					lang,
					index: i,
					onPick: () => onPick(i)
				}, c.key))
			})]
		})
	});
}
function UpgradeCard({ card, lang, index, onPick }) {
	const copy = card.passiveId && CARD[card.passiveId] ? CARD[card.passiveId] : card.weaponId ? WEAPON_COPY[card.weaponId] : card.passiveId ? PASSIVE_COPY[card.passiveId] : null;
	const style = card.passiveId === "back" || card.passiveId === "boots" || card.passiveId === "focus";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick: onPick,
		className: style ? "rounded-[18px] border border-accent bg-surface p-3 text-left transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5" : "rounded-[18px] border border-border bg-surface p-3 text-left transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between text-[10px] uppercase tracking-[0.16em] text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [style && card.passiveId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StyleMark, { id: card.passiveId }) : null, style ? t("style", lang) : t(card.rarity, lang)]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-mono",
					children: index + 1
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex items-start gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UpgradeGlyph, { id: card.weaponId ?? card.passiveId ?? "" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-display text-sm font-semibold leading-tight tracking-tight text-fg",
						children: copy?.name[lang] ?? (card.passiveId ? cardLabel(card.passiveId, lang) : card.key)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-[11px] leading-snug text-muted",
						children: copy?.desc[lang]
					})]
				})]
			}),
			card.weaponId === "mg" || card.weaponId === "gl" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 font-mono text-xs text-accent",
				children: [
					"L",
					card.level,
					" · ",
					clipSize(card.weaponId, card.level ?? 1)
				]
			}) : card.level ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 font-mono text-xs text-accent",
				children: [card.level, " / 5"]
			}) : null
		]
	});
}
function UpgradeGlyph({ id }) {
	const s = {
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 1.7,
		strokeLinecap: "round",
		strokeLinejoin: "round"
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		width: "30",
		height: "30",
		viewBox: "0 0 32 32",
		"aria-hidden": true,
		className: "mt-0.5 shrink-0 text-accent",
		children: id === "pulse" || id === "damage" || id === "c-sd" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "16",
			r: "5.5",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M17.5 16 H28",
			...s
		})] }) : id === "mg" || id === "multi" || id === "c-sx" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M5 9 H27 M5 16 H21 M5 23 H15",
			...s
		}) : id === "bazooka" || id === "gl" || id === "nova" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 16 H18",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 10 L28 16 L16 22 Z",
			fill: "currentColor",
			stroke: "none"
		})] }) : id === "orbit" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "16",
			cy: "16",
			r: "4.5",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 3 V8 M25.5 23 L21.5 19.5 M6.5 23 L10.5 19.5",
			...s
		})] }) : id === "lance" || id === "c-sp" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
				d: "M3 16 H29",
				...s
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "11",
				cy: "16",
				r: "2.2",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.5"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "20",
				cy: "16",
				r: "2.2",
				fill: "none",
				stroke: "currentColor",
				strokeWidth: "1.5"
			})
		] }) : id === "well" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 4 C16 11 23 13 23 19 A7 7 0 1 1 9 19 C9 13 16 11 16 4 Z",
			...s
		}) : id === "arc" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M6 6 L13 15 H9 L16 26 L20 15 H16 L26 6",
			...s
		}) : id === "turret" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M5 24 H27 L23 15 H9 Z",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 15 V8 H25",
			...s
		})] }) : id === "c-sr" || id === "haste" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "16",
			cy: "16",
			r: "9",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 10 V16 L21 19",
			...s
		})] }) : id === "c-ss" || id === "swift" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M5 10 L13 16 L5 22 M13 10 L21 16 L13 22 M21 10 L29 16 L21 22",
			...s
		}) : id === "c-hp" || id === "hull" || id === "regen" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 27 C16 27 5 19 5 12 A6 6 0 0 1 16 11 A6 6 0 0 1 27 12 C27 19 16 27 16 27 Z",
			...s
		}) : id === "c-sw" || id === "boots" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M7 23 H18 L24 15 H12 Z M20 15 L26 9",
			...s
		}) : id === "magnet" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M9 6 V16 A7 7 0 0 0 23 16 V6 M9 6 H13 V14 M19 6 H23 V14",
			...s
		}) : id === "back" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "18",
			cy: "16",
			r: "5",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M4 16 L10 12 V20 Z",
			fill: "currentColor",
			stroke: "none"
		})] }) : id === "focus" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M16 4 L26 16 L16 28 L6 16 Z",
			...s
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "16",
			cy: "16",
			r: "2",
			fill: "currentColor"
		})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "16",
			cy: "16",
			r: "6",
			...s
		})
	});
}
function StyleMark({ id }) {
	if (id === "back") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: "18",
		height: "18",
		viewBox: "0 0 18 18",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "9",
			cy: "9",
			r: "4",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.6"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M3 9 L6.5 7.2 L6.5 10.8 Z",
			fill: "currentColor"
		})]
	});
	if (id === "boots") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: "18",
		height: "18",
		viewBox: "0 0 18 18",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M11 4 L6 9 L11 14",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.8",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M15 4 L10 9 L15 14",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.8",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
		width: "18",
		height: "18",
		viewBox: "0 0 18 18",
		"aria-hidden": true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: "M9 2 L14 9 L9 16 L4 9 Z",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.6"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "9",
			cy: "9",
			r: "1.6",
			fill: "currentColor"
		})]
	});
}
function GameOverOverlay({ onRetry }) {
	const lang = useGameStore((s) => s.meta.settings.lang);
	const run = useGameStore((s) => s.run);
	if (!run) return null;
	const ru = lang === "ru";
	const mins = Math.floor(run.time / 60);
	const secs = String(Math.floor(run.time % 60)).padStart(2, "0");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Panel, { children: [
		run.cleared ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "pointer-events-none absolute inset-0 overflow-hidden",
			"aria-hidden": true,
			children: [Array.from({ length: 28 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute top-0 size-2.5 rounded-full opacity-0",
				style: {
					left: `${i * 37 % 100}%`,
					background: [
						"#3d7dff",
						"#3dce6e",
						"#f0c84a",
						"#e24b3c",
						"#c46bff"
					][i % 5],
					animation: `confetti-fall ${3.2 + i % 5 * .5}s ${i % 7 * .25}s linear infinite`
				}
			}, i)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: "@keyframes confetti-fall{0%{transform:translateY(-10vh) rotate(0);opacity:0}10%{opacity:1}100%{transform:translateY(110vh) rotate(540deg);opacity:1}}" })]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: cn("relative font-display text-5xl font-bold tracking-tight", run.cleared ? "text-ok" : "text-danger"),
			children: run.cleared ? ru ? "ПОБЕДА!" : "VICTORY!" : ru ? "ПОРАЖЕНИЕ" : "DEFEAT"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "relative mt-2 text-sm text-muted",
			children: run.cleared ? ru ? "Финальный босс повержен. Поле у бункера удержано." : "The final boss is down. The field around the bunker held." : ru ? `Волна ${run.wave} не зачтена — следующий заход с её начала. Оружие и уровень на месте.` : `Wave ${run.wave} did not count. The next try starts at its beginning, with your weapons and level.`
		}),
		run.newBest ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "relative mt-2 text-sm text-ok",
			children: t("newBest", lang)
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative mt-6 grid w-full max-w-sm grid-cols-2 gap-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: ru ? "Время" : "Time",
					value: `${mins}:${secs}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: t("score", lang),
					value: run.score.toLocaleString()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: t("kills", lang),
					value: String(run.kills)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: ru ? "Боссов побеждено" : "Bosses beaten",
					value: `${run.bosses + (run.cleared ? 1 : 0)}`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: ru ? "Лучшая серия" : "Best combo",
					value: String(run.combo)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: ru ? "Волна" : "Wave",
					value: `${run.wave}/11`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: t("dmg", lang),
					value: run.damage.toLocaleString()
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
					label: t("taken", lang),
					value: run.taken.toLocaleString()
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "relative mt-8 flex w-full max-w-xs flex-col gap-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "lg",
				onClick: onRetry,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {
					className: "size-4",
					strokeWidth: 1.8
				}), run.cleared ? ru ? "Играть снова" : "Play again" : ru ? "С начала волны" : "Retry wave"]
			})
		})
	] });
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-[16px] border border-border bg-surface-2 px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "text-[10px] uppercase tracking-[0.16em] text-muted",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-1 font-mono text-lg tabular-nums text-fg",
			children: value
		})]
	});
}
function Panel({ children, dim, clear }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("absolute inset-0 z-20 flex items-center justify-center overflow-y-auto pt-[max(2rem,env(safe-area-inset-top))] pr-[max(1.25rem,env(safe-area-inset-right))] pb-[max(2rem,env(safe-area-inset-bottom))] pl-[max(1.25rem,env(safe-area-inset-left))] text-center", clear ? "bg-transparent" : dim ? "bg-bg/88" : "bg-bg/82"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "my-auto flex w-full max-w-sm flex-col items-center",
			children
		})
	});
}
var AudioSys = class {
	ctx = null;
	master = null;
	music = null;
	sfx = null;
	comp = null;
	musicTimer = null;
	step = 0;
	muted = false;
	boss = false;
	volumes = {
		master: .8,
		music: .45,
		sfx: .85
	};
	/** «Темнота» мира: 0 день, 1 ночь — от неё зависят музыка и звуки природы. */
	mood = 0;
	amb = null;
	windG = null;
	windF = null;
	rainG = null;
	cricketG = null;
	noiseBuf = null;
	birdLevel = 0;
	birdTimer = null;
	unlock() {
		if (!this.ctx) {
			const Ctx = window.AudioContext || window.webkitAudioContext;
			this.ctx = new Ctx({ latencyHint: "interactive" });
			this.master = this.ctx.createGain();
			this.music = this.ctx.createGain();
			this.sfx = this.ctx.createGain();
			this.comp = this.ctx.createDynamicsCompressor();
			this.comp.threshold.value = -14;
			this.comp.knee.value = 8;
			this.comp.ratio.value = 6;
			this.comp.attack.value = .002;
			this.comp.release.value = .08;
			this.music.connect(this.master);
			this.sfx.connect(this.comp);
			this.comp.connect(this.master);
			this.master.connect(this.ctx.destination);
			this.applyVolumes();
		}
		if (this.ctx.state === "suspended") this.ctx.resume();
	}
	resume() {
		if (this.ctx?.state === "suspended") this.ctx.resume();
	}
	setVolumes(v) {
		this.volumes = v;
		this.applyVolumes();
	}
	applyVolumes() {
		if (!this.ctx || !this.master || !this.music || !this.sfx) return;
		const now = this.ctx.currentTime;
		this.master.gain.setTargetAtTime(this.volumes.master ** 2, now, .02);
		this.music.gain.setTargetAtTime(this.volumes.music ** 2, now, .04);
		this.sfx.gain.setTargetAtTime(this.volumes.sfx ** 2, now, .02);
	}
	setBoss(on) {
		this.boss = on;
	}
	startMusic() {
		this.unlock();
		if (!this.ctx || this.musicTimer != null) return;
		this.step = 0;
		const tick = () => {
			if (!this.ctx || !this.music) return;
			const t = this.ctx.currentTime;
			const beat = this.boss ? .42 : .72;
			if (this.boss) {
				if (this.step % 2 === 0) this.pulse(t, this.step % 4 === 0 ? 40 : 55, .16);
				if (this.step % 4 === 0) this.pad(t, this.step % 8 < 4 ? 73 : 82, .55);
				if (this.step % 8 === 6) this.blip(t, 156, .08, this.music);
			} else {
				if (this.step % 2 === 0) this.pulse(t, 48 + (this.step % 8 === 0 ? 4 : 0), .18);
				if (this.step % 4 === 0) this.pad(t, this.step % 16 < 8 ? 110 : 98, .9);
				if (this.step % 16 === 12) this.blip(t, 392, .04, this.music);
			}
			if (!this.boss) this.harmony(t, beat);
			this.step += 1;
			this.musicTimer = window.setTimeout(tick, beat * 1e3);
		};
		tick();
	}
	stopMusic() {
		if (this.musicTimer != null) {
			clearTimeout(this.musicTimer);
			this.musicTimer = null;
		}
		this.setAmbience(0, 0, 0, 0, 0, false);
	}
	/** Аккорды и тихий перебор: днём светлее и мажорнее, ночью — минор и тишина. */
	harmony(t, beat) {
		if (!this.ctx || !this.music) return;
		const night = this.mood > .45;
		const chord = (night ? [
			[
				220,
				261.6,
				329.6
			],
			[
				146.8,
				174.6,
				220
			],
			[
				174.6,
				220,
				261.6
			],
			[
				164.8,
				196,
				246.9
			]
		] : [
			[
				261.6,
				329.6,
				392
			],
			[
				196,
				246.9,
				293.7
			],
			[
				220,
				261.6,
				329.6
			],
			[
				174.6,
				220,
				261.6
			]
		])[Math.floor(this.step / 16) % 4];
		if (this.step % 16 === 0) {
			const len = beat * 16;
			for (const f of chord) {
				const o = this.ctx.createOscillator();
				const g = this.ctx.createGain();
				const lp = this.ctx.createBiquadFilter();
				o.type = "triangle";
				o.frequency.value = f * (night ? .5 : 1);
				lp.type = "lowpass";
				lp.frequency.value = night ? 520 : 900;
				g.gain.setValueAtTime(1e-4, t);
				g.gain.linearRampToValueAtTime(night ? .02 : .016, t + len * .22);
				g.gain.linearRampToValueAtTime(1e-4, t + len);
				o.connect(lp);
				lp.connect(g);
				g.connect(this.music);
				o.start(t);
				o.stop(t + len + .05);
				o.onended = () => {
					o.disconnect();
					lp.disconnect();
					g.disconnect();
				};
			}
		}
		if (night) {
			if (this.step % 6 === 3) this.blip(t, chord[this.step / 3 % 3 | 0] * .5, .5, this.music, .025);
		} else if (this.step % 8 === 0) this.blip(t, chord[this.step / 8 % 3 | 0] * 2, .22, this.music, .02);
	}
	noiseSrc() {
		const ctx = this.ctx;
		if (!this.noiseBuf) {
			const len = ctx.sampleRate * 3;
			const buf = ctx.createBuffer(1, len, ctx.sampleRate);
			const d = buf.getChannelData(0);
			for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
			this.noiseBuf = buf;
		}
		const s = ctx.createBufferSource();
		s.buffer = this.noiseBuf;
		s.loop = true;
		return s;
	}
	buildAmbience() {
		if (!this.ctx || !this.music || this.amb) return;
		const ctx = this.ctx;
		this.amb = ctx.createGain();
		this.amb.connect(this.music);
		const w = this.noiseSrc();
		const wf = ctx.createBiquadFilter();
		wf.type = "bandpass";
		wf.frequency.value = 420;
		wf.Q.value = .8;
		const wg = ctx.createGain();
		wg.gain.value = 0;
		const gust = ctx.createGain();
		gust.gain.value = .75;
		w.connect(wf);
		wf.connect(wg);
		wg.connect(gust);
		gust.connect(this.amb);
		const l1 = ctx.createOscillator();
		l1.frequency.value = .13;
		const l1g = ctx.createGain();
		l1g.gain.value = 160;
		l1.connect(l1g);
		l1g.connect(wf.frequency);
		const l2 = ctx.createOscillator();
		l2.frequency.value = .21;
		const l2g = ctx.createGain();
		l2g.gain.value = .25;
		l2.connect(l2g);
		l2g.connect(gust.gain);
		w.start();
		l1.start();
		l2.start();
		this.windG = wg;
		this.windF = wf;
		const r = this.noiseSrc();
		const rh = ctx.createBiquadFilter();
		rh.type = "highpass";
		rh.frequency.value = 1400;
		const rb = ctx.createBiquadFilter();
		rb.type = "bandpass";
		rb.frequency.value = 4200;
		rb.Q.value = .4;
		const rg = ctx.createGain();
		rg.gain.value = 0;
		r.connect(rh);
		rh.connect(rb);
		rb.connect(rg);
		rg.connect(this.amb);
		r.start();
		this.rainG = rg;
		const cg = ctx.createGain();
		cg.gain.value = 0;
		cg.connect(this.amb);
		for (const [f, rate, grp] of [[
			4400,
			14,
			.9
		], [
			4750,
			17,
			.7
		]]) {
			const o = ctx.createOscillator();
			o.frequency.value = f;
			const am = ctx.createGain();
			am.gain.value = .5;
			const lfo = ctx.createOscillator();
			lfo.frequency.value = rate;
			const lg = ctx.createGain();
			lg.gain.value = .5;
			lfo.connect(lg);
			lg.connect(am.gain);
			const gp = ctx.createGain();
			gp.gain.value = .5;
			const lfo2 = ctx.createOscillator();
			lfo2.frequency.value = grp;
			const lg2 = ctx.createGain();
			lg2.gain.value = .5;
			lfo2.connect(lg2);
			lg2.connect(gp.gain);
			o.connect(am);
			am.connect(gp);
			gp.connect(cg);
			o.start();
			lfo.start();
			lfo2.start();
		}
		this.cricketG = cg;
	}
	chirp(level) {
		if (!this.ctx || !this.amb) return;
		const ctx = this.ctx;
		const notes = 2 + Math.floor(Math.random() * 3);
		const f0 = 2300 + Math.random() * 1700;
		const up = Math.random() < .5 ? 1.25 : .8;
		for (let i = 0; i < notes; i++) {
			const t = ctx.currentTime + i * .11;
			const o = ctx.createOscillator();
			const g = ctx.createGain();
			o.type = "sine";
			o.frequency.setValueAtTime(f0, t);
			o.frequency.exponentialRampToValueAtTime(f0 * up, t + .07);
			g.gain.setValueAtTime(1e-4, t);
			g.gain.linearRampToValueAtTime(.15 * level, t + .02);
			g.gain.exponentialRampToValueAtTime(1e-4, t + .09);
			o.connect(g);
			g.connect(this.amb);
			o.start(t);
			o.stop(t + .1);
			o.onended = () => {
				o.disconnect();
				g.disconnect();
			};
		}
	}
	birdTick = () => {
		this.birdTimer = null;
		if (this.birdLevel > .08 && Math.random() < .3 + this.birdLevel * .6) this.chirp(this.birdLevel);
		if (this.birdLevel > .02) this.birdTimer = window.setTimeout(this.birdTick, 700 + Math.random() * 2600);
	};
	/**
	* Звуки природы под погоду и время суток: ветер, дождь, сверчки ночью, птицы днём.
	* Вызывается каждые ~0.1 с. active=false — всё плавно затихает.
	*/
	setAmbience(light, rain, fog, wind, storm, active) {
		this.mood = light;
		if (!this.ctx || !this.music) return;
		if (!this.amb) {
			if (!active) return;
			this.buildAmbience();
		}
		const now = this.ctx.currentTime;
		const k = active ? 1 : 0;
		const dayK = Math.max(0, 1 - light * 2.2) * (1 - Math.min(1, rain * 1.4)) * (1 - fog * .5);
		const nightK = Math.max(0, Math.min(1, (light - .35) / .5)) * (1 - Math.min(1, rain * 1.6));
		this.windG?.gain.setTargetAtTime(k * (.05 + .1 * wind + .08 * storm), now, 1.2);
		this.windF?.frequency.setTargetAtTime(360 + wind * 520, now, 1.5);
		this.rainG?.gain.setTargetAtTime(k * .5 * rain, now, .8);
		this.cricketG?.gain.setTargetAtTime(k * .05 * nightK, now, 1.5);
		this.birdLevel = k * dayK;
		if (this.birdLevel > .05 && this.birdTimer == null) this.birdTimer = window.setTimeout(this.birdTick, 600);
	}
	/** Раскат грома спустя delay секунд после вспышки. */
	thunder(delay = .6) {
		if (!this.ctx || !this.sfx) return;
		const ctx = this.ctx;
		const t = ctx.currentTime + delay;
		const n = this.noiseSrc();
		const lp = ctx.createBiquadFilter();
		lp.type = "lowpass";
		lp.frequency.setValueAtTime(420, t);
		lp.frequency.exponentialRampToValueAtTime(70, t + 2.8);
		const g = ctx.createGain();
		g.gain.setValueAtTime(1e-4, t);
		g.gain.linearRampToValueAtTime(.7, t + .07);
		g.gain.exponentialRampToValueAtTime(.28, t + .6);
		g.gain.linearRampToValueAtTime(.4, t + 1);
		g.gain.exponentialRampToValueAtTime(1e-4, t + 3);
		n.connect(lp);
		lp.connect(g);
		g.connect(this.sfx);
		n.start(t);
		n.stop(t + 3.1);
		const o = ctx.createOscillator();
		const og = ctx.createGain();
		o.type = "sine";
		o.frequency.setValueAtTime(52, t);
		o.frequency.exponentialRampToValueAtTime(26, t + 2);
		og.gain.setValueAtTime(1e-4, t);
		og.gain.linearRampToValueAtTime(.4, t + .1);
		og.gain.exponentialRampToValueAtTime(1e-4, t + 2.2);
		o.connect(og);
		og.connect(this.sfx);
		o.start(t);
		o.stop(t + 2.3);
		n.onended = () => {
			n.disconnect();
			lp.disconnect();
			g.disconnect();
		};
		o.onended = () => {
			o.disconnect();
			og.disconnect();
		};
	}
	shot(kind = "pistol") {
		this.unlock();
		const gap = kind === "auto" || kind === "blaster" ? .18 : kind === "shotgun" ? .45 : .12;
		if (!this.zGate("shot:" + kind, gap)) return;
		if (kind === "shotgun") this.shotgun();
		else if (kind === "auto") this.gtaGun(.02, 1400, 140, .05, .1, .008);
		else if (kind === "blaster") this.gtaGun(.016, 1800, 150, .04, .08, .004);
		else if (kind === "thud") this.gtaGun(.04, 380, 90, .1, .16, .012);
		else this.gtaGun(.03, 900, 120, .08, .22, .03);
	}
	/** Дробовик: сухой треск, низкий удар и короткий хвост. Без высокого «писка». */
	shotgun() {
		if (!this.ctx || !this.sfx) return;
		const ctx = this.ctx;
		const t = ctx.currentTime;
		const bus = this.sfx;
		const crackLen = .07;
		const crack = ctx.createBufferSource();
		const crackBuf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * crackLen)), ctx.sampleRate);
		const crackData = crackBuf.getChannelData(0);
		for (let i = 0; i < crackData.length; i++) {
			const env = Math.pow(1 - i / crackData.length, 1.6);
			crackData[i] = (Math.random() * 2 - 1) * env;
		}
		crack.buffer = crackBuf;
		const hp = ctx.createBiquadFilter();
		hp.type = "highpass";
		hp.frequency.value = 1400;
		const cg = ctx.createGain();
		cg.gain.setValueAtTime(.34, t);
		cg.gain.exponentialRampToValueAtTime(.001, t + .045);
		crack.connect(hp);
		hp.connect(cg);
		cg.connect(bus);
		crack.start(t);
		crack.stop(t + crackLen);
		const bodyLen = .2;
		const body = ctx.createBufferSource();
		const bodyBuf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * bodyLen)), ctx.sampleRate);
		const bodyData = bodyBuf.getChannelData(0);
		for (let i = 0; i < bodyData.length; i++) {
			const env = Math.pow(1 - i / bodyData.length, .45);
			bodyData[i] = (Math.random() * 2 - 1) * env;
		}
		body.buffer = bodyBuf;
		const lp = ctx.createBiquadFilter();
		lp.type = "lowpass";
		lp.frequency.setValueAtTime(240, t);
		lp.frequency.exponentialRampToValueAtTime(70, t + bodyLen);
		const bg = ctx.createGain();
		bg.gain.setValueAtTime(.46, t);
		bg.gain.exponentialRampToValueAtTime(.001, t + bodyLen);
		body.connect(lp);
		lp.connect(bg);
		bg.connect(bus);
		body.start(t);
		body.stop(t + bodyLen);
		const boom = ctx.createOscillator();
		const boomG = ctx.createGain();
		boom.type = "sine";
		boom.frequency.setValueAtTime(118, t);
		boom.frequency.exponentialRampToValueAtTime(36, t + .18);
		boomG.gain.setValueAtTime(.42, t);
		boomG.gain.exponentialRampToValueAtTime(.001, t + .22);
		boom.connect(boomG);
		boomG.connect(bus);
		boom.start(t);
		boom.stop(t + .24);
		const delay = ctx.createDelay();
		const df = ctx.createBiquadFilter();
		const dg = ctx.createGain();
		delay.delayTime.value = .062;
		df.type = "lowpass";
		df.frequency.value = 640;
		dg.gain.value = .16;
		cg.connect(delay);
		delay.connect(df);
		df.connect(dg);
		dg.connect(bus);
		crack.onended = () => {
			crack.disconnect();
			hp.disconnect();
			cg.disconnect();
			delay.disconnect();
			df.disconnect();
			dg.disconnect();
		};
		body.onended = () => {
			body.disconnect();
			lp.disconnect();
			bg.disconnect();
		};
		boom.onended = () => {
			boom.disconnect();
			boomG.disconnect();
		};
	}
	nade() {
		this.unlock();
		this.gtaGun(.05, 1100, 58, .34, .9, .16);
		this.noiseBurst(.46, .32, 380, 45, .5);
		this.thump(42, .42);
	}
	rocket() {
		this.unlock();
		this.gtaGun(.05, 400, 70, .14, .4, .04);
		this.noiseBurst(.16, .12, 700, 120, .35);
	}
	bossCry(kind) {
		this.unlock();
		const t = this.now();
		if (kind === "titan") {
			this.blip(t, 920, .07, this.sfx, .12);
			this.blip(t + .08, 1380, .06, this.sfx, .1);
			this.blip(t + .16, 760, .1, this.sfx, .11);
			this.blip(t + .28, 1560, .05, this.sfx, .08);
			this.noiseBurst(.1, .07, 2e3, 700, .45);
			this.thump(80, .16);
			return;
		}
		if (kind === "hydra") {
			this.thump(70, .22);
			this.blip(t, 180, .28, this.sfx, .14);
			this.blip(t + .16, 140, .32, this.sfx, .12);
			this.noiseBurst(.3, .1, 400, 80, .4);
			return;
		}
		if (kind === "core") {
			this.thump(48, .4);
			this.blip(t, 90, .45, this.sfx, .16);
			this.noiseBurst(.35, .16, 220, 50, .35);
			return;
		}
		this.blip(t, 620, .08, this.sfx, .1);
		this.blip(t + .1, 480, .1, this.sfx, .1);
		this.blip(t + .22, 700, .12, this.sfx, .08);
		this.noiseBurst(.16, .08, 1400, 300, .5);
	}
	apeYell() {
		const t = this.now();
		const f = 680 + Math.random() * 420;
		this.blip(t, f, .12, this.sfx, .1);
		this.blip(t + .08, f * 1.35, .1, this.sfx, .08);
		this.blip(t + .16, f * .7, .14, this.sfx, .09);
		this.noiseBurst(.1, .07, 1600, 400, .6);
	}
	zLast = {};
	/** Не даём одинаковым звукам зомби слипаться в кашу. */
	zGate(key, gap) {
		const t = this.now();
		if (t - (this.zLast[key] ?? -9) < gap) return false;
		this.zLast[key] = t;
		return true;
	}
	/**
	* Голос зомби: низ, второй тон чуть вразлад, форманты «у/а/о» и хрип.
	* Собирается на лету, без файлов.
	*/
	voice(o) {
		if (!this.ctx || !this.sfx) return;
		const ctx = this.ctx;
		const t = ctx.currentTime + (o.delay ?? 0);
		const end = t + o.dur;
		const nodes = [];
		const keep = (n) => {
			nodes.push(n);
			return n;
		};
		const out = keep(ctx.createGain());
		const peak = o.gain * 2.4;
		out.gain.setValueAtTime(1e-4, t);
		out.gain.linearRampToValueAtTime(peak, t + Math.min(.11, o.dur * .32));
		out.gain.linearRampToValueAtTime(peak * .55, t + o.dur * .66);
		out.gain.exponentialRampToValueAtTime(1e-4, end);
		out.connect(this.sfx);
		const low = keep(ctx.createBiquadFilter());
		low.type = "lowpass";
		low.Q.value = .5;
		low.frequency.setValueAtTime(2200, t);
		low.frequency.exponentialRampToValueAtTime(1200, end);
		low.connect(out);
		const trem = keep(ctx.createGain());
		trem.gain.value = 1;
		trem.connect(low);
		const breath = keep(ctx.createOscillator());
		const breathG = keep(ctx.createGain());
		breath.frequency.value = 3.4 + Math.random() * 2.4;
		breathG.gain.value = .2;
		breath.connect(breathG);
		breathG.connect(trem.gain);
		const tone = (type, mul, detune) => {
			const osc = keep(ctx.createOscillator());
			osc.type = type;
			osc.detune.setValueAtTime(detune, t);
			osc.frequency.setValueAtTime(Math.max(36, o.f0 * mul), t);
			osc.frequency.exponentialRampToValueAtTime(Math.max(30, o.f1 * mul), end);
			return osc;
		};
		const main = tone("triangle", 1, 0);
		const thick = tone("triangle", 1, (Math.random() * 2 - 1) * 16);
		const sub = tone("sine", .5, 0);
		const wob = keep(ctx.createOscillator());
		const wobG = keep(ctx.createGain());
		wob.frequency.value = 4.2 + Math.random() * 2.8;
		wobG.gain.value = o.f0 * (o.wob ?? .04);
		wob.connect(wobG);
		wobG.connect(main.frequency);
		wobG.connect(thick.frequency);
		const subG = keep(ctx.createGain());
		subG.gain.value = .62;
		sub.connect(subG);
		subG.connect(trem);
		const [a1, a2, b1, b2] = o.form;
		const formant = (src, fa, fb, q, level) => {
			const f = keep(ctx.createBiquadFilter());
			f.type = "bandpass";
			f.Q.value = q;
			f.frequency.setValueAtTime(fa, t);
			f.frequency.exponentialRampToValueAtTime(Math.max(90, fb), end);
			const g = keep(ctx.createGain());
			g.gain.value = level;
			src.connect(f);
			f.connect(g);
			g.connect(trem);
		};
		formant(main, a1, b1, 3.6, 1);
		formant(main, a2, b2, 5.2, .48);
		formant(main, Math.min(1600, a2 * 1.4), Math.min(1600, b2 * 1.2), 1.6, .06);
		formant(thick, a1 * .96, b1, 3.2, .4);
		if ((o.rasp ?? 0) > 0) {
			const n = keep(ctx.createBufferSource());
			const len = Math.max(1, Math.floor(ctx.sampleRate * o.dur));
			const buf = ctx.createBuffer(1, len, ctx.sampleRate);
			const d = buf.getChannelData(0);
			let rasp = 0;
			for (let i = 0; i < len; i++) {
				rasp = rasp * .82 + (Math.random() * 2 - 1) * .18;
				d[i] = rasp;
			}
			n.buffer = buf;
			const nf = keep(ctx.createBiquadFilter());
			nf.type = "bandpass";
			nf.frequency.setValueAtTime((a1 + a2) * .55, t);
			nf.frequency.exponentialRampToValueAtTime(Math.max(140, (b1 + b2) * .45), end);
			nf.Q.value = .8;
			const ng = keep(ctx.createGain());
			ng.gain.value = (o.rasp ?? 0) * .22;
			n.connect(nf);
			nf.connect(ng);
			ng.connect(trem);
			n.start(t);
			n.stop(end + .02);
		}
		for (const osc of [
			main,
			thick,
			sub,
			wob,
			breath
		]) {
			osc.start(t);
			osc.stop(end + .03);
		}
		main.onended = () => {
			for (const n of nodes) n.disconnect();
		};
	}
	/** Протяжный стон. Несколько разных глоток, крупные — ниже. */
	zGroan(vol = .6, big = false) {
		if (!this.zGate("groan", 2.4)) return;
		const k = .82 + Math.random() * .36;
		const v = Math.random();
		if (big) {
			this.voice({
				f0: 58 * k,
				f1: 40 * k,
				dur: 1.15 + Math.random() * .45,
				gain: .22 * vol,
				form: [
					340,
					620,
					260,
					480
				],
				rasp: .09,
				wob: .035
			});
			return;
		}
		if (v < .34) this.voice({
			f0: 92 * k,
			f1: 68 * k,
			dur: .85 + Math.random() * .35,
			gain: .16 * vol,
			form: [
				390,
				760,
				280,
				540
			],
			rasp: .07,
			wob: .05
		});
		else if (v < .67) {
			this.voice({
				f0: 78 * k,
				f1: 118 * k,
				dur: .42,
				gain: .14 * vol,
				form: [
					480,
					860,
					360,
					640
				],
				rasp: .06,
				wob: .04
			});
			this.voice({
				f0: 118 * k,
				f1: 64 * k,
				dur: .55,
				gain: .13 * vol,
				form: [
					720,
					1040,
					340,
					560
				],
				delay: .34,
				rasp: .08,
				wob: .06
			});
		} else {
			this.voice({
				f0: 104 * k,
				f1: 86 * k,
				dur: .5 + Math.random() * .25,
				gain: .15 * vol,
				form: [
					560,
					980,
					420,
					760
				],
				rasp: .1,
				wob: .07
			});
			this.voice({
				f0: 70 * k,
				f1: 54 * k,
				dur: .36,
				gain: .08 * vol,
				form: [
					300,
					520,
					240,
					420
				],
				delay: .28,
				rasp: .04
			});
		}
	}
	/** Короткий всхлип, когда зомби получает пулю. */
	zHurt(vol = .6) {
		if (!this.zGate("hurt", .7)) return;
		const k = .86 + Math.random() * .3;
		this.voice({
			f0: 168 * k,
			f1: 90 * k,
			dur: .16,
			gain: .13 * vol,
			form: [
				620,
				980,
				400,
				640
			],
			rasp: .11,
			wob: .03
		});
	}
	/** Падающий стон и глухой удар тела. */
	zDie(vol = .6, big = false) {
		if (!this.zGate("die", .55)) return;
		const k = .84 + Math.random() * .3;
		this.voice({
			f0: (big ? 78 : 128) * k,
			f1: (big ? 32 : 46) * k,
			dur: big ? 1.05 : .55,
			gain: (big ? .2 : .16) * vol,
			form: [
				640,
				980,
				280,
				460
			],
			rasp: .09,
			wob: .055
		});
		this.noiseBurst(big ? .2 : .12, .05 * vol, 700, 140, .7);
		if (big) this.thump(48, .28);
	}
	/** Рык и щелчок зубов при укусе. */
	zBite(vol = .6) {
		if (!this.zGate("bite", .7)) return;
		const k = .88 + Math.random() * .28;
		this.voice({
			f0: 96 * k,
			f1: 62 * k,
			dur: .22,
			gain: .17 * vol,
			form: [
				460,
				820,
				340,
				560
			],
			rasp: .14,
			wob: .08
		});
		this.noiseBurst(.05, .08 * vol, 1800, 700, 1.4);
		this.noiseBurst(.04, .05 * vol, 2400, 900, 2);
	}
	hit() {
		if (!this.zGate("hit", .16)) return;
		this.blip(this.now(), 180 + Math.random() * 30, .04, this.sfx, .035);
	}
	explode(big = false) {
		this.unlock();
		this.gtaGun(big ? .12 : .06, 280, big ? 55 : 80, big ? .28 : .14, big ? .7 : .4, big ? .12 : .05);
		this.noiseBurst(big ? .28 : .12, big ? .22 : .1, 600, 50, .4);
	}
	pickup() {
		this.blip(this.now(), 880, .06, this.sfx, .05);
		this.blip(this.now() + .04, 1180, .07, this.sfx, .04);
	}
	levelup() {
		const t = this.now();
		this.blip(t, 523, .12, this.sfx, .08);
		this.blip(t + .08, 659, .12, this.sfx, .08);
		this.blip(t + .16, 784, .18, this.sfx, .1);
	}
	hurt() {
		this.thump(55, .18);
		this.noiseBurst(.12, .12, 400, 60, .3);
	}
	dash() {
		this.unlock();
		this.noiseBurst(.1, .07, 1700, 220, .48);
		this.blip(this.now(), 160, .09, this.sfx, .07);
	}
	stagger() {
		this.unlock();
		this.thump(96, .14);
		this.blip(this.now(), 128, .08, this.sfx, .1);
		this.noiseBurst(.07, .05, 820, 180, .32);
	}
	wind() {
		this.unlock();
		const t = this.now();
		this.blip(t, 230, .05, this.sfx, .045);
		this.blip(t + .08, 340, .09, this.sfx, .05);
	}
	select() {
		this.blip(this.now(), 520, .05, this.sfx, .05);
	}
	now() {
		return this.ctx?.currentTime ?? 0;
	}
	pulse(t, freq, dur) {
		if (!this.ctx || !this.music) return;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = "sine";
		o.frequency.setValueAtTime(freq, t);
		g.gain.setValueAtTime(0, t);
		g.gain.linearRampToValueAtTime(.16, t + .01);
		g.gain.exponentialRampToValueAtTime(.001, t + dur);
		o.connect(g);
		g.connect(this.music);
		o.start(t);
		o.stop(t + dur + .02);
		o.onended = () => {
			o.disconnect();
			g.disconnect();
		};
	}
	pad(t, freq, dur) {
		if (!this.ctx || !this.music) return;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		const f = this.ctx.createBiquadFilter();
		o.type = "sawtooth";
		o.frequency.setValueAtTime(freq, t);
		f.type = "lowpass";
		f.frequency.setValueAtTime(280, t);
		f.frequency.linearRampToValueAtTime(520, t + dur * .4);
		g.gain.setValueAtTime(0, t);
		g.gain.linearRampToValueAtTime(.035, t + .08);
		g.gain.linearRampToValueAtTime(.001, t + dur);
		o.connect(f);
		f.connect(g);
		g.connect(this.music);
		o.start(t);
		o.stop(t + dur + .02);
		o.onended = () => {
			o.disconnect();
			f.disconnect();
			g.disconnect();
		};
	}
	gtaGun(crack, crackF, body, bodyDur, gain, tail) {
		if (!this.ctx || !this.sfx) return;
		const ctx = this.ctx;
		const t = ctx.currentTime;
		const jitter = .9 + Math.random() * .2;
		const n = ctx.createBufferSource();
		const len = Math.max(1, Math.floor(ctx.sampleRate * crack));
		const buf = ctx.createBuffer(1, len, ctx.sampleRate);
		const data = buf.getChannelData(0);
		for (let i = 0; i < data.length; i++) {
			const env = Math.pow(1 - i / data.length, .6);
			data[i] = Math.tanh((Math.random() * 2 - 1) * 4) * env;
		}
		n.buffer = buf;
		const hp = ctx.createBiquadFilter();
		hp.type = "highpass";
		hp.frequency.value = crackF;
		const ng = ctx.createGain();
		ng.gain.setValueAtTime(gain, t);
		ng.gain.exponentialRampToValueAtTime(.001, t + crack);
		n.connect(hp);
		hp.connect(ng);
		ng.connect(this.sfx);
		n.start(t);
		n.onended = () => {
			n.disconnect();
			hp.disconnect();
			ng.disconnect();
		};
		const osc = ctx.createOscillator();
		const og = ctx.createGain();
		osc.type = "sine";
		osc.frequency.setValueAtTime(body * jitter, t);
		osc.frequency.exponentialRampToValueAtTime(38, t + bodyDur);
		og.gain.setValueAtTime(gain * .9, t);
		og.gain.exponentialRampToValueAtTime(.001, t + bodyDur);
		osc.connect(og);
		og.connect(this.sfx);
		osc.start(t);
		osc.stop(t + bodyDur + .02);
		osc.onended = () => {
			osc.disconnect();
			og.disconnect();
		};
		const mid = ctx.createOscillator();
		const mf = ctx.createBiquadFilter();
		const mg = ctx.createGain();
		mid.type = "triangle";
		mid.frequency.setValueAtTime(380 * jitter, t);
		mid.frequency.exponentialRampToValueAtTime(110, t + Math.max(.03, bodyDur * .55));
		mf.type = "lowpass";
		mf.frequency.value = 1100;
		mg.gain.setValueAtTime(gain * .28, t);
		mg.gain.exponentialRampToValueAtTime(.001, t + Math.min(.06, bodyDur));
		mid.connect(mf);
		mf.connect(mg);
		mg.connect(this.sfx);
		mid.start(t);
		mid.stop(t + .08);
		mid.onended = () => {
			mid.disconnect();
			mf.disconnect();
			mg.disconnect();
		};
		if (tail > .012) {
			const delay = ctx.createDelay();
			const df = ctx.createBiquadFilter();
			const dg = ctx.createGain();
			delay.delayTime.value = .04 + Math.random() * .02;
			df.type = "lowpass";
			df.frequency.value = 1600;
			dg.gain.value = tail;
			ng.connect(delay);
			delay.connect(df);
			df.connect(dg);
			dg.connect(this.sfx);
		}
	}
	blip(t, freq, dur, bus, gain = .07) {
		if (!this.ctx || !bus) return;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = "triangle";
		o.frequency.setValueAtTime(freq, t);
		o.frequency.exponentialRampToValueAtTime(freq * .7, t + dur);
		o.detune.setValueAtTime((Math.random() * 2 - 1) * 18, t);
		g.gain.setValueAtTime(0, t);
		g.gain.linearRampToValueAtTime(gain, t + .006);
		g.gain.exponentialRampToValueAtTime(.001, t + dur);
		o.connect(g);
		g.connect(bus);
		o.start(t);
		o.stop(t + dur + .02);
		o.onended = () => {
			o.disconnect();
			g.disconnect();
		};
	}
	thump(freq, dur) {
		if (!this.ctx || !this.sfx) return;
		const t = this.ctx.currentTime;
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.type = "sine";
		o.frequency.setValueAtTime(freq, t);
		o.frequency.exponentialRampToValueAtTime(freq * .4, t + dur);
		g.gain.setValueAtTime(.2, t);
		g.gain.exponentialRampToValueAtTime(.001, t + dur);
		o.connect(g);
		g.connect(this.sfx);
		o.start(t);
		o.stop(t + dur + .02);
		o.onended = () => {
			o.disconnect();
			g.disconnect();
		};
	}
	noiseBurst(dur, gain, startF, endF, q) {
		if (!this.ctx || !this.sfx) return;
		const t = this.ctx.currentTime;
		const n = this.ctx.createBufferSource();
		const buffer = this.ctx.createBuffer(1, this.ctx.sampleRate * dur, this.ctx.sampleRate);
		const data = buffer.getChannelData(0);
		for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
		n.buffer = buffer;
		const f = this.ctx.createBiquadFilter();
		f.type = "bandpass";
		f.frequency.setValueAtTime(startF, t);
		f.frequency.exponentialRampToValueAtTime(Math.max(40, endF), t + dur);
		f.Q.value = q;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(gain, t);
		g.gain.exponentialRampToValueAtTime(.001, t + dur);
		n.connect(f);
		f.connect(g);
		g.connect(this.sfx);
		n.start(t);
		n.stop(t + dur + .02);
		n.onended = () => {
			n.disconnect();
			f.disconnect();
			g.disconnect();
		};
	}
};
var GAME_CODES = /* @__PURE__ */ new Set([
	"KeyW",
	"KeyA",
	"KeyS",
	"KeyD",
	"ArrowUp",
	"ArrowLeft",
	"ArrowDown",
	"ArrowRight",
	"Escape",
	"Digit1",
	"Digit2",
	"Digit3",
	"KeyP",
	"Space",
	"KeyF",
	"ShiftLeft",
	"ShiftRight"
]);
function radialDeadzone(x, y, dz = .18) {
	const m = Math.hypot(x, y);
	if (m < dz) return {
		x: 0,
		y: 0
	};
	const scale = (m - dz) / (1 - dz) / m;
	return {
		x: x * scale,
		y: y * scale
	};
}
var Input = class {
	keys = /* @__PURE__ */ new Set();
	forced = /* @__PURE__ */ new Set();
	touchX = 0;
	touchY = 0;
	touching = false;
	pauseQueued = false;
	pickQueued = -1;
	dodgeQueued = false;
	skillQueued = false;
	skillHeld = false;
	dodgeHeld = false;
	lastTap = 0;
	prevPause = false;
	stickPointer = null;
	stickOrigin = {
		x: 0,
		y: 0
	};
	stickNow = {
		x: 0,
		y: 0
	};
	canvas = null;
	attach(canvas) {
		this.canvas = canvas;
		window.addEventListener("keydown", this.onKeyDown);
		window.addEventListener("keyup", this.onKeyUp);
		window.addEventListener("blur", this.clear);
		document.addEventListener("visibilitychange", this.onVis);
		canvas.addEventListener("pointerdown", this.onPointerDown);
		canvas.addEventListener("pointermove", this.onPointerMove);
		canvas.addEventListener("pointerup", this.onPointerUp);
		canvas.addEventListener("pointercancel", this.onPointerUp);
	}
	detach() {
		window.removeEventListener("keydown", this.onKeyDown);
		window.removeEventListener("keyup", this.onKeyUp);
		window.removeEventListener("blur", this.clear);
		document.removeEventListener("visibilitychange", this.onVis);
		const canvas = this.canvas;
		if (canvas) {
			canvas.removeEventListener("pointerdown", this.onPointerDown);
			canvas.removeEventListener("pointermove", this.onPointerMove);
			canvas.removeEventListener("pointerup", this.onPointerUp);
			canvas.removeEventListener("pointercancel", this.onPointerUp);
		}
	}
	setKeys(codes) {
		this.forced = new Set(codes);
	}
	queuePause() {
		this.pauseQueued = true;
	}
	queuePick(i) {
		this.pickQueued = i;
	}
	queueDodge() {
		this.dodgeQueued = true;
	}
	queueSkill() {
		this.skillQueued = true;
	}
	poll() {
		const keys = this.forced.size ? this.forced : this.keys;
		let mx = 0;
		let my = 0;
		if (keys.has("KeyA") || keys.has("ArrowLeft")) mx -= 1;
		if (keys.has("KeyD") || keys.has("ArrowRight")) mx += 1;
		if (keys.has("KeyW") || keys.has("ArrowUp")) my -= 1;
		if (keys.has("KeyS") || keys.has("ArrowDown")) my += 1;
		const pads = typeof navigator !== "undefined" ? navigator.getGamepads?.() : [];
		if (pads) for (const pad of pads) {
			if (!pad) continue;
			const stick = radialDeadzone(pad.axes[0] ?? 0, pad.axes[1] ?? 0);
			mx += stick.x;
			my += stick.y;
			if (pad.buttons[9]?.pressed) this.pauseQueued = true;
		}
		if (this.touching) {
			mx += this.touchX;
			my += this.touchY;
		}
		const mag = Math.hypot(mx, my);
		if (mag > 1) {
			mx /= mag;
			my /= mag;
		}
		const pauseHeld = keys.has("Escape") || keys.has("KeyP") || this.pauseQueued;
		const pause = pauseHeld && !this.prevPause;
		this.prevPause = pauseHeld;
		this.pauseQueued = false;
		let pick = this.pickQueued;
		this.pickQueued = -1;
		if (keys.has("Digit1")) pick = 0;
		if (keys.has("Digit2")) pick = 1;
		if (keys.has("Digit3")) pick = 2;
		const dodgeHeld = keys.has("Space") || keys.has("ShiftLeft") || keys.has("ShiftRight") || this.dodgeQueued;
		const dodge = dodgeHeld && !this.dodgeHeld;
		this.dodgeHeld = dodgeHeld;
		this.dodgeQueued = false;
		const skillDown = this.skillQueued || keys.has("KeyF");
		const skill = skillDown && !this.skillHeld;
		this.skillHeld = skillDown;
		this.skillQueued = false;
		return {
			mx,
			my,
			pause,
			pick,
			dodge,
			skill
		};
	}
	onKeyDown = (e) => {
		if (e.repeat) return;
		this.keys.add(e.code);
		if (GAME_CODES.has(e.code)) e.preventDefault();
	};
	onKeyUp = (e) => {
		this.keys.delete(e.code);
	};
	clear = () => {
		this.keys.clear();
		this.touching = false;
		this.stickPointer = null;
	};
	onVis = () => {
		if (document.hidden) this.clear();
	};
	onPointerDown = (e) => {
		const canvas = this.canvas;
		if (!canvas) return;
		const rect = canvas.getBoundingClientRect();
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		const now = performance.now();
		if (now - this.lastTap < 280) this.dodgeQueued = true;
		this.lastTap = now;
		this.stickPointer = e.pointerId;
		this.stickOrigin = {
			x,
			y
		};
		this.stickNow = {
			x,
			y
		};
		this.touching = true;
		this.updateStick();
		canvas.setPointerCapture(e.pointerId);
	};
	onPointerMove = (e) => {
		if (e.pointerId !== this.stickPointer || !this.canvas) return;
		const rect = this.canvas.getBoundingClientRect();
		this.stickNow = {
			x: e.clientX - rect.left,
			y: e.clientY - rect.top
		};
		this.updateStick();
	};
	onPointerUp = (e) => {
		if (e.pointerId === this.stickPointer) {
			this.stickPointer = null;
			this.touching = false;
			this.touchX = 0;
			this.touchY = 0;
		}
	};
	updateStick() {
		const dx = this.stickNow.x - this.stickOrigin.x;
		const dy = this.stickNow.y - this.stickOrigin.y;
		const max = 56;
		const v = radialDeadzone(dx / max, dy / max, .12);
		const m = Math.hypot(v.x, v.y);
		if (m > 1) {
			this.touchX = v.x / m;
			this.touchY = v.y / m;
		} else {
			this.touchX = v.x;
			this.touchY = v.y;
		}
	}
};
var SEG = 70;
var BLEND = .2;
function hash$4(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
function kindOf(stage, seg) {
	if (seg < 0) return 0;
	if (stage <= 1 && seg === 0) return 0;
	const r = hash$4(stage * 17.3 + seg * 5.1 + .37);
	if (r < .45) return 0;
	if (r < .72) return 1;
	if (r < .87) return 2;
	return 3;
}
var KIND = [
	{
		rain: 0,
		fog: 0,
		wind: .15,
		storm: 0
	},
	{
		rain: .8,
		fog: .15,
		wind: .4,
		storm: 0
	},
	{
		rain: 0,
		fog: .85,
		wind: .05,
		storm: 0
	},
	{
		rain: 1,
		fog: .2,
		wind: 1,
		storm: 1
	}
];
function smooth$1(x) {
	const k = Math.max(0, Math.min(1, x));
	return k * k * (3 - 2 * k);
}
/** Погода в момент t этапа stage. Плавно перетекает из предыдущей в следующую. */
function weatherAt(stage, t) {
	const f = Math.max(0, t) / SEG;
	const seg = Math.floor(f);
	const u = f - seg;
	const a = KIND[kindOf(stage, seg - 1)];
	const b = KIND[kindOf(stage, seg)];
	const k = smooth$1(u / BLEND);
	return {
		rain: 0,
		fog: 0,
		wind: a.wind + (b.wind - a.wind) * k + Math.sin(t * .07 + stage) * .05,
		storm: 0
	};
}
var BOLT = 3.7;
/** Вспышка молнии 0..1: двойная, только в грозу. */
function lightningAt(stage, t, storm) {
	if (storm < .55) return 0;
	const s = Math.floor(t / BOLT);
	if (hash$4(stage * 3.1 + s * 1.7) < .45) return 0;
	const p = t - s * BOLT - hash$4(s * 2.3 + stage) * 2;
	if (p < 0 || p > .7) return 0;
	const a = Math.exp(-p * 14);
	const q = p - .2;
	const b = q > 0 ? Math.exp(-q * 11) * .7 : 0;
	return Math.min(1, Math.max(a, b)) * Math.min(1, (storm - .55) * 3);
}
var fogSprite = null;
function getFog() {
	if (fogSprite) return fogSprite;
	const c = document.createElement("canvas");
	c.width = 256;
	c.height = 256;
	const g = c.getContext("2d");
	if (!g) return null;
	const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
	gr.addColorStop(0, "rgba(255,255,255,0.9)");
	gr.addColorStop(.5, "rgba(255,255,255,0.4)");
	gr.addColorStop(1, "rgba(255,255,255,0)");
	g.fillStyle = gr;
	g.fillRect(0, 0, 256, 256);
	fogSprite = c;
	return c;
}
/**
* Атмосфера поверх мира (в экранных координатах).
* light — «темнота» из игры (0 день, 1 ночь), cx/cy/zoom — камера для параллакса.
*/
function drawWeather(ctx, w, h, wx, flash, light, cx, cy, zoom, t, reduced) {
	const calm = reduced ? .5 : 1;
	const dusk = Math.max(0, Math.sin((light - .1) / .5 * Math.PI));
	if (light > .1 && light < .6 && dusk > .02) {
		ctx.fillStyle = `rgba(255, 138, 64, ${(dusk * .13).toFixed(3)})`;
		ctx.fillRect(0, 0, w, h);
	}
	if (wx.fog > .02) {
		const sp = getFog();
		const day = 1 - Math.min(1, light * 1.4);
		ctx.fillStyle = `rgba(${Math.round(92 + 124 * day)}, ${Math.round(102 + 120 * day)}, ${Math.round(124 + 102 * day)}, ${(wx.fog * .2).toFixed(3)})`;
		ctx.fillRect(0, 0, w, h);
		if (sp) {
			ctx.save();
			ctx.globalAlpha = Math.min(1, wx.fog * .34);
			for (let i = 0; i < 8; i++) {
				const size = 420 + hash$4(i + 3) * 380;
				const period = w + size * 2;
				const x = ((t * (6 + i % 3 * 3) + hash$4(i) * period - cx * zoom * (.25 + i % 3 * .12)) % period + period) % period - size;
				const y = h * (.1 + hash$4(i + 9) * .85) + Math.sin(t * .2 + i) * 14 - cy * zoom * .1;
				ctx.drawImage(sp, x - size / 2, y - size * .35, size, size * .7);
			}
			ctx.restore();
		}
	}
	if (wx.rain > .02) {
		ctx.fillStyle = `rgba(52, 72, 104, ${(wx.rain * .14 + wx.storm * .08).toFixed(3)})`;
		ctx.fillRect(0, 0, w, h);
		const n = Math.round(230 * wx.rain * calm);
		const lean = .18 + wx.wind * .3;
		ctx.strokeStyle = `rgba(206, 224, 255, ${(.3 + wx.rain * .25).toFixed(3)})`;
		ctx.lineWidth = 1.2;
		ctx.lineCap = "round";
		ctx.beginPath();
		for (let i = 0; i < n; i++) {
			const sp = 900 + hash$4(i + 1) * 520;
			const len = 14 + hash$4(i + 2) * 14;
			const yy = (t * sp + hash$4(i + 3) * (h + 80)) % (h + 80) - 40;
			const xx = ((hash$4(i + 4) * (w + 160) + t * lean * sp * .4) % (w + 160) + (w + 160)) % (w + 160) - 80;
			ctx.moveTo(xx, yy);
			ctx.lineTo(xx + len * lean, yy + len);
		}
		ctx.stroke();
		const ring = Math.round(26 * wx.rain * calm);
		ctx.lineWidth = 1;
		for (let i = 0; i < ring; i++) {
			const slot = Math.floor(t * 3.2 + hash$4(i) * 5);
			const p = t * 3.2 + hash$4(i) * 5 - slot;
			const rx = hash$4(slot * 13 + i) * w;
			const ry = h * .3 + hash$4(slot * 7 + i + 50) * h * .7;
			ctx.strokeStyle = `rgba(220, 235, 255, ${((1 - p) * .3).toFixed(3)})`;
			ctx.beginPath();
			ctx.ellipse(rx, ry, 2 + p * 9, 1 + p * 3.6, 0, 0, Math.PI * 2);
			ctx.stroke();
		}
	}
	if (flash > .02 && !reduced) {
		ctx.fillStyle = `rgba(232, 238, 255, ${(flash * .42).toFixed(3)})`;
		ctx.fillRect(0, 0, w, h);
	}
	const dayK = Math.max(0, 1 - light * 2.4) * Math.max(0, 1 - wx.rain * 2) * Math.max(0, 1 - wx.fog * 1.4);
	if (dayK > .05) {
		ctx.strokeStyle = `rgba(36, 46, 58, ${(.55 * dayK).toFixed(3)})`;
		ctx.lineWidth = 2;
		ctx.lineCap = "round";
		for (let i = 0; i < 4; i++) {
			const period = w + 260;
			const bx = ((t * (34 + i * 7) + i * period * .37) % period + period) % period - 130 - cx * zoom * .06;
			const by = h * (.1 + i % 3 * .1) + Math.sin(t * 1.4 + i * 2) * 12;
			const flap = Math.sin(t * 10 + i * 1.7) * 5;
			ctx.beginPath();
			ctx.moveTo(bx - 10, by - flap);
			ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
			ctx.quadraticCurveTo(bx + 4, by - 5, bx + 10, by - flap);
			ctx.stroke();
		}
	}
	const nightK = Math.max(0, Math.min(1, (light - .4) / .4)) * Math.max(0, 1 - wx.rain * 2.2);
	if (nightK > .05) {
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		const n = Math.round(20 * calm);
		for (let i = 0; i < n; i++) {
			const bx = hash$4(i + 1) * w + Math.sin(t * .4 + i * 1.3) * 46 - cx * zoom * .2;
			const by = h * (.2 + hash$4(i + 5) * .75) + Math.cos(t * .5 + i * 2.1) * 34 - cy * zoom * .2;
			const x = (bx % (w + 80) + (w + 80)) % (w + 80) - 40;
			const y = (by % (h + 80) + (h + 80)) % (h + 80) - 40;
			const a = Math.max(0, Math.sin(t * 1.8 + i * 3.1)) * nightK;
			if (a < .04) continue;
			ctx.fillStyle = `rgba(210, 255, 120, ${(a * .2).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(x, y, 10, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = `rgba(236, 255, 170, ${(a * .95).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(x, y, 2.2, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
	}
}
var calm = 1;
var pushers = [];
var pushN = 0;
/** «Меньше движения» из настроек: ветер и покачивания слабее. */
function setFloraMotion(reduced) {
	calm = reduced ? .3 : 1;
}
var windBoost = 0;
/** Сила ветра от погоды: 0 штиль, 1 гроза. Деревья, кусты и трава качаются сильнее. */
function setFloraWind(k) {
	windBoost = k;
}
/** Кто сейчас мнёт траву и кусты: игрок, союзники и ближние враги. */
function setPushers(list, cx, cy, limit = 48) {
	pushN = 0;
	for (const b of list) {
		if (pushN >= limit) break;
		if (b.alive === false) continue;
		if (Math.abs(b.x - cx) > 820 || Math.abs(b.y - cy) > 1040) continue;
		let p = pushers[pushN];
		if (!p) {
			p = {
				x: 0,
				y: 0,
				r: 0
			};
			pushers[pushN] = p;
		}
		p.x = b.x;
		p.y = b.y;
		p.r = b.r ?? 14;
		pushN++;
	}
}
function hash$3(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
/** Порыв ветра в точке мира: примерно от -1 до 1, бежит волной по полю. */
function wind(x, y, t) {
	const slow = Math.sin(t * 1.15 + x * .0065 + y * .0032);
	const quick = Math.sin(t * 2.6 - x * .012 + y * .008) * .3;
	const gust = Math.max(0, Math.sin(t * .45 + x * .002 - y * .0015)) * .5;
	return (slow * .55 + quick + gust) * calm * (1 + windBoost * 1.5);
}
var pressOut = 0;
/**
* Наклон от тех, кто рядом: -1..1 по горизонтали (от них).
* Заодно кладёт в pressOut силу придавливания 0..1.
*/
function bend(x, y, reach) {
	let lean = 0;
	let press = 0;
	for (let i = 0; i < pushN; i++) {
		const p = pushers[i];
		const dx = x - p.x;
		const dy = y - p.y;
		const lim = reach + p.r;
		if (Math.abs(dx) > lim || Math.abs(dy) > lim) continue;
		const d = Math.hypot(dx, dy);
		if (d >= lim) continue;
		const k = 1 - d / lim;
		lean += (dx === 0 ? 0 : dx > 0 ? 1 : -1) * k * (.4 + .6 * Math.min(1, Math.abs(dx) / (lim * .5)));
		if (k > press) press = k;
	}
	pressOut = press;
	return Math.max(-1, Math.min(1, lean));
}
function shade$2(ctx, x, y, rx, ry, a = .3) {
	ctx.fillStyle = `rgba(22, 30, 12, ${a})`;
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
	ctx.fill();
}
var TREE_PALETTES = [
	{
		out: "#14381a",
		dark: "#1f5a2a",
		mid: "#2f8a38",
		lite: "#6cc24a",
		bark: "#7a4c28",
		barkDark: "#4e2f18"
	},
	{
		out: "#17401e",
		dark: "#26652c",
		mid: "#3a9a3c",
		lite: "#86d256",
		bark: "#7e5230",
		barkDark: "#52331c"
	},
	{
		out: "#1a3a1c",
		dark: "#2c5a28",
		mid: "#4a8c34",
		lite: "#a4cf5a",
		bark: "#6e4626",
		barkDark: "#45291a"
	}
];
var BURNT = {
	out: "#1e120a",
	dark: "#3a2414",
	mid: "#6a3a18",
	lite: "#e07a30",
	bark: "#3a2414",
	barkDark: "#241608"
};
var CROWN = [
	[
		0,
		.05,
		.98,
		0
	],
	[
		-.72,
		.38,
		.62,
		1.3
	],
	[
		.7,
		.34,
		.66,
		2.1
	],
	[
		-.38,
		-.46,
		.6,
		3.2
	],
	[
		.42,
		-.5,
		.56,
		4.4
	],
	[
		.02,
		-.78,
		.42,
		5.3
	],
	[
		-.12,
		.58,
		.7,
		.7
	]
];
/**
* Дерево. (x, y) — основание ствола, r — «радиус» дерева из игры (24–34).
* Ствол гнётся, крона отстаёт и качается сильнее, листья переливаются.
*/
function paintTree(ctx, x, y, r, t, opts = {}) {
	const seed = opts.seed ?? x * .37 + y * .91;
	const pal = opts.burn ? BURNT : TREE_PALETTES[Math.floor(hash$3(seed) * TREE_PALETTES.length) % TREE_PALETTES.length];
	const h = r * 2.55;
	const w = wind(x, y, t);
	const push = bend(x, y - r * .4, r * 1.1);
	const press = pressOut;
	const hot = opts.burn ? Math.sin(t * 10 + x) * .05 : 0;
	const jolt = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 80) * .12 : 0;
	const trunkLean = (w * .05 + push * .04 + hot + jolt * .5) * h;
	const crownLean = (w * .13 + push * .07 + hot * 2 + jolt) * h + Math.sin(t * 2.1 + seed) * .02 * h * calm;
	const squash = 1 - press * .05 + (opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 60) * .03 : 0);
	const cx = x + crownLean;
	const cy = y - h * .74 * squash;
	const R = r * .98;
	shade$2(ctx, x + crownLean * .35, y + 8, r * 1.2, r * .34, .3);
	const tw = r * .2;
	const topX = x + trunkLean;
	const topY = y - h * .5;
	ctx.fillStyle = pal.out;
	ctx.beginPath();
	ctx.moveTo(x - tw * 1.9, y + 3);
	ctx.quadraticCurveTo(x - tw * .9, y - h * .06, x - tw * .5 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(topX - tw * .7, topY + h * .1, topX - tw * .85, topY);
	ctx.lineTo(topX + tw * .85, topY);
	ctx.quadraticCurveTo(topX + tw * .7, topY + h * .1, x + tw * .5 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(x + tw * .9, y - h * .06, x + tw * 1.9, y + 3);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = pal.bark;
	ctx.beginPath();
	ctx.moveTo(x - tw * 1.55, y + 2);
	ctx.quadraticCurveTo(x - tw * .7, y - h * .06, x - tw * .3 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(topX - tw * .5, topY + h * .1, topX - tw * .6, topY);
	ctx.lineTo(topX + tw * .6, topY);
	ctx.quadraticCurveTo(topX + tw * .5, topY + h * .1, x + tw * .3 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(x + tw * .7, y - h * .06, x + tw * 1.55, y + 2);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = pal.barkDark;
	ctx.beginPath();
	ctx.moveTo(x + tw * .15 + trunkLean * .1, y + 2);
	ctx.quadraticCurveTo(x + tw * .2, y - h * .1, x + tw * .15 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(topX + tw * .1, topY + h * .1, topX + tw * .1, topY);
	ctx.lineTo(topX + tw * .6, topY);
	ctx.quadraticCurveTo(topX + tw * .5, topY + h * .1, x + tw * .3 + trunkLean * .3, y - h * .2);
	ctx.quadraticCurveTo(x + tw * .7, y - h * .06, x + tw * 1.55, y + 2);
	ctx.closePath();
	ctx.fill();
	ctx.strokeStyle = pal.barkDark;
	ctx.lineWidth = 1.2;
	ctx.lineCap = "round";
	for (let i = 0; i < 2; i++) {
		const k = .16 + i * .12;
		const bx = x + trunkLean * (k * 1.6) - tw * .2;
		ctx.beginPath();
		ctx.moveTo(bx, y - h * k);
		ctx.lineTo(bx + tw * .15, y - h * (k + .07));
		ctx.stroke();
	}
	const lobes = CROWN.map(([ox, oy, rad, ph]) => {
		const bob = Math.sin(t * 2.3 + ph + seed) * R * .03 * calm;
		const sway = Math.sin(t * 1.7 + ph * 1.3 + x * .01) * R * .025 * calm;
		return {
			x: cx + ox * R * (1 + press * .04) + sway + w * R * .05 * (1 - oy) * .3,
			y: cy + oy * R * squash + bob,
			r: rad * R,
			ph
		};
	});
	ctx.fillStyle = pal.out;
	ctx.beginPath();
	for (const l of lobes) {
		ctx.moveTo(l.x + l.r + 2.4, l.y);
		ctx.arc(l.x, l.y, l.r + 2.4, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.dark;
	ctx.beginPath();
	for (const l of lobes) {
		ctx.moveTo(l.x + l.r, l.y);
		ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.mid;
	ctx.beginPath();
	for (const l of lobes) {
		const rr = l.r * .84;
		ctx.moveTo(l.x - l.r * .1 + rr, l.y - l.r * .12);
		ctx.arc(l.x - l.r * .1, l.y - l.r * .12, rr, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.lite;
	ctx.beginPath();
	for (let i = 0; i < lobes.length; i++) {
		if (i === 6) continue;
		const l = lobes[i];
		const shimmer = .88 + Math.sin(t * 3.1 + l.ph * 2 + seed) * .1 * calm;
		const rr = l.r * .46 * shimmer;
		const bx = l.x - l.r * .28;
		const by = l.y - l.r * .34;
		ctx.moveTo(bx + rr, by);
		ctx.ellipse(bx, by, rr, rr * .78, -.5, 0, Math.PI * 2);
	}
	ctx.fill();
	if (!opts.burn) {
		for (let i = 0; i < 6; i++) {
			const a = hash$3(seed + i * 3.1) * Math.PI * 2;
			const d = hash$3(seed + i * 7.7) * R * .78;
			const lx = cx + Math.cos(a) * d + w * 1.5;
			const ly = cy + Math.sin(a) * d * .8 - R * .05;
			const on = Math.max(0, Math.sin(t * 2.4 + i * 1.9 + seed));
			if (on < .35) continue;
			ctx.fillStyle = `rgba(236, 255, 190, ${(on - .35) * .9})`;
			ctx.beginPath();
			ctx.ellipse(lx, ly, 2.6, 1.5, a, 0, Math.PI * 2);
			ctx.fill();
		}
		for (let i = 0; i < 2; i++) {
			const ph = (t * .1 + hash$3(seed + i * 5.3) + i * .5) % 1;
			const fx = cx + Math.sin(ph * 7 + seed + i) * R * .7 + ph * 26 * (.6 + w);
			const fy = cy + R * .3 + ph * (h * .6);
			const fade = Math.min(1, ph * 6, (1 - ph) * 4);
			ctx.save();
			ctx.globalAlpha = fade * .9;
			ctx.translate(fx, fy);
			ctx.rotate(ph * 9 + i);
			ctx.fillStyle = i ? pal.lite : pal.mid;
			ctx.beginPath();
			ctx.ellipse(0, 0, 3.4, 1.8, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}
	}
	return {
		x: cx,
		y: cy - R * .1,
		h
	};
}
var BUSH_PALETTES = [{
	out: "#2e6e36",
	dark: "#4a9a42",
	mid: "#62b852",
	lite: "#b4e484"
}, {
	out: "#34743c",
	dark: "#52a84a",
	mid: "#74c864",
	lite: "#c8ee96"
}];
var BUSH_BURNT = {
	out: "#1e120a",
	dark: "#3a2414",
	mid: "#5e3418",
	lite: "#c8682c"
};
var BUSH = [
	[
		-.78,
		.1,
		.62,
		0
	],
	[
		.8,
		.05,
		.66,
		1.7
	],
	[
		-.1,
		.12,
		.78,
		3.1
	],
	[
		-.38,
		-.38,
		.56,
		4.2
	],
	[
		.4,
		-.4,
		.54,
		5
	]
];
/**
* Куст. (x, y) — низ куста, s — масштаб (как у scenery.s). Пружинит от ветра,
* приседает и отклоняется, когда рядом проходит игрок или враг.
*/
function paintBush(ctx, x, y, s, t, opts = {}) {
	const seed = opts.seed ?? x * .21 + y * .57;
	const pal = opts.burn ? BUSH_BURNT : BUSH_PALETTES[Math.floor(hash$3(seed) * BUSH_PALETTES.length) % BUSH_PALETTES.length];
	const u = 15 * s;
	const w = wind(x, y, t);
	const push = bend(x, y - u * .4, u * 1.15);
	const press = pressOut;
	const jolt = opts.hit && opts.hit > 0 ? Math.sin(opts.hit * 70) * .18 : 0;
	const hot = opts.burn ? Math.sin(t * 12 + x) * .12 : 0;
	const jelly = Math.sin(t * 9 + seed) * press * .1;
	const lean = (w * .34 + push * .55 + jolt + hot + jelly) * u * .55;
	const sq = 1 - press * .16 + Math.sin(t * 2.4 + seed) * .018 * calm;
	const sx = 1 + press * .1;
	shade$2(ctx, x + lean * .15, y + 7 * s, 20 * s * sx, 6.4 * s, .14);
	const lobes = BUSH.map(([ox, oy, rad, ph]) => {
		const up = Math.max(0, -oy + .3);
		return {
			x: x + ox * u * sx + lean * up + Math.sin(t * 2 + ph + seed) * u * .025 * calm,
			y: y + oy * u * sq - u * .1 + Math.sin(t * 2.7 + ph) * u * .02 * calm,
			r: rad * u,
			ph
		};
	});
	ctx.fillStyle = pal.out;
	ctx.beginPath();
	for (const l of lobes) {
		ctx.moveTo(l.x + l.r + 2, l.y);
		ctx.arc(l.x, l.y, l.r + 2, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.dark;
	ctx.beginPath();
	for (const l of lobes) {
		ctx.moveTo(l.x + l.r, l.y);
		ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.mid;
	ctx.beginPath();
	for (const l of lobes) {
		const rr = l.r * .82;
		const bx = l.x - l.r * .1;
		const by = l.y - l.r * .14;
		ctx.moveTo(bx + rr, by);
		ctx.arc(bx, by, rr, 0, Math.PI * 2);
	}
	ctx.fill();
	ctx.fillStyle = pal.lite;
	ctx.beginPath();
	for (let i = 2; i < lobes.length; i++) {
		const l = lobes[i];
		const bx = l.x - l.r * .28;
		const by = l.y - l.r * .36;
		const rr = l.r * .42;
		ctx.moveTo(bx + rr, by);
		ctx.ellipse(bx, by, rr, rr * .74, -.5, 0, Math.PI * 2);
	}
	ctx.fill();
	if (!opts.burn) {
		ctx.fillStyle = pal.mid;
		ctx.strokeStyle = pal.out;
		ctx.lineWidth = 1;
		for (let i = 0; i < 5; i++) {
			const a = -Math.PI * (.12 + i * .19);
			const base = lobes[i % lobes.length];
			const bx = base.x + Math.cos(a) * base.r * .9;
			const by = base.y + Math.sin(a) * base.r * .9;
			const ang = a + (Math.sin(t * 5 + i * 1.7 + seed) * .35 * calm + w * .4 + push * .5);
			const len = u * .55;
			ctx.beginPath();
			ctx.moveTo(bx, by);
			ctx.quadraticCurveTo(bx + Math.cos(ang - .4) * len * .6, by + Math.sin(ang - .4) * len * .6, bx + Math.cos(ang) * len, by + Math.sin(ang) * len);
			ctx.quadraticCurveTo(bx + Math.cos(ang + .4) * len * .6, by + Math.sin(ang + .4) * len * .6, bx, by);
			ctx.fill();
			ctx.stroke();
		}
	}
	if (opts.blossom && !opts.burn) for (let i = 0; i < 6; i++) {
		const l = lobes[2 + i % 3];
		const a = hash$3(seed + i * 4.3) * Math.PI * 2;
		const d = hash$3(seed + i * 9.1) * l.r * .65;
		const fx = l.x + Math.cos(a) * d;
		const fy = l.y + Math.sin(a) * d * .8 - l.r * .1;
		const pulse = 1 + Math.sin(t * 3 + i * 2 + seed) * .15 * calm;
		ctx.fillStyle = i % 2 ? "#fff4f8" : "#ffb6cf";
		ctx.beginPath();
		ctx.arc(fx, fy, 2.4 * pulse, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ffd96a";
		ctx.beginPath();
		ctx.arc(fx, fy, .9, 0, Math.PI * 2);
		ctx.fill();
	}
}
function vnoise(x, y) {
	const xi = Math.floor(x);
	const yi = Math.floor(y);
	const xf = x - xi;
	const yf = y - yi;
	const u = xf * xf * (3 - 2 * xf);
	const v = yf * yf * (3 - 2 * yf);
	const a = hash$3(xi * 57 + yi * 131);
	const b = hash$3((xi + 1) * 57 + yi * 131);
	const c = hash$3(xi * 57 + (yi + 1) * 131);
	const d = hash$3((xi + 1) * 57 + (yi + 1) * 131);
	return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Высота рельефа в точке мира: 0 — низина, 1 — вершина холма. Плавная, считается из координат. */
function terrainHeight(x, y) {
	const c = (vnoise(x / 620 + 17.3, y / 620 - 9.1) * .56 + vnoise(x / 250 - 4.2, y / 250 + 13.7) * .3 + vnoise(x / 105 + 2.4, y / 105 - 6.8) * .14 - .5) * 1.55 + .5;
	return c < 0 ? 0 : c > 1 ? 1 : c;
}
/** Покрытие травой в точке мира: 0 — голая земля, 1 — густая трава. Меняется плавно. */
function groundCover(x, y, kind = "field") {
	const n = vnoise(x / 300 + 3.1, y / 300 - 1.7) * .6 + vnoise(x / 110 + 11, y / 110 + 7) * .28 + vnoise(x / 40, y / 40) * .12;
	const h = terrainHeight(x, y);
	return n + (-Math.max(0, h - .7) * .9 + Math.max(0, .32 - h) * .35) + (kind === "meadow" ? .08 : kind === "desert" ? -.1 : 0);
}
var DIRT_EDGE = .43;
var DIRT_MID = .385;
var DIRT_CORE = .32;
var DIRT = {
	field: {
		edge: "#7a6038",
		mid: "#8a6e44",
		core: "#9a7c50",
		stone: "#b3a78f"
	},
	meadow: {
		edge: "#6f5a36",
		mid: "#826a42",
		core: "#957a4e",
		stone: "#aaa28c"
	},
	desert: {
		edge: "#a88a4e",
		mid: "#b8995c",
		core: "#c8aa6c",
		stone: "#d6c49a"
	}
};
var DIRT_CELL = 12;
/**
* Проплешины голой земли: большие неправильные пятна. Слоями — тёмный край,
* середина, светлая сердцевина, плюс галька и трещинки. Рисуется под травой.
*/
function paintDirt(ctx, kind, left, top, right, bottom, blocked) {
	const col = DIRT[kind];
	const edge = new Path2D();
	const mid = new Path2D();
	const core = new Path2D();
	const stones = [];
	const cracks = new Path2D();
	const c0 = Math.floor(left / DIRT_CELL) - 1;
	const c1 = Math.ceil(right / DIRT_CELL) + 1;
	const r0 = Math.floor(top / DIRT_CELL) - 1;
	const r1 = Math.ceil(bottom / DIRT_CELL) + 1;
	for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
		const id = cx * 3571 + cy * 8861;
		const x = (cx + .5 + (hash$3(id) - .5) * .5) * DIRT_CELL;
		const y = (cy + .5 + (hash$3(id + 1) - .5) * .5) * DIRT_CELL;
		const cover = groundCover(x, y, kind);
		if (cover > DIRT_EDGE) continue;
		if (blocked(x, y)) continue;
		const j = .8 + hash$3(id + 2) * .5;
		edge.moveTo(x + 10.5 * j, y);
		edge.arc(x, y, 10.5 * j, 0, Math.PI * 2);
		if (cover < DIRT_MID) {
			mid.moveTo(x + 8.5 * j, y);
			mid.arc(x, y, 8.5 * j, 0, Math.PI * 2);
		}
		if (cover < DIRT_CORE) {
			core.moveTo(x - 1 + 6 * j, y - 1);
			core.arc(x - 1, y - 1, 6 * j, 0, Math.PI * 2);
		}
		if (cover < DIRT_MID) {
			const q = hash$3(id + 3);
			if (q > .93) stones.push({
				x: x + (hash$3(id + 4) - .5) * 14,
				y: y + (hash$3(id + 5) - .5) * 14,
				rx: 2 + hash$3(id + 6) * 3,
				ry: 1.4 + hash$3(id + 7) * 2,
				rot: hash$3(id + 8) * 3
			});
			else if (q < .05) {
				const a = hash$3(id + 9) * Math.PI;
				const l = 6 + hash$3(id + 10) * 9;
				cracks.moveTo(x - Math.cos(a) * l * .5, y - Math.sin(a) * l * .5);
				cracks.lineTo(x + Math.cos(a) * l * .1, y + Math.sin(a) * l * .2 + 1);
				cracks.lineTo(x + Math.cos(a) * l * .5, y + Math.sin(a) * l * .5);
			}
		}
	}
	ctx.fillStyle = col.edge;
	ctx.fill(edge);
	ctx.fillStyle = col.mid;
	ctx.fill(mid);
	ctx.fillStyle = col.core;
	ctx.fill(core);
	ctx.strokeStyle = "rgba(60, 40, 20, 0.35)";
	ctx.lineWidth = 1;
	ctx.lineCap = "round";
	ctx.stroke(cracks);
	for (const st of stones) {
		ctx.fillStyle = "rgba(40, 30, 16, 0.3)";
		ctx.beginPath();
		ctx.ellipse(st.x + .8, st.y + 1.2, st.rx, st.ry, st.rot, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = col.stone;
		ctx.beginPath();
		ctx.ellipse(st.x, st.y, st.rx, st.ry, st.rot, 0, Math.PI * 2);
		ctx.fill();
	}
}
var GRASS = {
	field: {
		dark: "#4a8434",
		mid: "#63a840",
		lite: "#86c654",
		flower: [
			"#fff6fa",
			"#ffffff",
			"#e6d8ff"
		]
	},
	meadow: {
		dark: "#3c7a34",
		mid: "#55a244",
		lite: "#7cc45a",
		flower: [
			"#fff6fa",
			"#ffffff",
			"#ffd6e4"
		]
	},
	desert: {
		dark: "#a8853f",
		mid: "#c09c52",
		lite: "#d8bb76",
		flower: ["#f2e2b8"]
	}
};
var CELL = 28;
/**
* Живая трава: сплошной газон без пустых проплешин. Пучки стоят на смещённой
* сетке в каждой клетке, низкие, цвета близки к земле, поэтому читаются как единое
* покрытие, а не как отдельные кустики. Качаются волной, приминаются под ногами.
*/
function paintLiveGrass(ctx, kind, t, left, top, right, bottom, blocked) {
	const set = GRASS[kind];
	const c0 = Math.floor(left / CELL) - 1;
	const c1 = Math.ceil(right / CELL);
	const r0 = Math.floor(top / CELL);
	const r1 = Math.ceil(bottom / CELL);
	const dark = new Path2D();
	const mid = new Path2D();
	const lite = new Path2D();
	const blooms = [];
	for (let cy = r0; cy <= r1; cy++) {
		const stagger = (cy & 1) * .5;
		for (let cx = c0; cx <= c1; cx++) {
			const id = cx * 7919 + cy * 104729;
			const bx = (cx + stagger + .2 + hash$3(id + 1) * .6) * CELL;
			const by = (cy + .25 + hash$3(id + 2) * .6) * CELL;
			if (bx < left || bx > right || by < top || by > bottom) continue;
			if (blocked(bx, by)) continue;
			const cover = groundCover(bx, by, kind);
			if (cover < .41) continue;
			if (cover < .55 && hash$3(id + 20) > (cover - DIRT_EDGE) / .14 + .15) continue;
			const w = wind(bx, by, t);
			const push = bend(bx, by, 22);
			const press = pressOut;
			const size = .8 + hash$3(id + 4) * .4;
			for (let i = 0; i < 3; i++) {
				const k = (i - 1) / 3;
				const hh = (6 + hash$3(id + 10 + i) * 5) * size * (1 - press * .4);
				const baseX = bx + k * 7 * size;
				const own = Math.sin(t * 2.4 + id * .01 + i * 1.4) * .6 * calm;
				const tip = w * 4.5 * size + push * 9 * size + own + k * 4;
				const half = 1.3 * size;
				const path = (cx + cy + i) % 3 === 0 ? lite : (cx + i) % 2 === 0 ? mid : dark;
				path.moveTo(baseX - half, by);
				path.quadraticCurveTo(baseX - half * .5 + tip * .25, by - hh * .6, baseX + tip, by - hh);
				path.quadraticCurveTo(baseX + half * .5 + tip * .45, by - hh * .55, baseX + half, by);
				path.closePath();
			}
			if (hash$3(id + 5) > .97) {
				const stem = (8 + hash$3(id + 6) * 3) * size;
				const sway = w * 4 + push * 8;
				blooms.push({
					x: bx + sway,
					y: by - stem,
					c: set.flower[Math.floor(hash$3(id + 7) * set.flower.length) % set.flower.length]
				});
				mid.moveTo(bx - .5, by);
				mid.lineTo(bx + sway - .4, by - stem);
				mid.lineTo(bx + sway + .4, by - stem);
				mid.lineTo(bx + .5, by);
				mid.closePath();
			}
		}
	}
	ctx.fillStyle = set.dark;
	ctx.fill(dark);
	ctx.fillStyle = set.mid;
	ctx.fill(mid);
	ctx.fillStyle = set.lite;
	ctx.fill(lite);
	for (const b of blooms) {
		ctx.fillStyle = b.c;
		ctx.beginPath();
		ctx.arc(b.x, b.y, 2, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#f2b630";
		ctx.beginPath();
		ctx.arc(b.x, b.y, .9, 0, Math.PI * 2);
		ctx.fill();
	}
}
/** Один пучок травы — для кромки арены. */
function paintTuft(ctx, x, y, seed, t, kind = "field") {
	const set = GRASS[kind];
	const w = wind(x, y, t);
	const push = bend(x, y, 24);
	const size = .7 + hash$3(seed) * .35;
	for (let i = 0; i < 4; i++) {
		const k = (i - 1.5) / 4;
		const hh = (11 + hash$3(seed + i) * 7) * size * (1 - pressOut * .3);
		const bx = x + k * 9 * size;
		const tip = w * 8 * size + push * 14 + Math.sin(t * 2.5 + seed + i) * 1.1 * calm + k * 7;
		ctx.fillStyle = i % 2 ? set.mid : set.dark;
		ctx.beginPath();
		ctx.moveTo(bx - 1.4, y);
		ctx.quadraticCurveTo(bx - 1 + tip * .25, y - hh * .6, bx + tip, y - hh);
		ctx.quadraticCurveTo(bx + 1 + tip * .45, y - hh * .55, bx + 1.4, y);
		ctx.closePath();
		ctx.fill();
	}
}
/** Цветочный пучок (scenery k = 4): три цветка на упругих стеблях. */
function paintFlowers(ctx, x, y, s, t, burn) {
	const w = wind(x, y, t);
	const push = bend(x, y, 18 * s);
	const press = pressOut;
	const heads = [
		"#fff6fa",
		"#ffb0cc",
		"#ffffff"
	];
	shade$2(ctx, x, y + 6, 13 * s, 4, .25);
	for (let i = 0; i < 3; i++) {
		const fx = x + (i - 1) * 8 * s;
		const stem = (13 + (i === 1 ? 4 : 0)) * s * (1 - press * .3);
		const tip = w * 7 + push * 12 + Math.sin(t * 2.4 + i * 1.7 + x) * 1.6 * calm + (i - 1) * 2;
		const topX = fx + tip;
		const topY = y + 6 - stem;
		ctx.strokeStyle = burn ? "#5a3a18" : "#2f7a2e";
		ctx.lineWidth = 2;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(fx, y + 6);
		ctx.quadraticCurveTo(fx + tip * .2, y + 6 - stem * .55, topX, topY);
		ctx.stroke();
		ctx.fillStyle = burn ? "#5a3a18" : "#4aa23c";
		ctx.beginPath();
		ctx.ellipse(fx + tip * .2 + 3, y + 6 - stem * .4, 3.6, 1.6, -.5 + w * .3, 0, Math.PI * 2);
		ctx.fill();
		const spin = tip * .06 + t * .4 * calm * (i - 1);
		ctx.fillStyle = burn ? "#6a4018" : heads[i];
		ctx.strokeStyle = burn ? "#2a1a0a" : "rgba(80, 40, 60, 0.35)";
		ctx.lineWidth = .8;
		ctx.beginPath();
		for (let p = 0; p < 5; p++) {
			const a = spin + p / 5 * Math.PI * 2;
			const px = topX + Math.cos(a) * 3.2 * s;
			const py = topY + Math.sin(a) * 3.2 * s;
			ctx.moveTo(px + 2.6 * s, py);
			ctx.arc(px, py, 2.6 * s, 0, Math.PI * 2);
		}
		ctx.fill();
		ctx.stroke();
		ctx.fillStyle = burn ? "#2a1a0a" : "#f2b630";
		ctx.beginPath();
		ctx.arc(topX, topY, 2 * s, 0, Math.PI * 2);
		ctx.fill();
	}
}
var CH = 512;
var STEP$1 = CH / 96;
var LX = -.62;
var LY = -.78;
var relief = /* @__PURE__ */ new Map();
var builtThisFrame = 0;
function buildChunk(cx, cy) {
	const N = 100;
	const hs = /* @__PURE__ */ new Float32Array(1e4);
	const ox = cx * CH - STEP$1 * 2;
	const oy = cy * CH - STEP$1 * 2;
	for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) hs[j * N + i] = terrainHeight(ox + i * STEP$1, oy + j * STEP$1);
	const cv = document.createElement("canvas");
	const M = 98;
	cv.width = M;
	cv.height = M;
	const g = cv.getContext("2d");
	if (!g) return null;
	const img = g.createImageData(M, M);
	const d = img.data;
	const AMP = 190;
	for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) {
		const a = (j + 1) * N + (i + 1);
		const gx = (hs[a + 1] - hs[a - 1]) / (2 * STEP$1);
		const gy = (hs[a + N] - hs[a - N]) / (2 * STEP$1);
		const h = hs[a];
		const s = -(gx * LX + gy * LY) * AMP;
		const k = (j * M + i) * 4;
		let v = s >= 0 ? Math.min(.36, s * .55) : -Math.min(.46, -s * .8);
		v += (h - .5) * .24;
		v = Math.max(-.5, Math.min(.4, v));
		let r;
		let gg;
		let b;
		let al;
		if (v >= 0) {
			r = 255;
			gg = 248;
			b = 190;
			al = v;
		} else {
			r = 16;
			gg = 34;
			b = 40;
			al = -v;
		}
		const lv = h * 9;
		const fr = lv - Math.floor(lv);
		const gm = Math.hypot(gx, gy) * 9;
		if (gm > .0012) {
			const dist = Math.min(fr, 1 - fr) / gm;
			if (dist < 5) {
				const la = (1 - dist / 5) * .13;
				if (la > al) {
					r = 24;
					gg = 44;
					b = 24;
					al = la;
				}
			}
		}
		d[k] = r;
		d[k + 1] = gg;
		d[k + 2] = b;
		d[k + 3] = Math.round(al * 255);
	}
	g.putImageData(img, 0, 0);
	return cv;
}
/** Рельеф: мягкая светотень холмов и низин. Куски мира строятся один раз и кэшируются. */
function paintRelief(ctx, left, top, right, bottom) {
	builtThisFrame = 0;
	const c0 = Math.floor(left / CH);
	const c1 = Math.floor(right / CH);
	const r0 = Math.floor(top / CH);
	const r1 = Math.floor(bottom / CH);
	for (let cy = r0; cy <= r1; cy++) for (let cx = c0; cx <= c1; cx++) {
		const key = cx + "," + cy;
		let cv = relief.get(key);
		if (cv === void 0) {
			if (builtThisFrame >= 1) continue;
			builtThisFrame++;
			cv = buildChunk(cx, cy);
			relief.set(key, cv);
			if (relief.size > 48) {
				const first = relief.keys().next().value;
				if (first !== void 0) relief.delete(first);
			}
		} else {
			relief.delete(key);
			relief.set(key, cv);
		}
		if (!cv) continue;
		ctx.save();
		ctx.beginPath();
		ctx.rect(cx * CH, cy * CH, CH, CH);
		ctx.clip();
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(cv, cx * CH - STEP$1, cy * CH - STEP$1, 522.6666666666666, 522.6666666666666);
		ctx.restore();
	}
}
function drawTunnel(ctx, fixT, sealing, t) {
	const l = TUNNEL_L;
	const r = 118;
	const top = TUNNEL_T;
	const bot = 460;
	ctx.fillStyle = "#2a2e34";
	ctx.fillRect(l - 80, top - 80, r - l + 160, bot - top + 160);
	ctx.fillStyle = "#3a3e44";
	ctx.fillRect(l + 18, top, r - l - 36, bot - top);
	ctx.strokeStyle = "#6a6558";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.moveTo(l + 28, top);
	ctx.lineTo(l + 28, bot);
	ctx.moveTo(90, top);
	ctx.lineTo(90, bot);
	ctx.stroke();
	ctx.strokeStyle = "rgba(230, 210, 140, 0.35)";
	ctx.setLineDash([16, 22]);
	ctx.beginPath();
	ctx.moveTo(0, top + 20);
	ctx.lineTo(0, 440);
	ctx.stroke();
	ctx.setLineDash([]);
	for (let y = top + 40; y < bot; y += 92) {
		ctx.fillStyle = `rgba(255, 214, 140, ${Math.sin(t * 6 + y) > .92 ? .15 : .55})`;
		ctx.fillRect(-10, y, 20, 6);
	}
	const dark = ctx.createLinearGradient(0, top, 0, top + 220);
	dark.addColorStop(0, "rgba(4, 6, 10, 0.92)");
	dark.addColorStop(1, "rgba(4, 6, 10, 0)");
	ctx.fillStyle = dark;
	ctx.fillRect(l, top, r - l, 240);
	const day = ctx.createLinearGradient(0, 280, 0, bot);
	day.addColorStop(0, "rgba(255, 236, 190, 0)");
	day.addColorStop(1, "rgba(255, 236, 190, 0.55)");
	ctx.fillStyle = day;
	ctx.fillRect(l, 280, r - l, 180);
	ctx.fillStyle = "#1c2128";
	ctx.fillRect(l - 46, top, 46, bot - top);
	ctx.fillRect(r, top, 46, bot - top);
	ctx.fillStyle = "#4a515a";
	for (let y = top; y < bot; y += 28) {
		ctx.fillRect(l - 8, y, 10, 16);
		ctx.fillRect(116, y, 10, 16);
	}
	ctx.fillStyle = "rgba(20, 16, 12, 0.45)";
	ctx.beginPath();
	ctx.ellipse(-20, -90, 70, 18, -.4, 0, Math.PI * 2);
	ctx.fill();
	for (let i = 0; i < 18; i++) {
		i * 1.7;
		ctx.fillStyle = "rgba(220, 230, 240, 0.35)";
		ctx.fillRect(-40 + i * 17 % 90, -100 + i % 5 * 14, 2 + i % 3, 1);
	}
	const order = [...TUNNEL_WRECKS].sort((a, b) => a.y - b.y);
	for (const w of order) drawWreck(ctx, w.x, w.y, w.ang, w.hue, w.len);
	if (sealing && fixT > 0) {
		const k = Math.min(1, fixT / 1.5);
		ctx.fillStyle = "#5c584e";
		for (let i = 0; i < 8; i++) {
			const y = 432 - i * 10 * k;
			ctx.fillRect(-70 + i % 3 * 8, y, 140 - i % 2 * 16, 12);
		}
	}
}
function drawTunnelCar(ctx, x, y, ang) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(ang);
	ctx.fillStyle = "rgba(0,0,0,0.35)";
	ctx.beginPath();
	ctx.ellipse(4, 10, 38, 15, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#e7d7a2";
	ctx.fillRect(-34, -15, 70, 30);
	ctx.fillStyle = "#c4b48a";
	ctx.fillRect(-34, -15, 70, 7);
	ctx.fillStyle = "#1c2430";
	ctx.fillRect(-6, -11, 20, 22);
	ctx.fillStyle = "#fff1c4";
	ctx.fillRect(32, -9, 6, 5);
	ctx.fillRect(32, 4, 6, 5);
	ctx.fillStyle = "#2a2e34";
	ctx.fillRect(-28, 11, 14, 6);
	ctx.fillRect(16, 11, 14, 6);
	ctx.restore();
}
function drawWreck(ctx, x, y, ang, hue, len) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(ang);
	ctx.fillStyle = "rgba(8, 8, 6, 0.35)";
	ctx.beginPath();
	ctx.ellipse(6, 10, len * .46, 16, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = hue;
	ctx.fillRect(-len / 2, -16, len, 32);
	ctx.fillStyle = "#14181e";
	ctx.fillRect(-len * .28, -12, len * .22, 14);
	ctx.fillRect(len * .05, -12, len * .2, 14);
	ctx.fillStyle = "#1a1e24";
	ctx.beginPath();
	ctx.moveTo(len / 2, -14);
	ctx.lineTo(len / 2 + 16, -4);
	ctx.lineTo(len / 2, 8);
	ctx.fill();
	ctx.fillStyle = "#2a2e34";
	ctx.fillRect(-len / 2 - 2, 10, 16, 8);
	ctx.fillRect(len / 2 - 18, 10, 16, 8);
	ctx.restore();
}
function drawIndoorMood(ctx, w, h) {
	ctx.fillStyle = "rgba(12, 9, 6, 0.22)";
	ctx.fillRect(0, 0, w, h);
	const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.max(w, h) * .78);
	g.addColorStop(0, "rgba(0, 0, 0, 0)");
	g.addColorStop(1, "rgba(0, 0, 0, 0.45)");
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, h);
}
var vigLayer = null;
var vigW = 0;
var vigH = 0;
function drawVignette(ctx, w, h, shade) {
	const pw = Math.max(1, Math.floor(w));
	const ph = Math.max(1, Math.floor(h));
	if (!vigLayer || vigW !== pw || vigH !== ph) {
		vigLayer = document.createElement("canvas");
		vigLayer.width = pw;
		vigLayer.height = ph;
		vigW = pw;
		vigH = ph;
		const gctx = vigLayer.getContext("2d");
		if (!gctx) return;
		const g = gctx.createRadialGradient(pw / 2, ph / 2, Math.min(pw, ph) * .28, pw / 2, ph / 2, Math.max(pw, ph) * .82);
		g.addColorStop(0, "rgba(0,0,0,0)");
		g.addColorStop(1, "rgba(6, 8, 14, 1)");
		gctx.fillStyle = g;
		gctx.fillRect(0, 0, pw, ph);
	}
	ctx.globalAlpha = shade;
	ctx.drawImage(vigLayer, 0, 0, w, h);
	ctx.globalAlpha = 1;
}
function nearView(sim, x, y) {
	return Math.abs(x - sim.player.x) < 620 && Math.abs(y - sim.player.y) < 1500;
}
var OUT$1 = "#1d252d";
function hash$2(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
var patterns = /* @__PURE__ */ new Map();
function pattern(ctx, key, size, draw) {
	const hit = patterns.get(key);
	if (hit && hit.ctx === ctx) return hit.p;
	if (typeof document === "undefined") return "#777";
	const cv = document.createElement("canvas");
	cv.width = size;
	cv.height = size;
	const g = cv.getContext("2d");
	if (!g) return "#777";
	draw(g, size);
	const p = ctx.createPattern(cv, "repeat");
	if (!p) return "#777";
	patterns.set(key, {
		ctx,
		p
	});
	return p;
}
function floorChecker(ctx) {
	return pattern(ctx, "kitchen", 56, (g, s) => {
		g.fillStyle = "#d8cfae";
		g.fillRect(0, 0, s, s);
		g.fillStyle = "#a98355";
		g.fillRect(0, 0, s / 2, s / 2);
		g.fillRect(s / 2, s / 2, s / 2, s / 2);
		g.strokeStyle = "rgba(60,44,24,0.35)";
		g.lineWidth = 1.5;
		g.strokeRect(0, 0, s, s);
		g.beginPath();
		g.moveTo(s / 2, 0);
		g.lineTo(s / 2, s);
		g.moveTo(0, s / 2);
		g.lineTo(s, s / 2);
		g.stroke();
	});
}
function floorMedical(ctx) {
	return pattern(ctx, "medical", 48, (g, s) => {
		g.fillStyle = "#dfe8e2";
		g.fillRect(0, 0, s, s);
		g.fillStyle = "#c9ddd2";
		g.fillRect(0, 0, s / 2, s / 2);
		g.fillRect(s / 2, s / 2, s / 2, s / 2);
		g.strokeStyle = "rgba(70,100,88,0.4)";
		g.lineWidth = 1.5;
		g.strokeRect(0, 0, s, s);
	});
}
function floorMetal(ctx) {
	return pattern(ctx, "metal", 64, (g, s) => {
		g.fillStyle = "#6a7279";
		g.fillRect(0, 0, s, s);
		g.fillStyle = "#757d85";
		g.fillRect(2, 2, s - 4, s / 2 - 3);
		g.strokeStyle = "rgba(20,26,32,0.55)";
		g.lineWidth = 2;
		g.strokeRect(1, 1, s - 2, s - 2);
		g.beginPath();
		g.moveTo(0, s / 2);
		g.lineTo(s, s / 2);
		g.stroke();
		g.fillStyle = "#3a4249";
		for (const [x, y] of [
			[8, 8],
			[s - 8, 8],
			[8, s - 8],
			[s - 8, s - 8]
		]) {
			g.beginPath();
			g.arc(x, y, 2, 0, Math.PI * 2);
			g.fill();
		}
	});
}
function floorConcrete(ctx) {
	return pattern(ctx, "concrete", 96, (g, s) => {
		g.fillStyle = "#84817a";
		g.fillRect(0, 0, s, s);
		for (let i = 0; i < 70; i++) {
			g.fillStyle = hash$2(i) > .5 ? "rgba(255,255,255,0.07)" : "rgba(30,28,24,0.1)";
			g.fillRect(hash$2(i + 100) * s, hash$2(i + 200) * s, 2 + hash$2(i + 300) * 4, 2 + hash$2(i + 400) * 3);
		}
		g.strokeStyle = "rgba(40,38,34,0.5)";
		g.lineWidth = 2;
		g.strokeRect(0, 0, s, s);
	});
}
function floorWood(ctx) {
	return pattern(ctx, "wood", 80, (g, s) => {
		const cols = [
			"#98703f",
			"#a67a45",
			"#8c6838",
			"#a07440"
		];
		for (let i = 0; i < 4; i++) {
			g.fillStyle = cols[i];
			g.fillRect(0, i * s / 4, s, s / 4);
			g.strokeStyle = "rgba(50,32,14,0.5)";
			g.lineWidth = 1.5;
			g.strokeRect(0, i * s / 4, s, s / 4);
			g.strokeStyle = "rgba(60,40,18,0.3)";
			g.beginPath();
			const off = i * 23 % s;
			g.moveTo(off, i * s / 4);
			g.lineTo(off, (i + 1) * s / 4);
			g.stroke();
		}
	});
}
function vis(v, x, y, w, h) {
	if (!v) return true;
	return x + w > v.x0 && x < v.x1 && y + h > v.y0 && y < v.y1;
}
function shade$1(ctx, x, y, w, h, a = .28) {
	ctx.fillStyle = `rgba(14, 12, 8, ${a})`;
	ctx.beginPath();
	ctx.roundRect(x + 3, y + 4, w, h, 3);
	ctx.fill();
}
/** Объёмная коробка: тень, передняя грань, верх с бликом, контур. */
function box(ctx, x, y, w, h, depth, top, front) {
	shade$1(ctx, x, y + depth, w, h);
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + depth + 3, 3);
	ctx.fill();
	ctx.fillStyle = front;
	ctx.fillRect(x, y + h - 1, w, depth + 1);
	ctx.fillStyle = top;
	ctx.beginPath();
	ctx.roundRect(x, y, w, h, 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.22)";
	ctx.fillRect(x + 1.5, y + 1.5, w - 3, 2.2);
}
function stain(ctx, x, y, rx, ry, rot, color = "rgba(110, 16, 20, 0.62)") {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(60, 6, 10, 0.4)";
	ctx.beginPath();
	ctx.ellipse(x + rx * .2, y + ry * .1, rx * .5, ry * .5, rot, 0, Math.PI * 2);
	ctx.fill();
}
function scratches(ctx, x, y, seed) {
	ctx.strokeStyle = "rgba(30, 24, 20, 0.6)";
	ctx.lineWidth = 1.4;
	ctx.lineCap = "round";
	ctx.beginPath();
	for (let i = 0; i < 4; i++) {
		const o = i * 5;
		ctx.moveTo(x + o, y + hash$2(seed + i) * 4);
		ctx.lineTo(x + o + 3 + hash$2(seed + i + 9) * 4, y + 22 + hash$2(seed + i + 3) * 8);
	}
	ctx.stroke();
}
/** Световое пятно от лампы: мягкое, тёплое, чуть мерцает. */
function lightPool(ctx, x, y, r, t, seed, warm = true) {
	const flick = .9 + Math.sin(t * 11 + seed * 3) * .05 + Math.sin(t * 29 + seed) * .04;
	const g = ctx.createRadialGradient(x, y, 2, x, y, r);
	const c = warm ? "255, 226, 150" : "190, 230, 255";
	g.addColorStop(0, `rgba(${c}, ${(.34 * flick).toFixed(3)})`);
	g.addColorStop(1, `rgba(${c}, 0)`);
	ctx.fillStyle = g;
	ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function lamp(ctx, x, y, t, seed) {
	const on = Math.sin(t * 13 + seed * 5) > -.92;
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.arc(x, y, 7.5, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#59626a";
	ctx.beginPath();
	ctx.arc(x, y, 6, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = on ? "#fff0b8" : "#7d7a62";
	ctx.beginPath();
	ctx.arc(x, y - .5, 3.6, 0, Math.PI * 2);
	ctx.fill();
}
function kitchen(ctx, t, v) {
	ctx.fillStyle = floorChecker(ctx);
	ctx.fillRect(-504, -254, 312, 478);
	stain(ctx, -330, 96, 26, 14, .3, "rgba(190, 120, 50, 0.5)");
	stain(ctx, -270, 150, 18, 9, -.2);
	stain(ctx, -400, 130, 22, 10, .5);
	if (vis(v, -490, -240, 260, 100)) {
		ctx.save();
		ctx.translate(0, 16);
		box(ctx, -476, -238, 150, 34, 12, "#aab3ba", "#6c767e");
		for (let i = 0; i < 4; i++) {
			const bx = -462 + i % 2 * 26;
			const by = -228 + Math.floor(i / 2) * 14;
			ctx.fillStyle = "#23292f";
			ctx.beginPath();
			ctx.arc(bx, by, 6, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = i === 0 ? "#ff7a2e" : "#59636b";
			ctx.lineWidth = 1.6;
			ctx.beginPath();
			ctx.arc(bx, by, 4, 0, Math.PI * 2);
			ctx.stroke();
		}
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.arc(-462, -228, 9.4, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#8c96a0";
		ctx.beginPath();
		ctx.arc(-462, -228, 8, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#c4483c";
		ctx.beginPath();
		ctx.arc(-462, -228, 5.2, 0, Math.PI * 2);
		ctx.fill();
		for (let i = 0; i < 3; i++) {
			const p = (t * .5 + i / 3) % 1;
			ctx.fillStyle = `rgba(235,240,244,${((1 - p) * .35).toFixed(3)})`;
			ctx.beginPath();
			ctx.arc(-462 + Math.sin(t * 2 + i) * 2, -232 - p * 20, 3 + p * 5, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.roundRect(-396, -233, 34, 20, 4);
		ctx.fill();
		ctx.fillStyle = "#7f8a94";
		ctx.beginPath();
		ctx.roundRect(-394, -231, 30, 16, 3);
		ctx.fill();
		ctx.fillStyle = "#4a5660";
		ctx.beginPath();
		ctx.ellipse(-379, -223, 9, 5, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#c8d0d6";
		ctx.lineWidth = 2.4;
		ctx.beginPath();
		ctx.moveTo(-379, -236);
		ctx.lineTo(-379, -228);
		ctx.stroke();
		const drip = t * 1.2 % 1;
		ctx.fillStyle = `rgba(140,200,240,${(1 - drip).toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(-379, -228 + drip * 10, 1.6, 0, Math.PI * 2);
		ctx.fill();
		box(ctx, -322, -240, 40, 52, 22, "#d6dde0", "#a8b3b8");
		ctx.fillStyle = "#6c777e";
		ctx.fillRect(-296, -226, 2.6, 18);
		ctx.fillRect(-296, -200, 2.6, 10);
		ctx.fillStyle = "rgba(255,255,255,0.6)";
		ctx.fillRect(-317, -234, 26, 3);
		ctx.restore();
	}
	if (vis(v, -496, -150, 56, 230)) {
		ctx.save();
		ctx.translate(16, 0);
		box(ctx, -494, -150, 26, 230, 10, "#7d6a4a", "#5a4a32");
		for (let i = 0; i < 9; i++) {
			const cy = -142 + i * 25;
			ctx.fillStyle = [
				"#c4483c",
				"#e2b84a",
				"#6a8a48",
				"#d8d2c4",
				"#4a7ab0"
			][i % 5];
			ctx.beginPath();
			ctx.roundRect(-490, cy, 8, 11, 2);
			ctx.roundRect(-478, cy + 2, 8, 9, 2);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.5)";
			ctx.fillRect(-489, cy + 2, 2, 7);
		}
		ctx.restore();
	}
	if (vis(v, -400, -40, 120, 120)) {
		for (const [cx, cy, rot] of [
			[
				-368,
				-4,
				.1
			],
			[
				-292,
				-4,
				-.1
			],
			[
				-368,
				78,
				-.1
			],
			[
				-300,
				82,
				2.6
			]
		]) {
			ctx.save();
			ctx.translate(cx, cy);
			ctx.rotate(rot);
			ctx.fillStyle = OUT$1;
			ctx.fillRect(-9, -9, 18, 18);
			ctx.fillStyle = "#7d5a34";
			ctx.fillRect(-7.4, -7.4, 14.8, 14.8);
			ctx.fillStyle = "#98703f";
			ctx.fillRect(-7.4, -7.4, 14.8, 4);
			ctx.restore();
		}
		shade$1(ctx, -386, 4, 112, 66, .3);
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.ellipse(-330, 38, 57, 34, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#8a6038";
		ctx.beginPath();
		ctx.ellipse(-330, 35, 55, 32, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#a47448";
		ctx.beginPath();
		ctx.ellipse(-334, 31, 40, 20, -.1, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e8e2d2";
		for (const [px, py] of [
			[-358, 28],
			[-308, 28],
			[-344, 50]
		]) {
			ctx.beginPath();
			ctx.ellipse(px, py, 8, 5, 0, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = "#c4483c";
		ctx.fillRect(-336, 30, 8, 10);
		ctx.fillStyle = "#6a8a48";
		ctx.fillRect(-326, 32, 7, 8);
	}
	scratches(ctx, -470, -214, 7);
}
function infirmary(ctx, t, v) {
	ctx.fillStyle = floorMedical(ctx);
	ctx.fillRect(-504, -624, 706, 366);
	ctx.fillStyle = "rgba(196, 72, 60, 0.55)";
	ctx.fillRect(-146, -470, 22, 66);
	ctx.fillRect(-168, -448, 66, 22);
	ctx.fillStyle = "rgba(255,255,255,0.18)";
	ctx.fillRect(-146, -470, 22, 4);
	stain(ctx, -230, -380, 30, 12, .2);
	stain(ctx, 60, -330, 22, 9, -.4);
	stain(ctx, -330, -340, 16, 7, .1);
	if (vis(v, -470, -620, 640, 140)) {
		ctx.save();
		ctx.translate(0, 24);
		[
			[-470, "#4a7ab0"],
			[-340, "#a8484a"],
			[-60, "#5a8a6a"],
			[70, "#c9a24a"]
		].forEach(([cx, blanket], i) => {
			box(ctx, cx, -606, 78, 38, 10, "#e8ecee", "#aeb6ba");
			ctx.fillStyle = "#f6f7f2";
			ctx.beginPath();
			ctx.roundRect(cx + 4, -602, 20, 28, 6);
			ctx.fill();
			ctx.fillStyle = blanket;
			ctx.beginPath();
			ctx.roundRect(cx + 28, -602, 46, 30, 3);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.28)";
			ctx.fillRect(cx + 30, -600, 42, 3);
			ctx.strokeStyle = "rgba(0,0,0,0.22)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(cx + 44, -602);
			ctx.lineTo(cx + 44, -572);
			ctx.moveTo(cx + 58, -602);
			ctx.lineTo(cx + 58, -572);
			ctx.stroke();
			const ix = cx + 88;
			ctx.strokeStyle = "#aab4ba";
			ctx.lineWidth = 2.2;
			ctx.beginPath();
			ctx.moveTo(ix, -566);
			ctx.lineTo(ix, -604);
			ctx.moveTo(ix - 6, -604);
			ctx.lineTo(ix + 6, -604);
			ctx.stroke();
			ctx.fillStyle = "rgba(190, 225, 245, 0.85)";
			ctx.beginPath();
			ctx.roundRect(ix + 2, -604, 8, 14, 3);
			ctx.fill();
			ctx.fillStyle = "#c4483c";
			ctx.fillRect(ix + 4, -594, 4, 6);
		});
		box(ctx, -226, -616, 70, 38, 16, "#e6ebec", "#b4bdc0");
		ctx.fillStyle = "rgba(160,205,225,0.55)";
		ctx.fillRect(-220, -610, 26, 24);
		ctx.fillRect(-188, -610, 26, 24);
		ctx.fillStyle = "#c4483c";
		ctx.fillRect(-208, -610, 5, 16);
		ctx.fillRect(-213, -605, 15, 5);
		ctx.strokeStyle = "rgba(120,170,190,0.9)";
		ctx.lineWidth = 3;
		for (const x of [-376, -90]) {
			ctx.beginPath();
			ctx.moveTo(x, -560);
			ctx.lineTo(x, -520);
			ctx.stroke();
		}
		ctx.restore();
	}
	if (vis(v, -100, -500, 70, 60)) {
		box(ctx, -96, -498, 54, 34, 14, "#8d979f", "#5c666e");
		ctx.fillStyle = "#0b1410";
		ctx.fillRect(-90, -494, 40, 20);
		ctx.strokeStyle = "#58e07a";
		ctx.lineWidth = 1.4;
		ctx.beginPath();
		for (let i = 0; i <= 40; i++) {
			const ph = (i / 40 * 1.6 + t * .9) % 1;
			const yy = ph > .46 && ph < .5 ? -9 : ph > .5 && ph < .54 ? 6 : Math.sin(ph * 30) * .8;
			if (i === 0) ctx.moveTo(-90 + i, -484 + yy);
			else ctx.lineTo(-90 + i, -484 + yy);
		}
		ctx.stroke();
	}
	if (vis(v, 90, -440, 120, 90)) {
		for (const wx of [100, 140]) {
			ctx.fillStyle = OUT$1;
			ctx.beginPath();
			ctx.arc(wx, -390, 9, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#5a636a";
			ctx.beginPath();
			ctx.arc(wx, -390, 6.4, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = "#aab4ba";
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			ctx.arc(wx, -390, 6.4, 0, Math.PI * 2);
			ctx.stroke();
		}
		box(ctx, 98, -430, 54, 22, 10, "#6a7d95", "#475a70");
		box(ctx, 160, -420, 28, 20, 14, "#cfd6da", "#9aa4aa");
		ctx.fillStyle = "#8d979f";
		ctx.fillRect(166, -414, 4, 10);
		ctx.fillRect(174, -414, 4, 10);
	}
	scratches(ctx, -200, -596, 11);
}
function command(ctx, t, v) {
	ctx.fillStyle = floorConcrete(ctx);
	ctx.fillRect(214, -624, 306, 372);
	ctx.fillStyle = "rgba(20, 30, 40, 0.32)";
	ctx.fillRect(214, -624, 306, 372);
	stain(ctx, 420, -300, 22, 9, .3);
	stain(ctx, 300, -360, 14, 6, -.4);
	if (vis(v, 226, -610, 260, 360)) {
		for (const [rx, tone] of [
			[236, "#3d4a56"],
			[300, "#3a4652"],
			[364, "#44505c"]
		]) {
			box(ctx, rx, -596, 54, 36, 22, tone, "#262f38");
			ctx.fillStyle = "#0b1410";
			ctx.fillRect(rx + 5, -590, 22, 12);
			ctx.strokeStyle = "#58e07a";
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			for (let i = 0; i <= 22; i++) {
				const yy = Math.sin(i * .9 + t * 4 + rx) * 3;
				if (i === 0) ctx.moveTo(rx + 5, -584 + yy);
				else ctx.lineTo(rx + 5 + i, -584 + yy);
			}
			ctx.stroke();
			for (let i = 0; i < 4; i++) {
				ctx.fillStyle = Math.sin(t * (3 + i) + rx * .3 + i) > 0 ? [
					"#58e07a",
					"#ffb84a",
					"#4aa0ff",
					"#ff5a4a"
				][i] : "#2a3138";
				ctx.beginPath();
				ctx.arc(rx + 34 + i % 2 * 8, -588 + Math.floor(i / 2) * 7, 2.2, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.fillStyle = "#c4ccd2";
			ctx.beginPath();
			ctx.arc(rx + 12, -566, 3.4, 0, Math.PI * 2);
			ctx.arc(rx + 26, -566, 3.4, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.strokeStyle = "#1a1f24";
		ctx.lineWidth = 3;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.moveTo(262, -562);
		ctx.quadraticCurveTo(250, -520, 290, -500);
		ctx.moveTo(326, -562);
		ctx.quadraticCurveTo(340, -520, 310, -500);
		ctx.stroke();
		box(ctx, 258, -498, 120, 70, 12, "#8a6a40", "#654c2c");
		ctx.fillStyle = "#e6dcb8";
		ctx.beginPath();
		ctx.roundRect(268, -490, 100, 52, 3);
		ctx.fill();
		ctx.strokeStyle = "rgba(60,90,120,0.6)";
		ctx.lineWidth = 1.4;
		ctx.beginPath();
		ctx.moveTo(268, -468);
		ctx.bezierCurveTo(290, -480, 310, -450, 340, -462);
		ctx.lineTo(368, -452);
		ctx.moveTo(300, -490);
		ctx.lineTo(312, -438);
		ctx.stroke();
		for (const [px, py, col] of [
			[
				290,
				-472,
				"#c4483c"
			],
			[
				326,
				-458,
				"#c4483c"
			],
			[
				348,
				-478,
				"#4a7ab0"
			],
			[
				310,
				-448,
				"#e2b84a"
			]
		]) {
			ctx.fillStyle = col;
			ctx.beginPath();
			ctx.arc(px, py, 2.8, 0, Math.PI * 2);
			ctx.fill();
		}
		for (const [cx, cy] of [[290, -412], [346, -410]]) {
			ctx.fillStyle = OUT$1;
			ctx.fillRect(cx - 9, cy - 9, 18, 18);
			ctx.fillStyle = "#59636b";
			ctx.fillRect(cx - 7.4, cy - 7.4, 14.8, 14.8);
		}
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.ellipse(462, -306, 7.5, 5, 0, 0, Math.PI * 2);
		ctx.rect(454.5, -326, 15, 20);
		ctx.fill();
		ctx.fillStyle = "#c4483c";
		ctx.fillRect(456, -326, 12, 19);
		ctx.beginPath();
		ctx.ellipse(462, -306, 6, 4, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#2b333a";
		ctx.fillRect(459, -332, 6, 6);
		box(ctx, 420, -590, 52, 40, 14, "#5e6e46", "#445232");
		ctx.fillStyle = "#e2d9b0";
		ctx.fillRect(428, -578, 36, 3);
		ctx.fillRect(428, -571, 22, 2.4);
	}
}
function hall(ctx, t, v) {
	ctx.fillStyle = floorMetal(ctx);
	ctx.fillRect(-194, -254, 408, 874);
	ctx.fillStyle = "rgba(232, 185, 32, 0.8)";
	ctx.fillRect(-176, -240, 4, 800);
	ctx.fillRect(176, -240, 4, 800);
	ctx.fillStyle = "rgba(255, 244, 200, 0.6)";
	for (let y = -220; y < 500; y += 46) ctx.fillRect(-2, y, 4, 22);
	for (const ay of [
		360,
		410,
		460
	]) {
		ctx.fillStyle = "rgba(120, 230, 150, 0.8)";
		ctx.beginPath();
		ctx.moveTo(-26, ay);
		ctx.lineTo(0, ay + 22);
		ctx.lineTo(26, ay);
		ctx.lineTo(16, ay);
		ctx.lineTo(0, ay + 12);
		ctx.lineTo(-16, ay);
		ctx.closePath();
		ctx.fill();
	}
	if (vis(v, -194, 500, 408, 120)) {
		ctx.save();
		ctx.font = "bold 22px system-ui, sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillStyle = "rgba(120, 230, 150, 0.75)";
		ctx.fillText("ВЫХОД", 0, 540);
		ctx.restore();
	}
	stain(ctx, -20, 210, 16, 8, .4);
	stain(ctx, 10, 300, 14, 7, -.3);
	stain(ctx, -6, 410, 22, 10, .2);
	stain(ctx, 30, 500, 28, 12, -.1);
	stain(ctx, 80, 120, 12, 6, .8);
	if (vis(v, 40, 330, 150, 130)) {
		ctx.save();
		ctx.translate(112, 392);
		ctx.rotate(.35);
		box(ctx, -34, -14, 68, 26, 8, "#7d6a4a", "#5a4a32");
		ctx.restore();
		const cans = [
			"#c4483c",
			"#e2b84a",
			"#6a8a48",
			"#d8d2c4"
		];
		for (let i = 0; i < 9; i++) {
			ctx.fillStyle = cans[i % 4];
			ctx.beginPath();
			ctx.ellipse(60 + hash$2(i) * 110, 420 + hash$2(i + 5) * 40, 4.6, 3.2, hash$2(i + 9) * 3, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.fillStyle = "#d9b44a";
	for (let i = 0; i < 14; i++) ctx.fillRect(-60 + hash$2(i + 40) * 120, 420 + hash$2(i + 50) * 120, 3, 1.6);
	for (const [px, py, pw, ph] of [
		[
			-216,
			-20,
			52,
			96
		],
		[
			194,
			86,
			40,
			104
		],
		[
			-56,
			-270,
			112,
			40
		]
	]) {
		ctx.fillStyle = "#4e5860";
		ctx.fillRect(px, py, pw, ph);
		ctx.fillStyle = "rgba(255,255,255,0.12)";
		ctx.fillRect(px + 1, py + 1, pw - 2, 3);
		ctx.strokeStyle = "rgba(20,26,32,0.6)";
		ctx.lineWidth = 1.4;
		ctx.strokeRect(px, py, pw, ph);
	}
}
function storage(ctx, t, v) {
	ctx.fillStyle = floorConcrete(ctx);
	ctx.fillRect(214, -254, 306, 874);
	ctx.fillStyle = "rgba(232, 185, 32, 0.7)";
	for (let y = -220; y < 580; y += 40) ctx.fillRect(302, y, 4, 22);
	stain(ctx, 330, 160, 24, 10, .2, "rgba(30,24,16,0.4)");
	stain(ctx, 400, 460, 20, 9, .5);
	ctx.save();
	ctx.translate(-20, 0);
	for (let i = 0; i < 3; i++) {
		const sy = -216 + i * 176;
		if (!vis(v, 480, sy, 44, 150)) continue;
		box(ctx, 462, sy, 38, 150, 10, "#6d7a86", "#4a5560");
		for (let j = 0; j < 6; j++) {
			const by = sy + 6 + j * 24;
			ctx.fillStyle = [
				"#8a6234",
				"#6a8a48",
				"#c4483c",
				"#4a7ab0",
				"#e2b84a",
				"#8a6234"
			][(i + j) % 6];
			ctx.beginPath();
			ctx.roundRect(467, by, 12, 16, 2);
			ctx.roundRect(483, by + 2, 12, 14, 2);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.3)";
			ctx.fillRect(468, by + 2, 10, 2);
		}
	}
	ctx.restore();
	if (vis(v, 232, -226, 130, 110)) {
		box(ctx, 238, -222, 56, 44, 18, "#a47a44", "#7a5a30");
		ctx.strokeStyle = "rgba(40,28,14,0.7)";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(238, -222);
		ctx.lineTo(294, -178);
		ctx.moveTo(294, -222);
		ctx.lineTo(238, -178);
		ctx.stroke();
		box(ctx, 304, -214, 44, 36, 14, "#9a7040", "#6e5028");
		box(ctx, 250, -176, 40, 30, 12, "#b08650", "#82602f");
	}
	if (vis(v, 380, -230, 80, 80)) for (const [bx, by, col] of [
		[
			400,
			-200,
			"#3a6ea8"
		],
		[
			430,
			-190,
			"#c4483c"
		],
		[
			414,
			-164,
			"#c9a24a"
		]
	]) {
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.ellipse(bx, by + 8, 13, 7, 0, 0, Math.PI * 2);
		ctx.rect(bx - 13, by - 2, 26, 10);
		ctx.ellipse(bx, by - 2, 13, 7, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = col;
		ctx.fillRect(bx - 11.6, by - 2, 23.2, 10);
		ctx.beginPath();
		ctx.ellipse(bx, by + 8, 11.6, 6, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "rgba(255,255,255,0.22)";
		ctx.fillRect(bx - 9, by - 2, 4, 10);
		ctx.fillStyle = "rgba(0,0,0,0.25)";
		ctx.beginPath();
		ctx.ellipse(bx, by - 2, 11.6, 6, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "rgba(0,0,0,0.3)";
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.moveTo(bx - 11.6, by + 3);
		ctx.lineTo(bx + 11.6, by + 3);
		ctx.stroke();
	}
	if (vis(v, 240, 270, 120, 80)) {
		box(ctx, 244, 280, 92, 54, 8, "#8a6a40", "#654c2c");
		for (let i = 0; i < 6; i++) {
			ctx.fillStyle = i % 2 ? "#d9cfa8" : "#cdc29a";
			ctx.beginPath();
			ctx.ellipse(262 + i % 3 * 28, 296 + Math.floor(i / 3) * 24, 13, 9, .1, 0, Math.PI * 2);
			ctx.fill();
			ctx.strokeStyle = "rgba(70,56,30,0.6)";
			ctx.lineWidth = 1;
			ctx.stroke();
		}
	}
	if (vis(v, 360, 390, 120, 70)) for (const [ax, ay] of [[372, 400], [420, 408]]) {
		box(ctx, ax, ay, 40, 26, 12, "#5e6e46", "#445232");
		ctx.fillStyle = "#e2d9b0";
		ctx.fillRect(ax + 6, ay + 8, 28, 3);
		ctx.fillRect(ax + 6, ay + 14, 18, 2.4);
	}
	if (vis(v, 380, 490, 120, 100)) {
		box(ctx, 386, 500, 80, 56, 20, "#5a6a76", "#3c4852");
		ctx.fillStyle = "#e8b920";
		ctx.fillRect(392, 548, 68, 5);
		ctx.fillStyle = "#26231c";
		for (let i = 0; i < 6; i++) ctx.fillRect(396 + i * 11, 548, 5, 5);
		ctx.strokeStyle = "#8d979f";
		ctx.lineWidth = 3.4;
		ctx.beginPath();
		ctx.moveTo(466, 514);
		ctx.lineTo(486, 514);
		ctx.lineTo(486, 560);
		ctx.stroke();
		ctx.fillStyle = Math.sin(t * 5) > 0 ? "#ff7a2e" : "#6a3a1a";
		ctx.beginPath();
		ctx.arc(402, 512, 4.4, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#58e07a";
		ctx.beginPath();
		ctx.arc(418, 512, 3.4, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#0b1410";
		ctx.fillRect(432, 506, 26, 14);
		ctx.fillStyle = "#58e07a";
		ctx.fillRect(434, 514, 5 + t * 3 % 1 * 18, 4);
	}
}
function dorm(ctx, t, v) {
	ctx.fillStyle = floorWood(ctx);
	ctx.fillRect(-504, 222, 312, 392);
	ctx.fillStyle = "rgba(60, 96, 120, 0.7)";
	ctx.beginPath();
	ctx.roundRect(-410, 380, 150, 100, 8);
	ctx.fill();
	ctx.strokeStyle = "rgba(230, 205, 140, 0.8)";
	ctx.lineWidth = 3;
	ctx.beginPath();
	ctx.roundRect(-402, 388, 134, 84, 5);
	ctx.stroke();
	ctx.strokeStyle = "rgba(230, 205, 140, 0.5)";
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	ctx.moveTo(-335, 392);
	ctx.lineTo(-335, 468);
	ctx.moveTo(-406, 430);
	ctx.lineTo(-264, 430);
	ctx.stroke();
	stain(ctx, -300, 300, 24, 10, .2);
	stain(ctx, -440, 560, 18, 8, -.3);
	ctx.save();
	ctx.translate(18, 0);
	for (let i = 0; i < 3; i++) {
		const by = 242 + i * 112;
		if (!vis(v, -494, by, 110, 100)) continue;
		box(ctx, -490, by, 64, 96, 16, "#6d7a86", "#4a5560");
		ctx.fillStyle = [
			"#a8484a",
			"#4a7ab0",
			"#5a8a6a"
		][i];
		ctx.beginPath();
		ctx.roundRect(-484, by + 24, 52, 66, 4);
		ctx.fill();
		ctx.fillStyle = "#f2efe4";
		ctx.beginPath();
		ctx.roundRect(-482, by + 4, 28, 18, 5);
		ctx.fill();
		ctx.fillStyle = "rgba(255,255,255,0.22)";
		ctx.fillRect(-482, by + 26, 48, 3);
		ctx.strokeStyle = "#aab4ba";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(-422, by + 20);
		ctx.lineTo(-422, by + 82);
		ctx.moveTo(-430, by + 20);
		ctx.lineTo(-430, by + 82);
		for (let k = 0; k < 4; k++) {
			ctx.moveTo(-430, by + 28 + k * 16);
			ctx.lineTo(-422, by + 28 + k * 16);
		}
		ctx.stroke();
		scratches(ctx, -484, by + 100, i * 3);
	}
	ctx.restore();
	if (vis(v, -330, 230, 130, 60)) {
		box(ctx, -330, 238, 64, 40, 20, "#7d5a34", "#58401f");
		ctx.fillStyle = "#c9a24a";
		ctx.fillRect(-300, 246, 3, 22);
		ctx.fillRect(-296, 246, 3, 22);
		box(ctx, -252, 244, 46, 28, 10, "#8a6a40", "#654c2c");
		ctx.fillStyle = "#c9a24a";
		ctx.fillRect(-232, 250, 6, 6);
	}
	ctx.fillStyle = "#6a8a48";
	ctx.beginPath();
	ctx.ellipse(-350, 540, 12, 6, .3, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#c4483c";
	ctx.beginPath();
	ctx.ellipse(-330, 552, 9, 5, -.4, 0, Math.PI * 2);
	ctx.fill();
}
function drawDoor(ctx, b, fix, t, v) {
	const y = b - 20;
	if (!vis(v, -140, y - 70, 280, 140)) return;
	const shut = Math.min(1, fix / 1.8);
	for (const sx of [-1, 1]) {
		ctx.fillStyle = OUT$1;
		ctx.fillRect(sx < 0 ? -76 : 56, y - 18, 20, 42);
		ctx.fillStyle = "#6d757d";
		ctx.fillRect(sx < 0 ? -74 : 58, y - 16, 16, 38);
		ctx.fillStyle = "#e8b920";
		for (let i = 0; i < 3; i++) ctx.fillRect(sx < 0 ? -74 : 58, y - 14 + i * 12, 16, 5);
	}
	if (shut < 1) {
		ctx.globalAlpha = 1 - shut;
		ctx.strokeStyle = OUT$1;
		ctx.lineCap = "round";
		ctx.lineWidth = 9;
		ctx.beginPath();
		ctx.moveTo(-62, y + 26);
		ctx.lineTo(-8, y + 54);
		ctx.moveTo(52, y + 22);
		ctx.lineTo(6, y + 58);
		ctx.stroke();
		ctx.strokeStyle = "#8a6234";
		ctx.lineWidth = 6.4;
		ctx.beginPath();
		ctx.moveTo(-62, y + 26);
		ctx.lineTo(-8, y + 54);
		ctx.moveTo(52, y + 22);
		ctx.lineTo(6, y + 58);
		ctx.stroke();
		ctx.fillStyle = "#6d757d";
		for (let i = 0; i < 6; i++) {
			ctx.beginPath();
			ctx.ellipse(-50 + i * 20 + hash$2(i) * 8, y + 36 + hash$2(i + 4) * 14, 5 + hash$2(i + 8) * 4, 3 + hash$2(i + 2) * 3, hash$2(i) * 3, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.globalAlpha = 1;
	}
	for (const side of [-1, 1]) {
		ctx.save();
		ctx.translate(side * 56, y);
		ctx.rotate(side * (.75 * (1 - shut)) * -1 + (shut < 1 ? side * .06 * Math.sin(t * 7) * (fix > 0 ? 1 : 0) : 0));
		const x0 = side < 0 ? 0 : -52;
		ctx.fillStyle = OUT$1;
		ctx.beginPath();
		ctx.roundRect(x0 - 1.5, -9, 55, 18, 3);
		ctx.fill();
		const g = ctx.createLinearGradient(0, -7, 0, 7);
		g.addColorStop(0, shut > .85 ? "#8a98a4" : "#6a7680");
		g.addColorStop(1, shut > .85 ? "#56626c" : "#3e4850");
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.roundRect(x0, -7.5, 52, 15, 2);
		ctx.fill();
		ctx.fillStyle = "#e8b920";
		ctx.fillRect(x0 + 4, -1.4, 44, 2.8);
		ctx.fillStyle = "#2b333a";
		for (let i = 0; i < 4; i++) {
			ctx.beginPath();
			ctx.arc(x0 + 8 + i * 12, -4.6, 1.2, 0, Math.PI * 2);
			ctx.arc(x0 + 8 + i * 12, 4.6, 1.2, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.restore();
	}
	if (fix > 0 && shut < 1) {
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		const wx = -30;
		const wy = y + 2;
		const fl = .6 + Math.random() * .4;
		ctx.fillStyle = `rgba(150, 190, 255, ${(.35 * fl).toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(wx, wy, 16, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = `rgba(240, 248, 255, ${fl.toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(wx, wy, 3.6, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "rgba(255, 214, 120, 0.9)";
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		for (let i = 0; i < 9; i++) {
			const a = hash$2(Math.floor(t * 30) + i) * Math.PI * 2;
			const d = 6 + hash$2(Math.floor(t * 30) + i + 20) * 18;
			ctx.moveTo(wx, wy);
			ctx.lineTo(wx + Math.cos(a) * d, wy + Math.sin(a) * d * .8);
		}
		ctx.stroke();
		ctx.restore();
	}
	const blink = shut >= 1 ? true : Math.sin(t * 7) > 0;
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.roundRect(-30, y - 40, 60, 18, 4);
	ctx.fill();
	ctx.fillStyle = shut >= 1 ? "#1c4a2a" : "#4a1c1a";
	ctx.beginPath();
	ctx.roundRect(-28, y - 38, 56, 14, 3);
	ctx.fill();
	ctx.fillStyle = shut >= 1 ? "#58e07a" : blink ? "#ff5a4a" : "#7a2a24";
	ctx.beginPath();
	ctx.arc(-18, y - 31, 3.4, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = shut >= 1 ? "rgba(88,224,122,0.95)" : "rgba(255,120,100,0.9)";
	ctx.fillRect(-9, y - 33, 30, 3.4);
	ctx.fillRect(-9, y - 28, 20, 2);
	if (shut < 1 && blink) {
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		const rg = ctx.createRadialGradient(0, y - 31, 2, 0, y - 31, 110);
		rg.addColorStop(0, "rgba(255, 70, 50, 0.3)");
		rg.addColorStop(1, "rgba(255, 70, 50, 0)");
		ctx.fillStyle = rg;
		ctx.fillRect(-110, y - 141, 220, 220);
		ctx.restore();
	}
}
function drawFriend(ctx, fix, wait, b, t, v) {
	const work = fix > 0;
	const walk = Math.min(1, fix / .5);
	const x = -120 + 70 * walk;
	const y = b - 130 + 56 * walk;
	if (!vis(v, x - 40, y - 60, 90, 100)) return;
	const bob = work ? Math.sin(t * 16) * .8 : wait ? Math.sin(t * 2.4) * 1.1 : Math.sin(t * 1.6) * .6;
	const face = work ? 1 : .4;
	ctx.save();
	ctx.translate(x, y);
	ctx.fillStyle = "rgba(14, 12, 8, 0.32)";
	ctx.beginPath();
	ctx.ellipse(0, 17, 13, 5, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.translate(0, bob);
	ctx.fillStyle = OUT$1;
	ctx.fillRect(-7.5, 8, 6.6, 12);
	ctx.fillRect(.9, 8, 6.6, 12);
	ctx.fillStyle = "#2a3a58";
	ctx.fillRect(-6.5, 8, 4.8, 10);
	ctx.fillRect(1.9, 8, 4.8, 10);
	ctx.fillStyle = "#3a2a22";
	ctx.fillRect(-7.5, 17, 6.6, 3.4);
	ctx.fillRect(.9, 17, 6.6, 3.4);
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.roundRect(-10, -9, 20, 20, 5);
	ctx.fill();
	ctx.fillStyle = "#3a6ea8";
	ctx.beginPath();
	ctx.roundRect(-8.6, -7.6, 17.2, 17.2, 4);
	ctx.fill();
	ctx.fillStyle = "#e8b920";
	ctx.fillRect(-8.6, 3, 17.2, 3.2);
	ctx.fillStyle = "#2a4a78";
	ctx.fillRect(-5, -7.6, 3, 9);
	ctx.fillRect(2, -7.6, 3, 9);
	ctx.fillStyle = "#6a4a2c";
	ctx.fillRect(-9, 5.4, 18, 3);
	ctx.fillStyle = "#c4ccd2";
	ctx.fillRect(6, 6, 3, 8);
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.arc(0, -16, 8.4, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#e2c2a4";
	ctx.beginPath();
	ctx.arc(0, -16, 7, 0, Math.PI * 2);
	ctx.fill();
	if (work) {
		ctx.fillStyle = "#2b333a";
		ctx.beginPath();
		ctx.roundRect(-7.4, -21, 14.8, 11, 3);
		ctx.fill();
		ctx.fillStyle = "#1a3a52";
		ctx.fillRect(-5.4, -18, 10.8, 4);
	} else {
		ctx.fillStyle = "#2a2a2e";
		ctx.fillRect(-4, -17, 2, 2.4);
		ctx.fillRect(2, -17, 2, 2.4);
		ctx.fillStyle = "#6a3a2a";
		ctx.fillRect(-3.4, -12, 6.8, 1.6);
	}
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.arc(0, -19.6, 8.4, Math.PI, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#e8b920";
	ctx.beginPath();
	ctx.arc(0, -19.6, 7, Math.PI, Math.PI * 2);
	ctx.fill();
	ctx.fillRect(-8.6, -20, 17.2, 2.6);
	ctx.fillStyle = "rgba(255,255,255,0.45)";
	ctx.fillRect(-4, -25, 5, 2);
	ctx.strokeStyle = OUT$1;
	ctx.lineWidth = 5;
	ctx.lineCap = "round";
	ctx.beginPath();
	if (work) {
		ctx.moveTo(8, -4);
		ctx.lineTo(24, -3 + Math.sin(t * 22) * .8);
		ctx.moveTo(-8, -4);
		ctx.lineTo(10, 1);
	} else {
		ctx.moveTo(8, -3);
		ctx.lineTo(12, 8);
		ctx.moveTo(-8, -3);
		ctx.lineTo(-12, 8);
	}
	ctx.stroke();
	ctx.strokeStyle = "#3a6ea8";
	ctx.lineWidth = 3;
	ctx.beginPath();
	if (work) {
		ctx.moveTo(8, -4);
		ctx.lineTo(24, -3 + Math.sin(t * 22) * .8);
		ctx.moveTo(-8, -4);
		ctx.lineTo(10, 1);
	} else {
		ctx.moveTo(8, -3);
		ctx.lineTo(12, 8);
		ctx.moveTo(-8, -3);
		ctx.lineTo(-12, 8);
	}
	ctx.stroke();
	if (work) {
		ctx.fillStyle = "#2b333a";
		ctx.fillRect(22, -6, 10, 6);
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		ctx.fillStyle = `rgba(150, 200, 255, ${(.7 * face).toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(34, -3, 3.4 + Math.random() * 1.6, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
	} else {
		ctx.fillStyle = "#c4ccd2";
		ctx.fillRect(10, 6, 3, 14);
		ctx.fillStyle = "#8d979f";
		ctx.beginPath();
		ctx.arc(11.5, 6, 3.2, 0, Math.PI * 2);
		ctx.fill();
		if (wait) {
			ctx.fillStyle = `rgba(255, 220, 90, ${(.6 + (Math.sin(t * 5) + 1) / 2 * .4).toFixed(3)})`;
			ctx.fillRect(-1.6, -44, 3.4, 9);
			ctx.beginPath();
			ctx.arc(0, -31, 2.2, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	ctx.restore();
}
/** Койка с раненым: используется у входа снаружи и в лазарете. */
function cot(ctx, x, y, t, flip = false) {
	const s = flip ? -1 : 1;
	ctx.save();
	ctx.translate(x, y);
	ctx.fillStyle = "rgba(14, 12, 8, 0.3)";
	ctx.beginPath();
	ctx.ellipse(0, 9, 25, 6, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = OUT$1;
	ctx.beginPath();
	ctx.roundRect(-25, -9, 50, 20, 5);
	ctx.fill();
	ctx.fillStyle = "#aeb6ba";
	ctx.fillRect(-23, 5, 46, 5);
	ctx.fillStyle = "#eceff0";
	ctx.beginPath();
	ctx.roundRect(-23.4, -7.6, 46.8, 14, 4);
	ctx.fill();
	ctx.fillStyle = "#f6f7f2";
	ctx.beginPath();
	ctx.roundRect(s * -21 - 4, -5.6, 11, 10, 3.4);
	ctx.fill();
	ctx.fillStyle = "#e2c2a4";
	ctx.beginPath();
	ctx.arc(s * -16, -.6, 3.8, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#d8d2c4";
	ctx.fillRect(s * -19.6, -3.6, 7, 2.4);
	ctx.fillStyle = "#4a7a98";
	ctx.beginPath();
	ctx.roundRect(s * -8 - (s < 0 ? 28 : 0), -6.6, 28, 12, 3);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.25)";
	ctx.fillRect(s * -8 - (s < 0 ? 28 : 0), -6, 28, 2.4);
	ctx.fillStyle = "#c4483c";
	const br = 1 + Math.sin(t * 2 + x) * .04;
	ctx.fillRect(s * 3 - 1.4, -4.4 * br, 2.8, 8);
	ctx.fillRect(s * 3 - 4, -1.6, 8, 2.8);
	ctx.restore();
}
/**
* Интерьер бункера. box — размеры из world.ts, fix — прогресс ремонта двери,
* wait — ждём героя у двери, view — видимый кусок мира (чтобы не рисовать лишнее).
*/
function drawBunkerInside(ctx, box, fix, wait, t = 0, view, loot) {
	const { l, r, t: top, b } = box;
	ctx.fillStyle = "#0e0c0a";
	ctx.fillRect(l - 4e3, top - 4e3, r - l + 8e3, b - top + 8e3);
	infirmary(ctx, t, view);
	kitchen(ctx, t, view);
	command(ctx, t, view);
	hall(ctx, t, view);
	storage(ctx, t, view);
	dorm(ctx, t, view);
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	const lamps = [
		[
			0,
			-110,
			200
		],
		[
			0,
			250,
			210
		],
		[
			0,
			480,
			190
		],
		[
			-345,
			-20,
			190
		],
		[
			-150,
			-440,
			230
		],
		[
			60,
			-440,
			200
		],
		[
			350,
			120,
			230
		],
		[
			350,
			-430,
			220
		],
		[
			350,
			440,
			190
		],
		[
			-345,
			420,
			190
		]
	];
	lamps.forEach(([lx, ly, lr], i) => {
		if (vis(view, lx - lr, ly - lr, lr * 2, lr * 2)) lightPool(ctx, lx, ly, lr, t, i);
	});
	ctx.restore();
	lamps.forEach(([lx, ly], i) => {
		if (vis(view, lx - 10, ly - 10, 20, 20)) lamp(ctx, lx, ly, t, i);
	});
	drawDoor(ctx, b, fix, t, view);
	drawFriend(ctx, fix, wait, b, t, view);
	if (loot?.ration) rationCan(ctx, -360, -8);
	if (loot?.crate) ammoCrate(ctx, 292, 4);
	if (loot?.gunL) floorGun(ctx, -460, -500);
	if (loot?.gunR) floorGun(ctx, 460, -500);
	ctx.save();
	ctx.font = "bold 13px system-ui, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	ctx.fillStyle = "rgba(255, 244, 220, 0.5)";
	for (const [txt, x, y] of [
		[
			"ЕДА",
			-345,
			-200
		],
		[
			"ЛАЗАРЕТ",
			-150,
			-380
		],
		[
			"СВЯЗЬ",
			350,
			-290
		],
		[
			"СКЛАД",
			360,
			-150
		],
		[
			"СПАЛЬНЯ",
			-345,
			575
		]
	]) if (vis(view, x - 60, y - 14, 120, 28)) ctx.fillText(txt, x, y);
	ctx.restore();
}
function floorGun(ctx, x, y) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(-.35);
	ctx.fillStyle = "rgba(0,0,0,0.28)";
	ctx.beginPath();
	ctx.ellipse(2, 8, 22, 6, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#1c242c";
	ctx.fillRect(-20, -4, 40, 8);
	ctx.fillStyle = "#3a4654";
	ctx.fillRect(-4, -8, 12, 16);
	ctx.fillStyle = "#d7a441";
	ctx.fillRect(10, -2, 12, 4);
	ctx.restore();
}
function rationCan(ctx, x, y) {
	ctx.fillStyle = "rgba(0,0,0,0.28)";
	ctx.beginPath();
	ctx.ellipse(x, y + 10, 12, 5, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#c4483c";
	ctx.beginPath();
	ctx.roundRect(x - 8, y - 8, 16, 18, 3);
	ctx.fill();
	ctx.fillStyle = "#f4efe4";
	ctx.fillRect(x - 6, y - 2, 12, 4);
}
function ammoCrate(ctx, x, y) {
	ctx.fillStyle = "rgba(0,0,0,0.28)";
	ctx.beginPath();
	ctx.ellipse(x + 18, y + 28, 20, 6, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#c4a15a";
	ctx.fillRect(x, y, 36, 26);
	ctx.strokeStyle = "#3a2a18";
	ctx.lineWidth = 2;
	ctx.strokeRect(x, y, 36, 26);
	ctx.fillStyle = "#6a8a48";
	ctx.fillRect(x + 14, y + 6, 8, 14);
	ctx.fillRect(x + 8, y + 10, 20, 6);
}
var OUT = "#1d252d";
function hash$1(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
function bag(ctx, x, y, w, h, rot, tone) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(rot);
	ctx.fillStyle = tone ? "#b9a06c" : "#a88f5e";
	ctx.strokeStyle = "#3a2e1a";
	ctx.lineWidth = 1.4;
	ctx.beginPath();
	ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.stroke();
	ctx.strokeStyle = "rgba(60, 46, 24, 0.55)";
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(-w * .28, 0);
	ctx.lineTo(w * .28, 0);
	ctx.stroke();
	ctx.fillStyle = "rgba(255, 244, 210, 0.3)";
	ctx.beginPath();
	ctx.ellipse(-w * .1, -h * .18, w * .28, h * .14, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function hazard(ctx, x, y, w, h) {
	ctx.save();
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.clip();
	ctx.fillStyle = "#e8b920";
	ctx.fillRect(x, y, w, h);
	ctx.fillStyle = "#26231c";
	for (let i = -h; i < w + h; i += 12) {
		ctx.beginPath();
		ctx.moveTo(x + i, y + h);
		ctx.lineTo(x + i + 6, y + h);
		ctx.lineTo(x + i + 6 + h, y);
		ctx.lineTo(x + i + h, y);
		ctx.closePath();
		ctx.fill();
	}
	ctx.restore();
}
/** Неподвижная часть бункера: бетон, дверь, вентиляция, мешки. Рисуется один раз в запас-картинку. */
function bunkerStatic(ctx, x, y) {
	ctx.fillStyle = "rgba(58, 42, 26, 0.5)";
	ctx.beginPath();
	ctx.ellipse(x, y + 8, 112, 66, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(90, 68, 42, 0.38)";
	ctx.beginPath();
	ctx.ellipse(x, y + 6, 98, 56, 0, 0, Math.PI * 2);
	ctx.fill();
	for (let i = 0; i < 13; i++) {
		const a = Math.PI * (1.08 + i / 12 * .84);
		bag(ctx, x + Math.cos(a) * 86, y + Math.sin(a) * 50 - 6, 20, 11, Math.cos(a) * .5, i % 2);
	}
	for (let i = 0; i < 9; i++) {
		const a = Math.PI * (1.14 + i / 8 * .72);
		bag(ctx, x + Math.cos(a) * 80, y + Math.sin(a) * 45 - 14, 19, 10, Math.cos(a) * .45, (i + 1) % 2);
	}
	const bw = 132;
	const bh = 80;
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.roundRect(x - bw / 2 - 2, y - bh / 2 - 2 + 7, 136, 84, 17);
	ctx.fill();
	ctx.fillStyle = "#585851";
	ctx.beginPath();
	ctx.roundRect(x - bw / 2, y - bh / 2 + 7, bw, bh, 15);
	ctx.fill();
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.roundRect(x - bw / 2 - 2, y - bh / 2 - 2, 136, 84, 17);
	ctx.fill();
	const slab = ctx.createLinearGradient(0, y - bh / 2, 0, y + bh / 2);
	slab.addColorStop(0, "#a5a59a");
	slab.addColorStop(1, "#85857c");
	ctx.fillStyle = slab;
	ctx.beginPath();
	ctx.roundRect(x - bw / 2, y - bh / 2, bw, bh, 15);
	ctx.fill();
	ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
	ctx.beginPath();
	ctx.roundRect(x - bw / 2 + 4, y - bh / 2 + 3, 124, 5, 3);
	ctx.fill();
	ctx.strokeStyle = "rgba(48, 48, 42, 0.45)";
	ctx.lineWidth = 1.2;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(x - bw / 2 + 6, y + 2);
	ctx.lineTo(x - 36, y + 2);
	ctx.moveTo(x + 36, y + 2);
	ctx.lineTo(x + bw / 2 - 6, y + 2);
	ctx.moveTo(x - 20, y - bh / 2 + 4);
	ctx.lineTo(x - 24, y - 24);
	ctx.moveTo(x + 14, y + bh / 2 - 4);
	ctx.lineTo(x + 20, y + 24);
	ctx.moveTo(x - 50, y + 26);
	ctx.lineTo(x - 42, y + 18);
	ctx.lineTo(x - 46, y + 10);
	ctx.moveTo(x + 52, y - 22);
	ctx.lineTo(x + 44, y - 14);
	ctx.lineTo(x + 48, y - 8);
	ctx.stroke();
	ctx.fillStyle = "rgba(30, 30, 26, 0.16)";
	for (let i = 0; i < 6; i++) {
		ctx.beginPath();
		ctx.ellipse(x + (hash$1(i + 3) - .5) * 100, y + (hash$1(i + 9) - .5) * 56, 6 + hash$1(i) * 8, 3 + hash$1(i + 5) * 4, hash$1(i + 2) * 3, 0, Math.PI * 2);
		ctx.fill();
	}
	const dx = x - 48;
	const dy = y + 12;
	hazard(ctx, dx - 20, dy - 14, 40, 5);
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.roundRect(dx - 20, dy - 11, 40, 28, 4);
	ctx.fill();
	ctx.fillStyle = "#5a6670";
	ctx.beginPath();
	ctx.roundRect(dx - 18, dy - 9, 36, 24, 3);
	ctx.fill();
	ctx.fillStyle = "#7a8894";
	ctx.fillRect(dx - 16, dy - 7, 32, 5);
	ctx.strokeStyle = "#3a444c";
	ctx.lineWidth = 1.2;
	ctx.beginPath();
	ctx.moveTo(dx, dy - 9);
	ctx.lineTo(dx, dy + 15);
	ctx.stroke();
	ctx.fillStyle = "#2b333a";
	for (const [rx, ry] of [
		[-14, -4],
		[14, -4],
		[-14, 11],
		[14, 11]
	]) {
		ctx.beginPath();
		ctx.arc(dx + rx, dy + ry, 1.2, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.strokeStyle = "#c9a24a";
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.arc(dx - 7, dy + 4, 4.4, 0, Math.PI * 2);
	ctx.moveTo(dx - 11.4, dy + 4);
	ctx.lineTo(dx - 2.6, dy + 4);
	ctx.moveTo(dx - 7, dy - .4);
	ctx.lineTo(dx - 7, dy + 8.4);
	ctx.stroke();
	const mx = x;
	const my = y - 6;
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.ellipse(mx, my, 36, 24, 0, 0, Math.PI * 2);
	ctx.fill();
	const plate = ctx.createRadialGradient(mx - 8, my - 8, 4, mx, my, 34);
	plate.addColorStop(0, "#7d8a95");
	plate.addColorStop(1, "#4d5963");
	ctx.fillStyle = plate;
	ctx.beginPath();
	ctx.ellipse(mx, my, 33, 21.5, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.save();
	ctx.beginPath();
	ctx.ellipse(mx, my, 33, 21.5, 0, 0, Math.PI * 2);
	ctx.ellipse(mx, my, 27, 17.5, 0, 0, Math.PI * 2);
	ctx.clip("evenodd");
	hazard(ctx, mx - 36, my - 25, 72, 50);
	ctx.restore();
	ctx.fillStyle = "#2b333a";
	for (let i = 0; i < 12; i++) {
		const a = i / 12 * Math.PI * 2;
		ctx.beginPath();
		ctx.arc(mx + Math.cos(a) * 30, my + Math.sin(a) * 19.4, 1.1, 0, Math.PI * 2);
		ctx.fill();
	}
	for (const [vx, vy, vs] of [[
		x + 50,
		y - 26,
		1
	], [
		x + 38,
		y - 30,
		.8
	]]) {
		ctx.fillStyle = OUT;
		ctx.fillRect(vx - 4.6 * vs, vy - 2, 9.2 * vs, 12 * vs);
		ctx.fillStyle = "#6a7782";
		ctx.fillRect(vx - 3.4 * vs, vy - 1, 6.8 * vs, 10.5 * vs);
		ctx.fillStyle = OUT;
		ctx.beginPath();
		ctx.ellipse(vx, vy - 3, 8 * vs, 4.6 * vs, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#8e9ba6";
		ctx.beginPath();
		ctx.ellipse(vx, vy - 3.4, 6.4 * vs, 3.4 * vs, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	const ax = x - 56;
	const ay = y - 22;
	ctx.strokeStyle = OUT;
	ctx.lineWidth = 3.4;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(ax, ay + 4);
	ctx.lineTo(ax, ay - 40);
	ctx.moveTo(ax - 8, ay - 28);
	ctx.lineTo(ax + 8, ay - 28);
	ctx.moveTo(ax - 5, ay - 18);
	ctx.lineTo(ax + 5, ay - 18);
	ctx.stroke();
	ctx.strokeStyle = "#a9b4be";
	ctx.lineWidth = 1.6;
	ctx.beginPath();
	ctx.moveTo(ax, ay + 4);
	ctx.lineTo(ax, ay - 40);
	ctx.moveTo(ax - 8, ay - 28);
	ctx.lineTo(ax + 8, ay - 28);
	ctx.moveTo(ax - 5, ay - 18);
	ctx.lineTo(ax + 5, ay - 18);
	ctx.stroke();
	const lx = x + 28;
	const ly = y + 33;
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.roundRect(lx - 4, ly - 6, 46, 13, 3);
	ctx.fill();
	ctx.fillStyle = "#2b333a";
	ctx.beginPath();
	ctx.roundRect(lx - 2.5, ly - 4.5, 43, 10, 2);
	ctx.fill();
	const sx = x + 62;
	const sy = y + 22;
	ctx.fillStyle = OUT;
	ctx.fillRect(sx - 1.2, sy - 2, 2.4, 14);
	ctx.beginPath();
	ctx.moveTo(sx, sy - 16);
	ctx.lineTo(sx + 10.5, sy + 1);
	ctx.lineTo(sx - 10.5, sy + 1);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#f2c230";
	ctx.beginPath();
	ctx.moveTo(sx, sy - 13);
	ctx.lineTo(sx + 8, sy - .4);
	ctx.lineTo(sx - 8, sy - .4);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = OUT;
	ctx.fillRect(sx - .9, sy - 9, 1.8, 5);
	ctx.beginPath();
	ctx.arc(sx, sy - 2.2, 1, 0, Math.PI * 2);
	ctx.fill();
	bag(ctx, x - 70, y + 32, 20, 11, -.3, 0);
	bag(ctx, x - 56, y + 40, 19, 10.5, .1, 1);
	bag(ctx, x + 78, y + 8, 19, 10.5, .4, 1);
}
/** Живая часть: шахта и створки, пар, огонёк мачты, лампы табло, кольцо отстройки, госпиталь. */
function bunkerDynamic(ctx, x, y, t, st) {
	const mx = x;
	const my = y - 6;
	const open = st.alive || st.build < 1 ? Math.max(st.rise, st.build < 1 ? .35 : 0) : 0;
	const shaftRx = 22 * (.55 + .45 * open);
	const shaftRy = 14 * (.55 + .45 * open);
	ctx.fillStyle = "#0b0e12";
	ctx.beginPath();
	ctx.ellipse(mx, my, shaftRx, shaftRy, 0, 0, Math.PI * 2);
	ctx.fill();
	if (open > .05) {
		ctx.strokeStyle = "rgba(120, 140, 160, 0.4)";
		ctx.lineWidth = 1;
		for (let i = 1; i <= 2; i++) {
			ctx.beginPath();
			ctx.ellipse(mx, my + i * 2, shaftRx - i * 5, shaftRy - i * 3.2, 0, 0, Math.PI * 2);
			ctx.stroke();
		}
	}
	const slide = 1 - open;
	ctx.fillStyle = "#66737e";
	ctx.strokeStyle = OUT;
	ctx.lineWidth = 1.4;
	for (const side of [-1, 1]) {
		const off = side * (shaftRx * (1 - slide) + .5);
		ctx.save();
		ctx.beginPath();
		ctx.ellipse(mx, my, 26, 16.5, 0, 0, Math.PI * 2);
		ctx.clip();
		ctx.beginPath();
		ctx.roundRect(mx + (side < 0 ? -30 : 0) + off, my - 18, 30, 36, 2);
		ctx.fill();
		ctx.stroke();
		ctx.restore();
	}
	if (st.owned && !st.alive && st.build < 1) {
		ctx.strokeStyle = "#ffb84a";
		ctx.lineWidth = 3;
		ctx.lineCap = "round";
		ctx.beginPath();
		ctx.ellipse(mx, my, 38, 25.5, 0, -Math.PI / 2, -Math.PI / 2 + st.build * Math.PI * 2);
		ctx.stroke();
	}
	for (let i = 0; i < 3; i++) {
		const p = (t * .4 + i / 3) % 1;
		ctx.fillStyle = `rgba(214, 222, 228, ${((1 - p) * .28).toFixed(3)})`;
		ctx.beginPath();
		ctx.arc(x + 50 + Math.sin(t * 1.5 + i) * 3 + p * 5, y - 32 - p * 26, 3 + p * 6, 0, Math.PI * 2);
		ctx.fill();
	}
	const ax = x - 56;
	const ay = y - 22;
	const blink = Math.sin(t * 3.2) > .2;
	ctx.fillStyle = blink ? "#ff4a3a" : "#6a2a24";
	ctx.beginPath();
	ctx.arc(ax, ay - 41, 2.6, 0, Math.PI * 2);
	ctx.fill();
	if (blink) {
		ctx.fillStyle = "rgba(255, 74, 58, 0.25)";
		ctx.beginPath();
		ctx.arc(ax, ay - 41, 7, 0, Math.PI * 2);
		ctx.fill();
	}
	const lx = x + 28;
	const ly = y + 33;
	ctx.fillStyle = st.alive ? "#58e07a" : st.owned && st.build < 1 ? Math.sin(t * 6) > 0 ? "#ffb84a" : "#6a4a1e" : "#e0584a";
	ctx.beginPath();
	ctx.arc(lx + 3, ly + .5, 3, 0, Math.PI * 2);
	ctx.fill();
	for (let i = 0; i < 6; i++) {
		ctx.fillStyle = st.alive && i < st.level ? "#ffd25a" : "#47525c";
		ctx.fillRect(lx + 10 + i * 5.2, ly - 2, 3.6, 5);
	}
	if (st.tending) {
		cot(ctx, x - 32, y + 56, t, false);
		cot(ctx, x + 32, y + 60, t, true);
	}
	if (st.leaving) {
		const dx = x - 48;
		const dy = y + 12;
		ctx.fillStyle = "#12161a";
		ctx.beginPath();
		ctx.roundRect(dx - 14, dy - 8, 30, 22, 3);
		ctx.fill();
		ctx.save();
		ctx.translate(dx + 14, dy - 6);
		ctx.rotate(.95);
		ctx.fillStyle = "#6a7680";
		ctx.fillRect(-3, 0, 9, 26);
		ctx.fillStyle = "#c9a24a";
		ctx.fillRect(1, 12, 4, 4);
		ctx.restore();
	}
}
var CACHE_L = 130;
var CACHE_T = 96;
var CACHE_W = 262;
var CACHE_H = 176;
var CACHE_S = 2;
var staticLayer = null;
var staticFailed = false;
function getStatic() {
	if (staticLayer || staticFailed) return staticLayer;
	if (typeof document === "undefined") {
		staticFailed = true;
		return null;
	}
	const cv = document.createElement("canvas");
	cv.width = CACHE_W * CACHE_S;
	cv.height = 352;
	const g = cv.getContext("2d");
	if (!g) {
		staticFailed = true;
		return null;
	}
	g.scale(CACHE_S, CACHE_S);
	bunkerStatic(g, CACHE_L, CACHE_T);
	staticLayer = cv;
	return cv;
}
/** Бункер снаружи: рисуется в слое земли, под героями и врагами. */
function paintBunker(ctx, x, y, t, st) {
	const layer = getStatic();
	if (layer) ctx.drawImage(layer, x - CACHE_L, y - CACHE_T, CACHE_W, CACHE_H);
	else bunkerStatic(ctx, x, y);
	bunkerDynamic(ctx, x, y, t, st);
}
/**
* Турель на люке. (x, y) — центр люка на земле, r — «радиус» из игры (10–21).
* rise — выезд из шахты, kick — отдача, shots — число стволов.
*/
function paintTurret(ctx, x, y, r, ang, level, shots, rise, kick, hurt, hpFrac, t) {
	const s = .8 + Math.min(1, r / 21) * .5;
	const out = rise < 1;
	ctx.save();
	if (out) {
		ctx.beginPath();
		ctx.rect(x - 90, y - 140, 180, 148);
		ctx.clip();
	}
	const cy = y + (1 - rise) * 26 * s;
	const lift = 15 * s;
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.ellipse(x, cy + 1, 19 * s, 11.5 * s, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#56626c";
	ctx.beginPath();
	ctx.ellipse(x, cy, 17 * s, 10 * s, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#7d8a95";
	ctx.beginPath();
	ctx.ellipse(x, cy - 1.2, 14 * s, 7.6 * s, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = OUT;
	ctx.fillRect(x - 8.2 * s, cy - lift, 16.4 * s, lift);
	ctx.fillStyle = "#5c6872";
	ctx.fillRect(x - 6.6 * s, cy - lift, 13.2 * s, lift);
	ctx.fillStyle = "#7b8893";
	ctx.fillRect(x - 6.6 * s, cy - lift, 4 * s, lift);
	const hx = x;
	const hy = cy - lift;
	const fx = Math.cos(ang);
	const fy = Math.sin(ang) * .78;
	const recoil = kick * 4 * s;
	const behind = fy < -.1;
	const barrels = () => {
		const n = Math.max(1, shots);
		for (let i = 0; i < n; i++) {
			const sp = (i - (n - 1) / 2) * 5.2 * s;
			const ox = -fy * sp;
			const oy = fx * sp * .78;
			const len = (r + 12) * s - recoil;
			const sx = hx + fx * 6 * s + ox;
			const sy = hy + fy * 6 * s + oy - 1;
			const ex = sx + fx * len;
			const ey = sy + fy * len;
			ctx.lineCap = "round";
			ctx.strokeStyle = OUT;
			ctx.lineWidth = 5.6 * s;
			ctx.beginPath();
			ctx.moveTo(sx, sy);
			ctx.lineTo(ex, ey);
			ctx.stroke();
			ctx.strokeStyle = "#8b98a3";
			ctx.lineWidth = 3.4 * s;
			ctx.beginPath();
			ctx.moveTo(sx, sy);
			ctx.lineTo(ex, ey);
			ctx.stroke();
			ctx.strokeStyle = "rgba(255,255,255,0.55)";
			ctx.lineWidth = 1;
			ctx.beginPath();
			ctx.moveTo(sx - fy * .8, sy - 1);
			ctx.lineTo(ex - fy * .8, ey - 1);
			ctx.stroke();
			ctx.strokeStyle = "#2c353d";
			ctx.lineWidth = 6.6 * s;
			ctx.beginPath();
			ctx.moveTo(ex - fx * 4.6, ey - fy * 4.6);
			ctx.lineTo(ex, ey);
			ctx.stroke();
			if (kick > .62) {
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				const fr = 7 + kick * 9;
				ctx.fillStyle = `rgba(255, 220, 130, ${(kick * .95).toFixed(3)})`;
				ctx.beginPath();
				for (let k = 0; k < 4; k++) {
					const a = ang + k * Math.PI / 2 + .4;
					ctx.moveTo(ex, ey);
					ctx.lineTo(ex + Math.cos(a - .22) * fr * .35, ey + Math.sin(a - .22) * fr * .28);
					ctx.lineTo(ex + Math.cos(a) * fr, ey + Math.sin(a) * fr * .8);
					ctx.lineTo(ex + Math.cos(a + .22) * fr * .35, ey + Math.sin(a + .22) * fr * .28);
					ctx.closePath();
				}
				ctx.fill();
				ctx.restore();
			}
		}
	};
	if (behind) barrels();
	ctx.fillStyle = OUT;
	ctx.beginPath();
	ctx.ellipse(hx, hy, 13.4 * s, 10.6 * s, 0, 0, Math.PI * 2);
	ctx.fill();
	const dome = ctx.createLinearGradient(0, hy - 10 * s, 0, hy + 10 * s);
	dome.addColorStop(0, "#a9b6c1");
	dome.addColorStop(.55, "#74828e");
	dome.addColorStop(1, "#4d5963");
	ctx.fillStyle = dome;
	ctx.beginPath();
	ctx.ellipse(hx, hy, 12 * s, 9.2 * s, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
	ctx.beginPath();
	ctx.ellipse(hx - 3.4 * s, hy - 3.6 * s, 5 * s, 2.6 * s, -.4, 0, Math.PI * 2);
	ctx.fill();
	const bands = Math.min(5, Math.max(1, level));
	ctx.fillStyle = "#ffc23a";
	for (let i = 0; i < bands; i++) ctx.fillRect(hx - 9 * s + i * 3.7 * s, hy + 4.6 * s, 2.4 * s, 2.2 * s);
	ctx.fillStyle = `rgba(255, 70, 60, ${(.55 + .45 * Math.max(0, Math.sin(t * 5))).toFixed(3)})`;
	ctx.beginPath();
	ctx.arc(hx + fx * 6 * s, hy + fy * 4.4 * s - 1.4 * s, 1.9 * s, 0, Math.PI * 2);
	ctx.fill();
	if (!behind) barrels();
	if (hurt > 0) {
		ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(.7, hurt * 3).toFixed(3)})`;
		ctx.beginPath();
		ctx.ellipse(hx, hy, 12 * s, 9.2 * s, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
	if (hpFrac < .995 && rise >= 1) {
		const bw = 30;
		const by = y - lift - 22 * s;
		ctx.fillStyle = "rgba(10, 14, 18, 0.75)";
		ctx.beginPath();
		ctx.roundRect(x - bw / 2 - 1.5, by - 1.5, 33, 7, 3);
		ctx.fill();
		ctx.fillStyle = hpFrac > .5 ? "#58e07a" : hpFrac > .25 ? "#ffb84a" : "#ff5a4a";
		ctx.beginPath();
		ctx.roundRect(x - bw / 2, by, Math.max(2, bw * hpFrac), 4, 2);
		ctx.fill();
	}
}
var SCENE_LEN = 7.5;
var FADE = .9;
function hash(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
var custom = null;
var customTried = 0;
var customOk = false;
function customImage() {
	if (typeof Image === "undefined") return null;
	if (customTried === 0) {
		customTried = 1;
		const img = new Image();
		img.onload = () => {
			if (img.naturalWidth > 8) customOk = true;
		};
		img.onerror = () => {
			if (customTried === 1) {
				customTried = 2;
				img.src = "/cinema.jpg";
			}
		};
		img.src = "/cinema.png";
		custom = img;
	}
	return customOk ? custom : null;
}
function sky(ctx, w, h, top, bottom) {
	const g = ctx.createLinearGradient(0, 0, 0, h);
	g.addColorStop(0, top);
	g.addColorStop(1, bottom);
	ctx.fillStyle = g;
	ctx.fillRect(0, 0, w, h);
}
function hills(ctx, w, h, base, amp, freq, phase, color) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.moveTo(0, h);
	for (let x = 0; x <= w; x += 8) {
		const y = h * base + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.3 + phase * 1.7) * amp * .35;
		ctx.lineTo(x, y);
	}
	ctx.lineTo(w, h);
	ctx.closePath();
	ctx.fill();
}
function cloud(ctx, x, y, s, color) {
	ctx.fillStyle = color;
	ctx.beginPath();
	ctx.ellipse(x, y, 34 * s, 13 * s, 0, 0, Math.PI * 2);
	ctx.ellipse(x - 20 * s, y + 3 * s, 20 * s, 10 * s, 0, 0, Math.PI * 2);
	ctx.ellipse(x + 22 * s, y + 3 * s, 22 * s, 10 * s, 0, 0, Math.PI * 2);
	ctx.ellipse(x + 2 * s, y - 9 * s, 20 * s, 12 * s, 0, 0, Math.PI * 2);
	ctx.fill();
}
function zombieSil(ctx, x, y, s, t, color, eye) {
	const step = Math.sin(t * 6);
	ctx.save();
	ctx.translate(x, y - Math.abs(step) * 2 * s);
	ctx.fillStyle = color;
	ctx.fillRect(-6 * s + step * 2 * s, 14 * s, 5 * s, 16 * s);
	ctx.fillRect(1 * s - step * 2 * s, 14 * s, 5 * s, 16 * s);
	ctx.beginPath();
	ctx.roundRect(-9 * s, -4 * s, 18 * s, 22 * s, 4 * s);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(0, -12 * s, 8 * s, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillRect(6 * s, -2 * s + step * s, 20 * s, 4 * s);
	ctx.fillRect(6 * s, 5 * s - step * s, 18 * s, 4 * s);
	ctx.fillStyle = eye;
	ctx.fillRect(1 * s, -14 * s, 2.4 * s, 2.4 * s);
	ctx.fillRect(4.6 * s, -14 * s, 2.4 * s, 2.4 * s);
	ctx.restore();
}
function heroSil(ctx, x, y, s, t) {
	const step = Math.sin(t * 9);
	ctx.save();
	ctx.translate(x, y - Math.abs(step) * 3 * s);
	ctx.fillStyle = "#1c2230";
	ctx.fillRect(-5 * s + step * 4 * s, 14 * s, 5 * s, 17 * s);
	ctx.fillRect(1 * s - step * 4 * s, 14 * s, 5 * s, 17 * s);
	ctx.fillStyle = "#d17a2c";
	ctx.beginPath();
	ctx.roundRect(-9 * s, -4 * s, 18 * s, 21 * s, 4 * s);
	ctx.fill();
	ctx.fillStyle = "#e8b58a";
	ctx.beginPath();
	ctx.arc(0, -12 * s, 7.5 * s, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#2b3550";
	ctx.beginPath();
	ctx.arc(0, -13 * s, 8 * s, Math.PI, Math.PI * 2);
	ctx.fill();
	ctx.fillRect(2 * s, -14 * s, 11 * s, 3 * s);
	ctx.fillStyle = "#2a2e36";
	ctx.fillRect(4 * s, 2 * s, 26 * s, 4 * s);
	ctx.fillStyle = "#ffd66a";
	if (Math.sin(t * 30) > .3) ctx.fillRect(30 * s, 2 * s, 6 * s, 4 * s);
	ctx.restore();
}
function scene0(ctx, w, h, t) {
	sky(ctx, w, h, "#68b8f2", "#e8f6ff");
	const sx = w * .78;
	const sy = h * .26;
	const halo = 1 + Math.sin(t * 2) * .05;
	ctx.fillStyle = "rgba(255, 244, 170, 0.35)";
	ctx.beginPath();
	ctx.arc(sx, sy, 62 * halo, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#fff0a0";
	ctx.beginPath();
	ctx.arc(sx, sy, 34, 0, Math.PI * 2);
	ctx.fill();
	for (let i = 0; i < 3; i++) cloud(ctx, (t * (9 + i * 4) + i * w * .42) % (w + 160) - 80, h * (.16 + i * .1), .9 + i * .25, "rgba(255,255,255,0.92)");
	hills(ctx, w, h, .55, 16, .012, .8, "#7fb86a");
	hills(ctx, w, h, .68, 20, .009, 2.4, "#5aa04a");
	hills(ctx, w, h, .82, 14, .015, 4.1, "#3f8a3c");
	for (let i = 0; i < 9; i++) {
		const x = (i + .4 + hash(i) * .4) * (w / 9);
		const y = h * .7 + Math.sin(x * .009 + 2.4) * 20 + 8;
		ctx.fillStyle = "#6a4a2a";
		ctx.fillRect(x - 2, y - 2, 4, 14);
		ctx.fillStyle = i % 2 ? "#2f7a34" : "#3f9040";
		ctx.beginPath();
		ctx.arc(x, y - 8 + Math.sin(t * 2 + i) * .8, 11, 0, Math.PI * 2);
		ctx.fill();
	}
	for (let i = 0; i < 3; i++) {
		const bx = (t * 26 + i * 90) % (w + 60) - 30;
		const by = h * .3 + Math.sin(t * 1.5 + i) * 10 + i * 14;
		const flap = Math.sin(t * 9 + i) * 4;
		ctx.strokeStyle = "#2a3a4a";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(bx - 9, by - flap);
		ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
		ctx.quadraticCurveTo(bx + 4, by - 5, bx + 9, by - flap);
		ctx.stroke();
	}
	for (let i = 0; i < 22; i++) {
		const fx = hash(i + 3) * w;
		const fy = h * (.86 + hash(i + 9) * .13);
		ctx.fillStyle = [
			"#fff6fa",
			"#ffc2d8",
			"#ffe27a"
		][i % 3];
		ctx.beginPath();
		ctx.arc(fx + Math.sin(t * 2 + i) * 1.2, fy, 2.6, 0, Math.PI * 2);
		ctx.fill();
	}
}
function scene1(ctx, w, h, t) {
	sky(ctx, w, h, "#080e24", "#2a3562");
	for (let i = 0; i < 70; i++) {
		ctx.fillStyle = `rgba(255, 252, 220, ${(.45 + .55 * Math.abs(Math.sin(t * (.8 + hash(i + 40)) + i))) * .9})`;
		ctx.fillRect(hash(i) * w, hash(i + 7) * h * .6, 1.6 + (i % 5 === 0 ? 1 : 0), 1.6);
	}
	const mx = w * .22;
	const my = h * .27;
	ctx.fillStyle = "rgba(230, 240, 255, 0.18)";
	ctx.beginPath();
	ctx.arc(mx, my, 62, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#f2f2dc";
	ctx.beginPath();
	ctx.arc(mx, my, 36, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(170, 170, 150, 0.45)";
	ctx.beginPath();
	ctx.arc(mx - 10, my - 8, 7, 0, Math.PI * 2);
	ctx.arc(mx + 12, my + 8, 5, 0, Math.PI * 2);
	ctx.arc(mx + 4, my - 16, 4, 0, Math.PI * 2);
	ctx.fill();
	hills(ctx, w, h, .64, 18, .011, 1.2, "#161d3a");
	hills(ctx, w, h, .78, 14, .014, 3.6, "#0d1226");
	for (let i = 0; i < 7; i++) {
		const x = w * (.08 + i * .14) + hash(i + 11) * 20;
		const y = h * .72 + hash(i + 21) * 18;
		ctx.fillStyle = "#1a1f3c";
		ctx.fillRect(x - 2, y - 18, 4, 20);
		ctx.fillRect(x - 8, y - 13, 16, 4);
	}
	for (let i = 0; i < 4; i++) zombieSil(ctx, (t * (14 + i * 5) + i * w * .31) % (w + 120) - 60, h * (.7 + i % 2 * .06), 1.15 + i % 2 * .2, t + i, "#0a0e1c", "#8aff6a");
	for (let i = 0; i < 3; i++) {
		const fx = (t * (6 + i * 3) + i * 200) % (w + 240) - 120;
		ctx.fillStyle = "rgba(190, 205, 235, 0.07)";
		ctx.beginPath();
		ctx.ellipse(fx, h * (.8 + i * .05), 150, 18, 0, 0, Math.PI * 2);
		ctx.fill();
	}
}
function scene2(ctx, w, h, t) {
	sky(ctx, w, h, "#f26a3a", "#ffd88a");
	const sx = w * .5;
	const sy = h * .5;
	ctx.fillStyle = "rgba(255, 236, 160, 0.4)";
	ctx.beginPath();
	ctx.arc(sx, sy, 92, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#fff4c0";
	ctx.beginPath();
	ctx.arc(sx, sy, 56, 0, Math.PI * 2);
	ctx.fill();
	hills(ctx, w, h, .66, 20, .008, .4, "#c9833c");
	hills(ctx, w, h, .8, 16, .011, 2.9, "#a8662c");
	for (let i = 0; i < 4; i++) {
		const x = w * (.12 + i * .27) + hash(i + 5) * 24;
		const y = h * .78 + hash(i + 15) * 10;
		ctx.fillStyle = "#3a6a2a";
		ctx.fillRect(x - 4, y - 36, 8, 38);
		ctx.fillRect(x - 15, y - 26, 6, 14);
		ctx.fillRect(x - 15, y - 28, 14, 5);
		ctx.fillRect(x + 9, y - 22, 6, 12);
		ctx.fillRect(x + 1, y - 24, 14, 5);
	}
	const run = t * 60 % (w + 260);
	const gy = h * .74;
	heroSil(ctx, run - 40, gy, 1.5, t);
	for (let i = 0; i < 3; i++) zombieSil(ctx, run - 130 - i * 46, gy + i % 2 * 6, 1.4, t + i * .7, "#2a1a14", "#ff6a3a");
	for (let i = 0; i < 6; i++) {
		const p = (t * 1.4 + i * .17) % 1;
		ctx.fillStyle = `rgba(230, 190, 120, ${(1 - p) * .35})`;
		ctx.beginPath();
		ctx.arc(run - 60 - p * 60 - i * 6, gy + 24 - p * 10, 4 + p * 10, 0, Math.PI * 2);
		ctx.fill();
	}
}
function scene3(ctx, w, h, t) {
	ctx.fillStyle = "#0b0a12";
	ctx.fillRect(0, 0, w, h);
	const g = ctx.createRadialGradient(w / 2, h * .1, 10, w / 2, h * .55, w * .55);
	g.addColorStop(0, "rgba(255, 240, 190, 0.55)");
	g.addColorStop(1, "rgba(255, 240, 190, 0)");
	ctx.fillStyle = g;
	ctx.beginPath();
	ctx.moveTo(w / 2 - 20, 0);
	ctx.lineTo(w / 2 + 20, 0);
	ctx.lineTo(w * .9, h);
	ctx.lineTo(w * .1, h);
	ctx.closePath();
	ctx.fill();
	for (const yy of [h * .05, h * .87]) {
		ctx.fillStyle = "#15131c";
		ctx.fillRect(0, yy, w, h * .08);
		ctx.fillStyle = "#d8d2b8";
		for (let i = -1; i < w / 22 + 1; i++) {
			const px = i * 22 - t * 40 % 22;
			ctx.beginPath();
			ctx.roundRect(px, yy + h * .02, 12, h * .04, 2);
			ctx.fill();
		}
	}
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	const pulse = 1 + Math.sin(t * 3) * .02;
	ctx.save();
	ctx.translate(w / 2, h * .42);
	ctx.scale(pulse, pulse);
	ctx.font = `900 ${Math.round(h * .2)}px system-ui, sans-serif`;
	ctx.lineWidth = 6;
	ctx.strokeStyle = "#5a1a14";
	ctx.strokeText("ЗОМБИ-КИНО", 0, 0);
	ctx.fillStyle = "#ffd25a";
	ctx.fillText("ЗОМБИ-КИНО", 0, 0);
	ctx.restore();
	ctx.font = `700 ${Math.round(h * .07)}px system-ui, sans-serif`;
	ctx.fillStyle = Math.sin(t * 5) > -.2 ? "#f4efd8" : "#7a7668";
	ctx.fillText("СЕАНС НАЧИНАЕТСЯ", w / 2, h * .63);
	ctx.textAlign = "start";
	ctx.textBaseline = "alphabetic";
}
var SCENES = [
	scene0,
	scene1,
	scene2,
	scene3
];
/** Рисует картинку фильма в прямоугольник (x, y, w, h). */
function paintCinemaPicture(ctx, x, y, w, h, now, burning) {
	ctx.save();
	ctx.beginPath();
	ctx.rect(x, y, w, h);
	ctx.clip();
	ctx.translate(x, y);
	const img = burning ? null : customImage();
	if (img) {
		const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
		const iw = img.naturalWidth * k;
		const ih = img.naturalHeight * k;
		ctx.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
	} else if (burning) {
		const g = ctx.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, "#1c0d08");
		g.addColorStop(1, "#7a2e12");
		ctx.fillStyle = g;
		ctx.fillRect(0, 0, w, h);
		ctx.fillStyle = "#0a0504";
		for (let i = 0; i < 9; i++) {
			ctx.beginPath();
			ctx.ellipse(hash(i + 60) * w, hash(i + 70) * h, 16 + hash(i + 80) * 38, 10 + hash(i + 90) * 26, hash(i) * 3, 0, Math.PI * 2);
			ctx.fill();
		}
	} else {
		const phase = now / SCENE_LEN % SCENES.length;
		const idx = Math.floor(phase);
		const local = (phase - idx) * SCENE_LEN;
		ctx.save();
		SCENES[idx](ctx, w, h, now);
		ctx.restore();
		if (local > 6.6) {
			ctx.save();
			ctx.globalAlpha = (local - 6.6) / FADE;
			SCENES[(idx + 1) % SCENES.length](ctx, w, h, now);
			ctx.restore();
		}
	}
	if (!burning) {
		const fr = Math.floor(now * 24);
		ctx.fillStyle = "rgba(255, 255, 255, 0.16)";
		for (let i = 0; i < 26; i++) ctx.fillRect(hash(fr * 31 + i) * w, hash(fr * 17 + i + 5) * h, 1.6, 1.6);
		if (hash(fr * 3.7) > .86) {
			ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
			ctx.fillRect(hash(fr) * w, 0, 1.2, h);
		}
		ctx.fillStyle = `rgba(0, 0, 0, ${.03 + (Math.sin(now * 47) + 1) * .025})`;
		ctx.fillRect(0, 0, w, h);
	}
	const v = ctx.createRadialGradient(w / 2, h / 2, h * .35, w / 2, h / 2, w * .62);
	v.addColorStop(0, "rgba(0,0,0,0)");
	v.addColorStop(1, "rgba(0,0,0,0.42)");
	ctx.fillStyle = v;
	ctx.fillRect(0, 0, w, h);
	ctx.fillStyle = "rgba(255, 255, 255, 0.07)";
	ctx.beginPath();
	ctx.moveTo(0, 0);
	ctx.lineTo(w * .34, 0);
	ctx.lineTo(w * .1, h);
	ctx.lineTo(0, h);
	ctx.closePath();
	ctx.fill();
	ctx.restore();
}
function glow(ctx, x, y, r, fill, a) {
	ctx.globalAlpha = a;
	ctx.fillStyle = fill;
	ctx.beginPath();
	ctx.arc(x, y, r, 0, Math.PI * 2);
	ctx.fill();
	ctx.globalAlpha = 1;
}
function shadow(ctx, x, y, rx, ry) {
	ctx.fillStyle = "rgba(28, 24, 12, 0.38)";
	ctx.beginPath();
	ctx.ellipse(x, y + 8, rx, ry, 0, 0, Math.PI * 2);
	ctx.fill();
}
var bakedGround = /* @__PURE__ */ new Map();
function paintGrass(g, w, h, kind) {
	const desert = kind === "desert";
	const meadow = kind === "meadow";
	const base = desert ? "#c4a15c" : meadow ? "#4f8a38" : "#5a8a3a";
	const dark = desert ? "#b48b45" : meadow ? "#3f7630" : "#4a7832";
	const lite = desert ? "#d2b56e" : meadow ? "#6ea24a" : "#6d9a48";
	g.fillStyle = base;
	g.fillRect(0, 0, w, h);
	g.lineCap = "round";
	g.lineWidth = 1.3;
	const step = 4;
	for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
		const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1;
		const jx = n * 5 % 1 * 3 - 1.5;
		const jy = n * 7 % 1 * 3 - 1.5;
		const hgt = 3.5 + n * 3;
		g.globalAlpha = .45;
		g.strokeStyle = n > .72 ? lite : dark;
		g.beginPath();
		g.moveTo(x + jx, y + jy + 1);
		g.lineTo(x + jx + (n - .5) * 1.2, y + jy - hgt);
		g.stroke();
	}
	g.globalAlpha = 1;
}
function groundTile(kind) {
	const key = `paint:${kind}`;
	const cached = bakedGround.get(key);
	if (cached) return cached;
	const c = document.createElement("canvas");
	c.width = 320;
	c.height = 320;
	const g = c.getContext("2d");
	if (!g) return null;
	paintGrass(g, 320, 320, kind);
	bakedGround.set(key, c);
	return c;
}
function drawPonds(ctx, sim) {
	const now = performance.now() / 1e3;
	for (const p of sim.ponds) {
		if (!nearView(sim, p.x, p.y)) continue;
		ctx.save();
		ctx.translate(p.x, p.y);
		ctx.rotate(p.rot);
		const bank = pondPath(p.rx + 18, p.ry + 14);
		ctx.fillStyle = "#6d8a46";
		ctx.fill(bank);
		ctx.fillStyle = "#8f7348";
		ctx.fill(pondPath(p.rx + 8, p.ry + 6));
		const water = pondPath(p.rx, p.ry);
		const deep = ctx.createRadialGradient(-p.rx * .15, -p.ry * .1, p.rx * .1, 0, 0, p.rx);
		deep.addColorStop(0, "#0e4c58");
		deep.addColorStop(.55, "#1a7c86");
		deep.addColorStop(1, "#7ec8b0");
		ctx.fillStyle = deep;
		ctx.fill(water);
		ctx.save();
		ctx.clip(water);
		ctx.strokeStyle = "rgba(220, 245, 240, 0.28)";
		ctx.lineWidth = 1.5;
		for (let i = 0; i < 3; i++) {
			const k = (now * .15 + i * .33) % 1;
			ctx.beginPath();
			ctx.ellipse(-10, -6, p.rx * (.25 + k * .6), p.ry * (.18 + k * .5), -.3, 0, Math.PI * 2);
			ctx.stroke();
		}
		ctx.fillStyle = "rgba(255,255,255,0.22)";
		ctx.beginPath();
		ctx.ellipse(-p.rx * .32, -p.ry * .28, p.rx * .28, p.ry * .1, -.6, 0, Math.PI * 2);
		ctx.fill();
		ctx.restore();
		const pads = [
			[
				p.rx * .28,
				p.ry * .12,
				16,
				.4
			],
			[
				-p.rx * .05,
				p.ry * .28,
				12,
				-.2
			],
			[
				p.rx * .42,
				-p.ry * .05,
				10,
				.8
			]
		];
		for (const [px, py, pr, rot] of pads) {
			ctx.save();
			ctx.translate(px, py);
			ctx.rotate(rot);
			ctx.fillStyle = "#2f8a42";
			ctx.beginPath();
			ctx.ellipse(0, 0, pr, pr * .72, 0, .35, Math.PI * 2 - .15);
			ctx.fill();
			ctx.fillStyle = "#67b85a";
			ctx.beginPath();
			ctx.ellipse(-pr * .2, -pr * .15, pr * .35, pr * .18, -.5, 0, Math.PI * 2);
			ctx.fill();
			ctx.restore();
		}
		ctx.fillStyle = "#7d756c";
		const stones = [
			[
				-p.rx * .7,
				p.ry * .55,
				11,
				7
			],
			[
				p.rx * .15,
				p.ry * .82,
				8,
				5
			],
			[
				p.rx * .78,
				p.ry * .15,
				13,
				8
			],
			[
				-p.rx * .85,
				-p.ry * .1,
				9,
				6
			]
		];
		for (const [sx, sy, sw, sh] of stones) {
			ctx.beginPath();
			ctx.ellipse(sx, sy, sw, sh, .4, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.25)";
			ctx.beginPath();
			ctx.ellipse(sx - 2, sy - 2, sw * .35, sh * .3, 0, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#7d756c";
		}
		ctx.restore();
		ctx.strokeStyle = "#245c30";
		ctx.lineWidth = 1.7;
		ctx.lineCap = "round";
		for (let i = 0; i < 11; i++) {
			const a = 1.7 + (i - 5) * .16;
			const wob = 1 + i % 3 * .04;
			const bx = p.x + Math.cos(p.rot) * Math.cos(a) * p.rx * wob - Math.sin(p.rot) * Math.sin(a) * p.ry * wob;
			const by = p.y + Math.sin(p.rot) * Math.cos(a) * p.rx * wob + Math.cos(p.rot) * Math.sin(a) * p.ry * wob;
			const sway = Math.sin(now * 1.3 + i * .7) * 2.4;
			const h = 16 + i % 4 * 4;
			ctx.strokeStyle = i % 2 ? "#1f6a34" : "#3d8a48";
			ctx.beginPath();
			ctx.moveTo(bx, by);
			ctx.quadraticCurveTo(bx + sway * .45, by - h * .55, bx + sway, by - h);
			ctx.stroke();
		}
	}
}
function pondPath(rx, ry) {
	const path = new Path2D();
	const n = 22;
	for (let i = 0; i <= n; i++) {
		const a = i / n * Math.PI * 2;
		const wob = 1 + Math.sin(a * 3) * .07 + Math.cos(a * 5) * .04;
		const x = Math.cos(a) * rx * wob;
		const y = Math.sin(a) * ry * wob;
		if (i === 0) path.moveTo(x, y);
		else path.lineTo(x, y);
	}
	path.closePath();
	return path;
}
function drawScenery(ctx, sim) {
	const now = performance.now() / 1e3;
	for (const bit of sim.scenery) {
		if (!bit.alive || !nearView(sim, bit.x, bit.y)) continue;
		const sway = Math.sin(now * 1.7 + bit.x * .02) * (bit.burn > 0 ? 2.6 : 1.15);
		const jolt = bit.hit > 0 ? Math.sin(bit.hit * 70) * 3.2 : 0;
		const x = bit.x + jolt + sway * .35;
		const y = bit.y;
		const s = bit.s;
		if (bit.k === 0 || bit.k === 1) paintBush(ctx, bit.x + jolt * .4, y, s, now, {
			burn: bit.burn > 0,
			hit: bit.hit,
			seed: bit.x * .13 + bit.y * .07,
			blossom: bit.k === 1
		});
		else if (bit.k === 2 || bit.k === 3) {
			shadow(ctx, x, y + 4, 12 * s, 4);
			ctx.fillStyle = "#8d8a84";
			ctx.beginPath();
			ctx.ellipse(x, y, 14 * s, 9 * s, .3, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#b7b4ac";
			ctx.beginPath();
			ctx.ellipse(x - 3 * s, y - 3 * s, 7 * s, 4 * s, -.4, 0, Math.PI * 2);
			ctx.fill();
		} else if (bit.k === 4) paintFlowers(ctx, bit.x, y, s, now, bit.burn > 0);
		else if (bit.k === 8) {
			shadow(ctx, x, y + 4, 28, 6);
			ctx.fillStyle = bit.burn > 0 ? "#5a3218" : "#3a2c20";
			ctx.fillRect(x - 46, y - 4, 92, 9);
			ctx.fillStyle = "#241c16";
			ctx.fillRect(x - 44, y + 4, 5, 7);
			ctx.fillRect(x + 39, y + 4, 5, 7);
		} else if (bit.k === 7) drawCinema(ctx, x, y, bit.burn > 0, now);
		else if (bit.k === 5) {
			const flick = Math.sin(now * 14 + bit.x);
			shadow(ctx, x, y + 8, 10, 4);
			ctx.fillStyle = "#6d675f";
			ctx.fillRect(x - 5, y - 16, 10, 22);
			ctx.fillStyle = "#4e4942";
			ctx.fillRect(x - 7, y + 4, 14, 5);
			drawFire(ctx, x, y - 18, 1, flick);
		} else {
			ctx.save();
			ctx.translate(jolt, 0);
			ctx.fillStyle = bit.burn > 0 ? "#5a3218" : "#6a5336";
			ctx.fillRect(x - 22 * s, y - 3, 44 * s, 5);
			ctx.fillRect(x - 22 * s, y + 6, 44 * s, 4);
			ctx.fillStyle = "#4a3824";
			ctx.fillRect(x - 18 * s, y - 8, 4, 20);
			ctx.fillRect(x + 14 * s, y - 8, 4, 20);
			ctx.restore();
		}
		if (bit.burn > 0 && bit.k !== 5 && bit.k !== 7) drawFire(ctx, x, y - 10 * s, s, Math.sin(now * 16 + bit.y));
	}
}
function drawCinema(ctx, x, y, burning, now) {
	shadow(ctx, x, y + 20, 330, 90);
	ctx.fillStyle = "rgba(92, 78, 48, 0.3)";
	ctx.beginPath();
	ctx.ellipse(x, y + 20, 350, 200, 0, 0, Math.PI * 2);
	ctx.fill();
	const wood = burning ? "#4a3018" : "#4e3a28";
	const woodLite = burning ? "#5a3a20" : "#6a5038";
	ctx.fillStyle = wood;
	ctx.fillRect(x - 282, y - 372, 24, 342);
	ctx.fillRect(x + 258, y - 372, 24, 342);
	ctx.fillRect(x - 288, y - 388, 576, 26);
	ctx.fillRect(x - 282, y - 58, 564, 22);
	ctx.fillStyle = woodLite;
	ctx.fillRect(x - 282, y - 372, 5, 342);
	ctx.fillRect(x + 258, y - 372, 5, 342);
	ctx.fillRect(x - 288, y - 388, 576, 5);
	ctx.strokeStyle = wood;
	ctx.lineWidth = 12;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(x - 270, y - 36);
	ctx.lineTo(x - 300, y + 10);
	ctx.moveTo(x + 270, y - 36);
	ctx.lineTo(x + 300, y + 10);
	ctx.stroke();
	const pw = 520;
	const ph = 292;
	const px = x - pw / 2;
	const py = y - 58 - ph + 8;
	ctx.fillStyle = burning ? "#2a140c" : "#0a0d14";
	ctx.fillRect(px - 8, py - 8, 536, 308);
	paintCinemaPicture(ctx, px, py, pw, ph, now, burning);
	if (burning) for (let i = 0; i < 6; i++) drawFire(ctx, px + 40 + i * 88, py + ph - 10 - i % 2 * 14, 1.6, Math.sin(now * 14 + i));
	else {
		const gl = ctx.createLinearGradient(0, y - 30, 0, y + 150);
		gl.addColorStop(0, "rgba(255, 236, 170, 0.16)");
		gl.addColorStop(1, "rgba(255, 236, 170, 0)");
		ctx.fillStyle = gl;
		ctx.beginPath();
		ctx.moveTo(px, y - 30);
		ctx.lineTo(px + pw, y - 30);
		ctx.lineTo(px + pw + 70, y + 150);
		ctx.lineTo(px - 70, y + 150);
		ctx.closePath();
		ctx.fill();
	}
	ctx.fillStyle = "#3a2c20";
	for (let row = 0; row < 4; row++) {
		const by = y + 24 + row * 28;
		ctx.fillRect(x - 120, by, 96, 10);
		ctx.fillRect(x + 24, by, 96, 10);
	}
	ctx.fillStyle = "#2a221c";
	ctx.fillRect(x - 22, y - 18, 44, 22);
	ctx.fillStyle = "rgba(255, 226, 150, 0.1)";
	ctx.beginPath();
	ctx.moveTo(x - 18, y - 18);
	ctx.lineTo(x - 200, y - 54);
	ctx.lineTo(x + 200, y - 54);
	ctx.lineTo(x + 18, y - 18);
	ctx.fill();
}
function drawFire(ctx, x, y, s, flick) {
	ctx.save();
	ctx.globalCompositeOperation = "lighter";
	ctx.fillStyle = "rgba(255, 120, 30, 0.28)";
	ctx.beginPath();
	ctx.arc(x, y, 22 * s, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = flick > 0 ? "rgba(255, 170, 50, 0.9)" : "rgba(255, 90, 20, 0.9)";
	ctx.beginPath();
	ctx.moveTo(x - 5 * s, y + 6 * s);
	ctx.quadraticCurveTo(x - 7 * s, y - 8 * s, x, y - 16 * s - flick * 3);
	ctx.quadraticCurveTo(x + 7 * s, y - 8 * s, x + 5 * s, y + 6 * s);
	ctx.fill();
	ctx.fillStyle = "rgba(255, 236, 170, 0.95)";
	ctx.beginPath();
	ctx.arc(x, y - 2 * s, 3 * s, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function paintTiles(ctx, kind, x0, y0, x1, y1, tile) {
	const baked = groundTile(kind);
	if (!baked) {
		ctx.fillStyle = kind === "desert" ? "#c6a15a" : kind === "meadow" ? "#2d6a34" : BIOME_GROUND.day;
		ctx.fillRect(x0, y0, x1 - x0 + tile, y1 - y0 + tile);
		return;
	}
	for (let x = x0; x < x1; x += tile) for (let y = y0; y < y1; y += tile) ctx.drawImage(baked, x, y, tile + 1, tile + 1);
}
function edgeRad(r, a) {
	return r * arenaShape(a) + Math.sin(a * 31 + .7) * 2.5 + Math.sin(a * 53) * 1.5;
}
function traceEdge(ctx, r) {
	const n = 260;
	for (let i = 0; i <= n; i++) {
		const a = i / n * Math.PI * 2;
		const rr = edgeRad(r, a);
		if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
		else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
	}
	ctx.closePath();
}
function hash1(i) {
	const n = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
	return n - Math.floor(n);
}
function drawRim(ctx, sim, r, t) {
	ctx.save();
	ctx.beginPath();
	ctx.rect(-4200, -4200, 8400, 8400);
	traceEdge(ctx, r);
	ctx.fillStyle = "rgba(22, 28, 14, 0.55)";
	ctx.fill("evenodd");
	ctx.lineJoin = "round";
	for (const [w, al] of [
		[64, .06],
		[38, .08],
		[20, .1]
	]) {
		ctx.beginPath();
		traceEdge(ctx, r);
		ctx.strokeStyle = `rgba(30, 40, 16, ${al})`;
		ctx.lineWidth = w;
		ctx.stroke();
	}
	ctx.beginPath();
	traceEdge(ctx, r);
	ctx.strokeStyle = "rgba(58, 44, 26, 0.9)";
	ctx.lineWidth = 12;
	ctx.stroke();
	ctx.strokeStyle = "rgba(150, 122, 74, 0.8)";
	ctx.lineWidth = 3;
	ctx.stroke();
	for (let i = 0; i < 170; i++) {
		const a = hash1(i) * Math.PI * 2;
		const rr = edgeRad(r, a) - 4 - hash1(i + 400) * 46;
		const x = Math.cos(a) * rr;
		const y = Math.sin(a) * rr;
		if (!nearView(sim, x, y)) continue;
		paintTuft(ctx, x, y + 3, i * 1.7, t, sim.ground);
	}
	const n = 150;
	for (let i = 0; i < n; i++) {
		const a = (i + hash1(i) * .8) / n * Math.PI * 2;
		const kind = hash1(i + 50);
		const out = kind < .58 ? hash1(i + 70) * 12 - 4 : kind < .9 ? 14 + hash1(i + 70) * 26 : 26 + hash1(i + 70) * 40;
		const rr = edgeRad(r, a) + out;
		const x = Math.cos(a) * rr;
		const y = Math.sin(a) * rr;
		if (!nearView(sim, x, y)) continue;
		const sz = .7 + hash1(i + 90) * .9;
		if (kind < .58) {
			shadow(ctx, x, y + 5, 15 * sz, 5 * sz);
			ctx.fillStyle = i % 2 ? "#6e6860" : "#4a453e";
			ctx.beginPath();
			ctx.ellipse(x, y, (14 + i % 3 * 5) * sz, 10 * sz, a + 1.2, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "rgba(255,255,255,0.18)";
			ctx.beginPath();
			ctx.ellipse(x - 3, y - 3, 6 * sz, 3 * sz, a + 1.2, 0, Math.PI * 2);
			ctx.fill();
		} else if (kind < .9) paintBush(ctx, x, y, sz * 1.05, t, {
			seed: i * 3.7,
			blossom: i % 5 === 0
		});
		else paintTree(ctx, x, y, 26 * sz, t, { seed: i * 2.9 });
	}
	ctx.restore();
}
function drawField(ctx, sim, cam, w, h, zoom, dpr = 1) {
	const tile = 320;
	const nowS = performance.now() / 1e3;
	const vw = w / zoom + tile * 2;
	const vh = h / zoom + tile * 2;
	const x0 = Math.floor((cam.x - vw / 2) / tile) * tile;
	const y0 = Math.floor((cam.y - vh / 2) / tile) * tile;
	const x1 = cam.x + vw / 2;
	const y1 = cam.y + vh / 2;
	if (sim.street && sim.city) {
		const halfW = w / zoom / 2;
		const halfH = h / zoom / 2;
		const fl = cam.x - halfW - 40;
		const ft = cam.y - halfH - 40;
		const fr = cam.x + halfW + 40;
		const fb = cam.y + halfH + 70;
		paintCityGround(ctx, sim.city, fl, ft, fr, fb, 1, zoom * dpr);
		paintCityProps(ctx, sim.city, fl - 80, ft - 120, fr + 80, fb + 80, nowS, (p) => p.role === "getaway" || p.covers.length === 0 || p.covers.some((ci) => sim.covers[ci]?.alive));
		const city = sim.city;
		ctx.save();
		ctx.beginPath();
		ctx.rect(fl - 500, ft - 500, fr - fl + 1e3, fb - ft + 1e3);
		ctx.rect(-city.hw, -city.hh, city.hw * 2, city.hh * 2);
		ctx.fillStyle = "#17191c";
		ctx.fill("evenodd");
		ctx.restore();
		paintCityRim(ctx, city, fl - 400, ft - 500, fr + 400, fb + 500, sim.light, nowS);
		paintCityWalls(ctx, city, fl - 200, ft - 200, fr + 200, fb + 200, nowS);
		return;
	}
	if (sim.tunnel) {
		drawTunnel(ctx, sim.fixT, sim.bunkerWait, nowS);
		return;
	}
	if (sim.indoors) {
		const halfW = w / zoom / 2;
		const halfH = h / zoom / 2;
		drawBunkerInside(ctx, {
			l: BUNKER_L,
			r: 520,
			t: BUNKER_T,
			b: 620
		}, sim.fixT, sim.bunkerWait, nowS, {
			x0: cam.x - halfW - 80,
			y0: cam.y - halfH - 80,
			x1: cam.x + halfW + 80,
			y1: cam.y + halfH + 80
		}, {
			ration: sim.ration,
			crate: sim.crate,
			gunL: sim.gunL,
			gunR: sim.gunR
		});
		return;
	}
	if (sim.groundMix < .98) {
		paintTiles(ctx, sim.groundFrom, x0, y0, x1, y1, tile);
		ctx.save();
		ctx.globalAlpha = sim.groundMix;
		paintTiles(ctx, sim.ground, x0, y0, x1, y1, tile);
		ctx.restore();
	} else paintTiles(ctx, sim.ground, x0, y0, x1, y1, tile);
	drawPonds(ctx, sim);
	const rimR = ARENA * sim.zoneR;
	const pondTrig = sim.ponds.map((p) => ({
		p,
		c: Math.cos(-p.rot),
		sn: Math.sin(-p.rot)
	}));
	const blocked = (gx, gy) => {
		if (Math.hypot(gx, gy) > edgeRad(rimR, Math.atan2(gy, gx)) - 10) return true;
		for (const { p, c, sn } of pondTrig) {
			const dx = gx - p.x;
			const dy = gy - p.y;
			const lx = (dx * c - dy * sn) / (p.rx + 26);
			const ly = (dx * sn + dy * c) / (p.ry + 22);
			if (lx * lx + ly * ly < 1) return true;
		}
		return false;
	};
	const halfW = w / zoom / 2;
	const halfH = h / zoom / 2;
	const fl = cam.x - halfW - 30;
	const ft = cam.y - halfH - 30;
	const fr = cam.x + halfW + 30;
	const fb = cam.y + halfH + 50;
	paintDirt(ctx, sim.ground, fl, ft, fr, fb, blocked);
	ctx.save();
	const dry = new Path2D();
	dry.rect(fl - 40, ft - 40, fr - fl + 80, fb - ft + 80);
	for (const p of sim.ponds) dry.ellipse(p.x, p.y, p.rx + 6, p.ry + 6, p.rot, 0, Math.PI * 2);
	ctx.clip(dry, "evenodd");
	paintRelief(ctx, fl, ft, fr, fb);
	ctx.restore();
	paintLiveGrass(ctx, sim.ground, nowS, fl, ft, fr, fb, blocked);
	if (nearView(sim, 0, 0)) {
		const live = sim.turrets.find((tu) => tu.alive);
		const own = sim.weapons.find((wp) => wp.id === "turret");
		paintBunker(ctx, 0, 0, nowS, {
			alive: !!live,
			rise: live ? live.rise : 0,
			build: sim.turretRespawn > 0 ? 1 - sim.turretRespawn / 16 : 1,
			owned: !!own,
			level: live ? live.level : own ? own.level : 0,
			tending: sim.stageN > 6,
			leaving: sim.exitWalk > 0 || sim.arrival?.stage === "door"
		});
	}
	drawScenery(ctx, sim);
	drawRim(ctx, sim, ARENA * sim.zoneR, nowS);
	if (sim.zoneR < .995) {
		const r = ARENA * sim.zoneR;
		ctx.save();
		ctx.beginPath();
		ctx.rect(-4200, -4200, 8400, 8400);
		traceEdge(ctx, r);
		ctx.fillStyle = "rgba(168, 32, 22, 0.34)";
		ctx.fill("evenodd");
		ctx.restore();
	}
}
var art = {
	player: null,
	idle: null,
	shoot: null,
	hurt: null,
	run: null,
	walk8: null,
	bullet: null,
	grass: null,
	muzzle: null,
	coin: null,
	sack: null,
	death: null,
	dodge: null
};
function load(src) {
	return new Promise((resolve) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = () => resolve(img);
		img.src = src;
	});
}
var pending = null;
function loadArt() {
	if (typeof window === "undefined" || typeof Image === "undefined") return Promise.resolve();
	if (pending) return pending;
	pending = (async () => {
		const [grass, coin, sack, bullet] = await Promise.all([
			load("/sprites/grass.png"),
			load("/sprites/coin.png"),
			load("/sprites/sack.png"),
			load("/sprites/bullet.png")
		]);
		if (grass.width > 0) art.grass = grass;
		if (coin.width > 0) art.coin = coin;
		if (sack.width > 0) art.sack = sack;
		if (bullet.width > 0) art.bullet = bullet;
	})();
	return pending;
}
function drawGround(ctx, img, cols, rows, col, row, x, y, w, h) {
	const cw = img.width / cols;
	const ch = img.height / rows;
	ctx.drawImage(img, col * cw, row * ch, cw, ch, x - w / 2, y - h * .88, w, h);
}
function drawWells(ctx, sim, t) {
	for (const well of sim.wells) {
		if (!well.alive || !nearView(sim, well.x, well.y)) continue;
		shadow(ctx, well.x, well.y + 4, well.r * .42, well.r * .16);
		ctx.beginPath();
		ctx.ellipse(well.x, well.y + 6, well.r * .38, well.r * .14, 0, 0, Math.PI * 2);
		ctx.fillStyle = "rgba(28, 16, 10, 0.55)";
		ctx.fill();
		ctx.strokeStyle = "rgba(90, 48, 24, 0.7)";
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.moveTo(well.x - 14, well.y + 4);
		ctx.lineTo(well.x + 12, well.y + 8);
		ctx.moveTo(well.x - 8, well.y + 8);
		ctx.lineTo(well.x + 16, well.y + 2);
		ctx.stroke();
		const tongues = 6;
		for (let i = 0; i < tongues; i++) {
			const flick = Math.sin(t * 14 + i * 1.7) * 6;
			const h = 18 + i % 3 * 8 + Math.sin(t * 11 + i) * 6;
			const x = well.x + Math.sin(t * 3 + i) * 7 + (i - 2.5) * 4;
			const y = well.y - h + flick;
			ctx.fillStyle = i % 2 === 0 ? "rgba(255, 210, 90, 0.95)" : "rgba(230, 90, 28, 0.9)";
			ctx.beginPath();
			ctx.moveTo(x - 5, well.y + 2);
			ctx.quadraticCurveTo(x - 7 + flick * .2, y + h * .45, x, y);
			ctx.quadraticCurveTo(x + 7, y + h * .4, x + 5, well.y + 2);
			ctx.fill();
		}
		glow(ctx, well.x, well.y - 10, 16 + Math.sin(t * 9) * 3, "rgba(255, 170, 60, 0.55)", 1);
		glow(ctx, well.x, well.y - 4, well.r * .55, "rgba(255, 90, 30, 0.18)", 1);
	}
}
function drawGems(ctx, sim, t) {
	for (const g of sim.gems) {
		if (!g.alive || !nearView(sim, g.x, g.y)) continue;
		if (g.heart) {
			drawHeart(ctx, g.x, g.y - 1);
			continue;
		}
		const pop = g.age < .22 ? .55 + g.age / .22 * .6 : 1;
		const lift = g.age < .32 ? Math.sin(g.age / .32 * Math.PI) * 8 : 0;
		shadow(ctx, g.x, g.y, g.bag ? 10 : 7, g.bag ? 4.5 : 3.2);
		const img = g.bag ? art.sack : art.coin;
		const col = Math.abs(Math.floor(g.x * .17 + g.y * .09)) % 4;
		const cc = col % 2;
		const cr = Math.floor(col / 2);
		if (img?.complete && img.width > 0) {
			const w = (g.bag ? 30 : 22) * pop;
			const h = (g.bag ? 28 : 22) * pop;
			drawGround(ctx, img, 2, 2, cc, cr, g.x, g.y - lift, w, h);
		} else {
			ctx.fillStyle = g.bag ? "#c4a56a" : "#e2c45a";
			ctx.beginPath();
			ctx.arc(g.x, g.y, g.bag ? 8 : 5.5, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}
function drawHeart(ctx, x, y) {
	const s = 11;
	shadow(ctx, x, y + 4, 8, 3.2);
	ctx.save();
	ctx.translate(x, y);
	ctx.fillStyle = "#d63a48";
	ctx.beginPath();
	ctx.moveTo(0, s * .72);
	ctx.bezierCurveTo(-11.55, s * .05, -7.92, -9.35, 0, -2.42);
	ctx.bezierCurveTo(s * .72, -9.35, s * 1.05, s * .05, 0, s * .72);
	ctx.fill();
	ctx.fillStyle = "#ff8b96";
	ctx.beginPath();
	ctx.ellipse(-3.08, -2.42, s * .18, s * .1, -.7, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function drawDrops(ctx, sim, t) {
	for (const d of sim.drops) {
		if (!d.alive) continue;
		const bob = Math.sin(t * 5 + d.x) * 2;
		shadow(ctx, d.x, d.y, 12, 5);
		ctx.save();
		ctx.translate(d.x, d.y + bob);
		if (d.kind === "mg") {
			ctx.fillStyle = "#1c242c";
			ctx.fillRect(-18, -5, 36, 8);
			ctx.fillStyle = "#3a4654";
			ctx.fillRect(-6, -9, 12, 16);
			ctx.fillStyle = "#d7a441";
			ctx.fillRect(8, -3, 10, 4);
		} else {
			ctx.fillStyle = "#2a2418";
			ctx.fillRect(-16, -8, 32, 14);
			ctx.fillStyle = "#6a5a38";
			ctx.fillRect(-14, -18, 10, 12);
			ctx.fillStyle = "#c45a28";
			ctx.fillRect(-3, -6, 18, 7);
			ctx.fillStyle = "#f2e2b0";
			ctx.font = "700 9px Figtree, sans-serif";
			ctx.textAlign = "center";
			ctx.textBaseline = "middle";
			ctx.fillText("5", 6, -2);
		}
		ctx.restore();
	}
}
function drawEnemyBullets(ctx, sim) {
	for (const b of sim.bullets) {
		if (!b.alive || b.friend || !nearView(sim, b.x, b.y)) continue;
		ctx.fillStyle = "#ffd0a8";
		ctx.beginPath();
		ctx.arc(b.x, b.y, b.r + 1.5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e25a32";
		ctx.beginPath();
		ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#1c140e";
		ctx.beginPath();
		ctx.arc(b.x - 1.4, b.y - 1.2, 1.1, 0, Math.PI * 2);
		ctx.arc(b.x + 1.6, b.y - 1.2, 1.1, 0, Math.PI * 2);
		ctx.fill();
	}
}
function drawFriendBullet(ctx, b, t) {
	if (!b.kind) {
		const a = Math.atan2(b.vy, b.vx);
		ctx.fillStyle = "rgba(255, 150, 40, 0.4)";
		ctx.beginPath();
		ctx.arc(b.x, b.y, 6.5, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ff9a28";
		ctx.beginPath();
		ctx.arc(b.x, b.y, 3.3, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fff4d0";
		ctx.beginPath();
		ctx.arc(b.x + Math.cos(a) * 8, b.y + Math.sin(a) * 8, 2.1, 0, Math.PI * 2);
		ctx.fill();
		return;
	}
	const a = Math.atan2(b.vy, b.vx);
	ctx.save();
	ctx.translate(b.x, b.y);
	ctx.rotate(a);
	if (b.kind === 5) {
		const arc = Math.sin(Math.min(1, (.62 - b.ttl) / .62) * Math.PI) * 18;
		ctx.translate(0, -arc);
		ctx.fillStyle = "rgba(255, 120, 40, 0.35)";
		ctx.beginPath();
		ctx.arc(-10, 0, 14, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#3a4630";
		ctx.beginPath();
		ctx.ellipse(0, 0, 12, 7, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e8c070";
		ctx.fillRect(4, -3, 8, 6);
	} else if (b.kind === 4) {
		const arc = Math.sin(Math.min(1, (.78 - b.ttl) / .78) * Math.PI) * 26;
		ctx.translate(0, -arc);
		ctx.rotate(t * 8);
		shadow(ctx, 0, arc + 4, 7, 3);
		ctx.fillStyle = "#3a4630";
		ctx.beginPath();
		ctx.arc(0, 0, 7, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#1c140c";
		ctx.fillRect(-1.2, -10, 2.4, 6);
		ctx.fillStyle = "#ffb040";
		ctx.beginPath();
		ctx.arc(0, -11, 2.2, 0, Math.PI * 2);
		ctx.fill();
	} else if (b.kind === 3) {
		ctx.fillStyle = "rgba(210, 90, 40, 0.35)";
		ctx.beginPath();
		ctx.arc(-8, 0, 12, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#e8c070";
		ctx.fillRect(-14, -4, 22, 8);
		ctx.fillStyle = "#c45a32";
		ctx.beginPath();
		ctx.moveTo(8, 0);
		ctx.lineTo(-4, -6);
		ctx.lineTo(-4, 6);
		ctx.fill();
	} else if (b.kind === 7) {
		ctx.fillStyle = "rgba(176, 120, 255, 0.4)";
		ctx.beginPath();
		ctx.arc(-10, 0, 9, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#d8b4ff";
		ctx.beginPath();
		ctx.arc(0, 0, 6, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#fff8ff";
		ctx.beginPath();
		ctx.arc(1.4, -1.4, 2, 0, Math.PI * 2);
		ctx.fill();
	} else if (b.kind === 6) {
		ctx.fillStyle = "rgba(120, 230, 255, 0.35)";
		ctx.fillRect(-28, -5, 56, 10);
		ctx.fillStyle = "#f4feff";
		ctx.fillRect(-22, -2, 48, 4);
	} else {
		ctx.fillStyle = "rgba(255, 230, 140, 0.45)";
		ctx.beginPath();
		ctx.arc(0, 0, 7, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#ffe56a";
		ctx.beginPath();
		ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
}
function drawFriendBullets(ctx, sim, t) {
	for (const b of sim.bullets) {
		if (!b.alive || !b.friend || !nearView(sim, b.x, b.y)) continue;
		const k = 1 - Math.min(1, b.age / .11);
		if (k > 0 && (b.ox !== 0 || b.oy !== 0)) {
			const e = k * k;
			ctx.save();
			ctx.translate(b.ox * e, b.oy * e);
			drawFriendBullet(ctx, b, t);
			ctx.restore();
		} else drawFriendBullet(ctx, b, t);
	}
}
function drawEnemies(ctx, sim, t) {
	const px = sim.player.x;
	const py = sim.player.y;
	for (const e of sim.enemies) {
		if (!e.alive || Math.abs(e.x - px) > 640 || Math.abs(e.y - py) > 1540) continue;
		if (e.kind === "ape") {
			drawApe(ctx, e, sim, t);
			continue;
		}
		if (e.kind === "block") {
			drawBlock(ctx, e, t, sim.player.x, sim.player.y);
			continue;
		}
		if (e.prize) {
			ctx.strokeStyle = "rgba(255, 214, 80, 0.95)";
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.arc(e.x, e.y, e.r + 7 + Math.sin(t * 7) * 1.5, 0, Math.PI * 2);
			ctx.stroke();
		}
		drawZombie(ctx, e, t, sim.player.x, sim.player.y);
	}
}
var KOLO_ORDER = [
	"green",
	"yellow",
	"orange",
	"red",
	"purple",
	"teal",
	"pink",
	"blue",
	"bone",
	"ink"
];
var ZOMBIE_PAL = {
	green: {
		skin: "#8fc45a",
		skinDark: "#4f7c2e",
		cloth: "#5a6b8c",
		clothDark: "#333f5c",
		wound: "#7a1f1f"
	},
	yellow: {
		skin: "#d2c45c",
		skinDark: "#8a7a26",
		cloth: "#7a5a3a",
		clothDark: "#4a3320",
		wound: "#6a2a18"
	},
	orange: {
		skin: "#c98a52",
		skinDark: "#7a4a24",
		cloth: "#4a3a34",
		clothDark: "#2a201c",
		wound: "#2a1410"
	},
	red: {
		skin: "#c46a5a",
		skinDark: "#7a2c26",
		cloth: "#6a2a2e",
		clothDark: "#401518",
		wound: "#4a0c10"
	},
	purple: {
		skin: "#9a82c0",
		skinDark: "#5a4682",
		cloth: "#3e3656",
		clothDark: "#241f36",
		wound: "#5a1a3a"
	},
	teal: {
		skin: "#6ab8b0",
		skinDark: "#2e7a74",
		cloth: "#2e4a52",
		clothDark: "#1a2c32",
		wound: "#2a4a3a"
	},
	pink: {
		skin: "#e0a0a0",
		skinDark: "#a05a5e",
		cloth: "#6a4a60",
		clothDark: "#3e2a38",
		wound: "#8a1a2a"
	},
	blue: {
		skin: "#8aa8d8",
		skinDark: "#4a64a0",
		cloth: "#34406a",
		clothDark: "#1e2640",
		wound: "#2a3a6a"
	},
	bone: {
		skin: "#d8d4c0",
		skinDark: "#908c76",
		cloth: "#5a5446",
		clothDark: "#363228",
		wound: "#6a3a2a"
	},
	ink: {
		skin: "#7a7088",
		skinDark: "#3e3648",
		cloth: "#1c1824",
		clothDark: "#0e0c14",
		wound: "#7a1a3a"
	}
};
var ZOMBIE_GOLD = {
	skin: "#ffd24a",
	skinDark: "#c47a12",
	cloth: "#8a5a14",
	clothDark: "#5a3a0c",
	wound: "#a04a10"
};
var ZOMBIE_RUNNER = {
	skin: "#c8584a",
	skinDark: "#7a1c1e",
	cloth: "#3a3030",
	clothDark: "#1e1818",
	wound: "#5a0a0e"
};
function zr(seed, k) {
	const v = Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453;
	return v - Math.floor(v);
}
function drawZombieBody(ctx, R, look, stride, reach, pal, mouth, flash, seed = 0, boss = false, bx = 0, by = 0, atk = 0, snap = 0, jaw = 0) {
	const lx = Math.cos(look);
	const ly = Math.sin(look);
	const v = Math.floor(zr(seed, 1) * 6);
	const limp = zr(seed, 2) < .34;
	const bare = zr(seed, 3) < .3;
	const redEye = boss || zr(seed, 4) < .25;
	const noArm = !boss && zr(seed, 5) < .12 ? zr(seed, 6) < .5 ? -1 : 1 : 0;
	const lolled = (zr(seed, 7) - .5) * .5;
	const armsBehind = ly < -.35;
	const lw = Math.max(1, R * .05);
	const leg = (side) => {
		let o = side > 0 ? stride : -stride;
		const dragged = limp && side < 0;
		if (dragged) o *= .35;
		const lift = dragged ? 0 : Math.max(0, o) * R * .14;
		const hx = side * R * .22;
		const hy = R * .68;
		const fx = side * R * .26 + bx * o * R * .3;
		const fy = R * .98 + by * o * R * .14 - lift;
		ctx.lineCap = "round";
		ctx.strokeStyle = pal.clothDark;
		ctx.lineWidth = R * .34;
		ctx.beginPath();
		ctx.moveTo(hx, hy);
		ctx.lineTo(fx, fy - R * .08);
		ctx.stroke();
		ctx.strokeStyle = pal.cloth;
		ctx.lineWidth = R * .24;
		ctx.beginPath();
		ctx.moveTo(hx, hy);
		ctx.lineTo(fx, fy - R * .08);
		ctx.stroke();
		if (zr(seed, 8 + side) < .4) {
			ctx.strokeStyle = pal.skin;
			ctx.lineWidth = R * .2;
			ctx.beginPath();
			ctx.moveTo((hx + fx) / 2, (hy + fy) / 2 + R * .04);
			ctx.lineTo(fx, fy - R * .08);
			ctx.stroke();
		}
		ctx.fillStyle = bare ? pal.skinDark : "#1c1814";
		ctx.beginPath();
		ctx.ellipse(fx + lx * R * .05, fy, R * .22, R * .13, 0, 0, Math.PI * 2);
		ctx.fill();
	};
	if (by >= 0) {
		leg(-1);
		leg(1);
	} else {
		leg(1);
		leg(-1);
	}
	ctx.save();
	ctx.translate(0, R * .7);
	ctx.rotate(stride * .05 + bx * .12 + (limp ? .07 : 0));
	ctx.translate(0, -R * .7);
	const arm = (side) => {
		if (noArm === side) {
			ctx.fillStyle = pal.clothDark;
			ctx.beginPath();
			ctx.arc(side * R * .5, R * .12, R * .17, 0, Math.PI * 2);
			ctx.fill();
			ctx.fillStyle = "#e8e2c8";
			ctx.beginPath();
			ctx.arc(side * R * .56, R * .26, R * .07, 0, Math.PI * 2);
			ctx.fill();
			return;
		}
		const high = zr(seed, 9 + side) < .35 ? .25 : 0;
		const sx = side * R * .5;
		const sy = R * .12;
		const sway = stride * side * R * .14;
		const len = R * (.78 + reach * .3 + high * .3 + atk * .42 + Math.max(0, snap) * .3);
		const hx = sx + lx * len - ly * sway * (1 - atk * .6);
		const hy = sy + ly * len + lx * sway * (1 - atk * .6) - R * (.04 + high * .5 + atk * .1);
		const mx = (sx + hx) / 2 + side * R * .07;
		const my = (sy + hy) / 2 + R * .08;
		ctx.lineCap = "round";
		ctx.lineJoin = "round";
		ctx.strokeStyle = pal.clothDark;
		ctx.lineWidth = R * .36;
		ctx.beginPath();
		ctx.moveTo(sx, sy);
		ctx.lineTo(mx, my);
		ctx.stroke();
		ctx.strokeStyle = pal.skinDark;
		ctx.lineWidth = R * .27;
		ctx.beginPath();
		ctx.moveTo(mx, my);
		ctx.lineTo(hx, hy);
		ctx.stroke();
		ctx.strokeStyle = pal.skin;
		ctx.lineWidth = R * .17;
		ctx.beginPath();
		ctx.moveTo(mx, my);
		ctx.lineTo(hx, hy);
		ctx.stroke();
		if (v === 4 && side === 1) {
			ctx.strokeStyle = "#e6dcc0";
			ctx.lineWidth = R * .07;
			for (let i = 0; i < 3; i++) {
				const u = .35 + i * .2;
				ctx.beginPath();
				ctx.moveTo(mx + (hx - mx) * u - R * .14, my + (hy - my) * u - R * .06);
				ctx.lineTo(mx + (hx - mx) * u + R * .14, my + (hy - my) * u + R * .06);
				ctx.stroke();
			}
		}
		ctx.fillStyle = pal.skin;
		ctx.beginPath();
		ctx.arc(hx, hy, R * .18, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#e8e2c8";
		ctx.lineWidth = Math.max(1, R * .06);
		for (let i = -1; i <= 1; i++) {
			ctx.beginPath();
			ctx.moveTo(hx + lx * R * .12, hy + ly * R * .12);
			ctx.lineTo(hx + lx * R * .3 - ly * i * R * .12, hy + ly * R * .3 + lx * i * R * .12);
			ctx.stroke();
		}
	};
	if (armsBehind) {
		arm(-1);
		arm(1);
	}
	ctx.fillStyle = pal.clothDark;
	ctx.beginPath();
	ctx.ellipse(0, R * .42, R * .68, R * .56, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = pal.cloth;
	ctx.beginPath();
	ctx.ellipse(0, R * .36, R * .62, R * .5, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "rgba(255,255,255,0.1)";
	ctx.beginPath();
	ctx.ellipse(-R * .22, R * .28, R * .24, R * .3, 0, 0, Math.PI * 2);
	ctx.fill();
	if (v === 1) {
		ctx.fillStyle = "#e8e4d8";
		ctx.beginPath();
		ctx.moveTo(-R * .2, -R * .02);
		ctx.lineTo(R * .2, -R * .02);
		ctx.lineTo(0, R * .5);
		ctx.closePath();
		ctx.fill();
		ctx.fillStyle = "#9a1a22";
		ctx.beginPath();
		ctx.moveTo(-R * .05, R * .04);
		ctx.lineTo(R * .05, R * .04);
		ctx.lineTo(R * .08, R * .44);
		ctx.lineTo(0, R * .54);
		ctx.lineTo(-R * .08, R * .44);
		ctx.closePath();
		ctx.fill();
	} else if (v === 2) {
		ctx.fillStyle = pal.wound;
		ctx.beginPath();
		ctx.ellipse(-R * .1, R * .32, R * .3, R * .26, .2, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#e8e2c8";
		ctx.lineWidth = lw * 1.3;
		for (let i = 0; i < 3; i++) {
			ctx.beginPath();
			ctx.arc(-R * .1, R * (.18 + i * .12), R * .2, Math.PI * .15, Math.PI * .85);
			ctx.stroke();
		}
	} else if (v === 3) {
		ctx.fillStyle = pal.clothDark;
		ctx.beginPath();
		ctx.ellipse(0, -R * .02, R * .46, R * .2, 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.fillStyle = pal.clothDark;
	ctx.beginPath();
	ctx.moveTo(-R * .62, R * .62);
	ctx.lineTo(-R * .44, R * .86);
	ctx.lineTo(-R * .26, R * .66);
	ctx.lineTo(-R * .06, R * .88);
	ctx.lineTo(R * .14, R * .68);
	ctx.lineTo(R * .36, R * .88);
	ctx.lineTo(R * .6, R * .62);
	ctx.lineTo(R * .5, R * .5);
	ctx.lineTo(-R * .5, R * .5);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = pal.wound;
	for (let i = 0; i < 2; i++) {
		ctx.beginPath();
		ctx.ellipse((zr(seed, 20 + i) - .5) * R * .8, R * (.2 + zr(seed, 22 + i) * .4), R * (.1 + zr(seed, 24 + i) * .1), R * .08, zr(seed, 26 + i) * 3, 0, Math.PI * 2);
		ctx.fill();
	}
	if (boss) {
		ctx.fillStyle = "#d8d2b8";
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.moveTo(side * R * .46, R * 0);
			ctx.lineTo(side * R * .86, -R * .34);
			ctx.lineTo(side * R * .72, R * .2);
			ctx.closePath();
			ctx.fill();
		}
	}
	if (!armsBehind) {
		arm(-1);
		arm(1);
	}
	ctx.save();
	ctx.translate(lx * snap * R * .3, ly * snap * R * .22 - R * .02);
	ctx.rotate(lolled + stride * .06);
	ctx.translate(0, R * .02);
	const hy0 = -R * .3;
	ctx.fillStyle = pal.skinDark;
	ctx.beginPath();
	ctx.arc(0, hy0 + R * .05, R * .56, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = pal.skin;
	ctx.beginPath();
	ctx.arc(0, hy0, R * .54, 0, Math.PI * 2);
	ctx.fill();
	if (v === 3) {
		ctx.fillStyle = pal.clothDark;
		ctx.beginPath();
		ctx.arc(0, hy0 - R * .06, R * .62, Math.PI * .95, Math.PI * 2.05);
		ctx.lineTo(R * .38, hy0 + R * .1);
		ctx.lineTo(-R * .38, hy0 + R * .1);
		ctx.closePath();
		ctx.fill();
	} else if (v === 5) {
		ctx.strokeStyle = "#2a2018";
		ctx.lineWidth = lw * 1.2;
		for (let i = -3; i <= 3; i++) {
			ctx.beginPath();
			ctx.moveTo(i * R * .15, hy0 - R * .5);
			ctx.quadraticCurveTo(i * R * .26, hy0, i * R * .22 + stride * R * .05, hy0 + R * .5);
			ctx.stroke();
		}
	} else {
		ctx.fillStyle = zr(seed, 30) < .5 ? "#2a2018" : "#5a4a38";
		ctx.beginPath();
		ctx.moveTo(-R * .5, hy0 - R * .1);
		ctx.quadraticCurveTo(-R * .3, hy0 - R * .62, -R * .06, hy0 - R * .44);
		ctx.lineTo(-R * .14, hy0 - R * .2);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.moveTo(R * .34, hy0 - R * .42);
		ctx.lineTo(R * .5, hy0 - R * .08);
		ctx.lineTo(R * .2, hy0 - R * .24);
		ctx.closePath();
		ctx.fill();
	}
	if (v === 4) {
		ctx.fillStyle = "#e6dcc0";
		ctx.fillRect(-R * .54, hy0 - R * .26, R * 1.08, R * .16);
		ctx.fillStyle = "rgba(60,40,30,0.35)";
		ctx.fillRect(-R * .54, hy0 - R * .14, R * 1.08, R * .04);
	}
	ctx.strokeStyle = pal.skinDark;
	ctx.lineWidth = lw;
	ctx.beginPath();
	ctx.moveTo(-R * .34, hy0 - R * .3);
	ctx.lineTo(-R * .22, hy0 - R * .14);
	ctx.lineTo(-R * .3, hy0 - R * .02);
	ctx.stroke();
	ctx.strokeStyle = pal.wound;
	ctx.lineWidth = lw;
	ctx.beginPath();
	ctx.moveTo(R * .22, hy0 + R * .04);
	ctx.lineTo(R * .42, hy0 + R * .2);
	ctx.moveTo(R * .4, hy0 + R * .02);
	ctx.lineTo(R * .24, hy0 + R * .22);
	ctx.stroke();
	const ex = lx * R * .05;
	const ey = ly * R * .04;
	ctx.fillStyle = "rgba(26, 14, 20, 0.75)";
	ctx.beginPath();
	ctx.ellipse(-R * .2, hy0 - R * .04, R * .17, R * .2, 0, 0, Math.PI * 2);
	ctx.ellipse(R * .2, hy0 - R * .04, R * .17, R * .2, 0, 0, Math.PI * 2);
	ctx.fill();
	const eyes = [[-R * .2, false], [R * .2, true]];
	for (const [cx, right] of eyes) {
		if (!right && v === 0 && zr(seed, 31) < .5) continue;
		const glow = redEye && (boss || right);
		if (glow) {
			ctx.fillStyle = "rgba(255, 60, 40, 0.35)";
			ctx.beginPath();
			ctx.arc(cx + ex, hy0 - R * .04 + ey, R * .2, 0, Math.PI * 2);
			ctx.fill();
		}
		ctx.fillStyle = glow ? "#ff5a3a" : "#f2efb0";
		ctx.beginPath();
		ctx.arc(cx + ex, hy0 - R * .04 + ey, R * (right ? .085 : .11), 0, Math.PI * 2);
		ctx.fill();
		if (!glow) {
			ctx.fillStyle = "#1a0e0c";
			ctx.beginPath();
			ctx.arc(cx + ex * 1.8, hy0 - R * .04 + ey * 1.8, Math.max(1.2, R * .04), 0, Math.PI * 2);
			ctx.fill();
		}
	}
	const open = .1 + mouth * .16 + Math.max(0, stride) * .04 + jaw * .3;
	ctx.fillStyle = "#2a0a0e";
	ctx.beginPath();
	ctx.ellipse(0, hy0 + R * .3, R * .22, R * open + R * .04, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#e8e2c8";
	ctx.fillRect(-R * .13, hy0 + R * .3 - R * (open + .03), R * .09, R * .07);
	ctx.fillRect(R * .05, hy0 + R * .3 - R * (open + .03), R * .08, R * .06);
	if (jaw > .3) {
		ctx.fillStyle = "#f4efd8";
		for (const fx of [-.14, .12]) {
			ctx.beginPath();
			ctx.moveTo(R * (fx - .04), hy0 + R * .3 - R * open);
			ctx.lineTo(R * (fx + .04), hy0 + R * .3 - R * open);
			ctx.lineTo(R * fx, hy0 + R * .3 - R * (open - .12));
			ctx.closePath();
			ctx.fill();
			ctx.beginPath();
			ctx.moveTo(R * (fx - .04), hy0 + R * .3 + R * open);
			ctx.lineTo(R * (fx + .04), hy0 + R * .3 + R * open);
			ctx.lineTo(R * fx, hy0 + R * .3 + R * (open - .1));
			ctx.closePath();
			ctx.fill();
		}
		ctx.strokeStyle = "rgba(210, 230, 190, 0.6)";
		ctx.lineWidth = lw;
		ctx.beginPath();
		ctx.moveTo(-R * .08, hy0 + R * .3 - R * open * .5);
		ctx.lineTo(-R * .08, hy0 + R * .3 + R * open * .9);
		ctx.stroke();
	}
	if (zr(seed, 32) < .6) {
		ctx.strokeStyle = "#8a1018";
		ctx.lineWidth = lw * 1.2;
		ctx.beginPath();
		ctx.moveTo(R * .1, hy0 + R * .3 + R * open);
		ctx.lineTo(R * .12 + stride * R * .03, hy0 + R * .62);
		ctx.stroke();
	}
	ctx.restore();
	ctx.restore();
	if (flash > .05) {
		ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(.55, flash * 3)})`;
		ctx.beginPath();
		ctx.arc(0, -R * .3, R * .56, 0, Math.PI * 2);
		ctx.ellipse(0, R * .4, R * .66, R * .54, 0, 0, Math.PI * 2);
		ctx.fill();
	}
}
function drawBlock(ctx, e, t, px, py) {
	const face = Number.isFinite(e.heading) ? e.heading : Math.atan2(py - e.y, px - e.x);
	const step = Math.hypot(e.vx, e.vy) > 8 ? Math.abs(Math.sin(t * 7)) : 0;
	const hit = Math.min(1, e.flash / .16);
	const s = e.r * 1.28;
	shadow(ctx, e.x, e.y + 4, s * .95, s * .28);
	ctx.save();
	ctx.translate(e.x, e.y - step * 2);
	ctx.rotate(face);
	ctx.scale(1 + hit * .07 + step * .04, 1 - hit * .05 - step * .03);
	ctx.fillStyle = "#1e2530";
	ctx.beginPath();
	ctx.ellipse(-s * .12, 0, s * .42, s * .8, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#34425a";
	ctx.beginPath();
	ctx.ellipse(-s * .14, 0, s * .36, s * .72, 0, 0, Math.PI * 2);
	ctx.fill();
	ctx.strokeStyle = "#7a8a62";
	ctx.lineWidth = s * .2;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(-s * .05, -s * .66);
	ctx.lineTo(s * .46, -s * .36);
	ctx.moveTo(-s * .05, s * .66);
	ctx.lineTo(s * .46, s * .36);
	ctx.stroke();
	ctx.fillStyle = hit > .25 ? "#e4f0c4" : "#9bb87a";
	ctx.beginPath();
	ctx.arc(-s * .1, 0, s * .34, 0, Math.PI * 2);
	ctx.fill();
	ctx.fillStyle = "#2a2e20";
	ctx.beginPath();
	ctx.arc(-s * .2, -s * .06, s * .2, Math.PI * .6, Math.PI * 1.7);
	ctx.fill();
	ctx.fillStyle = "#f2efb0";
	ctx.fillRect(s * .1, -s * .2, s * .08, s * .1);
	ctx.fillRect(s * .1, s * .1, s * .08, s * .1);
	ctx.fillStyle = "#2a3038";
	ctx.beginPath();
	ctx.roundRect(s * .36, -s * .86, s * .5, s * 1.72, 5);
	ctx.fill();
	ctx.fillStyle = hit > .25 ? "#e8f2ff" : "#8fa6bc";
	ctx.beginPath();
	ctx.roundRect(s * .42, -s * .78, s * .38, s * 1.56, 4);
	ctx.fill();
	ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
	ctx.fillRect(s * .46, -s * .7, s * .07, s * 1.4);
	ctx.strokeStyle = "rgba(34, 52, 70, 0.7)";
	ctx.lineWidth = Math.max(1, s * .04);
	ctx.beginPath();
	ctx.moveTo(s * .5, -s * .2);
	ctx.lineTo(s * .64, s * .02);
	ctx.lineTo(s * .58, s * .3);
	ctx.stroke();
	ctx.fillStyle = "rgba(120, 20, 24, 0.75)";
	ctx.beginPath();
	ctx.ellipse(s * .66, -s * .34, s * .1, s * .15, .4, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
	if (e.burn > 0) drawFire(ctx, e.x, e.y - s * .7, .7, Math.sin(t * 16));
}
function drawZombie(ctx, e, t, px, py) {
	const zp = e.prize ? ZOMBIE_GOLD : e.kind === "ape" ? ZOMBIE_RUNNER : ZOMBIE_PAL[KOLO_ORDER[e.skin] ?? "green"];
	const pal = { body: zp.skin };
	const spd = Math.hypot(e.vx, e.vy);
	const look = Math.atan2(py - e.y, px - e.x);
	const fuse = e.kind === "bomber" ? Math.min(1, Math.max(0, e.mark ?? 0)) : 0;
	const charge = e.kind === "spitter" ? Math.min(1, Math.max(0, e.mark ?? 0)) : 0;
	const trick = e.kind !== "bomber" && e.kind !== "spitter" ? Math.min(1, e.mark ?? 0) : 0;
	if ((e.hide ?? 0) >= 2) {
		ctx.fillStyle = "rgba(92, 68, 36, 0.9)";
		ctx.beginPath();
		ctx.ellipse(e.x, e.y + 3, e.r * .85, e.r * .32, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "rgba(42, 28, 16, 0.85)";
		ctx.beginPath();
		ctx.ellipse(e.x, e.y + 1, e.r * .38, e.r * .16, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = zp.skin;
		ctx.beginPath();
		ctx.ellipse(e.x + e.r * .12, e.y - e.r * .12 + Math.sin(t * 6 + e.x) * 1.5, e.r * .15, e.r * .26, .2, 0, Math.PI * 2);
		ctx.fill();
		return;
	}
	const leap = (e.atk ?? 0) === 6;
	const pace = e.speed ?? 70;
	const airborne = spd > pace * 1.7;
	const crouch = spd > 1 && spd < pace * .4;
	const hopping = e.boss && e.skin % 5 === 3 && Math.floor(e.phase / 1.2) % 2 === 1;
	const moving = spd > 12;
	const rate = 5 + Math.min(5, spd / 50);
	const stride = Math.sin(e.phase * rate);
	const up = airborne || hopping ? 1 : moving ? Math.abs(stride) * .55 : (Math.sin(t * 2.2 + e.x) + 1) * .12;
	const land = crouch ? 1 : moving && !hopping && !airborne ? 1 - up : 0;
	const lift = airborne ? 16 : hopping ? 22 : up * (e.boss ? 9 : 5) + (leap ? 8 : 0);
	const dodge = (e.poke ?? 0) > .12 ? .16 : 0;
	const sx = (1 + land * .18 - up * .06 + dodge + (crouch ? .12 : 0) + fuse * .2 - trick * .22) * (leap ? .84 : 1) * (airborne ? .9 : 1);
	const sy = Math.max(.55, (1 - land * .16 + up * .1 - dodge - (crouch ? .14 : 0) + fuse * .08 - trick * .35) * (leap ? 1.16 : 1) * (airborne ? 1.12 : 1));
	const nx = moving ? e.vx / spd : 0;
	const ny = moving ? e.vy / spd : 0;
	const gap = Math.hypot(px - e.x, py - e.y) - e.r - 16;
	const near = !e.prize && e.kind !== "bomber" && e.kind !== "spitter" && (e.hide ?? 0) === 0 ? Math.max(0, Math.min(1, 1 - gap / 30)) : 0;
	let cyc = (t * 2.3 + e.x * .017 + (e.gid ?? 0) * .31) % 1;
	if ((e.bite ?? 0) > 0) cyc = .55 + (1 - (e.bite ?? 0) / .3) * .25;
	const snap = ((cyc < .55 ? -Math.sin(cyc / .55 * Math.PI * .5) * .45 : 0) + (cyc >= .55 && cyc < .8 ? Math.sin((cyc - .55) / .25 * Math.PI) : 0) * 1.1) * near;
	const jaw = (cyc < .62 ? cyc / .62 : Math.max(0, 1 - (cyc - .62) / .12)) * near;
	shadow(ctx, e.x, e.y + 2, e.r * (.78 - up * .16), e.r * (.24 - up * .06));
	ctx.save();
	if (e.hide) ctx.globalAlpha = .14;
	ctx.translate(e.x + nx * up * 2 + Math.cos(look) * snap * e.r * .18, e.y - lift + ny * up * 2 + Math.sin(look) * snap * e.r * .14);
	ctx.rotate(moving ? stride * .08 : 0);
	ctx.scale(sx, sy);
	drawZombieBody(ctx, e.r, look, moving ? stride : Math.sin(t * 2 + e.x) * .25, moving ? 1 : .2 + trick * .8, zp, Math.max(charge, fuse, trick), e.flash, e.gid ?? 0, e.boss, nx, ny, near, snap, jaw);
	if (e.kind === "spitter") {
		const nx = Math.cos(look);
		const ny = Math.sin(look);
		ctx.fillStyle = "#241810";
		ctx.beginPath();
		ctx.ellipse(nx * e.r * .78, ny * e.r * .78, e.r * .22, e.r * .16, look, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = charge > .05 ? "#e6ff8a" : "#9be03a";
		ctx.beginPath();
		ctx.arc(nx * e.r * (.92 + charge * .28), ny * e.r * (.92 + charge * .28), e.r * (.08 + charge * .22), 0, Math.PI * 2);
		ctx.fill();
	}
	if (e.kind === "splitter") {
		ctx.strokeStyle = zp.wound;
		ctx.lineWidth = Math.max(2, e.r * .08);
		ctx.beginPath();
		ctx.moveTo(0, -e.r * .72);
		ctx.lineTo(e.r * .1, -e.r * .05);
		ctx.lineTo(-e.r * .08, e.r * .7);
		ctx.stroke();
	}
	if (e.kind === "bomber") {
		for (let i = -1; i <= 1; i++) {
			ctx.fillStyle = "#c8322a";
			ctx.fillRect(i * e.r * .2 - e.r * .08, e.r * .1, e.r * .16, e.r * .5);
			ctx.fillStyle = "#2a1c18";
			ctx.fillRect(i * e.r * .2 - e.r * .08, e.r * .3, e.r * .16, e.r * .06);
		}
		ctx.strokeStyle = "#e8d8a0";
		ctx.lineWidth = Math.max(1, e.r * .05);
		ctx.beginPath();
		ctx.moveTo(0, e.r * .1);
		ctx.quadraticCurveTo(e.r * .3, -e.r * .05, e.r * .34, -e.r * .2);
		ctx.stroke();
		ctx.fillStyle = fuse > .4 ? "#fff2c4" : "#ffd060";
		ctx.beginPath();
		ctx.arc(e.r * .34, -e.r * .2, 2.4 + fuse * 3.2, 0, Math.PI * 2);
		ctx.fill();
		if (fuse > .15) {
			ctx.fillStyle = `rgba(255, 70, 30, ${.25 + fuse * .45})`;
			ctx.beginPath();
			ctx.arc(0, 0, e.r * .92, 0, Math.PI * 2);
			ctx.fill();
		}
	}
	if (e.burn > 0) {
		ctx.fillStyle = "rgba(255, 110, 30, 0.32)";
		ctx.beginPath();
		ctx.arc(0, 0, e.r * .92, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
	if (fuse > .04) {
		ctx.strokeStyle = `rgba(255, 64, 28, ${.35 + fuse * .6})`;
		ctx.lineWidth = 3;
		ctx.beginPath();
		ctx.arc(e.x, e.y - lift * .3, e.r + 5 + fuse * 7, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fuse);
		ctx.stroke();
	}
	if (charge > .04) {
		ctx.strokeStyle = `rgba(255, 214, 90, ${.4 + charge * .55})`;
		ctx.lineWidth = 2.5;
		ctx.beginPath();
		ctx.arc(e.x, e.y - lift * .3, e.r + 5 + charge * 5, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
		ctx.stroke();
	}
	if (e.burn > 0) for (let i = 0; i < 3; i++) {
		const flick = Math.sin(t * 5 + i + e.x) * 1.5;
		const hx = e.x + (i - 1) * e.r * .35;
		const hy = e.y - e.r - 8 - i * 3 + flick - lift;
		ctx.fillStyle = i === 1 ? "rgba(255, 220, 90, 0.95)" : "rgba(240, 80, 20, 0.9)";
		ctx.beginPath();
		ctx.moveTo(hx - 4, e.y - lift);
		ctx.quadraticCurveTo(hx - 5, hy + 6, hx, hy);
		ctx.quadraticCurveTo(hx + 5, hy + 6, hx + 4, e.y - lift);
		ctx.fill();
	}
	if (e.boss) {
		const ratio = Math.max(0, e.hp / e.maxHp);
		ctx.fillStyle = "rgba(18, 16, 10, 0.7)";
		ctx.fillRect(e.x - e.r, e.y - e.r - 16, e.r * 2, 4);
		ctx.fillStyle = pal.body;
		ctx.fillRect(e.x - e.r, e.y - e.r - 16, e.r * 2 * ratio, 4);
	}
}
function drawApe(ctx, e, sim, t) {
	const facing = Math.hypot(e.vx, e.vy) > 4 ? Math.atan2(e.vy, e.vx) : Math.atan2(sim.player.y - e.y, sim.player.x - e.x);
	const moving = Math.hypot(e.vx, e.vy) > 8;
	const stride = moving ? Math.sin(t * 14) : Math.sin(t * 2) * .25;
	const step = moving ? Math.abs(stride) : 0;
	const R = Math.max(26, e.r);
	shadow(ctx, e.x, e.y + 2, R * .88 - step * 3, R * .3);
	ctx.save();
	ctx.translate(e.x, e.y - step * 4 - R * .1);
	ctx.rotate(moving ? Math.cos(facing) * .14 : 0);
	drawZombieBody(ctx, R, facing, stride, moving ? 1.3 : .2, ZOMBIE_RUNNER, moving ? 1 : .2, e.flash, 3, false, moving ? Math.cos(facing) : 0, moving ? Math.sin(facing) : 0);
	ctx.restore();
}
function drawCovers(ctx, sim) {
	const now = performance.now() / 1e3;
	for (const c of sim.covers) {
		if (!c.alive || c.prop !== void 0) continue;
		if (c.tree) {
			drawTree(ctx, c, now);
			continue;
		}
		if (c.wall) {
			ctx.fillStyle = "#4e555c";
			ctx.beginPath();
			ctx.roundRect(c.x - c.r, c.y - c.r * .72, c.r * 2, c.r * 1.44, 3);
			ctx.fill();
			ctx.fillStyle = "#8b939c";
			ctx.fillRect(c.x - c.r + 2, c.y - c.r * .72, c.r * 2 - 4, 4);
			continue;
		}
		const jolt = c.hit > 0 ? Math.sin(c.hit * 70) * 2.4 : 0;
		shadow(ctx, c.x + jolt, c.y + 4, c.r * .8, c.r * .28);
		ctx.fillStyle = c.burn > 0 ? "#5a3218" : "#6a4a2c";
		ctx.beginPath();
		ctx.ellipse(c.x + jolt, c.y, c.r, c.r * .72, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.strokeStyle = "#3e2a18";
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.ellipse(c.x, c.y - 2, c.r * .86, c.r * .28, 0, 0, Math.PI * 2);
		ctx.stroke();
		ctx.strokeStyle = "#c4a06a";
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.ellipse(c.x, c.y + 3, c.r * .7, c.r * .22, 0, 0, Math.PI * 2);
		ctx.stroke();
		const ratio = Math.max(0, c.hp / c.max);
		ctx.fillStyle = "rgba(16,12,8,0.65)";
		ctx.fillRect(c.x - 12, c.y - c.r - 8, 24, 3);
		ctx.fillStyle = "#d7a15a";
		ctx.fillRect(c.x - 12, c.y - c.r - 8, 24 * ratio, 3);
		if (c.burn > 0) drawFire(ctx, c.x, c.y - c.r * .4, .8, Math.sin(performance.now() / 70 + c.x));
	}
}
function drawTree(ctx, c, now) {
	const top = paintTree(ctx, c.x, c.y, c.r, now, {
		burn: c.burn > 0,
		hit: c.hit
	});
	if (c.burn > 0) drawFire(ctx, top.x + Math.sin(now * 8) * 4, top.y, 1.05, Math.sin(now * 14 + c.x));
}
/** Сжатие глубины: насколько смещение «к камере» видно по вертикали экрана. */
var KZ = .78;
/** Точка тела в мире героя: X вправо по экрану, Z к камере (вниз по экрану), H вверх от земли. */
var P3 = class {
	X = 0;
	Z = 0;
	H = 0;
	set(X, Z, H) {
		this.X = X;
		this.Z = Z;
		this.H = H;
		return this;
	}
};
var clamp = (v, a, b) => v < a ? a : v > b ? b : v;
var lerp = (a, b, k) => a + (b - a) * k;
var smooth = (k) => {
	const c = clamp(k, 0, 1);
	return c * c * (3 - 2 * c);
};
var angDiff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
var follow = (cur, target, rate, dt) => cur + (target - cur) * (1 - Math.exp(-rate * dt));
var followAng = (cur, target, rate, dt) => cur + angDiff(target, cur) * (1 - Math.exp(-rate * dt));
/**
* Двухзвенная обратная кинематика: бедро/плечо → колено/локоть → стопа/кисть.
* pole задаёт, в какую сторону гнётся сустав. Результат кладётся в out.
*/
function ik(out, root, tip, l1, l2, pole) {
	let dx = tip.X - root.X;
	let dz = tip.Z - root.Z;
	let dh = tip.H - root.H;
	let d = Math.sqrt(dx * dx + dz * dz + dh * dh);
	if (d < 1e-4) {
		dx = 0;
		dz = 0;
		dh = -1;
		d = 1;
	}
	const ux = dx / d;
	const uz = dz / d;
	const uh = dh / d;
	const dist = clamp(d, Math.abs(l1 - l2) + .05, l1 + l2 - .05);
	const a = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist);
	const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
	let px = pole.X;
	let pz = pole.Z;
	let ph = pole.H;
	const dot = px * ux + pz * uz + ph * uh;
	px -= ux * dot;
	pz -= uz * dot;
	ph -= uh * dot;
	let pl = Math.sqrt(px * px + pz * pz + ph * ph);
	if (pl < 1e-4) {
		px = -uz;
		pz = ux;
		ph = 0;
		pl = Math.sqrt(px * px + pz * pz) || 1;
	}
	out.X = root.X + ux * a + px / pl * hgt;
	out.Z = root.Z + uz * a + pz / pl * hgt;
	out.H = root.H + uh * a + ph / pl * hgt;
}
var SCARF_SEG = 2.7;
var PUFF_N = 10;
/** Хвосты и пыль живут от кадра к кадру, поэтому у каждого тела свой «ригг». */
var Rig = class {
	init = false;
	lastT = 0;
	lastX = 0;
	lastY = 0;
	dt = 0;
	seed = Math.random() * 100;
	phase = Math.random();
	prevPhase = 0;
	spd = 0;
	mb = 0;
	vsx = 0;
	vsy = 0;
	ax = 0;
	ay = 0;
	lastAim = 0;
	aimRate = 0;
	yawP = 0;
	yawH = 0;
	glance = 0;
	pivot = 0;
	skidT = 0;
	ready = 0;
	leanX = 0;
	leanZ = 0;
	hurtS = 0;
	breath = 0;
	panic = 0;
	blink = 0;
	nextBlink = 1.5;
	packY = 0;
	packV = 0;
	packX = 0;
	bobS = 0;
	scarf = /* @__PURE__ */ new Float64Array(36);
	scarfInit = false;
	/** Где ворот героя (куда крепится шарф); пишет отрисовка предыдущего кадра. */
	anX = 0;
	anZ = 0;
	anH = 38;
	puffs = /* @__PURE__ */ new Float32Array(60);
	puffCursor = 0;
	puffCount = 0;
	deadSide = 1;
	wasDying = false;
};
var rigs = /* @__PURE__ */ new WeakMap();
function rigFor(body) {
	let r = rigs.get(body);
	if (!r) {
		r = new Rig();
		rigs.set(body, r);
	}
	return r;
}
/** Двигает ригг на один кадр. Возвращает false, если время не ушло вперёд (повторная отрисовка того же кадра). */
function stepRig(r, i) {
	const jump = Math.hypot(i.x - r.lastX, i.y - r.lastY);
	if (!r.init || i.t < r.lastT - .25 || jump > 260) {
		r.init = true;
		r.lastT = i.t - .016;
		r.lastX = i.x;
		r.lastY = i.y;
		r.yawP = i.aim;
		r.yawH = i.aim;
		r.lastAim = i.aim;
		r.vsx = 0;
		r.vsy = 0;
		r.scarfInit = false;
		r.puffCount = 0;
		r.prevPhase = r.phase;
		r.nextBlink = i.t + 1 + r.seed % 2;
	}
	let dt = i.t - r.lastT;
	if (!(dt > 5e-4)) return false;
	if (dt > .066) dt = .066;
	const dx = i.x - r.lastX;
	const dy = i.y - r.lastY;
	r.lastT = i.t;
	r.lastX = i.x;
	r.lastY = i.y;
	r.dt = dt;
	const dirx = i.moving ? Math.cos(i.walkAng) : 0;
	const diry = i.moving ? Math.sin(i.walkAng) : 0;
	const tvx = dirx * i.speed;
	const tvy = diry * i.speed;
	const rv = 15;
	r.ax = follow(r.ax, (tvx - r.vsx) * rv, 9, dt);
	r.ay = follow(r.ay, (tvy - r.vsy) * rv, 9, dt);
	r.vsx = follow(r.vsx, tvx, rv, dt);
	r.vsy = follow(r.vsy, tvy, rv, dt);
	r.spd = follow(r.spd, i.moving ? i.speed : 0, 13, dt);
	r.mb = follow(r.mb, clamp((r.spd - 22) / 70, 0, 1), 11, dt);
	r.prevPhase = r.phase;
	if (r.spd > 12 && !i.dodging && !i.dying) {
		const k = Math.min(1, r.spd / 250);
		const cadence = 1.4 + 2.8 * Math.pow(k, .9);
		r.phase = (r.phase + cadence * dt * (1 + r.panic * .12)) % 1;
	}
	const d = angDiff(Math.hypot(r.vsx, r.vsy) > 12 ? Math.atan2(r.vsy, r.vsx) : i.aim, i.aim);
	const ad = Math.abs(d);
	let off = 0;
	if (ad < .9) off = d;
	else if (ad < 2.2) off = Math.sign(d) * .9 * (1 - (ad - .9) / 1.3);
	const wantP = i.aim + off * clamp(r.mb * 1.6, 0, 1);
	if (r.mb > .2) {
		r.pivot = 0;
		r.yawP = followAng(r.yawP, wantP, 12, dt);
	} else {
		const gap = Math.abs(angDiff(wantP, r.yawP));
		if (gap > .8) r.pivot = 1;
		else if (gap < .12) r.pivot = 0;
		if (r.pivot) r.yawP = followAng(r.yawP, wantP, 16, dt);
	}
	const aimVel = angDiff(i.aim, r.lastAim) / dt;
	r.lastAim = i.aim;
	r.aimRate = follow(r.aimRate, aimVel, 14, dt);
	const calm = (1 - r.mb) * (1 - i.kick) * (i.threat ? .35 : 1) * (1 - i.injury * .6);
	const look = Math.sin(i.t * .37 + r.seed) * Math.sin(i.t * .93 + r.seed * 2.1) * .55 * calm;
	r.glance = follow(r.glance, look, 3, dt);
	const lead = clamp(r.aimRate * .045, -.4, .4);
	r.yawH = followAng(r.yawH, i.aim + lead + r.glance, 19, dt);
	const readyT = i.kick > .02 ? 1 : i.threat ? .62 : 0;
	r.ready = follow(r.ready, readyT, readyT > r.ready ? 15 : 1.2, dt);
	r.panic = follow(r.panic, clamp(i.injury * 1.2 + r.spd / 420, 0, 1), 2, dt);
	r.breath += dt * (2.2 + r.panic * 3.4);
	r.hurtS = follow(r.hurtS, i.hurt, i.hurt > r.hurtS ? 30 : 9, dt);
	const k0 = clamp(r.spd / 250, 0, 1.2);
	let tlx = r.vsx * .0215 + r.ax * .0021;
	let tlz = r.vsy * .0215 + r.ay * .0021;
	const lm = Math.hypot(tlx, tlz);
	const cap = 4.2 + 3.6 * k0;
	if (lm > cap) {
		tlx *= cap / lm;
		tlz *= cap / lm;
	}
	r.leanX = follow(r.leanX, tlx, 14, dt);
	r.leanZ = follow(r.leanZ, tlz, 14, dt);
	if (r.blink > 0) r.blink = Math.max(0, r.blink - dt);
	if (i.t >= r.nextBlink) {
		r.blink = .13;
		r.nextBlink = i.t + 2.1 + (Math.sin(i.t * 12.9898 + r.seed) * 43758.5453 % 1 + 1) % 1 * 3.4;
	}
	const bobT = r.bobS;
	r.packV += ((bobT - r.packY) * 460 - r.packV * 15) * dt;
	r.packY += r.packV * dt;
	r.packY = clamp(r.packY, -3.2, 3.2);
	r.packX = follow(r.packX, -r.vsx * .013 + r.ax * .0011, 10, dt);
	stepScarf(r, i, dx, dy, dt);
	const n = PUFF_N;
	for (let p = 0; p < n; p++) {
		const o = p * 6;
		if (r.puffs[o + 3] <= 0) continue;
		r.puffs[o + 2] += dt;
		if (r.puffs[o + 2] >= r.puffs[o + 3]) r.puffs[o + 3] = 0;
	}
	if (r.spd > 150 && !i.dodging && !i.dying) {
		const f = r.phase;
		const p0 = r.prevPhase;
		const a = Math.cos(r.yawP);
		const b = Math.sin(r.yawP);
		const vl = Math.hypot(r.vsx, r.vsy) || 1;
		const fx = r.vsx / vl;
		const fy = r.vsy / vl;
		const strong = clamp((r.spd - 150) / 100, .2, 1);
		if (p0 > f) spawnPuff(r, i.x + fx * 7 + b * 3.3, i.y + fy * 7 - a * 3.3, strong);
		else if (p0 < .5 && f >= .5) spawnPuff(r, i.x + fx * 7 - b * 3.3, i.y + fy * 7 + a * 3.3, strong);
	}
	const acc = Math.hypot(r.ax, r.ay);
	r.skidT -= dt;
	if (r.spd > 70 && acc > 2600 && r.skidT <= 0 && !i.dodging && !i.dying) {
		r.skidT = .06;
		const vl = Math.hypot(r.vsx, r.vsy) || 1;
		spawnPuff(r, i.x - r.vsx / vl * 4, i.y - r.vsy / vl * 4 + 2, clamp(acc / 6e3, .4, 1));
	}
	return true;
}
function spawnPuff(r, x, y, k) {
	const o = r.puffCursor % PUFF_N * 6;
	r.puffCursor += 1;
	r.puffs[o] = x;
	r.puffs[o + 1] = y;
	r.puffs[o + 2] = 0;
	r.puffs[o + 3] = .34 + k * .16;
	r.puffs[o + 4] = 2.2 + k * 2.2;
	r.puffs[o + 5] = k;
}
/** Узлы шарфа считаются как верлет-цепочка в мировой плоскости героя. */
function stepScarf(r, i, dx, dy, dt) {
	const s = r.scarf;
	const n = 6;
	if (!r.scarfInit) {
		for (let k = 0; k < n; k++) {
			const o = k * 6;
			s[o] = 0;
			s[o + 1] = 0;
			s[o + 2] = 38 - k * SCARF_SEG;
			s[o + 3] = s[o];
			s[o + 4] = s[o + 1];
			s[o + 5] = s[o + 2];
		}
		r.scarfInit = true;
	}
	for (let k = 1; k < n; k++) {
		const o = k * 6;
		s[o] -= dx;
		s[o + 1] -= dy;
		s[o + 3] -= dx;
		s[o + 4] -= dy;
	}
	const damp = Math.pow(.0035, dt);
	const grav = 120 * dt * dt;
	const t = i.t;
	const run = clamp(r.spd / 250, 0, 1);
	for (let k = 1; k < n; k++) {
		const o = k * 6;
		const vx = (s[o] - s[o + 3]) * damp;
		const vz = (s[o + 1] - s[o + 4]) * damp;
		const vh = (s[o + 2] - s[o + 5]) * damp;
		s[o + 3] = s[o];
		s[o + 4] = s[o + 1];
		s[o + 5] = s[o + 2];
		const flutter = (.18 + run * .5) * k * .12;
		s[o] += vx + Math.sin(t * 7.3 + k * 1.7 + r.seed) * flutter * dt * 60 * .06;
		s[o + 1] += vz + Math.cos(t * 6.1 + k * 2.3 + r.seed) * flutter * dt * 60 * .05;
		s[o + 2] += vh - grav * (1 - run * .55);
		if (s[o + 2] < 3) s[o + 2] = 3;
	}
	s[0] = r.anX;
	s[1] = r.anZ;
	s[2] = r.anH;
	for (let pass = 0; pass < 3; pass++) for (let k = 1; k < n; k++) {
		const a = (k - 1) * 6;
		const b = k * 6;
		let ex = s[b] - s[a];
		let ez = s[b + 1] - s[a + 1];
		let eh = s[b + 2] - s[a + 2];
		const len = Math.sqrt(ex * ex + ez * ez + eh * eh) || 1e-4;
		const diff = (len - SCARF_SEG) / len;
		ex *= diff;
		ez *= diff;
		eh *= diff;
		if (k === 1) {
			s[b] -= ex;
			s[b + 1] -= ez;
			s[b + 2] -= eh;
		} else {
			s[a] += ex * .5;
			s[a + 1] += ez * .5;
			s[a + 2] += eh * .5;
			s[b] -= ex * .5;
			s[b + 1] -= ez * .5;
			s[b + 2] -= eh * .5;
		}
	}
}
var TAU = Math.PI * 2;
function drawPlayer(ctx, sim, t) {
	if (sim.heroHidden) return;
	if (!sim.coop) {
		paintRobot(ctx, sim, sim.player, t, "#2c3440", "#7dffe8", -1);
		return;
	}
	const crew = [{
		slot: 0,
		body: sim.player
	}, ...sim.allies.filter((a) => a.connected).map((a) => ({
		slot: a.slot,
		body: a
	}))];
	crew.sort((a, b) => Number(a.slot === sim.viewSlot) - Number(b.slot === sim.viewSlot));
	for (const item of crew) {
		if (!item.body.alive && !item.body.dying && !item.body.away) continue;
		const color = PILOT_COLORS[sim.tints[item.slot] ?? item.slot] ?? PILOT_COLORS[0];
		ctx.save();
		ctx.globalAlpha = item.body.away && !item.body.alive ? .35 : 1;
		paintRobot(ctx, sim, item.body, t, color, color, item.slot);
		ctx.restore();
	}
}
var BASE = {
	ol: "#1d130d",
	skin: "#f1c096",
	skinD: "#cd9366",
	skinL: "#fbd9b8",
	hair: "#4a3020",
	hairL: "#6e4a30",
	cap: "#2f3b5e",
	capD: "#1b2440",
	capL: "#506290",
	badge: "#e8c04e",
	jacket: "#e28b31",
	jacketD: "#a65a1a",
	jacketL: "#f8bd64",
	jacketK: "#6c3a12",
	pants: "#47587a",
	pantsD: "#2c374f",
	pantsL: "#6a7ea6",
	belt: "#2b1d14",
	buckle: "#e0b84a",
	pouch: "#7a6540",
	boot: "#2e241e",
	bootD: "#18120f",
	bootL: "#51423a",
	sole: "#0f0b09",
	glove: "#41332b",
	gloveL: "#614c40",
	pack: "#6b8650",
	packD: "#445b32",
	packL: "#8eaa66",
	strap: "#2e2a22",
	roll: "#c0a068",
	rollD: "#8c7144",
	scarf: "#d93c32",
	scarfD: "#8f1f1a",
	scarfL: "#f2735c",
	steel: "#4a525e",
	steelD: "#2b3038",
	steelL: "#7b8592",
	wood: "#7c4f2c",
	woodD: "#4d2f1a",
	woodL: "#a97b4d",
	blood: "#a9141c",
	bloodD: "#6e0c12",
	gauze: "#eee7d4",
	gauzeD: "#b9ae92",
	eye: "#fffdf6",
	pupil: "#1b130e",
	mouth: "#6a3a2a",
	blush: "#e8957a"
};
var palCache = [BASE];
function flashColor(hex, k) {
	const n = parseInt(hex.slice(1), 16);
	const m = .55 * k;
	return `rgb(${Math.round((n >> 16 & 255) + (255 - (n >> 16 & 255)) * m)},${Math.round((n >> 8 & 255) + (240 - (n >> 8 & 255)) * m)},${Math.round((n & 255) + (225 - (n & 255)) * m)})`;
}
/** Палитра со вспышкой от укуса (6 ступеней, без ctx.filter — он тяжёлый на телефоне). */
var TINT = null;
var tintCache = /* @__PURE__ */ new Map();
function shade(hex, k) {
	const n = parseInt(hex.slice(1), 16);
	const f = (v) => Math.round(clamp(k < 0 ? v * (1 + k) : v + (255 - v) * k, 0, 255));
	return `rgb(${f(n >> 16 & 255)},${f(n >> 8 & 255)},${f(n & 255)})`;
}
function palette(hurt) {
	const level = Math.round(clamp(hurt, 0, 1) * 5);
	if (TINT) {
		const key = TINT + level;
		const hit = tintCache.get(key);
		if (hit) return hit;
		const out = { ...palette0(level) };
		out.scarf = level ? flashColor(TINT, level / 5) : TINT;
		out.scarfD = shade(TINT, -.45);
		out.scarfL = shade(TINT, .35);
		out.badge = out.scarf;
		tintCache.set(key, out);
		return out;
	}
	return palette0(level);
}
function palette0(level) {
	const hit = palCache[level];
	if (hit) return hit;
	const out = {};
	const src = BASE;
	for (const key in src) out[key] = key === "ol" ? src[key] : flashColor(src[key], level / 5);
	const p = out;
	palCache[level] = p;
	return p;
}
var HIP_H = 20.2;
var THIGH = 10.3;
var SHIN = 10;
var ANKLE_H = 2.5;
var SHO_S = 8;
var UPPER_ARM = 8.2;
var FOREARM = 7.9;
var HEAD_R = 6.7;
var OLW = .9;
var GUNS = {
	"": {
		muz: 25,
		ra: 2.4,
		rh: -4.4,
		la: 13.5,
		lh: -1.6
	},
	mg: {
		muz: 29,
		ra: 2.6,
		rh: -5.2,
		la: 15.5,
		lh: -2.4
	},
	lance: {
		muz: 29.4,
		ra: 2.2,
		rh: -4.2,
		la: 13.2,
		lh: -1.5
	}
};
var Pose = class {
	yawG = 0;
	yawT = 0;
	yawP = 0;
	yawH = 0;
	cG = 1;
	sG = 0;
	cT = 1;
	sT = 0;
	cP = 1;
	sP = 0;
	cH = 1;
	sH = 0;
	gunPitch = 0;
	cp = 1;
	sp = 0;
	breathe = 0;
	injury = 0;
	limp = 0;
	hurt = 0;
	kick = 0;
	dead = false;
	deadK = 0;
	tuck = 0;
	held = "";
	gunFree = 0;
	dropX = 0;
	dropY = 0;
	dropA = 0;
	pc = new P3();
	waist = new P3();
	chest = new P3();
	sho = new P3();
	neck = new P3();
	head = new P3();
	shR = new P3();
	shL = new P3();
	elR = new P3();
	elL = new P3();
	hnR = new P3();
	hnL = new P3();
	gun = new P3();
	hip = [new P3(), new P3()];
	knee = [new P3(), new P3()];
	ank = [new P3(), new P3()];
	heel = [new P3(), new P3()];
	toe = [new P3(), new P3()];
	pack = new P3();
	tmp = new P3();
	tmp2 = new P3();
	pole = new P3();
	liftA = 0;
	liftB = 0;
	hwWaist = 0;
	hwSho = 0;
};
var S = new Pose();
var PX = 0;
var PY = 0;
function pr(p) {
	PX = p.X;
	PY = p.Z * KZ - p.H;
}
function place(out, base, c, s, a, side, h) {
	out.X = base.X + a * c - side * s;
	out.Z = base.Z + a * s + side * c;
	out.H = base.H + h;
	return out;
}
function hw(yawC, yawS, ws, ds) {
	return Math.sqrt(ws * ws * yawS * yawS + ds * ds * yawC * yawC);
}
function gunPoint(out, ga, gs, gh) {
	const g = S.gun;
	out.X = g.X + ga * S.cp * S.cG - gs * S.sG - gh * S.sp * S.cG;
	out.Z = g.Z + ga * S.cp * S.sG + gs * S.cG - gh * S.sp * S.sG;
	out.H = g.H + ga * S.sp + gh * S.cp;
	return out;
}
var leanF = (h) => Math.pow(clamp((h - 14) / 33, 0, 1.2), 1.2);
function solve(r, d) {
	r.dt;
	const mb = r.mb;
	const runc = Math.min(1, r.spd / 250);
	const phs = r.phase;
	const dead = d.dying;
	const dk = dead ? d.deadK : 0;
	const c1 = smooth(dk / .55);
	const inj = d.injury;
	const limp = clamp((inj - .45) / .4, 0, 1);
	const rolling = d.roll >= 0;
	const tk = rolling ? Math.pow(Math.sin(clamp(d.roll * 1.12, 0, 1) * Math.PI), .6) : 0;
	const kick = d.kick;
	S.yawG = d.aim;
	S.yawP = r.yawP;
	S.yawT = d.aim + angDiff(r.yawP, d.aim) * .2 - .11 * runc * Math.sin(phs * TAU) * mb;
	S.yawH = r.yawH;
	S.cG = Math.cos(S.yawG);
	S.sG = Math.sin(S.yawG);
	S.cT = Math.cos(S.yawT);
	S.sT = Math.sin(S.yawT);
	S.cP = Math.cos(S.yawP);
	S.sP = Math.sin(S.yawP);
	S.cH = Math.cos(S.yawH);
	S.sH = Math.sin(S.yawH);
	S.injury = inj;
	S.limp = limp;
	S.hurt = d.hurt;
	S.kick = kick;
	S.dead = dead;
	S.deadK = dk;
	S.tuck = tk;
	S.held = d.held;
	S.breathe = (Math.sin(r.breath) * .5 + .5) * (.55 + r.panic * .9);
	const duty = lerp(.62, .44, runc);
	const bobA = .5 + 1.5 * runc;
	const bobUp = Math.cos((phs - duty * .5) * TAU * 2) * bobA * mb * (dead || rolling ? 0 : 1);
	r.bobS = bobUp;
	const pcH = HIP_H - (runc * 1.6 * mb + limp * 1.3 + c1 * 9.2 + tk * 8.5) + bobUp + S.breathe * .12 * (1 - mb);
	const drop = HIP_H - pcH;
	const idleShift = Math.sin(d.t * .8 + r.seed) * .7 * (1 - mb);
	const sway = Math.sin(phs * TAU) * (.6 + .9 * runc) * mb * (1 + limp * .8) * (dead || rolling ? 0 : 1) + idleShift;
	S.pc.set(-S.sP * sway, S.cP * sway, pcH);
	let LX = r.leanX;
	let LZ = r.leanZ;
	LX += -S.cG * kick * 1 - S.cT * r.hurtS * 3.6 + S.cT * inj * 1.5;
	LZ += -S.sG * kick * 1 - S.sT * r.hurtS * 3.6 + S.sT * inj * 1.5;
	if (dead) {
		const stag = Math.sin(clamp(dk / .28, 0, 1) * Math.PI) * (1 - c1) * -5.5 + c1 * 6;
		LX += S.cT * stag;
		LZ += S.sT * stag;
	}
	if (tk > 0) {
		LX += S.cT * tk * 3.5;
		LZ += S.sT * tk * 3.5;
	}
	const upper = (out, h, sideOff = 0) => {
		const f = leanF(h);
		out.X = S.pc.X * .6 + LX * f - S.sT * sideOff;
		out.Z = S.pc.Z * .6 + LZ * f + S.cT * sideOff;
		out.H = h - drop;
		return out;
	};
	const br = S.breathe;
	upper(S.waist, 22.5);
	S.waist.H += br * .06;
	upper(S.chest, 30.6);
	S.chest.H += br * .22;
	upper(S.sho, 36.2);
	S.sho.H += br * .4 - kick * .3;
	upper(S.neck, 39.6);
	S.neck.H += br * .45;
	upper(S.head, 47.2);
	S.head.H += br * .55 - inj * .9 - c1 * 3.2 - tk * 3.4;
	if (dead) {
		S.head.X += S.cT * c1 * 2.6;
		S.head.Z += S.sT * c1 * 2.6;
	}
	if (tk > 0) {
		S.head.X += S.cT * tk * 3;
		S.head.Z += S.sT * tk * 3;
	}
	S.hwWaist = hw(S.cT, S.sT, 7.4, 5.2);
	S.hwSho = hw(S.cT, S.sT, 8.8, 5.6);
	const sweep = 2 * (8 + 16 * Math.pow(Math.min(1, r.spd / 250), .8)) * duty;
	const liftMax = lerp(2.2, 6.2, runc);
	const sepW = 3.6 - .8 * runc;
	const vl = Math.hypot(r.vsx, r.vsy);
	const svx = vl > 6 ? r.vsx / vl : S.cP;
	const svz = vl > 6 ? r.vsy / vl : S.sP;
	for (let k = 0; k < 2; k++) {
		const side = k === 0 ? -1 : 1;
		const psi = (phs + k * .5) % 1;
		let off;
		let lift = 0;
		if (psi < duty) off = sweep * (.5 - psi / duty);
		else {
			const u = (psi - duty) / (1 - duty);
			off = sweep * (-.5 + u * u * (3 - 2 * u));
			lift = Math.pow(Math.sin(Math.PI * u), .85) * liftMax;
		}
		const hurtLeg = k === 0 ? 1 - limp * .35 : 1;
		off *= hurtLeg;
		if (k === 0) lift *= 1 - limp * .7;
		const gx = S.pc.X + svx * off - S.sP * side * sepW;
		const gz = S.pc.Z + svz * off + S.cP * side * sepW;
		const ia = k === 0 ? 1.8 : -1.1;
		const iw = 4.1;
		const ix = S.pc.X + S.cP * ia - S.sP * side * iw;
		const iz = S.pc.Z + S.sP * ia + S.cP * side * iw;
		let fx = lerp(ix, gx, mb);
		let fz = lerp(iz, gz, mb);
		let fh = ANKLE_H + lift * mb;
		if (dead) {
			fx = lerp(fx, S.pc.X + S.cP * 1.2 - S.sP * side * 5.2, c1 * .7);
			fz = lerp(fz, S.pc.Z + S.sP * 1.2 + S.cP * side * 5.2, c1 * .7);
		}
		if (tk > 0) {
			fx = lerp(fx, S.pc.X + S.cT * 4.5 - S.sT * side * 3.2, tk);
			fz = lerp(fz, S.pc.Z + S.sT * 4.5 + S.cT * side * 3.2, tk);
			fh = lerp(fh, 12.5, tk);
		}
		S.ank[k].set(fx, fz, fh);
		place(S.hip[k], S.pc, S.cP, S.sP, 0, side * 3.5, 0);
		S.pole.set(S.cP + side * -S.sP * .18, S.sP + side * S.cP * .18, .28);
		ik(S.knee[k], S.hip[k], S.ank[k], THIGH, SHIN, S.pole);
		const toeUp = tk > 0 ? 0 : clamp(1 - Math.abs(off) / (sweep * .5 + .01), 0, 1) * 0;
		place(S.heel[k], S.ank[k], S.cP, S.sP, -1.8, 0, -.5 + lift * mb * .35 - fh * 0 + toeUp);
		place(S.toe[k], S.ank[k], S.cP, S.sP, 5.3, 0, -1.2 - lift * mb * .25);
		S.heel[k].H = Math.max(S.heel[k].H, 1.4 + (fh - ANKLE_H) * .5);
		S.toe[k].H = Math.max(.9, S.toe[k].H);
	}
	const rd = smooth(r.ready);
	const gAhead = lerp(4.2, 5.4, rd) - kick * 2.6;
	const gSide = lerp(4.1, 2.4, rd);
	const gH = lerp(27.4, 33, rd) + bobUp * .7 + br * .3 + kick * .35 - drop * .9;
	S.gunPitch = lerp(-.3, .015, rd) + kick * .085 + Math.sin(phs * TAU * 2 + .9) * .035 * runc * mb;
	S.gunFree = 0;
	if (dead) {
		const fall = smooth((dk - .1) / .3);
		S.gunFree = fall;
		S.gunPitch = lerp(S.gunPitch, -.15, fall);
	}
	if (tk > 0) S.gunPitch = lerp(S.gunPitch, -.5, tk);
	S.cp = Math.cos(S.gunPitch);
	S.sp = Math.sin(S.gunPitch);
	const gl = leanF(gH);
	const ahead = tk > 0 ? lerp(gAhead, 1.5, tk) : gAhead;
	S.gun.X = S.pc.X * .6 + LX * gl + S.cG * ahead - S.sG * gSide;
	S.gun.Z = S.pc.Z * .6 + LZ * gl + S.sG * ahead + S.cG * gSide;
	S.gun.H = gH;
	if (S.gunFree > 0) {
		S.gun.X += (S.cG * 9 + S.cT * 3) * S.gunFree;
		S.gun.Z += (S.sG * 9 + S.sT * 3 + 4) * S.gunFree;
		S.gun.H = lerp(gH, 3.2, S.gunFree);
	}
	const spec = GUNS[d.held] ?? GUNS[""];
	place(S.shR, S.sho, S.cT, S.sT, 0, SHO_S, 0);
	place(S.shL, S.sho, S.cT, S.sT, 0, -8, 0);
	S.shR.H -= .4;
	S.shL.H -= .4;
	gunPoint(S.hnR, spec.ra, .9, spec.rh);
	gunPoint(S.hnL, spec.la, -.8, spec.lh);
	if (tk > 0) {
		place(S.tmp, S.chest, S.cT, S.sT, 5.6, 2.6, 0);
		S.hnR.X = lerp(S.hnR.X, S.tmp.X, tk * .8);
		S.hnR.Z = lerp(S.hnR.Z, S.tmp.Z, tk * .8);
		S.hnR.H = lerp(S.hnR.H, S.tmp.H, tk * .8);
		place(S.tmp, S.chest, S.cT, S.sT, 6.2, -2.8, 0);
		S.hnL.X = lerp(S.hnL.X, S.tmp.X, tk * .8);
		S.hnL.Z = lerp(S.hnL.Z, S.tmp.Z, tk * .8);
		S.hnL.H = lerp(S.hnL.H, S.tmp.H, tk * .8);
	}
	if (S.gunFree > 0) {
		const sw = Math.sin(d.t * 3.1 + r.seed) * .6;
		for (let k = 0; k < 2; k++) {
			const hand = k === 0 ? S.hnR : S.hnL;
			const sh = k === 0 ? S.shR : S.shL;
			const side = k === 0 ? 1 : -1;
			const hx = sh.X + S.cT * 1.8 * c1 - S.sT * side * 2.2 + sw;
			const hz = sh.Z + S.sT * 1.8 * c1 + S.cT * side * 2.2;
			const hh = sh.H - 14.2 + (1 - S.gunFree) * 6;
			hand.X = lerp(hand.X, hx, S.gunFree);
			hand.Z = lerp(hand.Z, hz, S.gunFree);
			hand.H = lerp(hand.H, hh, S.gunFree);
		}
	}
	S.pole.set(-S.sT * .8 - S.cT * .25, S.cT * .8 - S.sT * .25, -1);
	ik(S.elR, S.shR, S.hnR, UPPER_ARM, FOREARM, S.pole);
	S.pole.set(S.sT * .8 - S.cT * .25, -S.cT * .8 - S.sT * .25, -1);
	ik(S.elL, S.shL, S.hnL, UPPER_ARM, FOREARM, S.pole);
	place(S.pack, S.chest, S.cT, S.sT, -8, 0, -.6 + r.packY * .6);
	S.pack.X += r.packX;
	place(S.tmp, S.neck, S.cT, S.sT, -3.4, -2.2, -.8);
	r.anX = S.tmp.X;
	r.anZ = S.tmp.Z;
	r.anH = S.tmp.H;
}
function tube(ctx, x0, y0, x1, y1, w, col, ol, olw = OLW) {
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.beginPath();
	ctx.moveTo(x0, y0);
	ctx.lineTo(x1, y1);
	ctx.strokeStyle = ol;
	ctx.lineWidth = w + olw * 2;
	ctx.stroke();
	ctx.strokeStyle = col;
	ctx.lineWidth = w;
	ctx.stroke();
}
function limb(ctx, a, b, c, w1, w2, col, hi, sh, ol, far) {
	pr(a);
	const ax = PX;
	const ay = PY;
	pr(b);
	const bx = PX;
	const by = PY;
	pr(c);
	const cx = PX;
	const cy = PY;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	ctx.strokeStyle = ol;
	ctx.lineWidth = w1 + OLW * 2;
	ctx.beginPath();
	ctx.moveTo(ax, ay);
	ctx.lineTo(bx, by);
	ctx.stroke();
	ctx.lineWidth = w2 + OLW * 2;
	ctx.beginPath();
	ctx.moveTo(bx, by);
	ctx.lineTo(cx, cy);
	ctx.stroke();
	ctx.strokeStyle = col;
	ctx.lineWidth = w1;
	ctx.beginPath();
	ctx.moveTo(ax, ay);
	ctx.lineTo(bx, by);
	ctx.stroke();
	ctx.lineWidth = w2;
	ctx.beginPath();
	ctx.moveTo(bx, by);
	ctx.lineTo(cx, cy);
	ctx.stroke();
	if (far) return;
	ctx.strokeStyle = hi;
	ctx.globalAlpha *= .55;
	ctx.lineWidth = w1 * .3;
	ctx.beginPath();
	ctx.moveTo(ax - w1 * .18, ay - w1 * .16);
	ctx.lineTo(bx - w1 * .18, by - w1 * .16);
	ctx.stroke();
	ctx.lineWidth = w2 * .3;
	ctx.beginPath();
	ctx.moveTo(bx - w2 * .18, by - w2 * .16);
	ctx.lineTo(cx - w2 * .18, cy - w2 * .16);
	ctx.stroke();
	ctx.strokeStyle = sh;
	ctx.globalAlpha *= .7;
	ctx.lineWidth = w1 * .28;
	ctx.beginPath();
	ctx.moveTo(ax + w1 * .22, ay + w1 * .2);
	ctx.lineTo(bx + w1 * .22, by + w1 * .2);
	ctx.stroke();
	ctx.lineWidth = w2 * .28;
	ctx.beginPath();
	ctx.moveTo(bx + w2 * .22, by + w2 * .2);
	ctx.lineTo(cx + w2 * .22, cy + w2 * .2);
	ctx.stroke();
	ctx.globalAlpha /= .385;
}
function paintLeg(ctx, P, k, far) {
	limb(ctx, S.hip[k], S.knee[k], S.ank[k], 5.6, 4.7, far ? P.pantsD : P.pants, P.pantsL, P.pantsD, P.ol, far);
	pr(S.knee[k]);
	if (!far) {
		ctx.fillStyle = "rgba(20,28,44,0.28)";
		ctx.beginPath();
		ctx.arc(PX + .3, PY + .3, 2.1, 0, TAU);
		ctx.fill();
	}
	pr(S.heel[k]);
	const hx = PX;
	const hy = PY;
	pr(S.toe[k]);
	const tx = PX;
	const ty = PY;
	ctx.lineCap = "round";
	ctx.strokeStyle = P.sole;
	ctx.lineWidth = 6.6;
	ctx.beginPath();
	ctx.moveTo(hx, hy + .9);
	ctx.lineTo(tx, ty + .9);
	ctx.stroke();
	tube(ctx, hx, hy, tx, ty, 4.7, far ? P.bootD : P.boot, P.ol);
	if (!far) {
		ctx.strokeStyle = P.bootL;
		ctx.globalAlpha *= .7;
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.moveTo(hx + (tx - hx) * .25, hy - 1.3);
		ctx.lineTo(tx - (tx - hx) * .12, ty - 1.3);
		ctx.stroke();
		ctx.globalAlpha /= .7;
	}
	pr(S.ank[k]);
	ctx.fillStyle = far ? P.pantsD : P.pants;
	ctx.beginPath();
	ctx.arc(PX, PY - .6, 2.3, 0, TAU);
	ctx.fill();
}
function roundPoly(ctx, pts, rad) {
	const n = pts.length / 2;
	ctx.beginPath();
	const mx = (pts[(n - 1) * 2] + pts[0]) / 2;
	const my = (pts[(n - 1) * 2 + 1] + pts[1]) / 2;
	ctx.moveTo(mx, my);
	for (let i = 0; i < n; i++) {
		const j = (i + 1) % n;
		ctx.arcTo(pts[i * 2], pts[i * 2 + 1], pts[j * 2], pts[j * 2 + 1], rad);
	}
	ctx.closePath();
}
var POLY = new Array(16).fill(0);
function paintTorso(ctx, P) {
	const bot = S.waist.H - 2.3;
	const top = S.sho.H + 2;
	const botX = S.waist.X;
	const topX = S.sho.X;
	const botY = S.waist.Z * KZ - bot;
	const topY = S.sho.Z * KZ - top;
	POLY[0] = botX - S.hwWaist;
	POLY[1] = botY;
	POLY[2] = botX + S.hwWaist;
	POLY[3] = botY;
	POLY[4] = topX + S.hwSho;
	POLY[5] = topY;
	POLY[6] = topX - S.hwSho;
	POLY[7] = topY;
	const pts = POLY.slice(0, 8);
	ctx.lineJoin = "round";
	roundPoly(ctx, pts, 3.6);
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.strokeStyle = P.ol;
	ctx.lineWidth = OLW * 2;
	ctx.stroke();
	roundPoly(ctx, pts, 3.6);
	ctx.fillStyle = P.jacket;
	ctx.fill();
	ctx.save();
	roundPoly(ctx, pts, 3.6);
	ctx.clip();
	ctx.fillStyle = P.jacketL;
	ctx.globalAlpha *= .55;
	ctx.fillRect(Math.min(POLY[0], POLY[6]) - 1, topY, Math.max(2.2, S.hwSho * .34), botY - topY);
	ctx.globalAlpha /= .55;
	ctx.fillStyle = P.jacketD;
	ctx.globalAlpha *= .85;
	ctx.fillRect(Math.max(POLY[2], POLY[4]) - Math.max(2.6, S.hwSho * .4), topY, 6, botY - topY);
	ctx.globalAlpha /= .85;
	ctx.fillStyle = P.jacketD;
	ctx.globalAlpha *= .45;
	ctx.fillRect(Math.min(POLY[0], POLY[6]) - 1, botY - 3.4, S.hwSho * 2 + 4, 4);
	ctx.globalAlpha /= .45;
	ctx.restore();
	const front = S.sT;
	const fa = clamp((front + .12) / .5, 0, 1);
	const cx = (botX + topX) / 2;
	const beltH = S.waist.H - 1.2;
	const beltY = S.waist.Z * KZ - beltH;
	ctx.fillStyle = P.belt;
	ctx.fillRect(botX - S.hwWaist - .3, beltY - 1.5, S.hwWaist * 2 + .6, 3);
	if (fa > 0) {
		ctx.globalAlpha *= fa;
		const bxs = botX + S.cT * 5.2;
		ctx.fillStyle = P.buckle;
		ctx.fillRect(bxs - 1.8, beltY - 1.7, 3.6, 3.4);
		ctx.fillStyle = P.belt;
		ctx.fillRect(bxs - .8, beltY - .8, 1.6, 1.6);
		for (const sd of [-1, 1]) {
			const px = botX + S.cT * 4.6 - S.sT * sd * 5.4;
			ctx.fillStyle = P.pouch;
			ctx.beginPath();
			ctx.roundRect(px - 1.9, beltY - .4, 3.8, 4.2, 1);
			ctx.fill();
		}
		const zx = cx + S.cT * 5.2;
		ctx.strokeStyle = P.jacketK;
		ctx.lineWidth = 1.1;
		ctx.beginPath();
		ctx.moveTo(zx, topY + 2.4);
		ctx.lineTo(zx + (botX - topX) * .3, beltY - 2);
		ctx.stroke();
		ctx.strokeStyle = "rgba(255,230,180,0.5)";
		ctx.lineWidth = .5;
		ctx.beginPath();
		ctx.moveTo(zx + .9, topY + 2.8);
		ctx.lineTo(zx + .9 + (botX - topX) * .3, beltY - 2.2);
		ctx.stroke();
		for (const sd of [-1, 1]) {
			const px = cx + S.cT * 5.2 - S.sT * sd * 5.2;
			const py = botY - 6.2;
			ctx.fillStyle = P.jacketD;
			ctx.beginPath();
			ctx.roundRect(px - 2.6, py - 2.2, 5.2, 5, 1.1);
			ctx.fill();
			ctx.fillStyle = P.jacketK;
			ctx.fillRect(px - 2.6, py - 2.2, 5.2, 1.2);
		}
		ctx.globalAlpha /= fa;
	}
	const inj = S.injury;
	if (inj > .18 && fa > .15) {
		const stain = (x, y, rx, ry, drip) => {
			ctx.fillStyle = P.bloodD;
			ctx.beginPath();
			ctx.ellipse(x, y, rx, ry, .3, 0, TAU);
			ctx.fill();
			ctx.fillStyle = P.blood;
			ctx.beginPath();
			ctx.ellipse(x - .4, y - .4, rx * .58, ry * .52, .3, 0, TAU);
			ctx.fill();
			if (drip > 0) {
				ctx.strokeStyle = P.bloodD;
				ctx.lineWidth = 1.1;
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(x, y + ry * .6);
				ctx.lineTo(x + .3, y + ry + drip);
				ctx.stroke();
			}
		};
		ctx.globalAlpha *= fa;
		stain(cx - S.hwSho * .55, botY - 7, 3.2, 2.6, 2.4);
		if (inj > .42) stain(cx + S.hwSho * .55, topY + 5, 3.4, 2.8, 3.2);
		if (inj > .68) {
			stain(cx - S.hwSho * .55, topY + 3.5, 3.8, 3.2, 4);
			ctx.strokeStyle = P.jacketK;
			ctx.lineWidth = 1.2;
			ctx.beginPath();
			ctx.moveTo(cx + 1.5, topY + 3);
			ctx.lineTo(cx + 3.4, topY + 5.4);
			ctx.lineTo(cx + 2, topY + 7);
			ctx.lineTo(cx + 4.4, topY + 9.6);
			ctx.stroke();
		}
		ctx.globalAlpha /= fa;
	}
}
function paintPack(ctx, P) {
	const hwp = hw(S.cT, S.sT, 6.3, 3.6);
	pr(S.pack);
	const px = PX;
	const py = PY;
	const h = 15.4;
	const top = py - h / 2;
	const rollY = top - .6;
	const rl = 6.6 * Math.max(.25, Math.abs(S.sT)) + 2.2;
	ctx.beginPath();
	ctx.roundRect(px - hwp - .4, top, hwp * 2 + .8, h, 3.4);
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.strokeStyle = P.ol;
	ctx.lineWidth = OLW * 2;
	ctx.stroke();
	ctx.beginPath();
	ctx.roundRect(px - hwp, top + .6, hwp * 2, 14.200000000000001, 3);
	ctx.fillStyle = P.pack;
	ctx.fill();
	ctx.fillStyle = P.packL;
	ctx.globalAlpha *= .5;
	ctx.fillRect(px - hwp + .6, top + 1.4, Math.max(1.4, hwp * .4), 12);
	ctx.globalAlpha /= .5;
	ctx.fillStyle = P.packD;
	ctx.fillRect(px - hwp + .6, top + h * .52, hwp * 2 - 1.2, 1.3);
	ctx.fillStyle = P.packD;
	ctx.beginPath();
	ctx.roundRect(px - hwp + .8, top + 1, hwp * 2 - 1.6, h * .34, 2);
	ctx.fill();
	ctx.fillStyle = P.buckle;
	ctx.fillRect(px - 1, top + h * .34, 2, 1.6);
	tube(ctx, px - rl, rollY, px + rl, rollY, 3.6, P.roll, P.ol);
	ctx.strokeStyle = P.rollD;
	ctx.lineWidth = 1;
	ctx.beginPath();
	ctx.moveTo(px - rl * .5, rollY - 1.4);
	ctx.lineTo(px - rl * .5, rollY + 1.4);
	ctx.moveTo(px + rl * .5, rollY - 1.4);
	ctx.lineTo(px + rl * .5, rollY + 1.4);
	ctx.stroke();
	ctx.strokeStyle = "rgba(255,240,200,0.5)";
	ctx.lineWidth = .8;
	ctx.beginPath();
	ctx.moveTo(px - rl + .8, rollY - 1);
	ctx.lineTo(px + rl - .8, rollY - 1);
	ctx.stroke();
}
function paintScarfRing(ctx, P) {
	pr(S.neck);
	const rx = hw(S.cT, S.sT, 6.4, 4.8);
	ctx.beginPath();
	ctx.ellipse(PX, PY + .2, rx + OLW, 4.1000000000000005, 0, 0, TAU);
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.beginPath();
	ctx.ellipse(PX, PY + .2, rx, 3.2, 0, 0, TAU);
	ctx.fillStyle = P.scarfD;
	ctx.fill();
	ctx.beginPath();
	ctx.ellipse(PX, PY - .5, rx - .7, 2.5, 0, 0, TAU);
	ctx.fillStyle = P.scarf;
	ctx.fill();
	ctx.strokeStyle = P.scarfL;
	ctx.globalAlpha *= .6;
	ctx.lineWidth = .9;
	ctx.beginPath();
	ctx.ellipse(PX, PY - .9, rx - 1.6, 1.6, 0, Math.PI * 1.1, Math.PI * 1.65);
	ctx.stroke();
	ctx.globalAlpha /= .6;
}
function paintScarfTail(ctx, P, r) {
	const s = r.scarf;
	ctx.lineCap = "round";
	ctx.lineJoin = "round";
	for (let pass = 0; pass < 3; pass++) {
		ctx.beginPath();
		for (let k = 0; k < 6; k++) {
			const o = k * 6;
			const x = s[o];
			const y = s[o + 1] * KZ - s[o + 2];
			if (k === 0) ctx.moveTo(x, y);
			else ctx.lineTo(x, y);
		}
		if (pass === 0) {
			ctx.strokeStyle = P.ol;
			ctx.lineWidth = 7.2;
		} else if (pass === 1) {
			ctx.strokeStyle = P.scarfD;
			ctx.lineWidth = 5.2;
		} else {
			ctx.strokeStyle = P.scarf;
			ctx.lineWidth = 3.1;
		}
		ctx.stroke();
	}
	const e = 30;
	ctx.fillStyle = P.scarfD;
	ctx.beginPath();
	ctx.arc(s[e], s[31] * KZ - s[32], 2.7, 0, TAU);
	ctx.fill();
}
function paintArm(ctx, P, side, far, injured) {
	const sh = side > 0 ? S.shR : S.shL;
	const el = side > 0 ? S.elR : S.elL;
	const hn = side > 0 ? S.hnR : S.hnL;
	limb(ctx, sh, el, hn, 6.1, 5.1, far ? P.jacketD : P.jacket, P.jacketL, P.jacketD, P.ol, far);
	pr(el);
	const ex = PX;
	const ey = PY;
	pr(hn);
	ctx.fillStyle = P.jacketD;
	ctx.beginPath();
	ctx.arc(ex + (PX - ex) * .84, ey + (PY - ey) * .84, 2.7, 0, TAU);
	ctx.fill();
	ctx.beginPath();
	ctx.arc(PX, PY, 3.1, 0, TAU);
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.beginPath();
	ctx.arc(PX, PY, 2.35, 0, TAU);
	ctx.fillStyle = P.glove;
	ctx.fill();
	if (!far) {
		ctx.fillStyle = P.gloveL;
		ctx.globalAlpha *= .7;
		ctx.beginPath();
		ctx.arc(PX - .7, PY - .7, .9, 0, TAU);
		ctx.fill();
		ctx.globalAlpha /= .7;
	}
	if (injured && S.injury > .3 && !far) {
		const mx = ex + (PX - ex) * .5;
		const my = ey + (PY - ey) * .5;
		const a = Math.atan2(PY - ey, PX - ex);
		ctx.save();
		ctx.translate(mx, my);
		ctx.rotate(a);
		ctx.fillStyle = P.gauze;
		ctx.beginPath();
		ctx.roundRect(-2.4, -3.3, 4.8, 6.6, 1);
		ctx.fill();
		ctx.strokeStyle = P.gauzeD;
		ctx.lineWidth = .6;
		ctx.beginPath();
		ctx.moveTo(-.7, -3.2);
		ctx.lineTo(-.7, 3.2);
		ctx.moveTo(1, -3.2);
		ctx.lineTo(1, 3.2);
		ctx.stroke();
		ctx.fillStyle = P.blood;
		ctx.beginPath();
		ctx.arc(.4, .4, 1.2 + Math.max(0, S.injury - .5) * 2.2, 0, TAU);
		ctx.fill();
		ctx.restore();
	}
}
function gtube(ctx, a0, h0, a1, h1, w, col, ol, gs = 0) {
	gunPoint(S.tmp, a0, gs, h0);
	pr(S.tmp);
	const x0 = PX;
	const y0 = PY;
	gunPoint(S.tmp, a1, gs, h1);
	pr(S.tmp);
	tube(ctx, x0, y0, PX, PY, w, col, ol, OLW * .85);
}
function gline(ctx, a0, h0, a1, h1, w, col, gs = 0) {
	gunPoint(S.tmp, a0, gs, h0);
	pr(S.tmp);
	const x0 = PX;
	const y0 = PY;
	gunPoint(S.tmp, a1, gs, h1);
	pr(S.tmp);
	ctx.strokeStyle = col;
	ctx.lineWidth = w;
	ctx.lineCap = "round";
	ctx.beginPath();
	ctx.moveTo(x0, y0);
	ctx.lineTo(PX, PY);
	ctx.stroke();
}
function paintGun(ctx, P) {
	const held = S.held;
	if (held === "lance") {
		gtube(ctx, -14.4, -4.4, -2.4, -.6, 4.6, P.wood, P.ol);
		gline(ctx, -13.5, -4.8, -3, -1.4, 1.2, P.woodL);
		gtube(ctx, -2.6, .2, 10, .2, 4.4, P.steel, P.ol);
		gline(ctx, -1.8, 1.8, 9, 1.8, 1.1, P.steelL);
		gtube(ctx, 3.2, -1.4, 4.6, -6.2, 3, P.wood, P.ol);
		gtube(ctx, 9.4, 0, 17.4, -.1, 4, P.wood, P.ol);
		gline(ctx, 10, 1.4, 16.5, 1.3, 1, P.woodL);
		gtube(ctx, 17, .3, 23, .3, 2.1, P.steel, P.ol);
		gtube(ctx, 23, -1.7, 23, 2.1, 1.5, P.steelD, P.ol, 0);
		gtube(ctx, 23.4, .3, 29.4, .3, 1.9, P.steelL, P.ol);
		gline(ctx, 24, .3, 28.6, .3, .7, P.steelD);
		return;
	}
	if (held === "mg") {
		gtube(ctx, -14.2, -3, -2.6, 0, 5, P.steelD, P.ol);
		gtube(ctx, -14.6, -3.4, -13.6, -2.6, 5.4, P.steel, P.ol);
		gtube(ctx, -2.6, 0, 13.4, 0, 6.2, P.steel, P.ol);
		gline(ctx, -1.8, 2.2, 12.6, 2.2, 1.4, P.steelL);
		gtube(ctx, 3.2, -1.8, 4.6, -7.2, 3.2, P.steelD, P.ol);
		gtube(ctx, 6.8, -2.8, 8.4, -9.6, 6.4, P.steelD, P.ol);
		gline(ctx, 6.4, -4.2, 7.6, -9, 1.2, P.steel);
		gtube(ctx, 3.2, 3.8, 10.4, 3.8, 1.8, P.steelL, P.ol);
		gtube(ctx, 13, .2, 21.6, .2, 4.2, P.steelD, P.ol);
		for (const a of [
			15,
			17.6,
			20.2
		]) gline(ctx, a, .6, a, .6, 1.3, P.ol);
		gtube(ctx, 21, .2, 27, .2, 2.8, P.steel, P.ol);
		gtube(ctx, 26.4, .2, 29.2, .2, 3.7, P.steelD, P.ol);
		return;
	}
	gtube(ctx, -14.4, -4.2, -2.4, -.5, 4.6, P.wood, P.ol);
	gtube(ctx, -14.8, -5, -13.8, -3.4, 4.9, P.woodD, P.ol, 0);
	gline(ctx, -13.4, -4.6, -3.2, -1.2, 1.2, P.woodL);
	gtube(ctx, -2.6, .2, 11.6, .2, 4.8, P.steel, P.ol);
	gline(ctx, -1.6, 2.3, 10.6, 2.3, 1.1, P.steelL);
	gtube(ctx, 3.2, -1.6, 4.8, -6.2, 3, P.wood, P.ol);
	gtube(ctx, 7.4, -2.2, 8, -5.4, 3.3, P.steelD, P.ol);
	gtube(ctx, 8, -5.2, 9.6, -8.7, 3.2, P.steelD, P.ol);
	gtube(ctx, 11.4, .1, 18.6, 0, 4.2, P.wood, P.ol);
	gline(ctx, 12, 1.4, 17.8, 1.3, 1, P.woodL);
	gtube(ctx, 18.2, .3, 25, .3, 2.2, P.steel, P.ol);
	gtube(ctx, 24, .3, 25.4, .3, 2.9, P.steelD, P.ol);
	gtube(ctx, 21.8, 1.2, 21.8, 2.7, 1, P.steelD, P.ol);
}
function paintFlash(ctx, d, spec) {
	if (d.kick <= .55) return;
	const f = Math.min(1, d.kick);
	gunPoint(S.tmp, spec.muz, 0, .3);
	pr(S.tmp);
	const mx = PX;
	const my = PY;
	gunPoint(S.tmp, spec.muz + 10, 0, .3);
	pr(S.tmp);
	const dx = PX - mx;
	const dy = PY - my;
	const len = Math.hypot(dx, dy) || 1;
	const boom = d.held === "lance" ? 1.45 : 1;
	const ux = dx / len;
	const uy = dy / len;
	const L = (5 + f * 9) * boom;
	const W = 4.4 * boom;
	ctx.fillStyle = d.held === "lance" ? "rgba(255,150,50,0.92)" : "rgba(255,190,70,0.9)";
	ctx.beginPath();
	ctx.moveTo(mx - ux * 1.5, my - uy * 1.5);
	ctx.lineTo(mx + ux * L * .55 - uy * W, my + uy * L * .55 + ux * W);
	ctx.lineTo(mx + ux * L, my + uy * L);
	ctx.lineTo(mx + ux * L * .55 + uy * W, my + uy * L * .55 - ux * W);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#fffbe0";
	ctx.beginPath();
	ctx.arc(mx + ux * 1.4, my + uy * 1.4, 2.6 + f * 1.4 * boom, 0, TAU);
	ctx.fill();
}
function paintHead(ctx, P, r, d) {
	pr(S.head);
	const hx = PX;
	const hy = PY;
	const R = HEAD_R;
	const nz = S.sH;
	const ux = S.cH;
	const uy = S.sH * KZ;
	const hurt = d.hurt > .3 || S.dead;
	const faceOn = nz > -.32;
	ctx.fillStyle = P.skinD;
	ctx.beginPath();
	ctx.ellipse(hx, hy + R * .82, R * .58, R * .34, 0, 0, TAU);
	ctx.fill();
	const earZ = (sd) => sd * S.cH * R * .96;
	const earX = (sd) => -sd * S.sH * R * .96;
	const drawEar = (sd) => {
		const x = hx + earX(sd);
		const y = hy + earZ(sd) * KZ + .6;
		ctx.beginPath();
		ctx.ellipse(x, y, 1.9, 2.5, 0, 0, TAU);
		ctx.fillStyle = P.ol;
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(x, y, 1.2, 1.9, 0, 0, TAU);
		ctx.fillStyle = P.skinD;
		ctx.fill();
	};
	for (const sd of [-1, 1]) if (earZ(sd) < 0) drawEar(sd);
	ctx.beginPath();
	ctx.arc(hx, hy, 7.6000000000000005, 0, TAU);
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.beginPath();
	ctx.arc(hx, hy, R, 0, TAU);
	ctx.fillStyle = P.hair;
	ctx.fill();
	ctx.fillStyle = P.hairL;
	ctx.globalAlpha *= .55;
	ctx.beginPath();
	ctx.arc(hx - 1.7, hy - 1.9, R * .6, Math.PI * 1.05, Math.PI * 1.7);
	ctx.lineTo(hx - 1.7, hy - 1.9);
	ctx.fill();
	ctx.globalAlpha /= .55;
	if (faceOn) {
		const a1 = R * Math.max(.05, .52 + .38 * Math.max(0, nz) + .9 * Math.min(0, nz + 0));
		const off = R * (.5 - .4 * Math.max(0, nz));
		const a2 = R * .9;
		const ang = Math.atan2(uy, ux);
		const fx = hx + ux * off;
		const fy = hy + uy * off + .4;
		ctx.save();
		ctx.translate(fx, fy);
		ctx.rotate(ang);
		ctx.beginPath();
		ctx.ellipse(.5, .6, a1, a2, 0, 0, TAU);
		ctx.fillStyle = P.skinD;
		ctx.fill();
		ctx.beginPath();
		ctx.ellipse(0, 0, a1, a2, 0, 0, TAU);
		ctx.fillStyle = P.skin;
		ctx.fill();
		ctx.restore();
		ctx.fillStyle = P.blush;
		ctx.globalAlpha *= .35 * clamp(nz + .2, 0, 1);
		for (const sd of [-1, 1]) {
			const cxp = hx + -sd * S.sH * 4.7 + S.cH * 2.6;
			const cyp = hy + (sd * S.cH * 4.7 + S.sH * 2.6) * KZ + 2.2;
			ctx.beginPath();
			ctx.ellipse(cxp, cyp, 1.5, 1, 0, 0, TAU);
			ctx.fill();
		}
		ctx.globalAlpha /= .35 * clamp(nz + .2, 0, 1) || 1;
	}
	for (const sd of [-1, 1]) if (earZ(sd) >= 0 && faceOn) drawEar(sd);
	if (faceOn) {
		const blink = r.blink > 0 && !hurt ? .18 : 1;
		for (const sd of [-1, 1]) {
			const a = 5.5;
			const s = sd * 2.9;
			const X = a * S.cH - s * S.sH;
			const Z = a * S.sH + s * S.cH;
			if (Z < -.6) continue;
			const ex = hx + X;
			const ey = hy + Z * KZ - .2;
			const wide = clamp(.4 + Z / 6, .3, 1);
			if (hurt) {
				ctx.strokeStyle = P.ol;
				ctx.lineWidth = 1.2;
				ctx.lineCap = "round";
				ctx.beginPath();
				ctx.moveTo(ex - 1.5 * wide, ey - .9);
				ctx.lineTo(ex + 1.5 * wide, ey + .9);
				ctx.moveTo(ex - 1.5 * wide, ey + .9);
				ctx.lineTo(ex + 1.5 * wide, ey - .9);
				ctx.stroke();
			} else {
				ctx.fillStyle = P.eye;
				ctx.beginPath();
				ctx.ellipse(ex, ey, 1.85 * wide, 2.15 * blink, 0, 0, TAU);
				ctx.fill();
				ctx.strokeStyle = P.ol;
				ctx.lineWidth = .55;
				ctx.stroke();
				if (blink > .5) {
					ctx.fillStyle = P.pupil;
					ctx.beginPath();
					ctx.arc(ex + S.cG * .65 * wide, ey + S.sG * .5, 1.1 * Math.max(.6, wide), 0, TAU);
					ctx.fill();
					ctx.fillStyle = "rgba(255,255,255,0.9)";
					ctx.fillRect(ex - .2, ey - 1, .7, .7);
				}
			}
			if (!hurt) {
				const slope = d.kick * .9 - S.injury * .7;
				ctx.strokeStyle = P.hair;
				ctx.lineWidth = 1.1;
				ctx.lineCap = "round";
				ctx.beginPath();
				-sd * S.sH * 0 + (sd > 0 ? -1 : 1) * 0;
				ctx.moveTo(ex - 1.7 * wide, ey - 3 + slope * -sd * .9 * 1);
				ctx.lineTo(ex + 1.7 * wide, ey - 3 + slope * sd * .9 * 1);
				ctx.stroke();
			}
		}
		const nX = 6.9 * S.cH;
		const nZ = 6.9 * S.sH;
		if (nZ > -1) {
			ctx.fillStyle = P.skinD;
			ctx.beginPath();
			ctx.ellipse(hx + nX, hy + nZ * KZ + 1.3, 1.25, 1, 0, 0, TAU);
			ctx.fill();
			ctx.fillStyle = P.skinL;
			ctx.beginPath();
			ctx.arc(hx + nX - .3, hy + nZ * KZ + .8, .5, 0, TAU);
			ctx.fill();
		}
		const mX = 6.2 * S.cH;
		const mZ = 6.2 * S.sH;
		if (mZ > -.5) {
			const open = hurt || S.dead ? 1 : d.kick > .3 ? .7 : 0;
			ctx.fillStyle = P.mouth;
			ctx.beginPath();
			ctx.ellipse(hx + mX, hy + mZ * KZ + 3.8, 1.5 * clamp(.5 + nz, .35, 1), .5 + open * .9, 0, 0, TAU);
			ctx.fill();
		}
		if (S.injury > .38 && nz > 0) {
			ctx.strokeStyle = P.blood;
			ctx.lineWidth = .9;
			ctx.lineCap = "round";
			ctx.beginPath();
			for (let i = 0; i < 3; i++) {
				ctx.moveTo(hx + 2.6 + i * .9, hy + .6 + i * .3);
				ctx.lineTo(hx + 4.2 + i * .9, hy + 3.4 + i * .3);
			}
			ctx.stroke();
		}
	}
	const visor = () => {
		const pts = [];
		const corner = (a, s, h) => {
			const X = a * S.cH - s * S.sH;
			const Z = a * S.sH + s * S.cH;
			pts.push(hx + X, hy + Z * KZ - h);
		};
		corner(3.4, -5.4, 1.6);
		corner(3.4, 5.4, 1.6);
		corner(9.8, 3.6, .2);
		corner(9.8, -3.6, .2);
		roundPoly(ctx, pts, 1.8);
		ctx.fillStyle = P.ol;
		ctx.fill();
		ctx.strokeStyle = P.ol;
		ctx.lineWidth = OLW * 1.6;
		ctx.lineJoin = "round";
		ctx.stroke();
		roundPoly(ctx, pts, 1.8);
		ctx.fillStyle = P.capD;
		ctx.fill();
		ctx.fillStyle = P.capL;
		ctx.globalAlpha *= .4;
		ctx.beginPath();
		ctx.ellipse((pts[0] + pts[2] + pts[4] + pts[6]) / 4 - .6, (pts[1] + pts[3] + pts[5] + pts[7]) / 4 - .8, 2.6, 1, 0, 0, TAU);
		ctx.fill();
		ctx.globalAlpha /= .4;
	};
	if (nz < -.1) visor();
	const capY = hy - .9;
	const bulge = 1.5 + Math.max(0, uy) * 1.3;
	ctx.beginPath();
	ctx.arc(hx, capY, 8.3, Math.PI, TAU);
	ctx.quadraticCurveTo(hx, capY + bulge * 2 + .6, hx - R - .7 - OLW, capY);
	ctx.closePath();
	ctx.fillStyle = P.ol;
	ctx.fill();
	ctx.beginPath();
	ctx.arc(hx, capY, 7.4, Math.PI, TAU);
	ctx.quadraticCurveTo(hx, capY + bulge * 2, hx - R - .7, capY);
	ctx.closePath();
	ctx.fillStyle = P.cap;
	ctx.fill();
	ctx.save();
	ctx.clip();
	ctx.fillStyle = P.capL;
	ctx.globalAlpha *= .55;
	ctx.beginPath();
	ctx.ellipse(hx - 2.3, capY - 3.4, 4, 2.2, -.4, 0, TAU);
	ctx.fill();
	ctx.globalAlpha /= .55;
	ctx.fillStyle = P.capD;
	ctx.fillRect(hx - R - 1, capY - .6 + Math.min(0, bulge), 15.4, 1.7);
	ctx.restore();
	ctx.fillStyle = P.capD;
	ctx.beginPath();
	ctx.arc(hx, capY - R - .4, 1, 0, TAU);
	ctx.fill();
	if (nz > -.1) {
		const bX = 5.9 * S.cH;
		const bZ = 5.9 * S.sH;
		ctx.fillStyle = P.badge;
		ctx.beginPath();
		ctx.arc(hx + bX, capY + bZ * KZ - 2.7, 1.25, 0, TAU);
		ctx.fill();
		ctx.strokeStyle = P.ol;
		ctx.lineWidth = .4;
		ctx.stroke();
	}
	if (nz >= -.1) visor();
	if (S.injury > .66) {
		ctx.fillStyle = P.gauze;
		ctx.beginPath();
		ctx.roundRect(hx - R - .4, hy - 1.7, 14.200000000000001, 3, 1.2);
		ctx.fill();
		ctx.strokeStyle = P.gauzeD;
		ctx.lineWidth = .5;
		ctx.beginPath();
		ctx.moveTo(hx - 2.2, hy - 1.7);
		ctx.lineTo(hx - 2.2, hy + 1.2);
		ctx.moveTo(hx + 2.8, hy - 1.7);
		ctx.lineTo(hx + 2.8, hy + 1.2);
		ctx.stroke();
		ctx.fillStyle = P.blood;
		ctx.beginPath();
		ctx.arc(hx - 3.6, hy - .2, 1.3 + (S.injury - .66) * 3, 0, TAU);
		ctx.fill();
	}
}
var ORDER_ID = [];
var ORDER_Z = [];
function addPart(id, z) {
	ORDER_ID.push(id);
	ORDER_Z.push(z);
}
var PART = {
	LEG0: 0,
	LEG1: 1,
	PACK: 2,
	TORSO: 3,
	TAIL: 4,
	ARM_R: 5,
	ARM_L: 6,
	GUN: 7,
	HEAD: 8
};
function drawPuffs(ctx, r) {
	for (let i = 0; i < 10; i++) {
		const o = i * 6;
		const life = r.puffs[o + 3];
		if (life <= 0) continue;
		const k = r.puffs[o + 2] / life;
		const size = r.puffs[o + 4] * (.7 + k * 1.5);
		ctx.fillStyle = `rgba(222,208,168,${(1 - k) * .38 * (.5 + r.puffs[o + 5] * .5)})`;
		ctx.beginPath();
		ctx.arc(r.puffs[o], r.puffs[o + 1] - k * 5, size, 0, TAU);
		ctx.fill();
	}
}
function drawHero(ctx, p, t, ang, walkAng, moving, speed, kick, hurt, hop, muzzleOut, injury = 0, held = "", threat = false) {
	const r = rigFor(p);
	const dead = p.dying;
	const roll = !dead && p.dodgeT > 0 ? 1 - p.dodgeT / .3 : -1;
	const spec = GUNS[held] ?? GUNS[""];
	stepRig(r, {
		t,
		x: p.x,
		y: p.y,
		aim: ang,
		walkAng,
		speed,
		moving,
		kick,
		hurt,
		injury,
		threat,
		dodging: roll >= 0,
		dying: dead
	});
	if (!dead) r.wasDying = false;
	else if (!r.wasDying) {
		r.wasDying = true;
		r.deadSide = Math.cos(ang) >= 0 ? 1 : -1;
	}
	const deadK = dead ? clamp(1 - Math.max(0, p.deadT) / 1.2, 0, 1) : 0;
	const d = {
		t,
		aim: ang,
		walkAng,
		kick,
		hurt,
		injury,
		held,
		roll,
		dying: dead,
		deadK,
		iframes: p.iframes,
		hop
	};
	solve(r, d);
	if (muzzleOut) {
		gunPoint(S.tmp2, spec.muz, 0, .3);
		pr(S.tmp2);
		muzzleOut.x = PX;
		muzzleOut.y = PY - hop * .35;
	}
	drawPuffs(ctx, r);
	const P = palette(hurt);
	ctx.save();
	if (!dead && roll < 0 && p.iframes > 0 && Math.sin(t * 38) > 0) ctx.globalAlpha *= .55;
	ctx.translate(p.x, p.y - hop * .35);
	const topple = dead ? smooth((deadK - .4) / .6) : 0;
	if (dead) ctx.rotate(topple * 1.45 * r.deadSide);
	else if (roll >= 0) {
		const e = roll < .5 ? 2 * roll * roll : 1 - 2 * (1 - roll) * (1 - roll);
		const ux = Math.cos(r.vsx === 0 && r.vsy === 0 ? walkAng : Math.atan2(r.vsy, r.vsx));
		const spin = Math.abs(ux) > .35 ? Math.sign(ux) : 0;
		ctx.translate(0, -22 - Math.sin(roll * Math.PI) * 5);
		ctx.rotate(spin * e * TAU);
		ctx.translate(0, 22);
		const land = roll > .82 ? (roll - .82) / .18 : 0;
		ctx.scale(1.08 + land * .1, .9 - land * .1 - (spin === 0 ? Math.sin(roll * Math.PI) * .25 : 0));
	}
	ORDER_ID.length = 0;
	ORDER_Z.length = 0;
	addPart(PART.LEG0, S.ank[0].Z - 100);
	addPart(PART.LEG1, S.ank[1].Z - 100);
	addPart(PART.PACK, S.pack.Z - .2);
	addPart(PART.TORSO, 0);
	const sc = r.scarf;
	let tz = 0;
	for (let k = 1; k < 6; k++) tz += sc[k * 6 + 1];
	addPart(PART.TAIL, tz / 5 - .4);
	addPart(PART.ARM_R, (S.shR.Z + S.hnR.Z * 2) / 3 - .2);
	addPart(PART.ARM_L, (S.shL.Z + S.hnL.Z * 2) / 3 - .2);
	addPart(PART.GUN, S.gun.Z + (S.gunFree > .5 ? -50 : 0));
	addPart(PART.HEAD, 2.5);
	for (let i = 1; i < ORDER_ID.length; i++) {
		const id = ORDER_ID[i];
		const z = ORDER_Z[i];
		let j = i - 1;
		while (j >= 0 && ORDER_Z[j] > z) {
			ORDER_ID[j + 1] = ORDER_ID[j];
			ORDER_Z[j + 1] = ORDER_Z[j];
			j--;
		}
		ORDER_ID[j + 1] = id;
		ORDER_Z[j + 1] = z;
	}
	S.limp;
	for (let i = 0; i < ORDER_ID.length; i++) switch (ORDER_ID[i]) {
		case PART.LEG0:
			paintLeg(ctx, P, 0, S.ank[0].Z < S.ank[1].Z);
			break;
		case PART.LEG1:
			paintLeg(ctx, P, 1, S.ank[1].Z < S.ank[0].Z);
			break;
		case PART.PACK:
			paintPack(ctx, P);
			break;
		case PART.TORSO:
			paintTorso(ctx, P);
			paintScarfRing(ctx, P);
			break;
		case PART.TAIL:
			paintScarfTail(ctx, P, r);
			break;
		case PART.ARM_R:
			paintArm(ctx, P, 1, S.shR.Z < 0, false);
			break;
		case PART.ARM_L:
			paintArm(ctx, P, -1, S.shL.Z < 0, true);
			break;
		case PART.GUN:
			paintGun(ctx, P);
			if (!dead) paintFlash(ctx, d, spec);
			break;
		case PART.HEAD: paintHead(ctx, P, r, d);
	}
	if (hurt > .05 && !dead) {
		const k = 1 - hurt;
		for (let i = 0; i < 8; i++) {
			const a = i * .785 + .4;
			const dd = 5 + k * (14 + i % 3 * 5);
			ctx.fillStyle = `rgba(176,24,30,${hurt * .95})`;
			ctx.beginPath();
			ctx.arc(Math.cos(a) * dd, -30 + Math.sin(a) * dd * .7 + k * k * 14, 2.4 * (1 - k * .5), 0, TAU);
			ctx.fill();
		}
	}
	if (injury > .5 && !dead && roll < 0) for (let i = 0; i < 2; i++) {
		const ph2 = (t * (.9 + i * .3) + i * .47) % 1;
		ctx.fillStyle = `rgba(170,22,28,${(1 - ph2) * .9})`;
		ctx.beginPath();
		ctx.ellipse((Math.cos(ang) >= 0 ? -1 : 1) * (7 + i * 2), -27 + ph2 * 27, 1.1, 1.6, 0, 0, TAU);
		ctx.fill();
	}
	ctx.restore();
}
function paintRobot(ctx, _sim, p, t, ring, _eye, slot) {
	const speed = Math.hypot(p.vx, p.vy);
	const moving = speed > 18 && !p.dying;
	const ang = p.facing;
	const hop = p.popT > 0 ? Math.sin((1 - p.popT / .46) * Math.PI) * 6 : 0;
	const kick = Math.min(1, p.shootT / .12);
	const hurt = Math.min(1, p.hurtT / .42);
	if (p.away) ctx.globalAlpha = .38;
	const rig = rigFor(p);
	const air = p.dodgeT > 0 ? Math.sin((1 - p.dodgeT / .3) * Math.PI) : 0;
	const sx = 12 + rig.spd * .018 + (1 - rig.mb) * 2;
	const sy = 4.4 + (1 - rig.mb) * .6;
	const k = 1 - air * .45;
	shadow(ctx, p.x + 1.2 + rig.vsx * .012, p.y + 5 + rig.vsy * .004, sx * k, sy * k);
	const walkAng = moving ? Math.atan2(p.vy, p.vx) : ang;
	const sl = slot < 0 ? 0 : slot;
	const muzzle = _sim.muzzleOff[sl] ??= {
		x: 0,
		y: 0
	};
	const injury = p.hp != null && p.maxHp ? Math.max(0, Math.min(1, 1 - p.hp / p.maxHp)) : 0;
	const threat = _sim.aliveN > 0;
	TINT = slot >= 0 && ring.startsWith("#") ? ring : null;
	drawHero(ctx, p, t, ang, walkAng, moving, speed, kick, hurt, hop, muzzle, injury, p.held && (p.heldT ?? 0) > 0 ? p.held : "", threat);
	TINT = null;
	if (_sim.rush > 0) {
		ctx.strokeStyle = `rgba(255, 210, 80, ${.45 + Math.sin(t * 12) * .2})`;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.arc(p.x, p.y, 36, 0, Math.PI * 2);
		ctx.stroke();
	}
	if (slot >= 0) {
		ctx.fillStyle = ring;
		ctx.beginPath();
		ctx.arc(p.x, p.y - 66, 7, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = "#1a140e";
		ctx.font = "bold 10px sans-serif";
		ctx.textAlign = "center";
		ctx.textBaseline = "middle";
		ctx.fillText(String(slot + 1), p.x, p.y - 66);
	}
	ctx.globalAlpha = 1;
}
function drawTele(ctx, sim) {
	const tl = sim.tele;
	if (!tl) return;
	const u = 1 - Math.max(0, Math.min(1, tl.t / Math.max(.01, tl.max)));
	ctx.save();
	ctx.fillStyle = `rgba(255,60,40,${.12 + u * .22})`;
	ctx.strokeStyle = `rgba(255,90,60,${.55 + u * .4})`;
	ctx.lineWidth = 3;
	if (tl.k === 2) {
		ctx.restore();
		return;
	}
	if (tl.k === 1) {
		ctx.beginPath();
		ctx.arc(tl.x, tl.y, tl.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.beginPath();
		ctx.arc(tl.x, tl.y, tl.r * u, 0, Math.PI * 2);
		ctx.stroke();
	} else if (tl.k !== 2) {
		ctx.translate(tl.x, tl.y);
		ctx.rotate(tl.a);
		ctx.fillRect(0, -tl.r, 560, tl.r * 2);
		ctx.strokeRect(0, -tl.r, 560, tl.r * 2);
	}
	ctx.restore();
}
function drawScorches(ctx, sim) {
	for (const s of sim.scorches) {
		if (!s.alive) continue;
		const k = Math.max(0, s.ttl / s.max);
		const flick = Math.sin(s.ttl * 18 + s.x) * 2;
		ctx.save();
		ctx.globalCompositeOperation = "lighter";
		ctx.fillStyle = `rgba(255, 120, 30, ${.28 * k})`;
		ctx.beginPath();
		ctx.ellipse(s.x, s.y + 3, s.r * (.7 + k * .2), s.r * .28, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.fillStyle = `rgba(255, 200, 70, ${.7 * k})`;
		ctx.beginPath();
		ctx.moveTo(s.x - 4, s.y + 2);
		ctx.quadraticCurveTo(s.x - 3, s.y - 8 - flick, s.x, s.y - 14 * k + flick);
		ctx.quadraticCurveTo(s.x + 3, s.y - 8, s.x + 4, s.y + 2);
		ctx.fill();
		ctx.fillStyle = `rgba(255, 90, 20, ${.45 * k})`;
		ctx.beginPath();
		ctx.moveTo(s.x - 7, s.y + 1);
		ctx.quadraticCurveTo(s.x - 8, s.y - 5, s.x - 5, s.y - 9 * k);
		ctx.quadraticCurveTo(s.x - 3, s.y - 4, s.x - 2, s.y + 2);
		ctx.fill();
		ctx.restore();
	}
}
function drawFlame(ctx, sim) {
	if (sim.flameT <= 0) return;
	const p = sim.player;
	const k = Math.min(1, sim.flameT / .28);
	const reach = sim.flameReach;
	const fan = Math.acos(Math.min(.99, Math.max(-1, sim.flameDot || .9)));
	ctx.save();
	ctx.translate(p.x, p.y);
	ctx.rotate(p.facing);
	ctx.globalCompositeOperation = "lighter";
	const mz = sim.muzzleOff[0];
	const cf = Math.cos(p.facing);
	const sf = Math.sin(p.facing);
	for (let i = 0; i < 6; i++) {
		const t = .16 + i * .14;
		const drop = mz ? Math.max(0, 1 - t * 1.5) : 0;
		const wx = (mz?.x ?? 0) * drop;
		const wy = (mz?.y ?? 0) * drop;
		const flick = Math.sin(sim.flameT * 40 + i) * 4 + (-sf * wx + cf * wy);
		const x = reach * t + (cf * wx + sf * wy);
		const wide = 7 + i * (4 + fan * 18);
		ctx.fillStyle = i % 2 === 0 ? `rgba(255, 210, 80, ${.55 * k})` : `rgba(255, 90, 24, ${.42 * k})`;
		ctx.beginPath();
		ctx.ellipse(x, flick, wide, Math.max(5, wide * .62), 0, 0, Math.PI * 2);
		ctx.fill();
	}
	ctx.restore();
}
function capLamp(x, y, facing) {
	return {
		x: x + Math.cos(facing) * 6.4,
		y: y - 48 + Math.sin(facing) * 1.2
	};
}
function drawLamp(ctx, sim) {
	if (sim.light < .16) return;
	const p = sim.player;
	const k = Math.min(1, (sim.light - .16) / .35);
	const cap = capLamp(p.x, p.y, p.facing);
	ctx.save();
	ctx.translate(cap.x, cap.y);
	ctx.rotate(p.facing);
	ctx.globalCompositeOperation = "lighter";
	const beam = ctx.createRadialGradient(6, 0, 3, 150, 0, 160);
	beam.addColorStop(0, `rgba(255, 214, 140, ${.22 * k})`);
	beam.addColorStop(1, "rgba(255, 214, 140, 0)");
	ctx.fillStyle = beam;
	ctx.beginPath();
	ctx.moveTo(2, 0);
	ctx.arc(2, 0, 168, -.34, .34);
	ctx.fill();
	ctx.globalCompositeOperation = "source-over";
	ctx.fillStyle = `rgba(255, 226, 160, ${.95 * k})`;
	ctx.beginPath();
	ctx.arc(1.5, 0, 2.2, 0, Math.PI * 2);
	ctx.fill();
	ctx.restore();
}
function drawTurrets(ctx, sim) {
	const now = performance.now() / 1e3;
	for (const tr of sim.turrets) {
		if (!tr.alive || !nearView(sim, tr.x, tr.y)) continue;
		paintTurret(ctx, tr.x, tr.y, tr.r, tr.ang, tr.level, 1 + Math.floor(tr.level / 2), tr.rise, tr.kick, tr.hurt, tr.hp / Math.max(1, tr.maxHp), now);
	}
}
var bladeGrad = null;
var bladeCtx = null;
/**
* Штыки: настоящие клинки с долом, гардой и рукоятью. Парят вокруг героя, покачиваются,
* делают выпад на врага, при ударе вспыхивают, с огнемётом горят.
* layer 0 — те, что за спиной героя (рисуются до него), 1 — перед ним.
*/
function drawOrbit(ctx, sim, t, layer) {
	if (sim.orbit.count <= 0) return;
	const p = sim.player;
	const n = sim.orbit.count;
	const lvl = sim.orbit.level;
	const L = 22 + Math.min(7, lvl * 1.1);
	const burning = sim.weapons.some((w) => w.id === "well");
	if (!bladeGrad || bladeCtx !== ctx) {
		bladeCtx = ctx;
		bladeGrad = ctx.createLinearGradient(0, -3, 0, 3);
		bladeGrad.addColorStop(0, "#f4f9fd");
		bladeGrad.addColorStop(.46, "#c2cfdb");
		bladeGrad.addColorStop(.5, "#8d9cab");
		bladeGrad.addColorStop(1, "#66747f");
	}
	for (let i = 0; i < n; i++) {
		const a = sim.bayonetAng[i] ?? sim.orbit.ang + i / n * Math.PI * 2;
		if (layer === 0 !== Math.sin(a) < -.15) continue;
		const bob = Math.sin(t * 3.2 + i * 1.9) * 1.3;
		const bx = p.x + Math.cos(a) * sim.bayonetReach;
		const by = p.y + Math.sin(a) * sim.bayonetReach;
		const tipX = bx + Math.cos(a) * L * .5;
		const tipY = by + Math.sin(a) * L * .5;
		let k = 0;
		let hit = 0;
		for (const e of sim.enemies) {
			if (!e.alive || e.prize) continue;
			const d = Math.hypot(e.x - tipX, e.y - tipY) - e.r * .6;
			if (d > 26) continue;
			k = Math.max(k, 1 - d / 26);
			if (e.poke > .26) hit = Math.max(hit, Math.min(1, (e.poke - .26) / .14));
		}
		const lunge = Math.max(0, Math.min(1, k)) * 8;
		const lift = 11 + bob;
		ctx.fillStyle = "rgba(20, 26, 12, 0.26)";
		ctx.beginPath();
		ctx.ellipse(bx + Math.cos(a) * lunge * .5, by + 2, L * .42, 3, 0, 0, Math.PI * 2);
		ctx.fill();
		ctx.save();
		ctx.translate(bx, by - lift);
		ctx.rotate(a);
		if (Math.cos(a) < 0) ctx.scale(1, -1);
		const x0 = -L * .5;
		const gx = x0 + 9;
		const tip = L * .5 + lunge;
		if (k > .12) {
			ctx.strokeStyle = `rgba(255, 255, 255, ${(k * .55).toFixed(3)})`;
			ctx.lineWidth = 1.1;
			ctx.lineCap = "round";
			ctx.beginPath();
			for (let j = 0; j < 3; j++) {
				ctx.moveTo(x0 - 1 - j * 3.4, -3 + j * 3);
				ctx.lineTo(x0 - 6 - j * 3.4 - k * 5, -3 + j * 3);
			}
			ctx.stroke();
		}
		ctx.lineJoin = "round";
		ctx.beginPath();
		ctx.moveTo(gx, -2.9);
		ctx.lineTo(tip - 7, -2.9);
		ctx.quadraticCurveTo(tip - 2.5, -2.6, tip, 0);
		ctx.lineTo(gx, 2.9);
		ctx.closePath();
		ctx.strokeStyle = "#1d252d";
		ctx.lineWidth = 2.6;
		ctx.stroke();
		ctx.fillStyle = bladeGrad;
		ctx.fill();
		ctx.strokeStyle = "rgba(52, 64, 76, 0.75)";
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(gx + 3, .2);
		ctx.lineTo(tip - 8, .2);
		ctx.stroke();
		ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
		ctx.lineWidth = .8;
		ctx.beginPath();
		ctx.moveTo(gx + 1, -2.3);
		ctx.lineTo(tip - 6, -2.3);
		ctx.stroke();
		ctx.fillStyle = "#c9a24a";
		ctx.strokeStyle = "#1d252d";
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.roundRect(gx - 3.4, -5.6, 3.8, 11.2, 1.5);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#8a6a28";
		ctx.lineWidth = 1.6;
		ctx.beginPath();
		ctx.arc(gx - 1.4, 5.9, 2.2, 0, Math.PI * 2);
		ctx.stroke();
		ctx.fillStyle = "#5a3a22";
		ctx.strokeStyle = "#1d252d";
		ctx.lineWidth = 1.2;
		ctx.beginPath();
		ctx.roundRect(x0 + 2.4, -2.3, 7.2, 4.6, 1.7);
		ctx.fill();
		ctx.stroke();
		ctx.strokeStyle = "#35210f";
		ctx.lineWidth = .9;
		ctx.beginPath();
		for (let j = 0; j < 3; j++) {
			ctx.moveTo(x0 + 4.6 + j * 2, -2.1);
			ctx.lineTo(x0 + 4.6 + j * 2, 2.1);
		}
		ctx.stroke();
		ctx.fillStyle = "#c9a24a";
		ctx.strokeStyle = "#1d252d";
		ctx.beginPath();
		ctx.arc(x0 + 1.2, 0, 2.3, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		if (burning) {
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			for (let j = 0; j < 3; j++) {
				const fx = gx + 3 + j * ((tip - gx - 7) / 2.4);
				const h = 5 + Math.sin(t * 15 + i * 2 + j * 1.7) * 2 + (j === 2 ? 3 : 0);
				ctx.fillStyle = "rgba(255, 130, 30, 0.75)";
				ctx.beginPath();
				ctx.moveTo(fx - 2.4, -2);
				ctx.quadraticCurveTo(fx - 1, -2 - h * .6, fx + Math.sin(t * 9 + j) * 1.5, -2 - h);
				ctx.quadraticCurveTo(fx + 1.6, -2 - h * .5, fx + 2.4, -2);
				ctx.closePath();
				ctx.fill();
				ctx.fillStyle = "rgba(255, 232, 150, 0.8)";
				ctx.beginPath();
				ctx.ellipse(fx, -2.4, 1.1, h * .28, 0, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.restore();
		} else {
			const gl = (t * .8 + i * .37) % 1.8;
			if (gl < 1) {
				const gxp = gx + 2 + gl * (tip - gx - 8);
				ctx.save();
				ctx.globalCompositeOperation = "lighter";
				ctx.fillStyle = `rgba(255, 255, 255, ${(Math.sin(gl * Math.PI) * .85).toFixed(3)})`;
				ctx.beginPath();
				ctx.moveTo(gxp - 2.4, 0);
				ctx.lineTo(gxp, -3);
				ctx.lineTo(gxp + 2.4, 0);
				ctx.lineTo(gxp, 3);
				ctx.closePath();
				ctx.fill();
				ctx.restore();
			}
		}
		if (hit > 0) {
			ctx.save();
			ctx.globalCompositeOperation = "lighter";
			const hr = 6 + hit * 9;
			ctx.fillStyle = `rgba(255, 238, 170, ${(hit * .9).toFixed(3)})`;
			ctx.beginPath();
			for (let r = 0; r < 4; r++) {
				const ra = r * Math.PI / 2;
				ctx.moveTo(tip, 0);
				ctx.lineTo(tip + Math.cos(ra - .2) * hr * .35, Math.sin(ra - .2) * hr * .35);
				ctx.lineTo(tip + Math.cos(ra) * hr, Math.sin(ra) * hr);
				ctx.lineTo(tip + Math.cos(ra + .2) * hr * .35, Math.sin(ra + .2) * hr * .35);
				ctx.closePath();
			}
			ctx.fill();
			ctx.restore();
		}
		ctx.restore();
	}
}
function drawParticles(ctx, sim) {
	for (const q of sim.particles) {
		if (!q.alive || !nearView(sim, q.x, q.y)) continue;
		const a = Math.max(0, q.life / q.max);
		ctx.globalAlpha = a * (q.add ? .85 : .95);
		if (q.add) ctx.globalCompositeOperation = "lighter";
		ctx.fillStyle = `rgb(${q.r | 0},${q.g | 0},${q.b | 0})`;
		const s = q.size * (q.grav ? 1 : .6 + a * .5);
		ctx.fillRect(q.x - s, q.y - s, s * 2, s * 2);
		ctx.globalCompositeOperation = "source-over";
	}
	ctx.globalAlpha = 1;
}
function drawFloaters(ctx, sim) {
	ctx.font = "600 13px Figtree, sans-serif";
	ctx.textAlign = "center";
	ctx.textBaseline = "middle";
	for (const f of sim.floaters) {
		if (!f.alive || !nearView(sim, f.x, f.y)) continue;
		ctx.globalAlpha = Math.min(1, f.life * 2);
		ctx.fillStyle = `rgb(${f.r},${f.g},${f.b})`;
		ctx.fillText(f.text, f.x, f.y);
	}
	ctx.globalAlpha = 1;
}
function renderWorld(ctx, sim, cam, w, h, t, reduced, dpr) {
	ctx.setTransform(1, 0, 0, 1, 0, 0);
	ctx.fillStyle = "#4d5a32";
	ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
	const zoom = cam.zoom || 1;
	setFloraMotion(reduced);
	const wx = weatherAt(sim.stageN, sim.stageT);
	setFloraWind(wx.wind);
	setPushers([
		sim.player,
		...sim.allies.filter((a) => a.connected),
		...sim.enemies.filter((e) => e.alive && e.kind !== "block")
	], sim.player.x, sim.player.y, 24);
	const z = zoom * dpr;
	ctx.imageSmoothingEnabled = true;
	ctx.setTransform(z, 0, 0, z, Math.round(w / 2 * dpr - cam.x * z), Math.round(h / 2 * dpr - cam.y * z));
	drawField(ctx, sim, cam, w, h, zoom, dpr);
	if (sim.tunnelCar && !sim.street && (sim.tunnel || !sim.indoors)) drawTunnelCar(ctx, sim.tunnelCar.x, sim.tunnelCar.y, sim.tunnelCar.ang);
	drawCovers(ctx, sim);
	drawWells(ctx, sim, t);
	drawGems(ctx, sim, t);
	drawDrops(ctx, sim, t);
	drawEnemies(ctx, sim, t);
	drawEnemyBullets(ctx, sim);
	drawFriendBullets(ctx, sim, t);
	drawTurrets(ctx, sim);
	drawTele(ctx, sim);
	drawOrbit(ctx, sim, t, 0);
	drawPlayer(ctx, sim, t);
	drawFlame(ctx, sim);
	drawScorches(ctx, sim);
	drawLamp(ctx, sim);
	drawOrbit(ctx, sim, t, 1);
	drawParticles(ctx, sim);
	drawFloaters(ctx, sim);
	ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
	if (!sim.attract) drawVignette(ctx, w, h, .22 + sim.light * .15);
	if (sim.indoors && !sim.street && !sim.tunnel) drawIndoorMood(ctx, w, h);
	else drawWeather(ctx, w, h, wx, lightningAt(sim.stageN, sim.stageT, wx.storm), sim.light, cam.x, cam.y, zoom, t, reduced);
}
var r = (n) => Math.round(n);
function packSnap(sim, sfx) {
	const p = [];
	const push = (slot, body) => {
		p.push([
			slot,
			r(body.x),
			r(body.y),
			r(body.vx),
			r(body.vy),
			Math.ceil(body.hp),
			body.maxHp,
			Math.round(body.facing * 100) / 100,
			body.alive && !body.dying ? 1 : 0,
			body.hurtT > 0 ? 1 : 0,
			body.away ? 1 : 0,
			body.level ?? 1,
			r(body.xp ?? 0),
			sim.offers.has(slot) ? 1 : 0,
			Math.round((sim.skillCd[slot] ?? 0) * 10),
			Math.round((sim.skillLeft[slot] ?? 0) * 10),
			Math.round(sim.skillMax(slot) * 10)
		]);
	};
	if (sim.slot0in) push(0, sim.player);
	for (const ally of sim.allies) if (ally.connected) push(ally.slot, ally);
	const anchors = [];
	if (sim.slot0in) anchors.push(sim.player);
	for (const ally of sim.allies) if (ally.connected) anchors.push(ally);
	if (!anchors.length) anchors.push(sim.player);
	const reach = 225e4;
	const ranked = [];
	for (let i = 0; i < sim.enemies.length; i++) {
		const en = sim.enemies[i];
		if (!en.alive) continue;
		let best = 0x38d7ea4c68000;
		for (let k = 0; k < anchors.length; k++) {
			const dx = en.x - anchors[k].x;
			const dy = en.y - anchors[k].y;
			const d = dx * dx + dy * dy;
			if (d < best) best = d;
		}
		if (en.boss || best <= 81e4) ranked.push({
			i,
			d: best - 0xe8d4a51000
		});
		else if (best <= reach) ranked.push({
			i,
			d: best
		});
	}
	if (ranked.length > 140) {
		ranked.sort((a, b) => a.d - b.d);
		ranked.length = 140;
	}
	const e = [];
	for (const item of ranked) {
		const en = sim.enemies[item.i];
		e.push([
			item.i,
			r(en.x),
			r(en.y),
			r(en.vx),
			r(en.vy),
			r(en.r),
			Math.ceil(en.hp),
			Math.ceil(en.maxHp),
			kindId(en.kind),
			en.skin,
			en.boss ? 1 : 0,
			en.hide > 0 ? 1 : 0,
			en.prize,
			en.bits,
			en.gid,
			Math.round(en.mark * 100)
		]);
	}
	const b = [];
	const shots = [];
	for (const bullet of sim.bullets) {
		if (!bullet.alive || !bullet.nid) continue;
		let best = 0x38d7ea4c68000;
		for (let k = 0; k < anchors.length; k++) {
			const dx = bullet.x - anchors[k].x;
			const dy = bullet.y - anchors[k].y;
			const d = dx * dx + dy * dy;
			if (d < best) best = d;
		}
		if (best > reach) continue;
		shots.push({
			x: r(bullet.x),
			y: r(bullet.y),
			vx: r(bullet.vx),
			vy: r(bullet.vy),
			friend: bullet.friend ? 1 : 0,
			kind: bullet.kind,
			r: bullet.r,
			owner: bullet.owner,
			nid: bullet.nid,
			d: best
		});
	}
	if (shots.length > 48) {
		shots.sort((a, c) => a.d - c.d);
		shots.length = 48;
	}
	for (const shot of shots) b.push([
		shot.x,
		shot.y,
		shot.vx,
		shot.vy,
		shot.friend,
		shot.kind,
		shot.r,
		shot.owner,
		shot.nid
	]);
	const g = [];
	for (const gem of sim.gems) {
		if (!gem.alive) continue;
		if (g.length >= 50) break;
		g.push([
			r(gem.x),
			r(gem.y),
			gem.val,
			gem.heart ? 1 : 0,
			gem.bag ? 1 : 0
		]);
	}
	return {
		p,
		e,
		b,
		g,
		lv: sim.player.level,
		xp: sim.player.xp,
		xpN: sim.xpNext(),
		kills: sim.player.kills,
		score: sim.player.score | 0,
		combo: sim.player.combo,
		stage: sim.stageN,
		stageT: Math.round(sim.stageT * 10) / 10,
		wave: sim.wave,
		phase: sim.phase,
		boss: sim.bossName ?? "",
		bossNo: sim.bossNo,
		banner: sim.bannerT > 0 ? sim.banner : "",
		light: sim.light,
		ground: sim.ground,
		zone: sim.zoneR,
		weapons: sim.loadout(),
		frozen: sim.frozen ? 1 : 0,
		seq: ++sim.netSeq,
		sfx,
		run: sim.matchId,
		ft: sim.flameT,
		fx: r(sim.flameX),
		fy: r(sim.flameY),
		fa: sim.flameAng,
		fr: sim.flameReach,
		fd: sim.flameDot,
		tr: sim.covers.filter((c) => c.tree).map((c) => c.alive ? Math.max(0, Math.round(c.hp)) : 0),
		cv: sim.covers.filter((c) => !c.tree).map((c) => c.alive ? Math.max(0, Math.round(c.hp)) : 0),
		sc: sim.scenery.map((bit) => bit.alive ? Math.max(0, Math.round(bit.hp)) : 0),
		rt: Math.round(sim.restT * 10) / 10,
		tl: sim.tele ? [
			sim.tele.k,
			r(sim.tele.x),
			r(sim.tele.y),
			r(sim.tele.r),
			Math.round(sim.tele.a * 100) / 100,
			Math.round(sim.tele.t * 100) / 100,
			sim.tele.max
		] : void 0,
		tu: sim.turrets.filter((t) => t.alive).map((t) => [
			r(t.x),
			r(t.y),
			Math.round(t.ang * 100) / 100,
			Math.round(t.hp / Math.max(1, t.maxHp) * 100),
			r(t.r),
			t.level
		])
	};
}
function applySnap(sim, snap) {
	if (sim.matchId > 0 && (snap.run ?? 0) !== sim.matchId) return;
	const seq = snap.seq ?? 0;
	if (sim.freshBoot && sim.matchId > 0 && (snap.run ?? 0) !== sim.matchId && seq > 2) return;
	if (sim.freshBoot && seq > 2 && (snap.run ?? 0) !== sim.matchId) return;
	if (seq > 0 && seq <= sim.netSeen) return;
	if (seq > 0) sim.netSeen = seq;
	sim.freshBoot = false;
	if (sim.netMark > 0) {
		const gap = sim.netClock - sim.netMark;
		if (gap > 20 && gap < 1500) {
			const want = Math.min(80, Math.max(36, gap * .2));
			sim.netDelay += (want - sim.netDelay) * .25;
		}
	}
	sim.netMark = sim.netClock;
	sim.coop = true;
	const seen = /* @__PURE__ */ new Set();
	for (const row of snap.p) {
		const slot = row[0] ?? 0;
		seen.add(slot);
		if (slot > 0) sim.ensureAlly(slot);
		const body = slot === 0 ? sim.player : sim.allies.find((a) => a.slot === slot);
		if (!body) continue;
		const nx = row[1] ?? body.x;
		const ny = row[2] ?? body.y;
		if (!body.alive && (row[8] ?? 0) === 1 || Math.hypot(body.x - nx, body.y - ny) > 480) {
			body.x = nx;
			body.y = ny;
			sim.ghostPX[slot] = nx;
			sim.ghostPY[slot] = ny;
			sim.ghostPT[slot] = sim.netClock;
		} else {
			sim.ghostPX[slot] = sim.ghostX[slot] ?? nx;
			sim.ghostPY[slot] = sim.ghostY[slot] ?? ny;
			sim.ghostPT[slot] = sim.ghostT[slot] ?? 0;
		}
		sim.ghostX[slot] = nx;
		sim.ghostY[slot] = ny;
		sim.ghostT[slot] = Math.max(sim.netClock, (sim.ghostPT[slot] ?? 0) + 1);
		sim.ghostOn[slot] = true;
		body.vx = row[3] ?? 0;
		body.vy = row[4] ?? 0;
		body.hp = row[5] ?? body.hp;
		body.maxHp = row[6] ?? body.maxHp;
		body.facing = row[7] ?? body.facing;
		body.alive = (row[8] ?? 0) === 1;
		body.dying = false;
		body.hurtT = row[9] ?? 0 ? .18 : Math.max(0, body.hurtT - .05);
		body.away = (row[10] ?? 0) === 1;
		if ("xp" in body) {
			body.level = row[11] ?? body.level;
			body.xp = row[12] ?? body.xp;
		}
		sim.netOffer[slot] = (row[13] ?? 0) === 1;
		sim.skillCd[slot] = (row[14] ?? 0) / 10;
		sim.skillLeft[slot] = (row[15] ?? 0) / 10;
		sim.netSkillMax[slot] = (row[16] ?? 90) / 10;
		if ("connected" in body) body.connected = true;
	}
	if (!seen.has(0)) sim.slot0in = false;
	const aliveE = /* @__PURE__ */ new Set();
	for (const row of snap.e) {
		const i = row[0] ?? 0;
		const en = sim.enemies[i];
		if (!en) continue;
		aliveE.add(i);
		const nx = row[1] ?? en.x;
		const ny = row[2] ?? en.y;
		const gid = row[14] ?? 0;
		en.vx = row[3] ?? 0;
		en.vy = row[4] ?? 0;
		en.r = row[5] ?? en.r;
		en.hp = row[6] ?? en.hp;
		en.maxHp = row[7] ?? en.maxHp;
		en.kind = KIND_IDS[row[8] ?? 0] ?? "wisp";
		en.skin = row[9] ?? 0;
		en.boss = (row[10] ?? 0) === 1;
		en.hide = (row[11] ?? 0) === 1 ? 1 : 0;
		en.prize = row[12] ?? 0;
		en.bits = row[13] ?? 0;
		en.mark = (row[15] ?? 0) / 100;
		if (!en.alive || en.gid !== gid) {
			en.gid = gid;
			en.x = en.prevX = en.netX = nx;
			en.y = en.prevY = en.netY = ny;
			en.prevT = 0;
			en.netT = sim.netClock;
		} else {
			en.prevX = en.netX;
			en.prevY = en.netY;
			en.prevT = en.netT;
			en.netX = nx;
			en.netY = ny;
			en.netT = Math.max(sim.netClock, en.prevT + 1);
		}
		en.alive = true;
	}
	for (let i = 0; i < sim.enemies.length; i++) if (!aliveE.has(i)) {
		sim.enemies[i].alive = false;
		sim.enemies[i].netT = 0;
	}
	const seenB = /* @__PURE__ */ new Set();
	for (const row of snap.b) {
		const nid = row[8] ?? 0;
		if (!nid || seenB.has(nid)) continue;
		seenB.add(nid);
		let bullet = sim.bullets.find((item) => item.nid === nid);
		const fresh = !bullet || !bullet.alive;
		if (!bullet) bullet = sim.bullets.find((item) => !item.alive);
		if (!bullet) continue;
		const nx = row[0] ?? 0;
		const ny = row[1] ?? 0;
		bullet.vx = row[2] ?? 0;
		bullet.vy = row[3] ?? 0;
		bullet.friend = (row[4] ?? 0) === 1;
		bullet.kind = row[5] ?? 0;
		bullet.r = row[6] ?? 4;
		bullet.owner = row[7] ?? 0;
		bullet.ttl = 1.2;
		bullet.dmg = 0;
		bullet.nid = nid;
		if (fresh) {
			bullet.ox = 0;
			bullet.oy = 0;
			bullet.age = 1;
			bullet.x = bullet.prevX = bullet.netX = nx;
			bullet.y = bullet.prevY = bullet.netY = ny;
			bullet.prevT = 0;
			bullet.netT = sim.netClock;
		} else {
			bullet.prevX = bullet.netX;
			bullet.prevY = bullet.netY;
			bullet.prevT = bullet.netT;
			bullet.netX = nx;
			bullet.netY = ny;
			bullet.netT = Math.max(sim.netClock, bullet.prevT + 1);
		}
		bullet.alive = true;
	}
	for (const bullet of sim.bullets) if (bullet.alive && bullet.nid > 0 && !seenB.has(bullet.nid)) {
		bullet.alive = false;
		bullet.netT = 0;
	}
	for (const gem of sim.gems) gem.alive = false;
	for (let i = 0; i < snap.g.length && i < sim.gems.length; i++) {
		const row = snap.g[i];
		const gem = sim.gems[i];
		gem.alive = true;
		gem.x = row[0] ?? 0;
		gem.y = row[1] ?? 0;
		gem.vx = 0;
		gem.vy = 0;
		gem.val = row[2] ?? 1;
		gem.heart = (row[3] ?? 0) === 1;
		gem.bag = (row[4] ?? 0) === 1;
		gem.mag = false;
		gem.age = 1;
	}
	sim.player.level = snap.lv;
	sim.player.xp = snap.xp;
	sim.player.kills = snap.kills;
	sim.player.score = snap.score;
	sim.player.combo = snap.combo;
	sim.stageN = snap.stage;
	if (snap.stageT != null) sim.stageT = snap.stageT;
	sim.wave = snap.wave;
	sim.phase = snap.phase;
	sim.bossName = snap.boss || null;
	sim.bossNo = snap.bossNo;
	sim.banner = snap.banner;
	sim.bannerT = snap.banner ? 1 : 0;
	sim.light = snap.light;
	sim.ground = snap.ground;
	sim.zoneR = snap.zone;
	if (snap.ft != null) {
		sim.flameT = snap.ft;
		sim.flameX = snap.fx ?? sim.flameX;
		sim.flameY = snap.fy ?? sim.flameY;
		sim.flameAng = snap.fa ?? sim.flameAng;
		sim.flameReach = snap.fr ?? sim.flameReach;
		sim.flameDot = snap.fd ?? sim.flameDot;
	}
	if (snap.tr) {
		let i = 0;
		for (const c of sim.covers) {
			if (!c.tree) continue;
			const hp = snap.tr[i++] ?? c.hp;
			c.hp = hp;
			c.alive = hp > 0;
		}
	}
	if (snap.cv) {
		let k = 0;
		for (const c of sim.covers) {
			if (c.tree) continue;
			const hp = snap.cv[k++] ?? c.max;
			c.alive = hp > 0;
			c.hp = hp;
		}
	}
	if (snap.sc && sim.scenery.length === snap.sc.length) for (let i = 0; i < sim.scenery.length; i++) {
		const bit = sim.scenery[i];
		const hp = snap.sc[i] ?? bit.hp;
		bit.hp = hp;
		bit.alive = hp > 0;
	}
	sim.restT = snap.rt ?? 0;
	const tl = snap.tl;
	sim.tele = tl ? {
		k: tl[0] ?? 1,
		x: tl[1] ?? 0,
		y: tl[2] ?? 0,
		r: tl[3] ?? 0,
		a: tl[4] ?? 0,
		t: tl[5] ?? 0,
		max: tl[6] ?? 1
	} : null;
	const tus = snap.tu ?? [];
	for (let i = 0; i < sim.turrets.length; i++) {
		const t = sim.turrets[i];
		const row = tus[i];
		if (!row) {
			t.alive = false;
			continue;
		}
		t.alive = true;
		t.x = row[0] ?? 0;
		t.y = row[1] ?? 0;
		t.ang = row[2] ?? 0;
		t.hp = row[3] ?? 100;
		t.maxHp = 100;
		t.r = row[4] ?? 12;
		t.level = row[5] ?? 1;
		t.rise = 1;
		t.kick = 0;
	}
	sim.frozen = snap.frozen === 1;
	sim.weapons = snap.weapons.map((w) => ({
		id: w.id,
		level: w.level,
		cd: 0,
		ammo: w.ammo ?? -1,
		mag: w.mag ?? -1
	}));
}
var STEP = 1 / 60;
var MAX_FRAME = .1;
var PulsarEngine = class {
	canvas;
	ctx;
	sim = new Sim();
	input = new Input();
	audio = new AudioSys();
	cam = {
		x: 0,
		y: 0,
		trauma: 0,
		zoom: 1
	};
	raf = 0;
	last = 0;
	acc = 0;
	hitstop = 0;
	hudAcc = 0;
	saveAcc = 0;
	achAcc = 0;
	lastPulse = 0;
	snapAcc = 0;
	sfxBuf = [];
	running = false;
	mode = "attract";
	starter = "pulse";
	dpr = 1;
	dprScale = 1;
	frameAvg = 1 / 60;
	tuneT = 0;
	calmChecks = 0;
	downgrades = 0;
	netplay = false;
	hosting = false;
	mp = null;
	ro = null;
	constructor(canvas) {
		this.canvas = canvas;
		const ctx = canvas.getContext("2d", { alpha: false });
		if (!ctx) throw new Error("Canvas 2D unavailable");
		this.ctx = ctx;
		this.input.attach(canvas);
		this.resize();
		this.ro = new ResizeObserver(() => this.resize());
		this.ro.observe(canvas);
		loadArt();
		this.mode = "attract";
		this.wireProbe();
	}
	start() {
		if (this.running) return;
		this.running = true;
		this.last = performance.now();
		const loop = (now) => {
			if (!this.running) return;
			this.raf = requestAnimationFrame(loop);
			let dt = (now - this.last) / 1e3;
			this.last = now;
			this.tuneQuality(dt);
			if (dt > MAX_FRAME) dt = MAX_FRAME;
			if (this.pendingSnap) this.flushSnap();
			const settings = useGameStore.getState().meta.settings;
			const screen = useGameStore.getState().screen;
			const playing = this.mode === "play" && !this.sim.frozen && (screen === "playing" || screen === "levelup");
			const attract = this.mode === "attract";
			if (playing || attract) try {
				if (this.hitstop > 0) this.hitstop -= dt;
				else {
					this.acc += dt;
					let steps = 0;
					while (this.acc >= STEP && steps < 3) {
						this.acc -= STEP;
						steps += 1;
						if (this.netplay) this.netTick(STEP);
						else this.tick(STEP);
					}
					if (this.acc >= STEP) this.acc = 0;
				}
			} catch (err) {
				this.acc = 0;
			}
			this.followCam(dt, settings.reducedMotion);
			this.stepAtmosphere(now, screen !== "paused" && !this.sim.frozen);
			if (screen !== "paused") renderWorld(this.ctx, this.sim, this.cam, this.canvas.width / this.dpr, this.canvas.height / this.dpr, now / 1e3, settings.reducedMotion, this.dpr);
		};
		this.raf = requestAnimationFrame(loop);
	}
	loggedLoopError = false;
	ambT = 0;
	lastFlash = 0;
	/** Звуки природы по погоде и времени суток, плюс гром после молнии. */
	stepAtmosphere(now, active) {
		const sim = this.sim;
		const wx = weatherAt(sim.stageN, sim.stageT);
		const flash = lightningAt(sim.stageN, sim.stageT, wx.storm);
		if (active && flash > .5 && this.lastFlash <= .5) this.audio.thunder(.35 + Math.random() * 1.1);
		this.lastFlash = flash;
		if (now - this.ambT < 100) return;
		this.ambT = now;
		this.audio.setAmbience(sim.light, wx.rain, wx.fog, wx.wind, wx.storm, active);
	}
	stop() {
		this.running = false;
		cancelAnimationFrame(this.raf);
	}
	destroy() {
		this.flushSave();
		this.stop();
		this.input.detach();
		this.audio.stopMusic();
		this.ro?.disconnect();
	}
	startRun(fresh = false) {
		this.leaveNet(false);
		if (fresh) clearRun();
		this.starter = "pulse";
		this.mode = "play";
		this.audio.unlock();
		this.audio.startMusic();
		this.sim.reset({
			starter: "pulse",
			attract: false,
			mobile: this.isMobile()
		});
		this.sim.setupHero(0);
		this.sim.savePulse = 0;
		this.lastPulse = 0;
		const saved = fresh ? null : loadRun();
		if (saved) {
			this.sim.restore(saved);
			this.sim.checkpoint = saved;
			this.sim.savePulse = 1;
			this.lastPulse = 1;
		} else {
			this.sim.checkpoint = null;
			this.sim.stampRound();
		}
		this.applySettings();
		this.cam.x = this.sim.player.x;
		this.cam.y = this.sim.player.y;
		this.cam.trauma = 0;
		const store = useGameStore.getState();
		const cards = this.sim.offers.get(0);
		store.setHint(false);
		store.setRun(null);
		if (cards?.length) {
			store.setCards(cards);
			store.setScreen("levelup");
		} else {
			store.setCards([]);
			store.setScreen("playing");
		}
		this.pushHud();
		this.flushSave();
	}
	backToMenu() {
		this.mode = "attract";
		this.sim.reset({
			starter: "pulse",
			attract: true,
			mobile: this.isMobile()
		});
		useGameStore.getState().setScreen("menu");
		useGameStore.getState().setRun(null);
		useGameStore.getState().setCards([]);
	}
	pauseToggle() {
		const store = useGameStore.getState();
		if (this.mode !== "play") return;
		if (store.screen === "playing") {
			this.flushSave();
			store.setScreen("paused");
		} else if (store.screen === "paused") {
			store.setAchieve(false);
			store.setScreen("playing");
		}
	}
	pick(i, slot = this.sim.viewSlot) {
		const store = useGameStore.getState();
		if (this.netplay && !this.hosting) {
			if (!store.cards[i]) return;
			this.mp?.pick(i);
			this.audio.select();
			store.setCards([]);
			store.setScreen("playing");
			this.offerSeen = false;
			return;
		}
		const own = slot === this.sim.viewSlot;
		if (!this.sim.offers.has(slot)) {
			if (own && store.screen === "levelup") {
				store.setCards([]);
				store.setScreen("playing");
			}
			return;
		}
		const card = own ? store.cards[i] : this.sim.offers.get(slot)?.[i];
		if (!card) return;
		this.audio.select();
		this.sim.applyCard(card, slot);
		if (own) {
			store.setCards([]);
			store.setScreen("playing");
		}
		this.pushHud();
	}
	netTick(dt) {
		const store = useGameStore.getState();
		const actions = this.input.poll();
		if (store.screen === "levelup" && actions.pick >= 0) this.pick(actions.pick);
		const paused = store.screen === "paused";
		const mine = this.focus();
		this.mp?.pad(paused ? 0 : actions.mx, paused ? 0 : actions.my, !paused && actions.dodge, mine.x, mine.y, mine.vx, mine.vy, !paused && actions.skill);
		if (this.hosting) {
			const remote = this.mp?.takePick();
			if (remote) this.pick(remote.i, remote.slot);
			if (store.screen !== "paused") this.hostStep(dt, actions);
			return;
		}
		if (this.sim.followNet(dt, this.sim.viewSlot, paused ? 0 : actions.mx, paused ? 0 : actions.my, !paused && actions.dodge)) this.audio.dash();
		if (!paused) this.sim.stirScenery(dt);
		this.hudAcc += dt;
		if (this.hudAcc > .15) {
			this.hudAcc = 0;
			this.pushHud();
		}
	}
	hostStep(dt, actions) {
		for (const pad of this.mp?.pads ?? []) this.sim.setAllyPad(pad.slot, pad.x, pad.y, pad.d, pad.has ? {
			x: pad.px ?? 0,
			y: pad.py ?? 0,
			vx: pad.vx ?? 0,
			vy: pad.vy ?? 0
		} : void 0);
		const events = this.sim.step(dt, actions);
		for (const ev of events) if (ev.type === "sfx") {
			if (ev.name === "shot") this.audio.shot(ev.gun);
			else this.playSfx(ev.name, "vol" in ev ? ev.vol : void 0, "big" in ev ? ev.big : void 0);
			if (this.sfxBuf.length < 6) this.sfxBuf.push(ev.name === "shot" ? "shot" : ev.name);
		} else if (ev.type === "levelup") {
			if (ev.slot === this.sim.viewSlot) {
				this.pushHud();
				useGameStore.getState().setCards(ev.cards);
				useGameStore.getState().setScreen("levelup");
			} else this.mp?.publishLv(ev.slot, ev.cards);
			this.audio.levelup();
		} else if (ev.type === "offerEnd") {
			if (ev.slot === this.sim.viewSlot) this.closeOffer();
		} else if (ev.type === "gameover") {
			useGameStore.getState().setRun({
				...ev.stats,
				newBest: false,
				unlocked: []
			});
			useGameStore.getState().setScreen("gameover");
			this.mp?.publishOver(ev.stats);
			this.audio.explode(true);
			this.audio.setBoss(false);
		}
		this.snapAcc += dt;
		if (this.snapAcc >= .066) {
			this.snapAcc = 0;
			this.mp?.publishSnap(packSnap(this.sim, this.sfxBuf.splice(0, this.sfxBuf.length)));
		}
		this.audio.setBoss(this.sim.phase === "warn" || this.sim.phase === "boss");
		this.hudAcc += dt;
		if (this.hudAcc > .1) {
			this.hudAcc = 0;
			this.pushHud();
		}
	}
	closeOffer() {
		const st = useGameStore.getState();
		if (st.screen === "levelup") {
			st.setCards([]);
			st.setScreen("playing");
		}
		this.offerSeen = false;
	}
	skill() {
		this.input.queueSkill();
	}
	applyTints() {
		const info = this.mp?.info;
		if (!info) return;
		for (let i = 0; i < 4; i++) this.sim.tints[i] = i;
		for (let i = 0; i < info.slots.length; i++) {
			const slot = info.slots[i] ?? 0;
			this.sim.tints[slot] = info.colors[i] ?? slot;
		}
	}
	bindMp(client) {
		this.mp = client;
	}
	enterNet(slot, run = 0, fresh = false) {
		this.pendingSnap = null;
		this.mp?.freshMatch(run);
		clearRun();
		this.sim.checkpoint = null;
		this.lastPulse = this.sim.savePulse;
		this.netplay = true;
		this.flushSave();
		this.hosting = slot === 0;
		this.mode = "play";
		this.audio.unlock();
		this.audio.startMusic();
		this.sim.reset({
			starter: "pulse",
			attract: false,
			mobile: this.isMobile()
		});
		this.sim.matchId = run;
		this.sim.freshBoot = fresh || run > 0;
		this.sim.coop = true;
		this.sim.viewSlot = slot;
		const info = this.mp?.info;
		const slots = info?.slots?.length ? info.slots : [0, 1];
		this.sim.setRoster(slots);
		if (this.hosting) this.sim.beginCoop(Math.max(2, slots.length));
		this.sim.setRoster(slots);
		for (const slot of slots) this.sim.setupHero(slot);
		this.applyTints();
		this.cam.x = 0;
		this.cam.y = 0;
		this.pendingSnap = null;
		if (this.hosting) this.mp?.publishSnap(packSnap(this.sim, []));
		useGameStore.getState().setScreen("playing");
		useGameStore.getState().setCards([]);
		useGameStore.getState().setRun(null);
		this.pushHud();
	}
	pendingSnap = null;
	offerSeen = false;
	takeSnap(snap) {
		if (!this.netplay || this.hosting) return;
		this.pendingSnap = snap;
	}
	flushSnap() {
		const snap = this.pendingSnap;
		if (!snap || !this.netplay || this.hosting) return;
		this.pendingSnap = null;
		applySnap(this.sim, snap);
		this.sim.viewSlot = this.mp?.info?.slot ?? this.sim.viewSlot;
		for (const name of snap.sfx) this.playSfx(name);
		this.audio.setBoss(snap.phase === "boss" || snap.phase === "warn");
		const st = useGameStore.getState();
		const mine = this.sim.netOffer[this.sim.viewSlot] ?? false;
		if (st.screen === "levelup") {
			if (mine) this.offerSeen = true;
			else if (this.offerSeen) this.closeOffer();
		}
	}
	takeLevel(slot, cards) {
		if (!this.netplay || this.hosting || slot !== this.sim.viewSlot) return;
		this.offerSeen = false;
		useGameStore.getState().setCards(cards);
		useGameStore.getState().setScreen("levelup");
		this.audio.levelup();
	}
	takeOver(stats) {
		if (!this.netplay || this.hosting) return;
		useGameStore.getState().setRun({
			...stats,
			newBest: false,
			unlocked: []
		});
		useGameStore.getState().setScreen("gameover");
		this.audio.explode(true);
		this.audio.setBoss(false);
	}
	dropSlot(slot) {
		this.markAway(slot, true);
	}
	markAway(slot, away) {
		if (!this.hosting || slot === this.sim.viewSlot) return;
		this.sim.setAway(slot, away);
	}
	leaveNet(resumeSolo) {
		if (!this.netplay && !this.mp) return;
		this.netplay = false;
		this.hosting = false;
		this.mp?.close();
		this.mp = null;
		this.sim.coop = false;
		if (resumeSolo) this.startRun();
	}
	playSfx(name, vol = .55, big = false) {
		if (name === "zgroan") this.audio.zGroan(vol, big);
		else if (name === "zhurt") this.audio.zHurt(vol);
		else if (name === "zdie") this.audio.zDie(vol, big);
		else if (name === "zbite") this.audio.zBite(vol);
		else if (name === "shot") this.audio.shot("auto");
		else if (name === "hit") this.audio.hit();
		else if (name === "explode") this.audio.explode(true);
		else if (name === "nade") this.audio.nade();
		else if (name === "pickup") this.audio.pickup();
		else if (name === "levelup") this.audio.levelup();
		else if (name === "hurt") this.audio.hurt();
		else if (name === "ape") this.audio.apeYell();
		else if (name === "rocket") this.audio.rocket();
		else if (name === "dash") this.audio.dash();
		else if (name === "stagger") this.audio.stagger();
		else if (name === "wind") this.audio.wind();
	}
	applySettings() {
		const s = useGameStore.getState().meta.settings;
		this.audio.setVolumes({
			master: s.master,
			music: s.music,
			sfx: s.sfx
		});
	}
	tick(dt) {
		const store = useGameStore.getState();
		const actions = this.input.poll();
		if (this.mode === "play" && store.screen === "playing" && actions.pause) {
			this.pauseToggle();
			return;
		}
		if (store.screen === "paused" && actions.pause) {
			this.pauseToggle();
			return;
		}
		if (store.screen === "levelup" && actions.pick >= 0) {
			this.pick(actions.pick);
			return;
		}
		const events = this.sim.step(dt, actions);
		for (const ev of events) if (ev.type === "sfx") {
			if (ev.name === "shot") this.audio.shot(ev.gun);
			if (ev.name === "hit") this.audio.hit();
			if (ev.name === "explode") {
				this.audio.explode(true);
				this.hitstop = Math.max(this.hitstop, .05);
			}
			if (ev.name === "nade") {
				this.audio.nade();
				this.hitstop = Math.max(this.hitstop, .04);
			}
			if (ev.name === "pickup") this.audio.pickup();
			if (ev.name === "levelup") this.audio.levelup();
			if (ev.name === "hurt") this.audio.hurt();
			if (ev.name === "boss") this.audio.bossCry(ev.cry);
			if (ev.name === "ape") this.audio.apeYell();
			if (ev.name === "rocket") this.audio.rocket();
			if (ev.name === "dash") this.audio.dash();
			if (ev.name === "stagger") this.audio.stagger();
			if (ev.name === "wind") this.audio.wind();
			if (ev.name === "zgroan") this.audio.zGroan(ev.vol, ev.big);
			if (ev.name === "zhurt") this.audio.zHurt(ev.vol);
			if (ev.name === "zdie") this.audio.zDie(ev.vol, ev.big);
			if (ev.name === "zbite") this.audio.zBite(ev.vol);
		} else if (ev.type === "levelup") {
			this.pushHud();
			store.setCards(ev.cards);
			store.setScreen("levelup");
			this.audio.levelup();
		} else if (ev.type === "offerEnd") {
			if (ev.slot === this.sim.viewSlot) this.closeOffer();
		} else if (ev.type === "feat") this.note({
			bosses: ev.name === "boss" ? 1 : 0,
			apes: ev.name === "ape" ? 1 : 0,
			zones: ev.name === "zone" ? 1 : 0
		});
		else if (ev.type === "gameover") {
			this.note({
				bankKills: true,
				cleared: ev.stats.cleared
			});
			const meta = useGameStore.getState().meta;
			const unlocked = unlocksFromRun(ev.stats.time, ev.stats.kills).filter((id) => !meta.unlocked.includes(id));
			const newBest = ev.stats.score > meta.bestScore || ev.stats.time > meta.bestTime;
			const next = {
				...meta,
				bestTime: Math.max(meta.bestTime, ev.stats.time),
				bestScore: Math.max(meta.bestScore, ev.stats.score),
				bestKills: Math.max(meta.bestKills, ev.stats.kills),
				unlocked: [...meta.unlocked, ...unlocked],
				runs: [{
					score: ev.stats.score,
					time: ev.stats.time,
					kills: ev.stats.kills,
					at: Date.now()
				}, ...meta.runs].slice(0, 8)
			};
			store.setMeta(next);
			store.setRun({
				...ev.stats,
				newBest,
				unlocked
			});
			if (ev.stats.cleared && !this.netplay && !this.sim.coop) {
				clearRun();
				this.sim.checkpoint = null;
				this.lastPulse = this.sim.savePulse;
			}
			store.setScreen("gameover");
			this.audio.explode(true);
			this.audio.setBoss(false);
		}
		const screenNow = useGameStore.getState().screen;
		this.audio.setBoss(this.mode === "play" && screenNow !== "gameover" && (this.sim.phase === "warn" || this.sim.phase === "boss"));
		this.cam.trauma = 0;
		this.persist(dt);
		this.achAcc += dt;
		if (this.achAcc > .45 && this.mode === "play" && useGameStore.getState().screen === "playing") {
			this.achAcc = 0;
			this.note({});
		}
		this.hudAcc += dt;
		if (this.hudAcc > .08 && this.mode === "play") {
			this.hudAcc = 0;
			this.pushHud();
		}
	}
	note(extra) {
		if (this.mode !== "play" || this.sim.attract) return;
		const store = useGameStore.getState();
		const folded = foldLife(store.meta, {
			kills: this.sim.player.kills,
			stage: this.sim.stageN,
			level: this.sim.player.level,
			guns: this.sim.weapons.length
		}, extra);
		if (!folded) return;
		store.setMeta(folded.meta);
		if (folded.fresh.length) {
			store.pushToasts(folded.fresh);
			this.audio.pickup();
		}
	}
	persist(_dt) {
		this.flushSave();
	}
	flushSave() {
		try {
			if (this.netplay || this.sim.coop) return;
			if (this.mode !== "play" || this.sim.attract) return;
			if (this.sim.savePulse === this.lastPulse) return;
			const snap = this.sim.checkpoint;
			if (!snap) return;
			this.lastPulse = this.sim.savePulse;
			saveRun(snap);
		} catch {}
	}
	ownBody() {
		if (this.sim.coop && this.sim.viewSlot > 0) return this.sim.allies.find((a) => a.slot === this.sim.viewSlot) ?? this.sim.player;
		return this.sim.player;
	}
	focus() {
		const own = this.ownBody();
		if (!this.sim.coop || own.alive || own.dying) return own;
		return [this.sim.player, ...this.sim.allies.filter((a) => a.connected)].filter((b) => b !== own && b.alive && !b.dying)[0] ?? own;
	}
	pushHud() {
		const slot = this.sim.coop ? this.sim.viewSlot : 0;
		const p = this.ownBody();
		const meta = this.sim.player;
		const mine = "xp" in p && p !== meta ? p : null;
		const level = mine ? mine.level : meta.level;
		let bossHp = 0;
		let bossMax = 0;
		for (const e of this.sim.enemies) if (e.alive && e.boss) {
			bossHp += Math.max(0, e.hp);
			bossMax += e.maxHp;
		}
		const phase = this.sim.phase;
		const ghost = this.sim.coop && !p.alive && !p.dying;
		useGameStore.getState().setHud({
			hp: p.hp,
			maxHp: p.maxHp,
			xp: mine ? mine.xp : meta.xp,
			xpNext: this.sim.xpNext(level),
			level,
			time: meta.time,
			kills: meta.kills,
			combo: meta.combo,
			score: meta.score | 0,
			weapons: [],
			bossName: this.sim.bossName,
			wave: this.sim.wave,
			stage: this.sim.stageN,
			stageName: this.sim.storyLine(),
			rule: "",
			bossNo: this.sim.bossNo,
			banner: this.sim.bannerT > 0 ? this.sim.banner : null,
			phase,
			rest: this.sim.restT,
			wavesTotal: 11,
			skillCd: this.sim.skillCd[slot] ?? 0,
			skillMax: this.netplay && !this.hosting ? this.sim.netSkillMax[slot] ?? 9 : this.sim.skillMax(slot),
			skillLeft: this.sim.skillLeft[slot] ?? 0,
			ghost,
			bossHp,
			bossMax,
			left: this.sim.waveBudget > 0 && phase === "wave" ? Math.max(0, this.sim.waveBudget - this.sim.waveSpawned + this.sim.enemies.filter((e) => e.alive && e.bits !== 1).length) : 0,
			goal: this.sim.objectiveText(),
			pending: this.sim.offers.size > 0 && this.sim.offers.has(slot)
		});
	}
	followCam(_dt, _reduced) {
		const p = this.focus();
		const viewH = this.canvas.height / this.dpr / Math.max(.05, this.cam.zoom);
		this.cam.x = p.x;
		this.cam.y = p.y + viewH * .12;
		this.cam.trauma = 0;
	}
	tuneQuality(rawDt) {
		if (rawDt <= 0 || rawDt > MAX_FRAME) return;
		if (useGameStore.getState().screen === "paused") return;
		this.frameAvg += (rawDt - this.frameAvg) * .05;
		this.tuneT += rawDt;
		if (this.tuneT < 1.5) return;
		this.tuneT = 0;
		if (this.frameAvg > .021 && this.dprScale > .7) {
			this.dprScale = Math.max(.7, this.dprScale - .1);
			this.downgrades += 1;
			this.calmChecks = 0;
			this.frameAvg = 1 / 60;
			this.resize();
		} else if (this.frameAvg < .0175 && this.dprScale < 1 && this.downgrades < 3) {
			this.calmChecks += 1;
			if (this.calmChecks >= 5) {
				this.calmChecks = 0;
				this.dprScale = Math.min(1, this.dprScale + .05);
				this.resize();
			}
		} else this.calmChecks = 0;
	}
	resize() {
		const rect = (this.canvas.parentElement ?? this.canvas).getBoundingClientRect();
		this.dpr = Math.min(this.isMobile() ? 1.25 : 1.5, window.devicePixelRatio || 1) * this.dprScale;
		const w = Math.max(1, Math.floor(rect.width * this.dpr));
		const h = Math.max(1, Math.floor(rect.height * this.dpr));
		if (Math.abs(this.canvas.width - w) > 3 || Math.abs(this.canvas.height - h) > 3) {
			this.canvas.width = w;
			this.canvas.height = h;
		}
		const cssW = this.canvas.width / this.dpr;
		const cssH = this.canvas.height / this.dpr;
		this.cam.zoom = Math.max(1, Math.min(cssW, cssH)) / 620;
		this.cam.trauma = 0;
		this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
	}
	isMobile() {
		return window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 720;
	}
	wireProbe() {
		window.__controlsTest = {
			getYaw: () => this.sim.player.facing,
			getSpeed: () => Math.hypot(this.sim.player.vx, this.sim.player.vy),
			getX: () => this.sim.player.x,
			getY: () => this.sim.player.y,
			setKeys: (codes) => this.input.setKeys(codes),
			setSteer: (v) => this.input.setKeys(v > .1 ? ["KeyA"] : v < -.1 ? ["KeyD"] : [])
		};
	}
};
function loadSid() {
	const key = "i-sid";
	try {
		const had = localStorage.getItem(key);
		if (had && /^[a-zA-Z0-9_-]{6,24}$/.test(had)) return had;
		const next = Math.random().toString(36).slice(2, 10);
		localStorage.setItem(key, next);
		return next;
	} catch {
		return Math.random().toString(36).slice(2, 10);
	}
}
var MpClient = class {
	sid = loadSid();
	timer = null;
	padMsg = {
		t: "pad",
		x: 0,
		y: 0,
		d: 0,
		px: 0,
		py: 0,
		vx: 0,
		vy: 0
	};
	cmds = [];
	snap = null;
	picks = [];
	busy = false;
	since = 0;
	run = 0;
	wantFresh = false;
	closed = false;
	pads = [];
	info = null;
	handlers;
	constructor(handlers) {
		this.handlers = handlers;
	}
	wake(delay = 0) {
		if (this.closed || this.timer) return;
		this.timer = setTimeout(() => {
			this.timer = null;
			if (this.closed) return;
			this.kick();
		}, delay);
	}
	sent = 0;
	async kick() {
		if (this.busy) {
			this.wake(8);
			return;
		}
		const msg = this.cmds.shift() ?? (this.snap ? {
			t: "snap",
			snap: this.snap
		} : this.info ? this.padMsg : void 0);
		if (!msg) return;
		if (msg.t === "snap") this.snap = null;
		const pad = this.info ? {
			x: this.padMsg.x,
			y: this.padMsg.y,
			d: this.padMsg.d,
			px: this.padMsg.px,
			py: this.padMsg.py,
			vx: this.padMsg.vx,
			vy: this.padMsg.vy
		} : void 0;
		this.padMsg = {
			...this.padMsg,
			d: 0
		};
		const report = msg.t === "create" || msg.t === "join" || msg.t === "start";
		this.busy = true;
		this.sent = Date.now();
		try {
			await this.post(msg, report, pad);
		} finally {
			this.busy = false;
		}
		if (this.closed) return;
		if (this.cmds.length || this.snap) this.wake(0);
		else if (this.info) this.wake(Math.max(0, 45 - (Date.now() - this.sent)));
	}
	async post(msg, report, pad) {
		const tries = report ? 4 : 1;
		for (let attempt = 0; attempt < tries; attempt++) {
			const ctrl = new AbortController();
			const timer = setTimeout(() => ctrl.abort(), report ? 8e3 : 1500);
			try {
				const res = await fetch("/api/mp", {
					method: "POST",
					headers: { "content-type": "application/json" },
					body: JSON.stringify({
						sid: this.sid,
						msg,
						since: this.since,
						pad
					}),
					cache: "no-store",
					signal: ctrl.signal
				});
				const text = await res.text();
				if (!res.ok || !text.startsWith("{")) throw new Error("bad");
				const data = JSON.parse(text);
				if (data.pads) this.pads = data.pads;
				for (const item of data.msgs ?? []) this.inbox(item);
				return;
			} catch {
				if (attempt === tries - 1) {
					if (report) this.handlers.onError("offline");
					return;
				}
				await new Promise((r) => setTimeout(r, 280 * (attempt + 1)));
			} finally {
				clearTimeout(timer);
			}
		}
	}
	inbox(msg) {
		if (msg.t === "room") {
			const room = msg;
			this.info = {
				code: room.code,
				slot: room.slot,
				n: room.n,
				max: room.max,
				host: room.host === 1,
				slots: room.slots,
				colors: room.colors?.length ? room.colors : room.slots
			};
			this.handlers.onRoom(this.info);
			this.wake(12);
		} else if (msg.t === "go") {
			const fresh = this.wantFresh || (msg.fresh ?? 0) === 1;
			this.wantFresh = false;
			this.freshMatch(msg.run ?? 0);
			this.handlers.onGo(msg.run ?? 0, fresh);
		} else if (msg.t === "snap") {
			const run = msg.snap.run ?? 0;
			if (this.run > 0 && run !== this.run) return;
			this.since = Math.max(this.since, msg.snap.seq ?? 0);
			if (!this.info?.host) this.handlers.onSnap(msg.snap);
		} else if (msg.t === "lv") this.handlers.onLevel(msg.slot, msg.cards);
		else if (msg.t === "over") this.handlers.onOver(msg.stats);
		else if (msg.t === "no") this.handlers.onError(msg.reason);
		else if (msg.t === "drop") this.handlers.onDrop(msg.slot);
		else if (msg.t === "away") this.handlers.onAway(msg.slot);
		else if (msg.t === "back") this.handlers.onBack(msg.slot);
		else if (msg.t === "pick") this.picks.push({
			slot: msg.slot ?? 0,
			i: msg.i
		});
	}
	takePick() {
		return this.picks.shift() ?? null;
	}
	publishSnap(snap) {
		this.snap = snap;
		this.wake(0);
	}
	publishLv(slot, cards) {
		this.cmds.push({
			t: "lv",
			slot,
			cards
		});
		this.wake(0);
	}
	publishOver(stats) {
		this.cmds.push({
			t: "over",
			stats
		});
		this.wake(0);
	}
	freshMatch(run = 0) {
		this.snap = null;
		this.since = 0;
		if (run > 0) this.run = run;
	}
	create() {
		this.closed = false;
		this.freshMatch();
		this.cmds.push({ t: "create" });
		this.wake(0);
	}
	join(code) {
		this.closed = false;
		this.freshMatch();
		this.cmds.push({
			t: "join",
			code
		});
		this.wake(0);
	}
	start() {
		this.wantFresh = true;
		this.freshMatch();
		this.cmds.push({ t: "start" });
		this.wake(0);
	}
	color(i) {
		this.cmds.push({
			t: "color",
			i
		});
		this.wake(0);
	}
	pad(x, y, dodge, px = 0, py = 0, vx = 0, vy = 0, skill = false) {
		const bit = (dodge ? 1 : 0) | (skill ? 2 : 0);
		this.padMsg = {
			t: "pad",
			x,
			y,
			d: bit || this.padMsg.d,
			px,
			py,
			vx,
			vy
		};
	}
	pick(i) {
		this.cmds.push({
			t: "pick",
			i
		});
		this.wake(0);
	}
	close() {
		this.closed = true;
		if (this.timer) clearTimeout(this.timer);
		this.timer = null;
		this.cmds.push({ t: "leave" });
		this.kick();
		this.info = null;
		this.pads = [];
	}
};
function reasonText(reason) {
	return {
		missing: "Комната не найдена",
		closed: "Матч уже начался",
		full: "Комната полная",
		need2: "Нужно минимум двое",
		offline: "Нет связи с сервером",
		taken: "Уже занято"
	}[reason] ?? "Не вышло";
}
function GameApp() {
	const canvasRef = (0, import_react.useRef)(null);
	const engineRef = (0, import_react.useRef)(null);
	const [mounted, setMounted] = (0, import_react.useState)(false);
	const [coarse, setCoarse] = (0, import_react.useState)(false);
	const [fullscreen, setFullscreen] = (0, import_react.useState)(false);
	const [room, setRoom] = (0, import_react.useState)(null);
	const [roomError, setRoomError] = (0, import_react.useState)("");
	const mpRef = (0, import_react.useRef)(null);
	const screen = useGameStore((s) => s.screen);
	const achieveOpen = useGameStore((s) => s.achieveOpen);
	const ready = useGameStore((s) => s.ready);
	const settings = useGameStore((s) => s.meta.settings);
	(0, import_react.useEffect)(() => {
		hydrateStore();
		setCoarse(window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900);
		const canvas = canvasRef.current;
		if (canvas && !engineRef.current) {
			const engine = new PulsarEngine(canvas);
			engineRef.current = engine;
			engine.applySettings();
			engine.start();
			engine.startRun();
		}
		setMounted(true);
		const sync = () => setFullscreen(document.fullscreenElement != null);
		document.addEventListener("fullscreenchange", sync);
		document.addEventListener("webkitfullscreenchange", sync);
		const fit = () => {
			const vv = window.visualViewport;
			const h = Math.round(vv?.height ?? window.innerHeight);
			const w = Math.round(vv?.width ?? window.innerWidth);
			const root = document.documentElement;
			const prevH = Number(root.dataset.appH ?? 0);
			const prevW = Number(root.dataset.appW ?? 0);
			if (prevH && Math.abs(h - prevH) < 24 && Math.abs(w - prevW) < 24) return;
			root.dataset.appH = String(h);
			root.dataset.appW = String(w);
			root.style.setProperty("--app-h", `${h}px`);
			root.style.setProperty("--app-w", `${w}px`);
			root.style.setProperty("--app-top", "0px");
			root.style.setProperty("--app-left", "0px");
		};
		fit();
		window.visualViewport?.addEventListener("resize", fit);
		window.addEventListener("resize", fit);
		window.addEventListener("orientationchange", fit);
		const vis = () => {
			const engine = engineRef.current;
			if (!engine) return;
			if (document.hidden) engine.flushSave();
			else engine.audio.resume();
		};
		document.addEventListener("visibilitychange", vis);
		if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(() => {});
		return () => {
			document.removeEventListener("fullscreenchange", sync);
			document.removeEventListener("webkitfullscreenchange", sync);
			window.visualViewport?.removeEventListener("resize", fit);
			window.removeEventListener("resize", fit);
			window.removeEventListener("orientationchange", fit);
			document.removeEventListener("visibilitychange", vis);
			engineRef.current?.destroy();
			engineRef.current = null;
		};
	}, []);
	const toggleFullscreen = () => {
		const el = document.documentElement;
		const doc = document;
		if (document.fullscreenElement || doc.webkitFullscreenElement) {
			if (document.exitFullscreen) document.exitFullscreen();
			else doc.webkitExitFullscreen?.();
			return;
		}
		if (el.requestFullscreen) el.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
		else el.webkitRequestFullscreen?.();
	};
	(0, import_react.useEffect)(() => {
		engineRef.current?.applySettings();
	}, [
		settings.master,
		settings.music,
		settings.sfx
	]);
	const play = () => {
		setRoom(null);
		setRoomError("");
		mpRef.current = null;
		engineRef.current?.audio.unlock();
		engineRef.current?.startRun();
	};
	const freshRun = () => {
		setRoom(null);
		setRoomError("");
		mpRef.current = null;
		engineRef.current?.audio.unlock();
		engineRef.current?.startRun(true);
	};
	const client = () => {
		if (mpRef.current) return mpRef.current;
		const mp = new MpClient({
			onRoom: (info) => {
				setRoom(info);
				setRoomError("");
				engineRef.current?.applyTints();
				if (useGameStore.getState().screen === "playing" && !engineRef.current?.netplay) engineRef.current?.pauseToggle();
			},
			onGo: (run, fresh) => {
				const info = mpRef.current?.info;
				if (info) engineRef.current?.enterNet(info.slot, run, fresh);
			},
			onSnap: (snap) => {
				engineRef.current?.takeSnap(snap);
				setRoom((prev) => prev && prev.n !== snap.p.length ? {
					...prev,
					n: snap.p.length
				} : prev);
			},
			onLevel: (slot, cards) => engineRef.current?.takeLevel(slot, cards),
			onOver: (stats) => engineRef.current?.takeOver(stats),
			onDrop: (slot) => engineRef.current?.markAway(slot, true),
			onAway: (slot) => engineRef.current?.markAway(slot, true),
			onBack: (slot) => engineRef.current?.markAway(slot, false),
			onError: (reason) => setRoomError(reasonText(reason))
		});
		mpRef.current = mp;
		engineRef.current?.bindMp(mp);
		return mp;
	};
	const leaveRoom = () => {
		if (engineRef.current?.netplay) engineRef.current.leaveNet(true);
		else mpRef.current?.close();
		mpRef.current = null;
		setRoom(null);
		setRoomError("");
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "relative h-full w-full overflow-hidden bg-bg touch-none",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
			ref: canvasRef,
			className: "absolute inset-0 z-0 h-full w-full touch-none",
			style: {
				touchAction: "none",
				WebkitTapHighlightColor: "transparent"
			}
		}), !mounted || !ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "absolute inset-0 z-30 flex items-center justify-center bg-bg",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-3xl tracking-[-0.04em] text-fg",
				children: "i"
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			screen === "settings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SettingsOverlay, { onBack: () => {
				useGameStore.getState().setScreen("paused");
			} }) : null,
			screen === "playing" || screen === "paused" || screen === "levelup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hud, {
				onSkill: () => engineRef.current?.skill(),
				onPause: () => engineRef.current?.pauseToggle(),
				onAchieve: () => {
					const store = useGameStore.getState();
					if (store.screen === "playing") engineRef.current?.pauseToggle();
					store.setAchieve(true);
				},
				coarse
			}) : null,
			screen === "paused" && achieveOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementsOverlay, { onBack: () => useGameStore.getState().setAchieve(false) }) : null,
			screen === "paused" && !achieveOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PauseOverlay, {
				onResume: () => engineRef.current?.pauseToggle(),
				onMenu: freshRun,
				onSettings: () => useGameStore.getState().setScreen("settings"),
				onAchieve: () => useGameStore.getState().setAchieve(true),
				room: room ? {
					code: room.code,
					n: room.n,
					host: room.host,
					live: Boolean(engineRef.current?.netplay),
					slot: room.slot,
					slots: room.slots,
					colors: room.colors
				} : null,
				error: roomError,
				onCreate: () => client().create(),
				onJoin: (code) => client().join(code),
				onStart: () => client().start(),
				onColor: (i) => client().color(i),
				onLeaveRoom: leaveRoom,
				fullscreen,
				onFullscreen: toggleFullscreen
			}) : null,
			screen === "levelup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelUpOverlay, { onPick: (i) => engineRef.current?.pick(i) }) : null,
			screen === "gameover" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameOverOverlay, { onRetry: play }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AchievementToast, {})
		] })]
	});
}
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GameApp, {});
}
//#endregion
export { Home as component };
