(() => {
  "use strict";

  const SAVE_KEY = "bob_backflip_12_save_v1";

  // Floor definitions: 1 -> 12
  const FLOORS = [
    { num: 1,  height: 4.0,  reqFlips: 1, minRank: "ok",      reward: 35,   hype: 15,  name: "Балкон 1 этажа",      pad: "Матрас" },
    { num: 2,  height: 6.0,  reqFlips: 1, minRank: "ok",      reward: 55,   hype: 25,  name: "Козырёк подъезда",    pad: "Сено и матрас" },
    { num: 3,  height: 8.2,  reqFlips: 1, minRank: "good",    reward: 80,   hype: 40,  name: "Балкон бабули",       pad: "Батут" },
    { num: 4,  height: 10.6, reqFlips: 1, minRank: "good",    reward: 115,  hype: 60,  name: "Этаж с бельём",       pad: "Батут ПРО" },
    { num: 5,  height: 13.2, reqFlips: 2, minRank: "ok",      reward: 160,  hype: 85,  name: "Половина дома",       pad: "Надувной мат" },
    { num: 6,  height: 16.0, reqFlips: 2, minRank: "ok",      reward: 220,  hype: 115, name: "Уровень голубей",     pad: "Надувной мат" },
    { num: 7,  height: 19.0, reqFlips: 2, minRank: "good",    reward: 300,  hype: 155, name: "Закатный балкон",     pad: "Крэш-подушка" },
    { num: 8,  height: 22.2, reqFlips: 2, minRank: "good",    reward: 410,  hype: 210, name: "Выше соседних крыш",  pad: "Крэш-подушка" },
    { num: 9,  height: 25.6, reqFlips: 3, minRank: "ok",      reward: 550,  hype: 280, name: "Уровень дронов",      pad: "Red-подушка" },
    { num: 10, height: 29.2, reqFlips: 3, minRank: "ok",      reward: 740,  hype: 370, name: "Огни города",         pad: "Red-подушка" },
    { num: 11, height: 33.0, reqFlips: 3, minRank: "good",    reward: 980,  hype: 490, name: "Предкрыша!",          pad: "VIP-арена" },
    { num: 12, height: 37.5, reqFlips: 1, minRank: "good",    reward: 1500, hype: 700, name: "КРЫША 12 ЭТАЖА ★",    pad: "СЦЕНА RED BULL" },
  ];

  // World 2: 24 floors — EVERY completed floor doubles difficulty (x2, x4, x8, ..., x2^24!)
  const FLOORS_W2 = Array.from({ length: 24 }, (_, idx) => {
    const n = idx + 1;
    const diffMult = Math.pow(2, n);
    let name = `Небоскрёб PRO #${n}`;
    let pad = "PRO-СЦЕНА";
    if (n >= 7 && n <= 12) { name = `Выше облаков #${n}`; pad = "ОБЛАЧНЫЙ МАТ"; }
    else if (n >= 13 && n <= 18) { name = `Стратосфера #${n}`; pad = "СТРАТО-МАТ"; }
    else if (n >= 19 && n <= 23) { name = `Край космоса #${n}`; pad = "КОСМО-АРЕНА"; }
    else if (n === 24) { name = "ОРБИТА RED BULL ★★"; pad = "ОРБИТА-СЦЕНА"; }

    const minRank = (n === 12 || n === 18 || n === 24) ? "perfect" : (n % 2 === 0 ? "good" : "ok");
    const reqFlips = Math.min(12, Math.floor((n + 3) / 2));
    const windDir = n % 2 === 0 ? 1 : -1;
    const wind = windDir * Math.round(Math.min(4.2, 0.35 + n * 0.16) * 10) / 10;

    return {
      num: n,
      world: 2,
      diffMult,
      height: Math.round((14 + (n - 1) * 4.5) * 10) / 10,
      reqFlips,
      minRank,
      targetScore: 100 * diffMult,
      reward: 120 * diffMult,
      hype: 60 * diffMult,
      wind,
      chargeSpeed: Math.min(2.6, 1.25 + (n - 1) * 0.055),
      name,
      pad,
    };
  });

  const UPGRADES = [
    { id: "legs",  name: "Ноги и прыжок",     icon: "🦵", desc: "+Высота отталкивания",     baseCost: 30,  mult: 1.48, max: 12, maxW2: 40 },
    { id: "abs",   name: "Пресс и крутка",    icon: "🤸", desc: "+Скорость сальто назад",   baseCost: 35,  mult: 1.50, max: 12, maxW2: 40 },
    { id: "neck",  name: "Кости и баланс",    icon: "🛡️", desc: "+Мягче и точнее посадка",  baseCost: 30,  mult: 1.45, max: 10, maxW2: 36 },
    { id: "swag",  name: "Хайп и спонсоры",   icon: "🔥", desc: "+Монеты и подписчики",     baseCost: 45,  mult: 1.55, max: 12, maxW2: 40 },
  ];

  const OUTFITS = [
    { id: "home",    name: "Домашний",      emoji: "👕", cost: 0,     bonusText: "Старт",                 coinMult: 1.0,  spinMult: 1.0,  shirt: "#f1f5f9", pants: "#334155", band: "#ef4444", wings: false },
    { id: "street",  name: "Худи двора",    emoji: "🧢", cost: 160,   bonusText: "+20% монет",            coinMult: 1.2,  spinMult: 1.03, shirt: "#e61f33", pants: "#1e293b", band: "#ffd426", wings: false },
    { id: "gym",     name: "Качок Про",     emoji: "💪", cost: 420,   bonusText: "+40% монет, +5% крут.", coinMult: 1.4,  spinMult: 1.05, shirt: "#2563eb", pants: "#0f172a", band: "#22c55e", wings: false },
    { id: "stunt",   name: "Каскадёр",      emoji: "🏍️", cost: 950,   bonusText: "+65% монет, +9% крут.", coinMult: 1.65, spinMult: 1.09, shirt: "#f97316", pants: "#111827", band: "#ffffff", wings: false },
    { id: "energy",  name: "Энерго-костюм", emoji: "⚡", cost: 2200,  bonusText: "+100% монет, +13% кр.", coinMult: 2.0,  spinMult: 1.13, shirt: "#0b2c82", pants: "#e61f33", band: "#ffd426", wings: false },
    { id: "redbull", name: "RED BULL PRO",  emoji: "🪽", cost: 0,     bonusText: "КОНТРАКТ • +160%!",     coinMult: 2.6,  spinMult: 1.18, shirt: "#ffd426", pants: "#0b1d45", band: "#e61f33", wings: true, contractOnly: true },
  ];

  const EXERCISES = {
    legs: { emoji: "🦵", label: "ПРИСЕД!",   stat: "legs" },
    abs:  { emoji: "🤸", label: "ПРЕСС!",    stat: "abs" },
    neck: { emoji: "🏋️", label: "МОЩЬ!",     stat: "neck" },
    swag: { emoji: "😎", label: "ПАФОС!",    stat: "swag" },
  };

  const COMMENTS_PERFECT = [
    "«Red Bull уже ищет твой номер!»",
    "«Бабушка с 3-го этажа в шоке!»",
    "«Чистейшее сальто, как в кино!»",
    "«Двор орёт стоя!»",
    "«Камеры не успели сфокусироваться!»",
  ];
  const COMMENTS_GOOD = [
    "«Чётко! Почти идеально!»",
    "«Хороший заход, соседи заценили!»",
    "«Ноги выстояли — респект!»",
  ];
  const COMMENTS_OK = [
    "«На пятую точку, но эффектно!»",
    "«Матрас спас репутацию Боба!»",
    "«Подкачай крутку и баланс!»",
  ];
  const COMMENTS_FAIL = [
    "«Зато видос залетел в рекомендации!»",
    "«Лёд приложи — и обратно на балкон!»",
    "«Подушечку бы... или качалку!»",
    "«Кот во дворе засмеялся!»",
  ];

  function defaultState() {
    return {
      coins: 40,
      hype: 0,
      cans: 1,
      boostArmed: false,
      unlockedFloor: 1,
      selectedFloor: 1,
      upgrades: { legs: 1, abs: 1, neck: 1, swag: 1 },
      pumpXP: 0,
      ownedOutfits: ["home"],
      outfit: "home",
      bestFlips: 0,
      bestFloor12Flips: 0,
      cleanFloor12: false,
      contractSigned: false,
      world: 1,
      world2Unlocked: false,
      unlockedFloorW2: 1,
      selectedFloorW2: 1,
      bestFloor24W2: 0,
      completedWorld2: false,
      rebirths: 0,
      totalJumps: 0,
      soundMuted: false,
    };
  }

  let state = loadState();
  function loadState() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const merged = {
        ...defaultState(),
        ...parsed,
        upgrades: { ...defaultState().upgrades, ...(parsed.upgrades || {}) },
        ownedOutfits: Array.isArray(parsed.ownedOutfits) ? parsed.ownedOutfits : ["home"],
      };
      if (merged.contractSigned) merged.world2Unlocked = true;
      return merged;
    } catch {
      return defaultState();
    }
  }
  function saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    } catch {}
  }

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const canvas = $("gameCanvas");
  const ctx = canvas.getContext("2d");

  const ui = {
    titleScreen: $("titleScreen"),
    startBtn: $("startBtn"),
    continueResetHint: $("continueResetHint"),
    hudTop: $("hudTop"),
    coinsVal: $("coinsVal"),
    hypeVal: $("hypeVal"),
    cansVal: $("cansVal"),
    canBtn: $("canBtn"),
    rebirthHudBtn: $("rebirthHudBtn"),
    rebirthMultHud: $("rebirthMultHud"),
    contractProgressBtn: $("contractProgressBtn"),
    contractBarFill: $("contractBarFill"),
    contractPct: $("contractPct"),
    muteBtn: $("muteBtn"),
    floorBar: $("floorBar"),
    worldSwitch: $("worldSwitch"),
    world1Btn: $("world1Btn"),
    world2Btn: $("world2Btn"),
    prevFloorBtn: $("prevFloorBtn"),
    nextFloorBtn: $("nextFloorBtn"),
    floorNumberLabel: $("floorNumberLabel"),
    floorDiffBadge: $("floorDiffBadge"),
    floorLockIcon: $("floorLockIcon"),
    floorSubLabel: $("floorSubLabel"),
    flightHud: $("flightHud"),
    powerGauge: $("powerGauge"),
    powerFill: $("powerFill"),
    powerMarker: $("powerMarker"),
    spinCounter: $("spinCounter"),
    spinCountNum: $("spinCountNum"),
    angleBadge: $("angleBadge"),
    angleIcon: $("angleIcon"),
    angleText: $("angleText"),
    boostActiveTag: $("boostActiveTag"),
    windBadge: $("windBadge"),
    actionHint: $("actionHint"),
    bottomNav: $("bottomNav"),
    openGymBtn: $("openGymBtn"),
    jumpCtaBtn: $("jumpCtaBtn"),
    openShopBtn: $("openShopBtn"),
    resultModal: $("resultModal"),
    resultRank: $("resultRank"),
    resultTitle: $("resultTitle"),
    resultFlips: $("resultFlips"),
    resCoins: $("resCoins"),
    resHype: $("resHype"),
    resFloor: $("resFloor"),
    resultUnlock: $("resultUnlock"),
    resultComment: $("resultComment"),
    resGymBtn: $("resGymBtn"),
    resRetryBtn: $("resRetryBtn"),
    resNextFloorBtn: $("resNextFloorBtn"),
    resRebirthBtn: $("resRebirthBtn"),
    gymModal: $("gymModal"),
    bobTotalLvl: $("bobTotalLvl"),
    bobWorkoutVisual: $("bobWorkoutVisual"),
    workoutEmoji: $("workoutEmoji"),
    workoutPop: $("workoutPop"),
    pumpText: $("pumpText"),
    pumpFill: $("pumpFill"),
    pumpRewardTxt: $("pumpRewardTxt"),
    pumpTapBtn: $("pumpTapBtn"),
    upgradesList: $("upgradesList"),
    shopModal: $("shopModal"),
    shopCansStock: $("shopCansStock"),
    buyCanBtn: $("buyCanBtn"),
    drinkCanBtn: $("drinkCanBtn"),
    outfitsGrid: $("outfitsGrid"),
    contractModal: $("contractModal"),
    contractChecklist: $("contractChecklist"),
    signatureZone: $("signatureZone"),
    sigCanvas: $("sigCanvas"),
    sigHint: $("sigHint"),
    signContractBtn: $("signContractBtn"),
    signedStamp: $("signedStamp"),
    enterWorld2Btn: $("enterWorld2Btn"),
    keepPlayingBtn: $("keepPlayingBtn"),
    notReadyMsg: $("notReadyMsg"),
    rebirthModal: $("rebirthModal"),
    rebirthCountTxt: $("rebirthCountTxt"),
    rebirthCurMult: $("rebirthCurMult"),
    rebirthNextMult: $("rebirthNextMult"),
    rebirthStatusMsg: $("rebirthStatusMsg"),
    doRebirthBtn: $("doRebirthBtn"),
    toast: $("toast"),
  };

  // Game Runtime State
  let dpr = 1;
  let viewW = 390;
  let viewH = 740;
  let gameStarted = false;
  let mode = "idle"; // idle | ready | charging | air | landed | ragdoll
  let holding = false;
  let chargePower = 0;
  let chargeDir = 1;
  let chargeTickTimer = 0;
  let perfectLaunch = false;
  let boostThisJump = false;
  let lastResultTimer = 0;
  let slowMo = 1;
  let shake = 0;
  let toastTimer = 0;
  let activeExercise = "legs";
  let pumpReps = 0;
  const pumpTarget = 10;
  let globalTime = 0;
  let contractModalShownAfterGoal = false;

  // Physics Bob (world units: meters, y=0 is ground, y>0 is UP)
  const GRAVITY = 17.5;
  const bob = {
    x: 0,
    y: 4,
    vx: 0,
    vy: 0,
    angle: 0,       // radians; negative = backward backflip (CCW)
    angVel: 0,
    tucked: false,
    flipsNotified: 0,
    bounceCount: 0,
    scaleY: 1,
    stars: 0,
    resultPending: false,
    bandages: 0,
  };

  // Camera (world meters)
  const cam = {
    x: 4.2,
    y: 4.0,
    ppm: 32, // pixels per meter
  };

  // Visual entities
  let particles = [];
  let floatTexts = [];
  let clouds = [];
  let birds = [];
  let crowd = [];
  let starsSky = [];
  let trail = [];

  function initScenery() {
    clouds = [];
    for (let i = 0; i < 14; i++) {
      clouds.push({
        x: Math.random() * 28 - 4,
        y: 6 + Math.random() * 44,
        scale: 0.6 + Math.random() * 1.1,
        speed: 0.12 + Math.random() * 0.22,
      });
    }
    birds = [];
    for (let i = 0; i < 6; i++) {
      birds.push({
        x: Math.random() * 20,
        y: 9 + Math.random() * 24,
        speed: 1.2 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
      });
    }
    crowd = [];
    const colors = ["#ef4444", "#3b82f6", "#facc15", "#22c55e", "#f97316", "#a855f7", "#ec4899"];
    for (let i = 0; i < 24; i++) {
      crowd.push({
        x: 2.2 + i * 0.56 + (Math.random() - 0.5) * 0.2,
        color: colors[i % colors.length],
        phase: Math.random() * Math.PI * 2,
        tall: 0.85 + Math.random() * 0.25,
      });
    }
    starsSky = [];
    for (let i = 0; i < 60; i++) {
      starsSky.push({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: 0.8 + Math.random() * 1.8,
        tw: Math.random() * Math.PI * 2,
      });
    }
  }

  function resize() {
    const rect = canvas.parentElement.getBoundingClientRect();
    viewW = Math.max(300, rect.width);
    viewH = Math.max(480, rect.height);
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(viewW * dpr);
    canvas.height = Math.round(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function getActiveFloors() {
    return state.world === 2 ? FLOORS_W2 : FLOORS;
  }

  function getSelectedFloorNum() {
    return state.world === 2 ? state.selectedFloorW2 : state.selectedFloor;
  }

  function setSelectedFloorNum(num) {
    if (state.world === 2) state.selectedFloorW2 = Math.max(1, Math.min(FLOORS_W2.length, num));
    else state.selectedFloor = Math.max(1, Math.min(FLOORS.length, num));
  }

  function getUnlockedFloorNum() {
    return state.world === 2 ? state.unlockedFloorW2 : state.unlockedFloor;
  }

  function getFloorObj(num = getSelectedFloorNum()) {
    const list = getActiveFloors();
    return list[Math.max(0, Math.min(list.length - 1, num - 1))];
  }

  function getUpgradeMax(upg) {
    return state.world2Unlocked ? upg.maxW2 : upg.max;
  }

  function getOutfitObj() {
    return OUTFITS.find((o) => o.id === state.outfit) || OUTFITS[0];
  }

  function getTotalLevel() {
    const u = state.upgrades;
    return u.legs + u.abs + u.neck + u.swag;
  }

  function getUpgradeCost(upg) {
    const lvl = state.upgrades[upg.id];
    return Math.round(upg.baseCost * Math.pow(upg.mult, lvl - 1));
  }

  function getContractChecklist() {
    const totalLvl = getTotalLevel();
    return [
      { label: `Качалка: общий ур. 12+ (${totalLvl}/12)`, done: totalLvl >= 12 },
      { label: `Хайп: 1 000+ (${formatNum(state.hype)}/1 000)`, done: state.hype >= 1000 },
      { label: `Открыть 12-й этаж (${state.unlockedFloor}/12)`, done: state.unlockedFloor >= 12 },
      { label: `Чистое сальто с 12 этажа`, done: state.cleanFloor12 },
    ];
  }

  function getContractPercent() {
    const list = getContractChecklist();
    const totalLvlPart = Math.min(1, getTotalLevel() / 12) * 25;
    const hypePart = Math.min(1, state.hype / 1000) * 25;
    const floorPart = Math.min(1, (state.unlockedFloor - 1) / 11) * 25;
    const flipPart = state.cleanFloor12 ? 25 : 0;
    const pct = Math.round(totalLvlPart + hypePart + floorPart + flipPart);
    return { pct: state.contractSigned ? 100 : pct, ready: list.every((i) => i.done), list };
  }

  function formatNum(n) {
    const v = Math.round(n);
    const abs = Math.abs(v);
    if (abs >= 1e12) return (v / 1e12).toFixed(2).replace(/\.?0+$/, "") + "T";
    if (abs >= 1e9) return (v / 1e9).toFixed(2).replace(/\.?0+$/, "") + "B";
    if (abs >= 1e6) return (v / 1e6).toFixed(2).replace(/\.?0+$/, "") + "M";
    if (abs >= 1e5) return (v / 1e3).toFixed(0) + "K";
    return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function formatMult(m) {
    if (m >= 1e6) return "×" + (m / 1e6).toFixed(m >= 1e7 ? 1 : 2).replace(/\.?0+$/, "") + "M";
    return "×" + formatNum(m);
  }

  function getRebirthMult() {
    return Math.pow(2, state.rebirths || 0);
  }

  function showToast(msg) {
    ui.toast.textContent = msg;
    ui.toast.classList.remove("hidden");
    toastTimer = 2.4;
  }

  // Stats computation
  function getBobStats() {
    const u = state.upgrades;
    const outfit = getOutfitObj();
    const fl = getFloorObj();
    const boost = boostThisJump ? 1 : 0;
    const legGain = u.legs <= 12 ? (u.legs - 1) * 0.68 : 11 * 0.68 + (u.legs - 12) * 0.42;
    const absGain = u.abs <= 12 ? (u.abs - 1) * 0.62 : 11 * 0.62 + (u.abs - 12) * 0.48;
    const jumpPower = (5.6 + legGain) * (boost ? 1.28 : 1);
    const forwardVel = 2.6 + Math.min(2.6, (u.legs - 1) * 0.1) + (fl.num - 1) * (state.world === 2 ? 0.06 : 0.1);
    const tuckSpin = (6.4 + absGain) * outfit.spinMult * (boost ? 1.32 : 1);
    const openSpin = tuckSpin * 0.18;

    // World 2 tightens landing angle slightly as floors climb
    const diffScale = state.world === 2 ? Math.max(0.54, 1 - (fl.num - 1) * 0.018) : 1;
    const perfectTol = (18 + (u.neck - 1) * 1.15) * diffScale;
    const goodTol = (38 + (u.neck - 1) * 1.75) * diffScale;
    const okTol = (68 + (u.neck - 1) * 2.1) * diffScale;
    const rbMult = getRebirthMult();
    const coinMult = (1 + (u.swag - 1) * 0.28) * outfit.coinMult * (boost ? 2 : 1) * rbMult;
    const hypeMult = (1 + (u.swag - 1) * 0.24) * (boost ? 2 : 1) * rbMult;
    return { jumpPower, forwardVel, tuckSpin, openSpin, perfectTol, goodTol, okTol, coinMult, hypeMult, rbMult };
  }

  // Place Bob on current floor ledge
  function resetBobToLedge() {
    const fl = getFloorObj();
    bob.x = 0.0;
    bob.y = fl.height;
    bob.vx = 0;
    bob.vy = 0;
    bob.angle = 0;
    bob.angVel = 0;
    bob.tucked = false;
    bob.flipsNotified = 0;
    bob.bounceCount = 0;
    bob.scaleY = 1;
    bob.stars = 0;
    bob.resultPending = false;
    trail = [];
    slowMo = 1;
    perfectLaunch = false;
    chargePower = 0;
    chargeDir = 1;
    holding = false;
    boostThisJump = false;
    if (mode !== "idle" && mode !== "ready") mode = "idle";
    updateHUD();
  }

  function updateHUD() {
    ui.coinsVal.textContent = formatNum(state.coins);
    ui.hypeVal.textContent = formatNum(state.hype);
    ui.cansVal.textContent = state.cans;
    ui.canBtn.classList.toggle("armed", state.boostArmed);
    ui.rebirthMultHud.textContent = formatMult(getRebirthMult());
    ui.rebirthHudBtn.classList.toggle("ready", !!state.completedWorld2);

    const c = getContractPercent();
    ui.contractBarFill.style.width = c.pct + "%";
    ui.contractPct.textContent = state.contractSigned ? "✓" : c.pct + "%";
    ui.contractProgressBtn.style.borderColor = c.ready && !state.contractSigned ? "#22c55e" : "#ffd426";

    const fl = getFloorObj();
    const maxFl = getActiveFloors().length;
    const unlockedFl = getUnlockedFloorNum();
    ui.worldSwitch.classList.toggle("hidden", !state.world2Unlocked);
    ui.world1Btn.classList.toggle("active", state.world === 1);
    ui.world2Btn.classList.toggle("active", state.world === 2);

    ui.floorNumberLabel.textContent = state.world === 2 ? `М2 • ${fl.num} ЭТ.` : `${fl.num} ЭТАЖ`;
    if (state.world === 2) {
      ui.floorDiffBadge.textContent = formatMult(fl.diffMult);
      ui.floorDiffBadge.classList.remove("hidden");
    } else {
      ui.floorDiffBadge.classList.add("hidden");
    }
    const isLocked = fl.num > unlockedFl;
    ui.floorLockIcon.classList.toggle("hidden", !isLocked);
    if (isLocked) {
      ui.floorSubLabel.textContent = `Открой ${fl.num - 1} этаж, чтобы подняться!`;
    } else if (state.world === 2) {
      ui.floorSubLabel.textContent = `Высота: ${fl.height.toFixed(0)} м • Цель: ${fl.reqFlips}× и ${formatNum(fl.targetScore)} очк. (${fl.pad})`;
    } else {
      ui.floorSubLabel.textContent = `Высота: ${fl.height.toFixed(0)} м • Цель: ${fl.reqFlips}× сальто (${fl.pad})`;
    }
    ui.prevFloorBtn.disabled = getSelectedFloorNum() <= 1;
    ui.nextFloorBtn.disabled = getSelectedFloorNum() >= maxFl;

    const showIdleUI = gameStarted && (mode === "idle");
    ui.floorBar.classList.toggle("hidden", !showIdleUI);
    ui.bottomNav.classList.toggle("hidden", !showIdleUI);

    const inFlight = gameStarted && (mode === "ready" || mode === "charging" || mode === "air");
    ui.flightHud.classList.toggle("hidden", !inFlight);
    ui.powerGauge.classList.toggle("hidden", !(mode === "ready" || mode === "charging"));
    ui.spinCounter.classList.toggle("hidden", mode !== "air");
    ui.angleBadge.classList.toggle("hidden", mode !== "air");
    ui.boostActiveTag.classList.toggle("hidden", !(boostThisJump || (state.boostArmed && mode !== "air")));

    if (inFlight && state.world === 2 && fl.wind) {
      ui.windBadge.classList.remove("hidden");
      const arrow = fl.wind > 0 ? "→" : "←";
      ui.windBadge.textContent = `💨 ВЕТЕР ${arrow} ${Math.abs(fl.wind).toFixed(1)} м/с • ${formatMult(fl.diffMult)}`;
    } else {
      ui.windBadge.classList.add("hidden");
    }

    if (mode === "idle") {
      ui.actionHint.classList.add("hidden");
    } else if (mode === "ready") {
      ui.actionHint.classList.remove("hidden");
      ui.actionHint.textContent = "ЗАЖМИ ЭКРАН → ОТПУСТИ В ЗЕЛЁНОЙ ЗОНЕ!";
    } else if (mode === "charging") {
      ui.actionHint.classList.remove("hidden");
      ui.actionHint.textContent = "ОТПУСКАЙ ДЛЯ ПРЫЖКА! ▲";
    } else if (mode === "air") {
      ui.actionHint.classList.remove("hidden");
      ui.actionHint.textContent = holding ? "ОТПУСТИ, ЧТОБЫ ВСТАТЬ НА НОГИ!" : "ЗАЖМИ, ЧТОБЫ КРУТИТЬ САЛЬТО!";
    } else {
      ui.actionHint.classList.add("hidden");
    }

    ui.muteBtn.textContent = state.soundMuted ? "🔇" : "🔊";
    if (window.sfx) window.sfx.muted = state.soundMuted;
  }

  // Particles & Floating text
  function spawnParticles(x, y, count, color, speed = 5, life = 0.8, size = 4, gravity = 12) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (0.3 + Math.random() * 0.9) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp + speed * 0.35,
        color,
        life,
        maxLife: life,
        size: size * (0.6 + Math.random() * 0.8),
        gravity,
      });
    }
  }

  function spawnConfetti(x, y, count = 48) {
    const palette = ["#ffd426", "#e61f33", "#3b82f6", "#22c55e", "#ffffff", "#f97316"];
    for (let i = 0; i < count; i++) {
      const a = Math.PI * 0.15 + Math.random() * Math.PI * 0.7;
      const sp = 4 + Math.random() * 9;
      particles.push({
        x: x + (Math.random() - 0.5) * 2.4,
        y: y + Math.random() * 0.6,
        vx: Math.cos(a) * sp * (Math.random() < 0.5 ? -1 : 1) * 0.8,
        vy: Math.sin(a) * sp,
        color: palette[i % palette.length],
        life: 1.8 + Math.random() * 1.1,
        maxLife: 2.9,
        size: 6 + Math.random() * 5,
        gravity: 7,
        rect: true,
      });
    }
  }

  function addFloatText(x, y, text, color = "#ffd426", size = 22) {
    floatTexts.push({ x, y, text, color, size, life: 1.25, maxLife: 1.25 });
  }

  // Launch & Input
  function anyModalOpen() {
    return (
      !ui.resultModal.classList.contains("hidden") ||
      !ui.gymModal.classList.contains("hidden") ||
      !ui.shopModal.classList.contains("hidden") ||
      !ui.contractModal.classList.contains("hidden") ||
      !ui.rebirthModal.classList.contains("hidden")
    );
  }

  function enterReadyToJump() {
    if (getSelectedFloorNum() > getUnlockedFloorNum()) {
      showToast(`Сначала пройди ${getUnlockedFloorNum()} этаж!`);
      window.sfx.click();
      return;
    }
    window.sfx.unlock();
    window.sfx.click();
    resetBobToLedge();
    mode = "ready";
    updateHUD();
  }

  function onPressStart(e) {
    if (e && e.target !== canvas) return;
    if (!gameStarted || anyModalOpen()) return;
    window.sfx.unlock();

    if (mode === "idle") {
      if (getSelectedFloorNum() > getUnlockedFloorNum()) {
        showToast(`Сначала открой ${getUnlockedFloorNum()} этаж!`);
        return;
      }
      mode = "charging";
      chargePower = 0.06;
      chargeDir = 1;
      holding = true;
      updateHUD();
      return;
    }
    if (mode === "ready") {
      mode = "charging";
      chargePower = 0.06;
      chargeDir = 1;
      holding = true;
      updateHUD();
      return;
    }
    if (mode === "air") {
      holding = true;
      bob.tucked = true;
      updateHUD();
    }
  }

  function onPressEnd() {
    if (!holding && mode !== "air") return;
    holding = false;
    if (mode === "charging") {
      launchBob();
    } else if (mode === "air") {
      bob.tucked = false;
    }
    updateHUD();
  }

  function launchBob() {
    if (state.boostArmed && state.cans > 0) {
      boostThisJump = true;
      state.cans--;
      state.boostArmed = false;
      window.sfx.drinkCan();
      spawnParticles(bob.x, bob.y + 0.6, 24, "#ffd426", 6, 0.7, 5, 4);
      addFloatText(bob.x + 0.5, bob.y + 1.8, "КРЫЛЬЯ ×2!", "#ffd426", 20);
    }
    const stats = getBobStats();
    perfectLaunch = chargePower >= 0.72 && chargePower <= 0.88;
    const powerFactor = perfectLaunch ? 1.15 : (0.58 + chargePower * 0.48);

    bob.vy = stats.jumpPower * powerFactor;
    bob.vx = stats.forwardVel * (perfectLaunch ? 1.06 : (0.85 + chargePower * 0.25));
    bob.tucked = true; // start flipping right away so it feels awesome
    bob.angVel = -(stats.tuckSpin * (perfectLaunch ? 1.15 : 0.92));
    bob.flipsNotified = 0;
    mode = "air";
    holding = false;
    state.totalJumps++;
    saveState();

    window.sfx.jump(perfectLaunch);
    spawnParticles(bob.x, bob.y, perfectLaunch ? 24 : 12, perfectLaunch ? "#22c55e" : "#ffffff", 4.5, 0.55, 4, 8);
    if (perfectLaunch) {
      shake = 6;
      addFloatText(bob.x + 0.4, bob.y + 1.4, "ИДЕАЛЬНЫЙ СТАРТ!", "#86efac", 22);
    }
    updateHUD();
  }

  // Landing math
  function normalizeAngleDeg(rad) {
    // Convert radians to [-180, 180], where 0 is upright
    let deg = (rad * 180) / Math.PI;
    deg = ((deg + 180) % 360 + 360) % 360 - 180;
    return deg;
  }

  function handleLanding() {
    const fl = getFloorObj();
    const stats = getBobStats();
    const absAngle = Math.abs(normalizeAngleDeg(bob.angle));
    const totalSpinRad = Math.max(0, -bob.angle);
    // Allow generous flip count when landing cleanly upright
    const completedFlips = Math.floor((totalSpinRad + 0.72) / (Math.PI * 2));

    let rank = "fail";
    let rankLabel = "ФЭЙЛ!";
    let title = "Боб воткнулся в асфальт!";
    let comment = COMMENTS_FAIL[Math.floor(Math.random() * COMMENTS_FAIL.length)];
    let rankMult = 0.25;

    if (absAngle <= stats.perfectTol && completedFlips >= 1) {
      rank = "perfect";
      rankLabel = "ИДЕАЛЬНО!";
      title = completedFlips === 1 ? "Чистое сальто назад!" : `${completedFlips}× сальто в ноги!`;
      comment = COMMENTS_PERFECT[Math.floor(Math.random() * COMMENTS_PERFECT.length)];
      rankMult = 1.65;
    } else if (absAngle <= stats.goodTol && completedFlips >= 1) {
      rank = "good";
      rankLabel = "КРАСАВА!";
      title = `${completedFlips}× сальто засчитано!`;
      comment = COMMENTS_GOOD[Math.floor(Math.random() * COMMENTS_GOOD.length)];
      rankMult = 1.25;
    } else if (absAngle <= stats.okTol) {
      rank = "ok";
      rankLabel = completedFlips >= 1 ? "ПОЧТИ!" : "БЕЗ САЛЬТО";
      title = completedFlips >= 1 ? "Приземлился на попу!" : "Прыгнул солдатиком!";
      comment = COMMENTS_OK[Math.floor(Math.random() * COMMENTS_OK.length)];
      rankMult = completedFlips >= 1 ? 0.72 : 0.4;
    } else {
      bob.stars = 3;
      bob.bandages = Math.min(3, bob.bandages + 1);
    }

    if (rank === "perfect" || rank === "good") {
      bob.bandages = Math.max(0, bob.bandages - 1);
    }

    const effectiveFlips = Math.max(1, completedFlips);
    const flipBonus = rank === "fail" ? 1 : (1 + (effectiveFlips - 1) * 0.65);
    const launchBonus = perfectLaunch ? 1.2 : 1.0;

    const coinsEarned = Math.max(10, Math.round(fl.reward * rankMult * flipBonus * launchBonus * stats.coinMult));
    const hypeEarned = Math.max(5, Math.round(fl.hype * rankMult * flipBonus * launchBonus * stats.hypeMult));

    // World 2 trick score scales with diffMult (2^N), flips, rank, launch, and upgrades
    let trickScore = 0;
    if (state.world === 2) {
      const statBoost = 1 + (getTotalLevel() - 4) * 0.04;
      trickScore = Math.round(effectiveFlips * rankMult * launchBonus * statBoost * 52 * fl.diffMult * stats.rbMult);
    }

    state.coins += coinsEarned;
    state.hype += hypeEarned;
    if (rank === "perfect" || rank === "good") {
      if (completedFlips > state.bestFlips) state.bestFlips = completedFlips;
      if (state.world === 1 && fl.num === 12 && completedFlips > state.bestFloor12Flips) {
        state.bestFloor12Flips = completedFlips;
      }
      if (state.world === 2 && fl.num === 24 && completedFlips > state.bestFloor24W2) {
        state.bestFloor24W2 = completedFlips;
      }
    }

    // Floor unlock check
    let unlockedNewFloor = false;
    let beatWorld2 = false;
    const rankOrder = { fail: 0, ok: 1, good: 2, perfect: 3 };
    const maxFloors = getActiveFloors().length;
    const unlockedFl = getUnlockedFloorNum();
    const meetsFlipsAndRank = completedFlips >= fl.reqFlips && rankOrder[rank] >= rankOrder[fl.minRank];
    const meetsScore = state.world === 1 || trickScore >= fl.targetScore;

    if (fl.num === unlockedFl && unlockedFl < maxFloors && meetsFlipsAndRank && meetsScore) {
      if (state.world === 2) state.unlockedFloorW2++;
      else state.unlockedFloor++;
      unlockedNewFloor = true;
    }

    if (state.world === 2 && fl.num === 24 && meetsFlipsAndRank && meetsScore) {
      if (!state.completedWorld2) beatWorld2 = true;
      state.completedWorld2 = true;
      spawnConfetti(bob.x, 2.0, 120);
    }

    // Floor 12 contract goal check (World 1)
    let justCleared12 = false;
    if (state.world === 1 && fl.num === 12 && completedFlips >= 1 && (rank === "perfect" || rank === "good")) {
      if (!state.cleanFloor12) justCleared12 = true;
      state.cleanFloor12 = true;
    }

    // Visual & sound feedback
    if (rank === "perfect") {
      window.sfx.perfectLand();
      shake = 9;
      spawnConfetti(bob.x, 0.9, 64);
      addFloatText(bob.x, 2.2, "БОГ САЛЬТО!", "#86efac", 28);
      mode = "landed";
      bob.angle = 0;
      bob.scaleY = 0.72;
    } else if (rank === "good") {
      window.sfx.goodLand();
      shake = 5;
      spawnParticles(bob.x, 0.2, 22, "#ffd426", 5.5, 0.75, 4, 10);
      addFloatText(bob.x, 2.0, "ЧЁТКО!", "#fde047", 24);
      mode = "landed";
      bob.angle = 0;
      bob.scaleY = 0.78;
    } else if (rank === "ok") {
      window.sfx.bounce();
      shake = 6;
      spawnParticles(bob.x, 0.2, 16, "#e2e8f0", 4.5, 0.65, 4, 10);
      addFloatText(bob.x, 1.8, "УФ!", "#fbbf24", 22);
      mode = "ragdoll";
      bob.vy = 3.2;
      bob.vx = 1.6;
      bob.angVel = -2.2;
    } else {
      window.sfx.crash();
      shake = 14;
      spawnParticles(bob.x, 0.15, 28, "#cbd5e1", 6.2, 0.85, 5, 11);
      addFloatText(bob.x, 1.9, "БОНК! ★", "#f87171", 26);
      mode = "ragdoll";
      bob.vy = 4.6;
      bob.vx = 2.6;
      bob.angVel = (Math.random() < 0.5 ? -1 : 1) * 5.2;
    }

    bob.y = 0;
    bob.resultPending = true;
    lastResultTimer = rank === "fail" || rank === "ok" ? 0.95 : 0.75;
    bob._lastResult = {
      rank, rankLabel, title, comment,
      completedFlips, absAngle: Math.round(absAngle),
      coinsEarned, hypeEarned,
      unlockedNewFloor,
      justCleared12,
      beatWorld2,
      trickScore,
      targetScore: fl.targetScore || 0,
      diffMult: fl.diffMult || 1,
      world: state.world,
      maxFloors,
      flNum: fl.num,
    };

    saveState();
    updateHUD();
  }

  function showResultModal() {
    const r = bob._lastResult;
    if (!r) return;
    ui.resultRank.className = `result-rank ${r.rank}`;
    ui.resultRank.textContent = r.rankLabel;
    ui.resultTitle.textContent = r.title;
    if (r.world === 2) {
      ui.resultFlips.textContent = `${r.completedFlips}× • ${formatNum(r.trickScore)} / ${formatNum(r.targetScore)} очк. (${formatMult(r.diffMult)})`;
    } else {
      ui.resultFlips.textContent = `${r.completedFlips}× САЛЬТО • Угол ${r.absAngle}°`;
    }
    ui.resCoins.textContent = `+${formatNum(r.coinsEarned)}`;
    ui.resHype.textContent = `+${formatNum(r.hypeEarned)}`;
    ui.resFloor.textContent = `${r.flNum}/${r.maxFloors}`;
    ui.resultComment.textContent = r.comment;

    const c = getContractPercent();
    if (r.beatWorld2) {
      ui.resultUnlock.textContent = "👑 ВСЕ 24 ЭТАЖА МИРА 2 ПРОЙДЕНЫ! ДОСТУПНО ПЕРЕРОЖДЕНИЕ!";
      ui.resultUnlock.classList.remove("hidden");
      ui.resNextFloorBtn.classList.add("hidden");
    } else if (r.unlockedNewFloor) {
      const nextFlNum = r.world === 2 ? state.unlockedFloorW2 : state.unlockedFloor;
      const nextMult = r.world === 2 ? ` (${formatMult(Math.pow(2, nextFlNum))})` : "";
      ui.resultUnlock.textContent = `🎉 ОТКРЫТ ${nextFlNum} ЭТАЖ${nextMult}!`;
      ui.resultUnlock.classList.remove("hidden");
      ui.resNextFloorBtn.classList.remove("hidden");
    } else if (c.ready && !state.contractSigned) {
      ui.resultUnlock.textContent = "🐂 ВСЕ УСЛОВИЯ ВЫПОЛНЕНЫ! МОЖНО ПОДПИСАТЬ КОНТРАКТ RED BULL!";
      ui.resultUnlock.classList.remove("hidden");
      ui.resNextFloorBtn.classList.add("hidden");
    } else if (r.justCleared12) {
      ui.resultUnlock.textContent = "🏆 САЛЬТО С 12 ЭТАЖА ЗАСЧИТАНО!";
      ui.resultUnlock.classList.remove("hidden");
      ui.resNextFloorBtn.classList.add("hidden");
    } else {
      ui.resultUnlock.classList.add("hidden");
      ui.resNextFloorBtn.classList.add("hidden");
    }

    if (state.completedWorld2) {
      const nextMult = Math.pow(2, (state.rebirths || 0) + 1);
      ui.resRebirthBtn.textContent = `♻️ ПЕРЕРОДИТЬСЯ (${formatMult(nextMult)} НАВСЕГДА!)`;
      ui.resRebirthBtn.classList.remove("hidden");
    } else {
      ui.resRebirthBtn.classList.add("hidden");
    }

    ui.resultModal.classList.remove("hidden");

    if (c.ready && !state.contractSigned && !contractModalShownAfterGoal) {
      contractModalShownAfterGoal = true;
      setTimeout(() => {
        ui.resultModal.classList.add("hidden");
        openContractModal();
      }, 1100);
    }
  }

  // Gym modal & upgrades
  function getPumpReward() {
    const base = 14 + getTotalLevel() * 5;
    const rb = getRebirthMult();
    if (state.world === 2) {
      return Math.round(base * 2 * Math.min(getFloorObj().diffMult, 1e6) * rb);
    }
    return Math.round(base * rb);
  }

  function renderGym() {
    ui.bobTotalLvl.textContent = getTotalLevel();
    ui.workoutEmoji.textContent = EXERCISES[activeExercise].emoji;
    const reward = getPumpReward();
    ui.pumpText.textContent = `${pumpReps} / ${pumpTarget}`;
    ui.pumpFill.style.width = `${(pumpReps / pumpTarget) * 100}%`;
    ui.pumpRewardTxt.textContent = `+${formatNum(reward)} 💰`;

    document.querySelectorAll(".ex-tab").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.ex === activeExercise);
    });

    ui.upgradesList.innerHTML = "";
    UPGRADES.forEach((upg) => {
      const lvl = state.upgrades[upg.id];
      const maxLvl = getUpgradeMax(upg);
      const cost = getUpgradeCost(upg);
      const isMax = lvl >= maxLvl;
      const canBuy = !isMax && state.coins >= cost;

      const pipCount = Math.min(12, maxLvl);
      const filledPips = Math.round((lvl / maxLvl) * pipCount);
      const pips = Array.from({ length: pipCount }, (_, i) =>
        `<span class="upg-pip ${i < filledPips ? "on" : ""}"></span>`
      ).join("");

      const row = document.createElement("div");
      row.className = "upgrade-row";
      row.innerHTML = `
        <div class="upg-icon">${upg.icon}</div>
        <div class="upg-mid">
          <div class="upg-name">${upg.name} <span style="color:#ffd426;font-size:12px;">Ур.${lvl}/${maxLvl}</span></div>
          <div class="upg-desc">${upg.desc}</div>
          <div class="upg-pips">${pips}</div>
        </div>
        <button class="upg-buy" ${canBuy ? "" : "disabled"}>
          ${isMax ? "МАКС" : `${formatNum(cost)} 💰`}
        </button>
      `;
      const btn = row.querySelector(".upg-buy");
      btn.addEventListener("click", () => {
        if (isMax || state.coins < cost) return;
        state.coins -= cost;
        state.upgrades[upg.id]++;
        window.sfx.buy();
        if (state.upgrades[upg.id] % 3 === 0) window.sfx.levelUp();
        saveState();
        updateHUD();
        renderGym();
        showToast(`${upg.icon} ${upg.name}: Ур. ${state.upgrades[upg.id]}!`);
      });
      ui.upgradesList.appendChild(row);
    });
  }

  function doPumpTap() {
    pumpReps++;
    state.pumpXP++;
    window.sfx.pump();
    ui.bobWorkoutVisual.classList.remove("pump");
    void ui.bobWorkoutVisual.offsetWidth;
    ui.bobWorkoutVisual.classList.add("pump");
    ui.workoutPop.textContent = EXERCISES[activeExercise].label;
    setTimeout(() => {
      ui.bobWorkoutVisual.classList.remove("pump");
    }, 100);

    if (pumpReps >= pumpTarget) {
      pumpReps = 0;
      const reward = getPumpReward();
      state.coins += reward;
      state.hype += state.world === 2 ? Math.max(12, Math.round(reward * 0.1)) : 6;
      window.sfx.levelUp();
      showToast(`💪 Подход выполнен! +${formatNum(reward)} 💰`);
      saveState();
      updateHUD();
    }
    renderGym();
  }

  // Shop / Outfits
  function renderShop() {
    ui.shopCansStock.textContent = state.cans;
    ui.buyCanBtn.disabled = state.coins < 60;
    ui.drinkCanBtn.disabled = state.cans <= 0 || state.boostArmed;
    ui.drinkCanBtn.textContent = state.boostArmed ? "Уже активно! ⚡" : "Выпить сейчас!";

    ui.outfitsGrid.innerHTML = "";
    OUTFITS.forEach((o) => {
      const owned = state.ownedOutfits.includes(o.id);
      const eq = state.outfit === o.id;
      const card = document.createElement("div");
      card.className = `outfit-card ${eq ? "equipped" : ""}`;
      let btnHtml = "";
      if (eq) {
        btnHtml = `<button class="outfit-btn eq">НАДЕТО ✓</button>`;
      } else if (owned) {
        btnHtml = `<button class="outfit-btn">НАДЕТЬ</button>`;
      } else if (o.contractOnly) {
        btnHtml = `<button class="outfit-btn" disabled style="opacity:0.5;">КОНТРАКТ</button>`;
      } else {
        btnHtml = `<button class="outfit-btn buy" ${state.coins < o.cost ? "disabled style='opacity:0.55;'" : ""}>${formatNum(o.cost)} 💰</button>`;
      }

      card.innerHTML = `
        <div class="outfit-emoji">${o.emoji}</div>
        <div class="outfit-name">${o.name}</div>
        <div class="outfit-bonus">${o.bonusText}</div>
        ${btnHtml}
      `;
      const btn = card.querySelector("button");
      btn.addEventListener("click", () => {
        if (eq) return;
        if (owned) {
          state.outfit = o.id;
          window.sfx.click();
          saveState();
          renderShop();
          showToast(`Надето: ${o.name}`);
        } else if (!o.contractOnly && state.coins >= o.cost) {
          state.coins -= o.cost;
          state.ownedOutfits.push(o.id);
          state.outfit = o.id;
          window.sfx.buy();
          saveState();
          updateHUD();
          renderShop();
          showToast(`Куплен костюм: ${o.name}!`);
        }
      });
      ui.outfitsGrid.appendChild(card);
    });
  }

  // Contract modal
  function openContractModal() {
    const c = getContractPercent();
    ui.contractChecklist.innerHTML = "";
    c.list.forEach((item) => {
      const li = document.createElement("li");
      li.className = item.done ? "done" : "";
      li.innerHTML = `<span>${item.label}</span><span>${item.done ? "✅" : "⏳"}</span>`;
      ui.contractChecklist.appendChild(li);
    });

    if (state.contractSigned) {
      ui.signatureZone.classList.add("hidden");
      ui.notReadyMsg.classList.add("hidden");
      ui.signedStamp.classList.remove("hidden");
    } else if (c.ready) {
      ui.signatureZone.classList.remove("hidden");
      ui.notReadyMsg.classList.add("hidden");
      ui.signedStamp.classList.add("hidden");
      clearSignature();
    } else {
      ui.signatureZone.classList.add("hidden");
      ui.notReadyMsg.classList.remove("hidden");
      ui.signedStamp.classList.add("hidden");
    }
    ui.contractModal.classList.remove("hidden");
  }

  function clearSignature() {
    const sc = ui.sigCanvas.getContext("2d");
    sc.clearRect(0, 0, ui.sigCanvas.width, ui.sigCanvas.height);
    ui.sigHint.style.display = "block";
  }

  function animateSignatureAndSign() {
    ui.sigHint.style.display = "none";
    ui.signContractBtn.disabled = true;
    const sc = ui.sigCanvas.getContext("2d");
    sc.clearRect(0, 0, ui.sigCanvas.width, ui.sigCanvas.height);
    sc.strokeStyle = "#0b1d45";
    sc.lineWidth = 4;
    sc.lineCap = "round";
    sc.lineJoin = "round";

    // Stylized "БОБ ★" cursive path
    const pts = [
      [35, 52], [40, 20], [58, 22], [54, 36], [40, 36], [62, 42], [56, 54], [35, 52],
      null,
      [78, 42], [86, 26], [100, 26], [104, 42], [94, 52], [78, 48],
      null,
      [122, 52], [126, 20], [148, 22], [142, 36], [126, 36], [154, 42], [146, 54], [122, 52],
      null,
      [168, 46], [248, 36], [202, 50],
    ];
    let idx = 1;
    const timer = setInterval(() => {
      sc.beginPath();
      let started = false;
      for (let i = 0; i < idx && i < pts.length; i++) {
        const p = pts[i];
        if (!p) { started = false; continue; }
        if (!started) { sc.moveTo(p[0], p[1]); started = true; }
        else sc.lineTo(p[0], p[1]);
      }
      sc.stroke();
      idx++;
      if (idx > pts.length) {
        clearInterval(timer);
        finalizeContractSign();
      }
    }, 45);
  }

  function finalizeContractSign() {
    state.contractSigned = true;
    state.world2Unlocked = true;
    state.coins += 10000;
    if (!state.ownedOutfits.includes("redbull")) {
      state.ownedOutfits.push("redbull");
    }
    state.outfit = "redbull";
    saveState();
    updateHUD();
    window.sfx.fanfare();
    spawnConfetti(bob.x + 2, bob.y + 4, 110);
    ui.signatureZone.classList.add("hidden");
    ui.signedStamp.classList.remove("hidden");
    ui.signContractBtn.disabled = false;
    showToast("🚀 КОНТРАКТ ПОДПИСАН! ОТКРЫТ МИР 2 (24 ЭТАЖА)!");
  }

  // Rebirth modal & action
  function openRebirthModal() {
    const r = state.rebirths || 0;
    const curM = Math.pow(2, r);
    const nextM = Math.pow(2, r + 1);
    ui.rebirthCountTxt.textContent = r;
    ui.rebirthCurMult.textContent = formatMult(curM);
    ui.rebirthNextMult.textContent = formatMult(nextM);
    ui.doRebirthBtn.textContent = `♻️ ПЕРЕРОДИТЬСЯ (${formatMult(nextM)} НАВСЕГДА!)`;

    if (state.completedWorld2) {
      ui.doRebirthBtn.disabled = false;
      ui.rebirthStatusMsg.textContent = "✅ 24-й этаж Мира 2 пройден! Можно переродиться!";
    } else {
      ui.doRebirthBtn.disabled = true;
      const w2Prog = state.world2Unlocked ? `Мир 2: этаж ${state.unlockedFloorW2}/24` : "Сначала пройди Мир 1 и подпиши контракт Red Bull!";
      ui.rebirthStatusMsg.textContent = `⏳ ${w2Prog}`;
    }
    ui.rebirthModal.classList.remove("hidden");
  }

  function performRebirth() {
    if (!state.completedWorld2) return;
    state.rebirths = (state.rebirths || 0) + 1;
    state.coins = 50 * getRebirthMult();
    state.hype = 0;
    state.cans = (state.cans || 0) + 3;
    state.boostArmed = false;
    state.unlockedFloor = 1;
    state.selectedFloor = 1;
    state.upgrades = { legs: 1, abs: 1, neck: 1, swag: 1 };
    state.cleanFloor12 = false;
    state.contractSigned = false;
    state.world = 1;
    state.world2Unlocked = false;
    state.unlockedFloorW2 = 1;
    state.selectedFloorW2 = 1;
    state.completedWorld2 = false;
    contractModalShownAfterGoal = false;

    saveState();
    ui.rebirthModal.classList.add("hidden");
    ui.resultModal.classList.add("hidden");
    resetBobToLedge();
    updateHUD();
    window.sfx.fanfare();
    spawnConfetti(bob.x + 1.5, bob.y + 3, 120);
    showToast(`♻️ ПЕРЕРОЖДЕНИЕ #${state.rebirths}! БОНУС ${formatMult(getRebirthMult())} НАВСЕГДА!`);
  }

  // Physics Update
  function update(rawDt) {
    const dt = Math.min(rawDt, 0.05);
    globalTime += dt;

    if (toastTimer > 0) {
      toastTimer -= dt;
      if (toastTimer <= 0) ui.toast.classList.add("hidden");
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 28);

    // Move scenery
    clouds.forEach((c) => {
      c.x += c.speed * dt;
      if (c.x > 26) c.x = -5;
    });
    birds.forEach((b) => {
      b.x -= b.speed * dt;
      b.phase += dt * 7;
      if (b.x < -5) { b.x = 22 + Math.random() * 6; b.y = 8 + Math.random() * 26; }
    });

    const effDt = dt * slowMo;

    // Charging phase
    if (mode === "charging") {
      const chSpeed = getFloorObj().chargeSpeed || 1.18;
      chargePower += chargeDir * dt * chSpeed;
      if (chargePower >= 1) { chargePower = 1; chargeDir = -1; }
      if (chargePower <= 0.05) { chargePower = 0.05; chargeDir = 1; }
      chargeTickTimer -= dt;
      if (chargeTickTimer <= 0) {
        window.sfx.chargeTick(chargePower);
        chargeTickTimer = 0.085;
      }
      ui.powerFill.style.width = `${chargePower * 100}%`;
      ui.powerMarker.style.left = `calc(${chargePower * 100}% - 2px)`;
    } else if (mode === "ready") {
      ui.powerFill.style.width = `0%`;
      ui.powerMarker.style.left = `0%`;
    }

    // Air physics
    if (mode === "air") {
      const stats = getBobStats();
      const flAir = getFloorObj();
      bob.tucked = holding;
      const targetVel = bob.tucked ? -stats.tuckSpin : -stats.openSpin;
      bob.angVel += (targetVel - bob.angVel) * Math.min(1, effDt * 12);

      // Dramatic slow-mo near ground on high floors
      if (bob.y < 3.6 && bob.vy < -3 && (state.world === 2 || flAir.num >= 4)) {
        slowMo += (0.58 - slowMo) * Math.min(1, dt * 8);
      } else {
        slowMo += (1 - slowMo) * Math.min(1, dt * 6);
      }

      // World 2 crosswind turbulence!
      if (state.world === 2 && flAir.wind) {
        bob.vx += flAir.wind * 0.22 * effDt;
        bob.vx = Math.max(1.2, bob.vx);
      }

      bob.vy -= GRAVITY * effDt;
      bob.x += bob.vx * effDt;
      bob.y += bob.vy * effDt;
      bob.angle += bob.angVel * effDt;

      // Trail
      if (trail.length === 0 || Math.hypot(bob.x - trail[trail.length - 1].x, bob.y - trail[trail.length - 1].y) > 0.25) {
        trail.push({ x: bob.x, y: bob.y + 0.7, tucked: bob.tucked, boost: boostThisJump });
        if (trail.length > 26) trail.shift();
      }

      // Flip count notifications
      const flipsSoFar = Math.floor((Math.max(0, -bob.angle) + 0.55) / (Math.PI * 2));
      if (flipsSoFar > bob.flipsNotified && flipsSoFar >= 1) {
        bob.flipsNotified = flipsSoFar;
        window.sfx.flip(flipsSoFar);
        spawnParticles(bob.x, bob.y + 0.8, 12, boostThisJump ? "#ffd426" : "#60a5fa", 4.5, 0.5, 3.5, 4);
        addFloatText(bob.x, bob.y + 2.0, `${flipsSoFar}× САЛЬТО!`, "#ffd426", 20 + Math.min(flipsSoFar, 4) * 3);
      }

      // Update live flight HUD
      ui.spinCountNum.textContent = flipsSoFar;
      const absDeg = Math.abs(normalizeAngleDeg(bob.angle));
      if (absDeg <= stats.perfectTol) {
        ui.angleBadge.className = "angle-badge good";
        ui.angleText.textContent = "ИДЕАЛЬНО! НОГИ ВНИЗ";
      } else if (absDeg <= stats.goodTol) {
        ui.angleBadge.className = "angle-badge warn";
        ui.angleText.textContent = "ОТПУСКАЙ — ПОЧТИ РОВНО!";
      } else {
        ui.angleBadge.className = "angle-badge bad";
        ui.angleText.textContent = bob.tucked ? "КРУТИМ САЛЬТО!" : "ДОВЕРНИ!";
      }

      if (bob.y <= 0) {
        slowMo = 1;
        handleLanding();
      }
    }

    // Ragdoll bounce
    if (mode === "ragdoll") {
      bob.vy -= GRAVITY * dt;
      bob.x += bob.vx * dt;
      bob.y += bob.vy * dt;
      bob.angle += bob.angVel * dt;
      if (bob.y <= 0) {
        bob.y = 0;
        bob.vy = Math.abs(bob.vy) * 0.32;
        bob.vx *= 0.65;
        bob.angVel *= 0.58;
        if (Math.abs(bob.vy) < 1.1) {
          bob.vy = 0;
          bob.vx *= 0.85;
          bob.angVel *= 0.8;
        }
      }
    }

    // Squash & stretch recovery
    bob.scaleY += (1 - bob.scaleY) * Math.min(1, dt * 10);

    // Show result modal after brief landing beat
    if (bob.resultPending) {
      lastResultTimer -= dt;
      if (lastResultTimer <= 0) {
        bob.resultPending = false;
        showResultModal();
      }
    }

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y < 0 && !p.rect) { p.y = 0; p.vy *= -0.35; p.vx *= 0.7; }
      if (p.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatTexts.length - 1; i >= 0; i--) {
      const f = floatTexts[i];
      f.life -= dt;
      f.y += dt * 1.4;
      if (f.life <= 0) floatTexts.splice(i, 1);
    }

    // Camera tracking
    const fl = getFloorObj();
    let targetX = 3.2;
    let targetY = Math.max(3.8, fl.height - 1.2);
    let targetPpm = Math.min(viewW / 9.2, Math.max(22, 42 - fl.num * 0.75));

    if (mode === "idle" || mode === "ready" || mode === "charging") {
      // Frame both Bob on ledge and a hint of the street/ground on lower floors
      if (fl.num <= 3) {
        targetY = fl.height * 0.52 + 1.0;
        targetPpm = Math.min(viewW / 9.4, Math.max(24, viewH / (fl.height + 5.8)));
      } else {
        targetY = fl.height - 1.6;
        targetX = 3.0;
        targetPpm = Math.min(viewW / 9.2, 34);
      }
    } else if (mode === "air") {
      targetX = bob.x + 1.3;
      targetY = Math.max(4.6, bob.y - 0.8);
      targetPpm = Math.min(viewW / 9.5, 29 - Math.min(bob.y, 35) * 0.14);
    } else if (mode === "landed" || mode === "ragdoll") {
      targetX = bob.x + 0.5;
      targetY = 3.6;
      targetPpm = Math.min(viewW / 8.8, 34);
    }

    cam.x += (targetX - cam.x) * Math.min(1, dt * 5.2);
    cam.y += (targetY - cam.y) * Math.min(1, dt * 5.2);
    cam.ppm += (targetPpm - cam.ppm) * Math.min(1, dt * 3.8);
  }

  // Coordinate conversions
  function wx(x) { return viewW * 0.5 + (x - cam.x) * cam.ppm; }
  function wy(y) { return viewH * 0.68 - (y - cam.y) * cam.ppm; }

  // Rendering
  function drawSky(flNum) {
    const isW2 = state.world === 2;
    let top = "#1e6bd6", mid = "#5cb0ff", bot = "#d8f0ff";
    if (!isW2) {
      if (flNum >= 4 && flNum <= 6) {
        top = "#12429c"; mid = "#3c8ce7"; bot = "#cde8ff";
      } else if (flNum >= 7 && flNum <= 9) {
        top = "#1c265e"; mid = "#9d416a"; bot = "#ffaa63";
      } else if (flNum >= 10) {
        top = "#050d26"; mid = "#0f2861"; bot = "#24488e";
      }
    } else {
      if (flNum <= 6) {
        top = "#0b2566"; mid = "#1d4ed8"; bot = "#93c5fd";
      } else if (flNum <= 12) {
        top = "#2e1065"; mid = "#be185d"; bot = "#fb923c";
      } else if (flNum <= 18) {
        top = "#050924"; mid = "#1e1b4b"; bot = "#0e7490";
      } else {
        top = "#02030c"; mid = "#060e2a"; bot = "#1e3a8a";
      }
    }

    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, top);
    grad.addColorStop(0.58, mid);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Stars on high floors or World 2 stratosphere/space
    if (flNum >= 9 || (isW2 && flNum >= 11)) {
      const alpha = (isW2 && flNum >= 18) ? 0.98 : (flNum >= 10 ? 0.85 : 0.45);
      starsSky.forEach((s) => {
        const twinkle = 0.6 + 0.4 * Math.sin(globalTime * 2.5 + s.tw);
        ctx.fillStyle = `rgba(255,255,255,${alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * viewW, s.y * viewH, s.r, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // World 2 Aurora & Earth horizon curvature in Stratosphere / Space!
    if (isW2 && flNum >= 13) {
      ctx.save();
      const aurGrad = ctx.createLinearGradient(0, viewH * 0.14, viewW, viewH * 0.34);
      aurGrad.addColorStop(0, "rgba(34, 197, 94, 0)");
      aurGrad.addColorStop(0.4, "rgba(56, 189, 248, 0.24)");
      aurGrad.addColorStop(0.7, "rgba(168, 85, 247, 0.2)");
      aurGrad.addColorStop(1, "rgba(34, 197, 94, 0)");
      ctx.fillStyle = aurGrad;
      ctx.beginPath();
      ctx.moveTo(0, viewH * 0.24 + Math.sin(globalTime * 0.9) * 10);
      ctx.quadraticCurveTo(viewW * 0.5, viewH * 0.12, viewW, viewH * 0.26 + Math.cos(globalTime * 0.8) * 10);
      ctx.lineTo(viewW, viewH * 0.38);
      ctx.quadraticCurveTo(viewW * 0.5, viewH * 0.28, 0, viewH * 0.38);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    if (isW2 && flNum >= 19) {
      ctx.save();
      ctx.strokeStyle = "rgba(96, 165, 250, 0.55)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(viewW * 0.5, viewH * 1.38, viewW * 1.12, Math.PI * 1.2, Math.PI * 1.8);
      ctx.stroke();
      // Drifting satellite
      const satX = ((globalTime * 22) % (viewW + 100)) - 50;
      const satY = viewH * 0.2 + Math.sin(globalTime * 1.2) * 8;
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(satX - 5, satY - 3, 10, 6);
      ctx.fillStyle = "#38bdf8";
      ctx.fillRect(satX - 18, satY - 4, 11, 8);
      ctx.fillRect(satX + 7, satY - 4, 11, 8);
      ctx.restore();
    }

    // Wind streaks during World 2 flight!
    const activeFl = getFloorObj();
    if (isW2 && activeFl.wind && (mode === "air" || mode === "ready" || mode === "charging")) {
      const dir = activeFl.wind > 0 ? 1 : -1;
      ctx.strokeStyle = "rgba(207, 250, 254, 0.42)";
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const yy = ((i * 97 + globalTime * 35) % viewH);
        const xx = ((globalTime * 240 * dir + i * 130) % (viewW + 80) + (viewW + 80)) % (viewW + 80) - 40;
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx + dir * (22 + Math.abs(activeFl.wind) * 8), yy);
        ctx.stroke();
      }
    }

    // Sun / Moon / Red Bull Golden Sun
    const sx = viewW * 0.78;
    const sy = viewH * (flNum >= 10 ? 0.2 : 0.24);
    const sunGrad = ctx.createRadialGradient(sx, sy, 8, sx, sy, 92);
    if (flNum >= 10) {
      sunGrad.addColorStop(0, "rgba(255, 240, 170, 0.95)");
      sunGrad.addColorStop(0.35, "rgba(255, 212, 38, 0.35)");
      sunGrad.addColorStop(1, "rgba(255, 212, 38, 0)");
    } else {
      sunGrad.addColorStop(0, "rgba(255, 245, 170, 0.95)");
      sunGrad.addColorStop(0.45, "rgba(255, 200, 70, 0.32)");
      sunGrad.addColorStop(1, "rgba(255, 200, 70, 0)");
    }
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flNum >= 10 ? "#fff3b0" : "#ffe66d";
    ctx.beginPath();
    ctx.arc(sx, sy, 28, 0, Math.PI * 2);
    ctx.fill();

    // Clouds
    clouds.forEach((c) => {
      const cx = wx(c.x * 0.9);
      const cy = wy(c.y * 0.85);
      if (cy < -80 || cy > viewH + 80) return;
      ctx.fillStyle = flNum >= 10 ? "rgba(180,205,255,0.18)" : "rgba(255,255,255,0.78)";
      const r = 20 * c.scale;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.arc(cx + r * 0.9, cy - r * 0.25, r * 0.85, 0, Math.PI * 2);
      ctx.arc(cx + r * 1.7, cy + r * 0.05, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
    });

    // Distant skyline
    const groundPx = wy(0);
    if (groundPx > 0) {
      ctx.fillStyle = flNum >= 10 ? "#0a183b" : (flNum >= 7 ? "#412a54" : "#6c9ed1");
      const blds = [
        { x: 0.48, w: 0.12, h: 120 },
        { x: 0.62, w: 0.15, h: 175 },
        { x: 0.79, w: 0.11, h: 95 },
        { x: 0.91, w: 0.12, h: 145 },
      ];
      blds.forEach((b) => {
        const bx = b.x * viewW;
        const bw = b.w * viewW;
        ctx.fillRect(bx, groundPx - b.h, bw, b.h + 120);
        if (flNum >= 7) {
          ctx.fillStyle = "rgba(255,220,110,0.45)";
          for (let wyi = groundPx - b.h + 12; wyi < groundPx - 14; wyi += 18) {
            for (let wxi = bx + 8; wxi < bx + bw - 10; wxi += 14) {
              if ((Math.round(wxi + wyi) % 3) !== 0) ctx.fillRect(wxi, wyi, 6, 8);
            }
          }
          ctx.fillStyle = flNum >= 10 ? "#0a183b" : "#412a54";
        }
      });
    }

    // Red Bull blimp in the sky on high floors!
    if (flNum >= 8 || state.contractSigned) {
      const bx = viewW * 0.68 + Math.sin(globalTime * 0.35) * 28;
      const by = wy(Math.min(flNum * 2.5 + 3, 31));
      if (by > -60 && by < viewH + 60) {
        ctx.save();
        ctx.translate(bx, by);
        ctx.fillStyle = "#163a8a";
        ctx.beginPath();
        ctx.ellipse(0, 0, 48, 19, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#ffd426";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = "#e61f33";
        ctx.beginPath();
        ctx.moveTo(42, -5); ctx.lineTo(58, -14); ctx.lineTo(54, 0); ctx.lineTo(58, 14); ctx.lineTo(42, 5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#ffd426";
        ctx.font = "bold 9px Arial Black, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("RED BULL", -2, 3);
        ctx.restore();
      }
    }

    // Birds
    birds.forEach((b) => {
      const bx = wx(b.x);
      const by = wy(b.y);
      if (by < -20 || by > viewH + 20) return;
      const flap = Math.sin(b.phase) * 5;
      ctx.strokeStyle = flNum >= 10 ? "#93c5fd" : "#1e293b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(bx - 7, by + flap);
      ctx.quadraticCurveTo(bx - 2, by - 4, bx, by);
      ctx.quadraticCurveTo(bx + 2, by - 4, bx + 7, by + flap);
      ctx.stroke();
    });

    // Spotlights for Floor 12 stage
    if (flNum >= 11 && groundPx > 0) {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        const lx = wx(6.0 + i * 3.8);
        const angle = -0.35 + Math.sin(globalTime * 1.1 + i * 2.1) * 0.35;
        ctx.translate(lx, groundPx);
        ctx.rotate(angle);
        const beam = ctx.createLinearGradient(0, 0, 0, -480);
        beam.addColorStop(0, "rgba(255, 224, 102, 0.25)");
        beam.addColorStop(1, "rgba(255, 224, 102, 0)");
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(-12, 0);
        ctx.lineTo(-75, -480);
        ctx.lineTo(75, -480);
        ctx.lineTo(12, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function drawBuilding(flObj) {
    const wallRightX = wx(-0.15);
    const roofY = wy(flObj.height);
    const groundY = wy(0);
    const bWidth = Math.max(200, wallRightX + 40);
    const bLeft = wallRightX - bWidth;

    // Main wall
    const wallGrad = ctx.createLinearGradient(bLeft, 0, wallRightX, 0);
    wallGrad.addColorStop(0, "#475569");
    wallGrad.addColorStop(0.72, "#64748b");
    wallGrad.addColorStop(1, "#334155");
    ctx.fillStyle = wallGrad;
    ctx.fillRect(bLeft, roofY, bWidth, Math.max(0, groundY - roofY + 200));

    // Draw floors & windows (windowed around visible height for speed on 24-floor tower)
    const activeList = getActiveFloors();
    const minDrawFloor = Math.max(1, flObj.num - 8);
    for (let f = minDrawFloor; f <= flObj.num; f++) {
      const fObj = activeList[f - 1];
      if (!fObj) continue;
      const fHeight = fObj.height;
      const fy = wy(fHeight);
      if (fy < -140 || fy > viewH + 140) continue;

      // Floor divider stripe
      ctx.fillStyle = state.world === 2 ? "#0f172a" : "#1e293b";
      ctx.fillRect(bLeft, fy, bWidth, 5);

      // Floor number badge on wall
      const isTopFloor = f === activeList.length;
      ctx.fillStyle = isTopFloor ? "#ffd426" : (state.world === 2 ? "#93c5fd" : "rgba(255,255,255,0.6)");
      ctx.font = `900 ${Math.max(10, Math.round(cam.ppm * 0.44))}px Arial Black, sans-serif`;
      ctx.textAlign = "right";
      ctx.fillText(state.world === 2 ? `W2-${f}` : `${f}`, wallRightX - 10, fy + cam.ppm * 0.85);

      // Windows
      const winH = Math.max(14, cam.ppm * 0.85);
      const winW = Math.max(12, cam.ppm * 0.65);
      for (let k = 0; k < 3; k++) {
        const wxPos = wallRightX - 38 - k * (winW + 14);
        const lit = (f * 7 + k * 3) % 3 === 0 || isTopFloor;
        ctx.fillStyle = lit ? (state.world === 2 ? "#7dd3fc" : "#fde68a") : "#1e3a5f";
        ctx.fillRect(wxPos, fy + 14, winW, winH);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.strokeRect(wxPos, fy + 14, winW, winH);
      }

      // Balcony / jumping ledge on active floor!
      if (f === flObj.num) {
        const ledgeW = cam.ppm * 1.15;
        ctx.fillStyle = isTopFloor || state.world === 2 ? "#e61f33" : "#cbd5e1";
        ctx.fillRect(wallRightX - 14, fy - 2, ledgeW, 11);
        ctx.strokeStyle = "#0f172a";
        ctx.lineWidth = 2;
        ctx.strokeRect(wallRightX - 14, fy - 2, ledgeW, 11);

        // Red Bull Roof Banner on Floor 12 (W1) or top/milestone floors (W2)!
        if (isTopFloor || (state.world === 2 && f % 6 === 0)) {
          const banW = cam.ppm * 3.0;
          const banH = cam.ppm * 0.9;
          ctx.fillStyle = "#0b1d45";
          ctx.fillRect(wallRightX - banW - 4, fy - banH - 4, banW, banH);
          ctx.strokeStyle = "#ffd426";
          ctx.lineWidth = 3;
          ctx.strokeRect(wallRightX - banW - 4, fy - banH - 4, banW, banH);
          ctx.fillStyle = "#ffd426";
          ctx.font = `900 ${Math.max(9, cam.ppm * 0.31)}px Arial Black, sans-serif`;
          ctx.textAlign = "center";
          const label = state.world === 2 ? `RB PRO ${formatMult(fObj.diffMult)}` : "RED BULL 12F";
          ctx.fillText(label, wallRightX - banW / 2 - 4, fy - banH / 2 + 3);
        }
      }
    }
  }

  function drawGroundAndPad(flObj) {
    const gy = wy(0);
    if (gy > viewH + 80) return;

    // Grass/street
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, gy, viewW, viewH - gy + 60);
    ctx.fillStyle = "#374151";
    ctx.fillRect(0, gy, viewW, 10);

    // Target landing mat / Red Bull stage (dynamically centered around predicted landing zone)
    const stats = getBobStats();
    const estVy = stats.jumpPower * 0.92;
    const estT = (estVy + Math.sqrt(estVy * estVy + 2 * GRAVITY * flObj.height)) / GRAVITY;
    const estLandingX = stats.forwardVel * estT;
    const padWidthMeters = Math.max(10.5, estLandingX * 0.7 + 7);
    const padX = wx(Math.max(0.4, estLandingX - padWidthMeters * 0.52));
    const padW = cam.ppm * padWidthMeters;
    const padH = Math.max(14, cam.ppm * 0.55);

    ctx.fillStyle = flObj.num === 12 ? "#0b1d45" : (flObj.num >= 5 ? "#1d4ed8" : "#e11d48");
    ctx.beginPath();
    ctx.roundRect(padX, gy - padH + 4, padW, padH, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffd426";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Stripes
    ctx.fillStyle = "#ffffff";
    ctx.font = `900 ${Math.max(9, cam.ppm * 0.34)}px Arial Black, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(flObj.pad.toUpperCase(), padX + padW * 0.5, gy - padH * 0.25);

    // Cheering crowd on street
    const crowdCount = Math.min(crowd.length, 4 + flObj.num * 2);
    for (let i = 0; i < crowdCount; i++) {
      const p = crowd[i];
      const cx = wx(Math.max(1.2, estLandingX - 6.5) + i * 0.62);
      const jumpOff = (mode === "landed" || flObj.num === 12) ? Math.abs(Math.sin(globalTime * 7 + p.phase)) * 8 : Math.abs(Math.sin(globalTime * 2 + p.phase)) * 2;
      const h = cam.ppm * 0.9 * p.tall;
      ctx.fillStyle = p.color;
      ctx.fillRect(cx - 5, gy - h - jumpOff + 4, 10, h * 0.65);
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath();
      ctx.arc(cx, gy - h - 5 - jumpOff + 4, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawTrail() {
    if (trail.length < 2) return;
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1];
      const b = trail[i];
      const ratio = i / trail.length;
      ctx.strokeStyle = b.boost
        ? `rgba(255, 212, 38, ${ratio * 0.85})`
        : b.tucked
          ? `rgba(96, 165, 250, ${ratio * 0.72})`
          : `rgba(255, 255, 255, ${ratio * 0.45})`;
      ctx.lineWidth = (b.boost ? 9 : 6) * ratio;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(wx(a.x), wy(a.y));
      ctx.lineTo(wx(b.x), wy(b.y));
      ctx.stroke();
    }
  }

  function drawBob() {
    const outfit = getOutfitObj();
    const u = state.upgrades;
    // Muscle growth factor based on total workout/upgrades!
    const muscle = 1 + Math.min(0.42, (getTotalLevel() - 4) * 0.022);
    const s = cam.ppm * 0.036; // visual unit scale

    const bx = wx(bob.x);
    const by = wy(bob.y);

    // Shadow on ground
    const groundY = wy(0);
    if (groundY < viewH + 40 && bob.y >= 0) {
      const shScale = Math.max(0.25, 1 - bob.y / 32);
      ctx.fillStyle = `rgba(0,0,0,${0.32 * shScale})`;
      ctx.beginPath();
      ctx.ellipse(bx, groundY + 2, 18 * s * shScale, 5 * s * shScale, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(bx, by);
    ctx.scale(1, bob.scaleY);

    // Pivot around Bob's center of mass while rotating in air
    const comOffset = 28 * s;
    ctx.translate(0, -comOffset);
    ctx.rotate(bob.angle);

    // Boost aura glow
    if (boostThisJump || state.boostArmed || outfit.wings) {
      ctx.save();
      const auraR = (boostThisJump ? 42 : 34) * s;
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, auraR);
      g.addColorStop(0, "rgba(255, 212, 38, 0.45)");
      g.addColorStop(1, "rgba(255, 212, 38, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, auraR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Wings! (Red Bull Contract or Active Can Boost)
    if (outfit.wings || boostThisJump) {
      const flap = Math.sin(globalTime * (mode === "air" ? 18 : 6)) * 0.25;
      ctx.save();
      ctx.fillStyle = outfit.wings ? "#ffd426" : "#fffdf0";
      ctx.strokeStyle = "#b45309";
      ctx.lineWidth = 2;
      // Back wing
      ctx.save();
      ctx.rotate(-0.4 + flap);
      ctx.beginPath();
      ctx.moveTo(-6 * s, -4 * s);
      ctx.quadraticCurveTo(-40 * s, -30 * s, -50 * s, -8 * s);
      ctx.quadraticCurveTo(-28 * s, 4 * s, -6 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      // Slightly raised second feather layer
      ctx.save();
      ctx.rotate(-0.12 - flap * 0.6);
      ctx.beginPath();
      ctx.moveTo(-6 * s, -2 * s);
      ctx.quadraticCurveTo(-30 * s, -18 * s, -38 * s, 2 * s);
      ctx.quadraticCurveTo(-22 * s, 10 * s, -6 * s, 6 * s);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.restore();
    }

    const crouch = mode === "charging" ? chargePower * 10 * s : 0;
    const tuck = mode === "air" && bob.tucked;

    // Legs
    ctx.strokeStyle = outfit.pants;
    ctx.lineWidth = 9 * s * muscle;
    ctx.lineCap = "round";
    if (tuck) {
      // Cannonball tucked knees!
      ctx.beginPath();
      ctx.moveTo(-4 * s, 8 * s);
      ctx.lineTo(13 * s, 14 * s);
      ctx.lineTo(2 * s, 24 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(4 * s, 8 * s);
      ctx.lineTo(16 * s, 10 * s);
      ctx.lineTo(4 * s, 22 * s);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-5 * s, 10 * s + crouch * 0.5);
      ctx.lineTo(-8 * s, 28 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(5 * s, 10 * s + crouch * 0.5);
      ctx.lineTo(8 * s, 28 * s);
      ctx.stroke();
    }

    // Sneakers
    if (!tuck) {
      ctx.fillStyle = "#e61f33";
      ctx.fillRect(-13 * s, 24 * s, 12 * s, 6 * s);
      ctx.fillRect(3 * s, 24 * s, 12 * s, 6 * s);
    }

    // Torso (grows broader with muscle!)
    const torsoW = 22 * s * muscle;
    const torsoH = 26 * s;
    ctx.fillStyle = outfit.shirt;
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-torsoW / 2, -14 * s + crouch, torsoW, torsoH - crouch * 0.4, 7 * s);
    ctx.fill();
    ctx.stroke();

    // Red stripe / emblem on shirt
    ctx.fillStyle = outfit.band;
    ctx.fillRect(-torsoW / 2 + 2, -2 * s + crouch, torsoW - 4, 5 * s);

    // Arms
    ctx.strokeStyle = "#f5c49a";
    ctx.lineWidth = 7.5 * s * muscle;
    if (tuck) {
      ctx.beginPath();
      ctx.moveTo(-2 * s, -6 * s);
      ctx.lineTo(14 * s, 12 * s);
      ctx.stroke();
    } else if (mode === "landed") {
      // Victory hands up!
      ctx.beginPath();
      ctx.moveTo(-torsoW / 2 + 2, -8 * s);
      ctx.lineTo(-22 * s, -28 * s);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(torsoW / 2 - 2, -8 * s);
      ctx.lineTo(22 * s, -28 * s);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-torsoW / 2 + 2, -6 * s + crouch);
      ctx.lineTo(-18 * s, 6 * s + crouch);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(torsoW / 2 - 2, -6 * s + crouch);
      ctx.lineTo(18 * s, -12 * s + crouch);
      ctx.stroke();
    }

    // Head
    const headY = -27 * s + crouch;
    const headR = 13 * s;
    ctx.fillStyle = "#f5c49a";
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, headY, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Headband!
    ctx.fillStyle = outfit.band;
    ctx.fillRect(-headR, headY - 6 * s, headR * 2, 5 * s);
    // Flowing headband tail
    ctx.beginPath();
    ctx.moveTo(-headR, headY - 4 * s);
    ctx.lineTo(-headR - 12 * s, headY - 2 * s + Math.sin(globalTime * 14) * 3 * s);
    ctx.strokeStyle = outfit.band;
    ctx.lineWidth = 4 * s;
    ctx.stroke();

    // Face expression
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(4.5 * s, headY + 1 * s, 2 * s, 0, Math.PI * 2);
    ctx.fill();
    if (mode === "ragdoll") {
      // X eyes / O mouth
      ctx.font = `bold ${Math.round(8 * s)}px sans-serif`;
      ctx.fillText("O", 2 * s, headY + 10 * s);
    } else if (mode === "landed" || mode === "air") {
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(4 * s, headY + 5 * s, 4 * s, 0.1, Math.PI - 0.1);
      ctx.stroke();
    } else {
      // Determined grin
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(2 * s, headY + 6 * s, 6 * s, 2 * s);
    }

    // Bandage if Bob crashed last time
    if (bob.bandages > 0) {
      ctx.fillStyle = "#fff";
      ctx.fillRect(-8 * s, headY + 3 * s, 8 * s, 3.5 * s);
    }

    // Prestige crown when reborn!
    if ((state.rebirths || 0) >= 1) {
      ctx.fillStyle = "#ffd426";
      ctx.strokeStyle = "#7e22ce";
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9 * s, headY - headR + 1 * s);
      ctx.lineTo(-10 * s, headY - headR - 10 * s);
      ctx.lineTo(-4 * s, headY - headR - 4 * s);
      ctx.lineTo(0, headY - headR - 13 * s);
      ctx.lineTo(4 * s, headY - headR - 4 * s);
      ctx.lineTo(10 * s, headY - headR - 10 * s);
      ctx.lineTo(9 * s, headY - headR + 1 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Dizzy stars
    if (bob.stars > 0 && mode === "ragdoll") {
      for (let i = 0; i < 3; i++) {
        const a = globalTime * 6 + i * (Math.PI * 2 / 3);
        ctx.fillStyle = "#ffd426";
        ctx.font = `bold ${Math.round(11 * s)}px sans-serif`;
        ctx.fillText("★", Math.cos(a) * 18 * s - 4, headY - 16 * s + Math.sin(a) * 6 * s);
      }
    }

    // Small leg-up visual sign when buff!
    if (u.legs >= 5 && !tuck) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.15)";
      ctx.beginPath();
      ctx.arc(0, -10 * s, 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawParticlesAndTexts() {
    particles.forEach((p) => {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      const px = wx(p.x);
      const py = wy(p.y);
      if (p.rect) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(p.life * 8);
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.65);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.globalAlpha = 1;

    floatTexts.forEach((f) => {
      const a = Math.max(0, f.life / f.maxLife);
      ctx.globalAlpha = a;
      ctx.font = `900 ${f.size}px Arial Black, sans-serif`;
      ctx.textAlign = "center";
      ctx.strokeStyle = "#091530";
      ctx.lineWidth = 5;
      ctx.strokeText(f.text, wx(f.x), wy(f.y));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, wx(f.x), wy(f.y));
    });
    ctx.globalAlpha = 1;
  }

  function render() {
    const fl = getFloorObj();
    ctx.save();
    if (shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    drawSky(fl.num);
    drawBuilding(fl);
    drawGroundAndPad(fl);
    drawTrail();
    drawBob();
    drawParticlesAndTexts();
    ctx.restore();
  }

  // Main Loop
  let lastT = performance.now();
  function loop(now) {
    const dt = (now - lastT) / 1000;
    lastT = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Wire up UI Events
  function bindEvents() {
    window.addEventListener("resize", resize);

    ui.startBtn.addEventListener("click", () => {
      window.sfx.unlock();
      window.sfx.click();
      gameStarted = true;
      ui.titleScreen.classList.add("hidden");
      ui.hudTop.classList.remove("hidden");
      resetBobToLedge();
      updateHUD();
    });

    ui.continueResetHint.addEventListener("click", () => {
      if (confirm("Точно сбросить весь прогресс?")) {
        localStorage.removeItem(SAVE_KEY);
        state = defaultState();
        contractModalShownAfterGoal = false;
        resetBobToLedge();
        updateHUD();
        ui.continueResetHint.classList.add("hidden");
        showToast("Прогресс сброшен!");
      }
    });

    // Touch & mouse controls on canvas
    canvas.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onPressStart(e);
    }, { passive: false });
    window.addEventListener("pointerup", onPressEnd);
    window.addEventListener("pointercancel", onPressEnd);

    // Keyboard controls
    window.addEventListener("keydown", (e) => {
      if (e.repeat) return;
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        if (!gameStarted || anyModalOpen()) return;
        e.preventDefault();
        onPressStart({ target: canvas });
      }
      if (mode === "idle" && !anyModalOpen()) {
        const curF = getSelectedFloorNum();
        if (e.code === "ArrowLeft" && curF > 1) {
          setSelectedFloorNum(curF - 1);
          resetBobToLedge();
        }
        if (e.code === "ArrowRight" && curF < getActiveFloors().length) {
          setSelectedFloorNum(curF + 1);
          resetBobToLedge();
        }
      }
    });
    window.addEventListener("keyup", (e) => {
      if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") {
        onPressEnd();
      }
    });

    // World switcher
    ui.world1Btn.addEventListener("click", () => {
      if (state.world === 1) return;
      state.world = 1;
      window.sfx.click();
      saveState();
      resetBobToLedge();
      showToast("🏙️ МИР 1: 12 этажей");
    });
    ui.world2Btn.addEventListener("click", () => {
      if (!state.world2Unlocked) {
        showToast("Подпиши контракт с Red Bull, чтобы открыть Мир 2!");
        return;
      }
      if (state.world === 2) return;
      state.world = 2;
      window.sfx.levelUp();
      saveState();
      resetBobToLedge();
      showToast("🚀 МИР 2: 24 этажа (×2 за каждый!)");
    });

    // Floor navigation
    ui.prevFloorBtn.addEventListener("click", () => {
      const curF = getSelectedFloorNum();
      if (curF > 1) {
        setSelectedFloorNum(curF - 1);
        window.sfx.click();
        saveState();
        resetBobToLedge();
      }
    });
    ui.nextFloorBtn.addEventListener("click", () => {
      const curF = getSelectedFloorNum();
      if (curF < getActiveFloors().length) {
        setSelectedFloorNum(curF + 1);
        window.sfx.click();
        saveState();
        resetBobToLedge();
      }
    });

    // Bottom Nav
    ui.jumpCtaBtn.addEventListener("click", enterReadyToJump);
    ui.openGymBtn.addEventListener("click", () => {
      window.sfx.click();
      renderGym();
      ui.gymModal.classList.remove("hidden");
    });
    ui.openShopBtn.addEventListener("click", () => {
      window.sfx.click();
      renderShop();
      ui.shopModal.classList.remove("hidden");
    });

    // Quick can button in HUD
    ui.canBtn.addEventListener("click", () => {
      if (state.cans > 0 && !state.boostArmed) {
        state.boostArmed = true;
        window.sfx.drinkCan();
        showToast("⚡ Банка готова! ×2 на следующий прыжок!");
        saveState();
        updateHUD();
      } else if (state.boostArmed) {
        state.boostArmed = false;
        window.sfx.click();
        saveState();
        updateHUD();
      } else {
        renderShop();
        ui.shopModal.classList.remove("hidden");
      }
    });

    // Contract chip
    ui.contractProgressBtn.addEventListener("click", () => {
      window.sfx.click();
      openContractModal();
    });

    // Rebirth HUD & buttons
    ui.rebirthHudBtn.addEventListener("click", () => {
      window.sfx.click();
      openRebirthModal();
    });
    ui.resRebirthBtn.addEventListener("click", () => {
      ui.resultModal.classList.add("hidden");
      openRebirthModal();
    });
    ui.doRebirthBtn.addEventListener("click", performRebirth);

    ui.muteBtn.addEventListener("click", () => {
      state.soundMuted = !state.soundMuted;
      window.sfx.muted = state.soundMuted;
      saveState();
      updateHUD();
    });

    // Result buttons
    ui.resRetryBtn.addEventListener("click", () => {
      ui.resultModal.classList.add("hidden");
      enterReadyToJump();
    });
    ui.resGymBtn.addEventListener("click", () => {
      ui.resultModal.classList.add("hidden");
      resetBobToLedge();
      renderGym();
      ui.gymModal.classList.remove("hidden");
    });
    ui.resNextFloorBtn.addEventListener("click", () => {
      ui.resultModal.classList.add("hidden");
      setSelectedFloorNum(getUnlockedFloorNum());
      saveState();
      enterReadyToJump();
    });

    // Close modal buttons
    document.querySelectorAll("[data-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.sfx.click();
        $(btn.dataset.close).classList.add("hidden");
        updateHUD();
      });
    });

    // Workout exercise tabs & tap
    document.querySelectorAll(".ex-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        activeExercise = tab.dataset.ex;
        window.sfx.click();
        renderGym();
      });
    });
    ui.pumpTapBtn.addEventListener("click", doPumpTap);

    // Shop energy can buttons
    ui.buyCanBtn.addEventListener("click", () => {
      if (state.coins < 60) return;
      state.coins -= 60;
      state.cans++;
      window.sfx.buy();
      saveState();
      updateHUD();
      renderShop();
      showToast("🥫 Куплена банка «КРЫЛЬЯ»!");
    });
    ui.drinkCanBtn.addEventListener("click", () => {
      if (state.cans <= 0 || state.boostArmed) return;
      state.boostArmed = true;
      window.sfx.drinkCan();
      saveState();
      updateHUD();
      renderShop();
      showToast("⚡ КРЫЛЬЯ АКТИВНЫ на следующий прыжок!");
    });

    // Contract sign & World 2 entry
    ui.signContractBtn.addEventListener("click", animateSignatureAndSign);
    ui.enterWorld2Btn.addEventListener("click", () => {
      ui.contractModal.classList.add("hidden");
      state.world = 2;
      state.selectedFloorW2 = state.unlockedFloorW2 || 1;
      saveState();
      resetBobToLedge();
      updateHUD();
      showToast("🚀 ДОБРО ПОЖАЛОВАТЬ В МИР 2 (24 ЭТАЖА, ×2 ЗА ЭТАЖ)!");
    });
    ui.keepPlayingBtn.addEventListener("click", () => {
      ui.contractModal.classList.add("hidden");
      state.world = 1;
      state.selectedFloor = 12;
      saveState();
      resetBobToLedge();
      updateHUD();
    });
  }

  // Boot
  initScenery();
  resize();
  bindEvents();
  if (localStorage.getItem(SAVE_KEY)) {
    ui.continueResetHint.classList.remove("hidden");
  }
  resetBobToLedge();
  updateHUD();
  requestAnimationFrame(loop);
})();
