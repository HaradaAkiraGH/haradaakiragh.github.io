// Актуальные Эхо-профили всех 61 резонатора (до патча 3.7):
// базовый скейл, ключевой тип урона, потребность в ER, стат сигнатурного оружия, Соната-сет и босс Cost 4.
export type StatScaleBase = 'atk' | 'hp' | 'def';
export type DamageFocus = 'basic_dmg' | 'heavy_dmg' | 'skill_dmg' | 'lib_dmg' | 'echo_skill' | 'mixed';
export type ErNeed = 'normal' | 'medium' | 'high';
export type WeaponStatType = 'cr' | 'cd' | 'other';
export type WeaponStatChoice = 'auto' | WeaponStatType;

export interface CharacterEchoSpec {
  scaleBase?: StatScaleBase;
  dmgFocus: DamageFocus;
  erNeed: ErNeed;
  /** Вторичный стат сигнатурного оружия ('cr' — КШ, 'cd' — КУ, 'other' — АТК/HP/ER) */
  sigStat?: WeaponStatType;
  /** Персонажи поддержки/хила, которым на Cost 4 подходит Healing Bonus */
  preferHealOn4?: boolean;
  /** Нужен ли ER 32% как основной BiS-вариант на Cost 3 (при пороге 150–260% ER) */
  preferErOn3?: boolean;
  sonataName: string;
  sonataSummary: string;
  cost4Echo: string;
  note: string;
}

const REJUV = { sonataName: 'Rejuvenating Glow', sonataSummary: '2pc Лечение +10% · 5pc Бафф команде +15% ATK' };
const MOONLIT = { sonataName: 'Moonlit Clouds', sonataSummary: '2pc ER +10% · 5pc +22.5% ATK следующему герою' };
const VOID = { sonataName: 'Void Thunder', sonataSummary: '2pc Electro +10% · 5pc Electro до +40%' };
const MOLTEN = { sonataName: 'Molten Rift', sonataSummary: '2pc Fusion +10% · 5pc Fusion +30% от Skill' };
const ECLIPSE = { sonataName: 'Sun-sinking Eclipse', sonataSummary: '2pc Havoc +10% · 5pc Бафф Havoc до +30%' };
const RADIANCE = { sonataName: 'Eternal Radiance', sonataSummary: '2pc Spectro +10% · 5pc +20% Crit Rate по Frazzle' };
const EMPYREAN = { sonataName: 'Empyrean Anthem / Moonlit Clouds', sonataSummary: '5pc +80% коорд. атак (или +22.5% ATK союзнику)' };
const VALOR = { sonataName: 'Crown of Valor', sonataSummary: '5pc Рост ATK и Crit DMG со щитами / гибридный урон' };

export const CHAR_ECHO_SPECS: Record<string, CharacterEchoSpec> = {
  camellya: { dmgFocus: 'basic_dmg', erNeed: 'normal', sigStat: 'cr', ...ECLIPSE, cost4Echo: 'Nightmare: Crownless / Dreamless',
    note: 'Основной урон — Basic Attack в форме цветка; ER нужен минимальный (~110%).' },
  phoebe: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cr', ...RADIANCE, cost4Echo: 'Nightmare: Mourning Aix / Capitaneus',
    note: 'Тяжёлые атаки раскрывают Spectro Frazzle; удобен запас ER ~115–125%.' },
  jinhsi: { dmgFocus: 'skill_dmg', erNeed: 'normal', sigStat: 'cr', sonataName: 'Celestial Light', sonataSummary: '2pc Spectro +10% · 5pc Spectro +30% после Intro', cost4Echo: 'Jué',
    note: 'Пик урона идёт с усиленного Resonance Skill; ключевые — CR/CD и Skill DMG.' },
  changli: { dmgFocus: 'skill_dmg', erNeed: 'medium', sigStat: 'cd', ...MOLTEN, cost4Echo: 'Nightmare: Inferno Rider',
    note: 'Резонансный навык и Форте дают максимум; ER ~120% для ровного quickswap.' },
  yinlin: { dmgFocus: 'skill_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Empyrean Anthem / Void Thunder', sonataSummary: '5pc +80% к координированным атакам (или +40% Electro)', cost4Echo: 'Hecate / Nightmare: Tempest Mephis',
    note: 'Офф-филд урон с меток считается Skill DMG; полезен ER ~120%.' },
  encore: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'other', ...MOLTEN, cost4Echo: 'Nightmare: Inferno Rider',
    note: 'Атаки в состоянии ярости считаются Basic Attack DMG; ER ~120%.' },
  verina: { dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Fallacy of No Return / Bell-Borne',
    note: 'Лечение скейлится от ATK%; в приоритете высокий ER и Healing Bonus.' },
  calcharo: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'other', ...VOID, cost4Echo: 'Nightmare: Thundering Mephis',
    note: 'Основное окно урона сосредоточено в Resonance Liberation (~120% ER).' },
  jiyan: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cd', sonataName: 'Sierra Gale', sonataSummary: '2pc Aero +10% · 5pc Aero +30% после Intro', cost4Echo: 'Nightmare: Feilian Beringal',
    note: 'Удары ульты Цинлун считаются Heavy Attack DMG; цель по ER — ~120–130%.' },
  zhezhi: { dmgFocus: 'basic_dmg', erNeed: 'high', sigStat: 'cd', ...EMPYREAN, cost4Echo: 'Hecate / Impermanence Heron',
    note: 'Координированный урон ульты зависит от Basic Attack и ER (~125–135%).' },
  jianxin: { dmgFocus: 'heavy_dmg', erNeed: 'high', sigStat: 'other', sonataName: 'Moonlit Clouds / Rejuvenating Glow', sonataSummary: '5pc Бафф команде при Outro / лечении', cost4Echo: 'Impermanence Heron / Bell-Borne',
    note: 'Щит, хил и урон от ATK% + Heavy Attack; важен высокий ER под ульту.' },
  lingyang: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Freezing Frost', sonataSummary: '2pc Glacio +10% · 5pc Стаки Glacio до +30%', cost4Echo: 'Lampylumen Myriad',
    note: 'Основной урон — Basic Attack и Skill в стойке Striding Lion.' },
  shorekeeper: { scaleBase: 'hp', dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Fallacy of No Return',
    note: 'Критичен ER ~230–250% для макс. баффа критов + HP% и Crit DMG / Лечение.' },
  'xiangli-yao': { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cr', ...VOID, cost4Echo: 'Nightmare: Thundering Mephis',
    note: 'Почти весь урон — Resonance Liberation DMG; баланс CR/CD и ER ~120%.' },
  roccia: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Midnight Veil', sonataSummary: '2pc Havoc +10% · 5pc +15% Havoc Amp следующему герою', cost4Echo: 'Nightmare: Impermanence Heron / Lorelei',
    note: 'Стяжка и Heavy Attack DMG в прыжках под Havoc-отряды; цель CR ~70%.' },
  carlotta: { dmgFocus: 'skill_dmg', erNeed: 'normal', sigStat: 'cd', sonataName: 'Frosty Resolve', sonataSummary: '2pc Skill +12% · 5pc Glacio +22.5% и Skill +18%', cost4Echo: 'Sentry Construct',
    note: 'Основной урон идёт с Resonance Skill; цель — высокие криты и Skill DMG.' },
  cantarella: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'cd', sonataName: 'Midnight Veil / Empyrean Anthem', sonataSummary: '5pc Havoc Amp +15% (или +80% коорд. атак)', cost4Echo: 'Lorelei / Hecate',
    note: 'Усиленные атаки в Mirage считаются Basic Attack DMG; нужен запас ER.' },
  phrolova: { dmgFocus: 'skill_dmg', erNeed: 'normal', sigStat: 'cr', sonataName: 'Dream of the Lost (3pc) + Havoc (2pc)', sonataSummary: '3pc +20% Crit Rate при 0 энергии и +35% Echo DMG', cost4Echo: 'Nightmare: Hecate',
    note: 'На Cost 4 предпочтительнее Crit DMG; ER ей практически не нужен.' },
  cartethyia: { scaleBase: 'hp', dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Windward Pilgrimage', sonataSummary: '2pc Aero +10% · 5pc +10% CR и +30% Aero по Erosion', cost4Echo: 'Reminiscence: Fleurdelys / Kelpie',
    note: 'Скейл от Max HP% (~50 000 HP), оптимум 4-4-1-1-1; ATK% не даёт пользы.' },
  lupa: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cd', sonataName: 'Flaming Clawprint', sonataSummary: '2pc Fusion +10% · 5pc Бафф Fusion и Liberation команде', cost4Echo: 'Lioness of Glory',
    note: 'Бёрст завязан на Resonance Liberation; комфорт ротации — ~125% ER.' },
  augusta: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cr', ...VALOR, cost4Echo: 'The False Sovereign / Thundering Mephis',
    note: 'Главный урон — Heavy Attack DMG; приоритет двойных критов, ATK% и ER.' },
  jingran: { scaleBase: 'hp', dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Lamp of Nether Road', sonataSummary: '5pc Усиление Fusion и Heavy Attack от Max HP', cost4Echo: 'Myriad Snare: Rustfire Chassis',
    note: 'Fusion-ДД со скейлом от Max HP (~50 000 HP), Heavy Attack и ~120% ER.' },
  mornye: { scaleBase: 'def', dmgFocus: 'lib_dmg', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, sonataName: 'Halo of Starry Radiance', sonataSummary: '2pc Лечение +10% · 5pc +ATK% команде при лечении', cost4Echo: 'Reactor Husk',
    note: 'Скейлится от DEF% и конвертирует ER (до ~260%) в крит-бафф отряда.' },
  'luuk-herssen': { dmgFocus: 'basic_dmg', erNeed: 'normal', sigStat: 'cr', sonataName: 'Rite of Gilded Revelation', sonataSummary: '5pc Усиление Spectro и Basic Attack в сериях', cost4Echo: 'Twin Nova: Nebulous Cannon',
    note: 'Воздушные и базовые комбо: упор на Crit Rate/DMG, ATK% и Basic DMG.' },
  sigrika: { dmgFocus: 'echo_skill', erNeed: 'high', sigStat: 'cd', preferErOn3: true, sonataName: 'Sound of True Name', sonataSummary: '5pc Бонус Aero и урона навыков Эхо', cost4Echo: 'Nameless Explorer',
    note: 'Требует ~150% ER под механику усиления; ключевые — CR/CD, ER и ATK%.' },
  zani: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cd', ...RADIANCE, cost4Echo: 'Capitaneus / Nightmare: Mourning Aix',
    note: 'Стойка усиливает Heavy Attack DMG; важно ~115% ER под стабильную ульту.' },
  ciaccona: { dmgFocus: 'lib_dmg', erNeed: 'high', sigStat: 'cr', sonataName: 'Gusts of Welkin', sonataSummary: '5pc +15% Aero себе и +15% Aero всей команде', cost4Echo: 'Nightmare: Kelpie',
    note: 'Быстрая ротация для Aero Erosion: криты, ~125–140% ER и Liberation DMG.' },
  galbrena: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cd', sonataName: 'Molten Rift / Flamewing', sonataSummary: '5pc Бафф Fusion DMG и тяжёлых/эхо-атак', cost4Echo: 'Nightmare: Inferno Rider',
    note: 'Гибридный урон Heavy Attack + Эхо; добирайте криты, ATK% и 110–125% ER.' },
  lily: { scaleBase: 'hp', dmgFocus: 'heavy_dmg', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, sonataName: 'Flower of Tinged Yearning / Rejuvenating Glow', sonataSummary: '5pc Поддержка Unison / командный бафф +15% ATK', cost4Echo: 'Formrender / Fallacy of No Return',
    note: 'Цель — ~260% ER и Max HP%; на Unison возможны сборки 3-3-3-1-1.' },
  lucy: { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cd', sonataName: 'Shadow of Shattered Dreams', sonataSummary: '5pc Усиление Spectro и Heavy-урона', cost4Echo: 'Reminiscence - Nightmare: Adam Smasher',
    note: 'Классический критовый приоритет с ATK%, ER до комфорта и Heavy DMG.' },
  lynae: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Trailblazing Star / Neonlight Leap', sonataSummary: '5pc Поддержка Tune Rupture и урона с атак', cost4Echo: 'Sigillum / Hyvatia',
    note: 'Личный урон идёт со скользящих Basic-атак; плюс ~120%+ ER для ротации.' },
  denia: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Chromatic Foam / Neonlight Leap', sonataSummary: '5pc Fusion-урон и поддержка Tune Strain', cost4Echo: 'Reminiscence: Denia',
    note: 'Приоритет — Crit Rate/DMG, ATK%, ~120% ER и Resonance Liberation DMG.' },
  hsin: { dmgFocus: 'skill_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Heart of Sworn Vigil', sonataSummary: '5pc Усиление Unison и Resonance Skill DMG', cost4Echo: 'Reminiscence: Suhsin the Inevitable',
    note: 'Главный источник урона — Resonance Skill + Unison и ~115–125% ER.' },
  lucilla: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Wishes of Quiet Snowfall / Midnight Veil', sonataSummary: '5pc Усиление урона стихии, критов и Эхо-навыков', cost4Echo: 'Glommoth / Lorelei',
    note: 'Двойные криты, ATK%, Basic/Skill DMG и ~120% ER для плавной ротации.' },
  suisui: { scaleBase: 'hp', dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Bell-Borne Geochelone / Fallacy',
    note: 'Скейлится от Max HP% и высокого ER (до 240%+); HP% часто равен Лечению на Cost 4.' },
  aemeath: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Trailblazing Star', sonataSummary: '5pc Бонус Fusion и урона Resonance Liberation', cost4Echo: 'Sigillum',
    note: 'Двухрежимный урон завязан на ульту; нужны криты, ER, ATK% и Liberation DMG.' },
  brant: { dmgFocus: 'basic_dmg', erNeed: 'high', sigStat: 'other', preferErOn3: true, sonataName: 'Tidebreaking Courage', sonataSummary: '2pc ER +10% · 5pc ATK +15% и All-DMG +30% при 250% ER', cost4Echo: 'Dragon of Dirge',
    note: 'Ключевой порог — 250%+ ER; в комплекте отлично работают ER 32% и Basic DMG.' },
  hiyuki: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Wishes of Quiet Snowfall («Желания тихого снегопада»)', sonataSummary: '2pc Glacio +10% · 5pc Наледь Глацио даёт Glacio DMG и крит-бафф', cost4Echo: 'Reminiscence: Threnodian - Voidborne Construct',
    note: 'Ключевые сабстаты в игре — CR/CD, Resonance Liberation DMG, ATK% и ER (~115–120%).' },
  qingxiao: { dmgFocus: 'mixed', erNeed: 'medium', sigStat: 'cr', sonataName: "Heart of Evil's Purge", sonataSummary: '5pc Бонус Aero DMG при наложении Tune Strain', cost4Echo: 'Calamity Effigy',
    note: 'Tune Strain DPS: приоритет Crit Rate/DMG, ATK% и ~115–120% ER.' },
  qiuyuan: { dmgFocus: 'heavy_dmg', erNeed: 'high', sigStat: 'cr', sonataName: 'Moonlit Clouds / Law of Harmony', sonataSummary: '5pc Бафф союзникам +22.5% ATK или Heavy/Echo поддержка', cost4Echo: 'Impermanence Heron / Fenrico',
    note: 'Для баффов важно ≥65% Crit Rate, Heavy Attack DMG и ~120–130% ER.' },
  suoming: { dmgFocus: 'basic_dmg', erNeed: 'normal', sigStat: 'cr', sonataName: 'Heart of Sworn Vigil', sonataSummary: '5pc Усиление Unison-атак и Electro-урона', cost4Echo: 'Soulfrayer',
    note: 'Unison Basic-DPS: CR/CD, ATK%, Basic Attack DMG и ~110% ER.' },
  'yangyang-xuanling': { dmgFocus: 'heavy_dmg', erNeed: 'medium', sigStat: 'cr', sonataName: 'Song of Feathered Trace', sonataSummary: '5pc Повышение Havoc DMG и тяжёлых/ультовых комбо', cost4Echo: 'Thousand-Puppet Pavilion',
    note: 'Комфортный порог ER — 120–125%, затем криты, ATK% и Heavy Attack DMG.' },
  'rover-spectro': { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Eternal Radiance / Celestial Light', sonataSummary: '5pc +20% CR по Frazzle или +30% Spectro DMG', cost4Echo: 'Nightmare: Mourning Aix / Jué',
    note: 'Сильный бёрст с Skill + Liberation; ER ~120% для стабильной ульты.' },
  'rover-havoc': { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'other', ...ECLIPSE, cost4Echo: 'Dreamless',
    note: 'Взрывной урон с Dreamless и Resonance Liberation; ~115–125% ER.' },
  'rover-electro': { dmgFocus: 'skill_dmg', erNeed: 'medium', sigStat: 'other', ...VOID, cost4Echo: 'Tempest Mephis',
    note: 'Ставка на Crit Rate/DMG, ATK%, ~120% ER и Resonance Skill DMG.' },
  'rover-aero': { dmgFocus: 'skill_dmg', erNeed: 'high', sigStat: 'other', sonataName: 'Tidebreaking Courage / Rejuvenating Glow', sonataSummary: '5pc Высокий ER + командное усиление/подхил', cost4Echo: 'Impermanence Heron / Bell-Borne',
    note: 'Нужен высокий Energy Regen, ATK% и Resonance Skill DMG.' },
  yangyang: { dmgFocus: 'lib_dmg', erNeed: 'high', sigStat: 'other', ...MOONLIT, cost4Echo: 'Impermanence Heron',
    note: 'Энергобатарейка отряда: высокий ER, двойные криты и Liberation DMG.' },
  chixia: { dmgFocus: 'skill_dmg', erNeed: 'normal', sigStat: 'other', ...MOLTEN, cost4Echo: 'Inferno Rider',
    note: 'Скоростная стрельба через Resonance Skill и ульту; упор на CR/CD и Skill DMG.' },
  sanhua: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'other', ...MOONLIT, cost4Echo: 'Impermanence Heron',
    note: 'Быстрый бёрст (Liberation + Skill + взрыв льда), нужно ~115–125% ER.' },
  baizhi: { scaleBase: 'hp', dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Bell-Borne Geochelone / Fallacy',
    note: 'Хил зависит от Max HP%; приоритет — высокий ER, HP% и Healing Bonus.' },
  taoqi: { scaleBase: 'def', dmgFocus: 'lib_dmg', erNeed: 'high', sigStat: 'other', sonataName: 'Moonlit Clouds / Sun-sinking Eclipse', sonataSummary: '5pc Бафф +22.5% ATK союзнику или Havoc DMG', cost4Echo: 'Bell-Borne Geochelone / Heron',
    note: 'Щиты и урон полностью зависят от DEF% и высокого Energy Regen.' },
  aalto: { dmgFocus: 'skill_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Sierra Gale / Moonlit Clouds', sonataSummary: '5pc Бафф +30% Aero себе или +22.5% ATK союзнику', cost4Echo: 'Feilian Beringal / Impermanence Heron',
    note: 'В приоритете двойные криты, ~120% ER, ATK% и урон туманных атак.' },
  danjin: { dmgFocus: 'heavy_dmg', erNeed: 'normal', sigStat: 'other', ...ECLIPSE, cost4Echo: 'Dreamless / Nightmare: Crownless',
    note: 'Мощные Heavy Attack удары (Chaoscleave) при низких требованиях к ER.' },
  yuanwu: { scaleBase: 'def', dmgFocus: 'skill_dmg', erNeed: 'normal', sigStat: 'other', sonataName: 'Rejuvenating Glow / Empyrean Anthem', sonataSummary: '5pc Снятие вибрации + командный бафф', cost4Echo: 'Bell-Borne Geochelone / Fallacy',
    note: 'Турель и сбитие стойкости скейлятся исключительно от DEF%.' },
  mortefi: { dmgFocus: 'lib_dmg', erNeed: 'high', sigStat: 'other', ...EMPYREAN, cost4Echo: 'Hecate / Impermanence Heron',
    note: 'Координированные залпы ульты = Liberation DMG; нужен высокий ER (~130%+).' },
  lumi: { dmgFocus: 'basic_dmg', erNeed: 'medium', sigStat: 'other', sonataName: 'Void Thunder / Moonlit Clouds', sonataSummary: '5pc Electro +40% или бафф +22.5% ATK при Outro', cost4Echo: 'Thundering Mephis / Heron',
    note: 'Быстрая ротация на переключении: двойные криты, ATK% и ER ~120%.' },
  youhu: { dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Fallacy of No Return',
    note: 'Гибридный хилер от ATK%: ценит высокий ER, ATK% и Healing Bonus.' },
  chisa: { dmgFocus: 'mixed', erNeed: 'high', sigStat: 'cr', sonataName: 'Rejuvenating Glow / Moonlit Clouds', sonataSummary: '5pc Утилити-бафф команды на ATK%', cost4Echo: 'Fallacy / Impermanence Heron',
    note: 'Поддержка от ATK%: важен высокий ER (~120%+) под постоянный аптайм баффов.' },
  iuno: { dmgFocus: 'lib_dmg', erNeed: 'medium', sigStat: 'cr', ...VALOR, cost4Echo: 'The False Sovereign / Feilian Beringal',
    note: 'Гибрид-саппорт: ключевые — Crit Rate/DMG, Resonance Liberation DMG, ATK% и ~120% ER.' },
  buling: { dmgFocus: 'mixed', erNeed: 'high', sigStat: 'other', preferHealOn4: true, preferErOn3: true, ...REJUV, cost4Echo: 'Fallacy of No Return',
    note: 'Саппорт-хилер: приоритет — Energy Regen (~130%+), ATK%/HP% и Healing Bonus.' },
  rebecca: { dmgFocus: 'basic_dmg', erNeed: 'high', sigStat: 'cd', sonataName: 'Moonlit Clouds / Shadow of Shattered Dreams', sonataSummary: '5pc Бафф +22.5% ATK или личный урон в саб-ДПС слоте', cost4Echo: 'Bell-Borne Geochelone / Nightmare: Adam Smasher',
    note: 'Ставит акцент на ER до ульты, затем криты, ATK% и Basic Attack DMG.' },
};
