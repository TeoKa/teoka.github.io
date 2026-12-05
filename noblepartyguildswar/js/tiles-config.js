/** Identità visiva e regole statiche di presentazione delle tile NPGW. */
export const GUILDS = ['Valore', 'Bastione', 'Cobra', 'Sciabola', 'Ade', 'Aquila', 'Valchiria', 'Pericolo'];
export const CATEGORIES = ['Sketch', 'Standard', 'Social', 'Champions', 'Guerre', 'Viaggiatore'];
export const COLORS = { Valore:'#e7c349', Bastione:'#b88c63', Cobra:'#a5af53', Sciabola:'#f59a43', Ade:'#b88be5', Aquila:'#77a9fa', Valchiria:'#6bd3e3', Pericolo:'#fa747b' };
export const CATEGORY_COLORS = { Sketch:'#FF4FA3', Standard:'#B7C9D6', Social:'#00A878', Champions:'#FFFDF5', Guerre:'#A52A54', Viaggiatore:'#C6FF00' };
// Percorsi relativi alle pagine HTML in noblepartyguildswar/ (ade.html, scores.html, ...).
// Convenzione predefinita: nome in minuscolo + .png; eventuali eccezioni si sovrascrivono qui.
const imageName = name => name.toLowerCase().replace(/\s+/g, '-');
export const GUILD_IMAGES = Object.fromEntries(GUILDS.map(name => [name, `./img/icons/${imageName(name)}.png`]));
export const CATEGORY_IMAGES = Object.fromEntries(CATEGORIES.map(name => [name, `./img/icons/${imageName(name)}.png`]));
export const PLAYER_IMAGES = {};
export const playerImagePath = name => PLAYER_IMAGES[name] || `./img/faces/${imageName(name)}.png`;
export const COMPARISON_COLORS = ['#107C10', '#A8ADB4'];
export const MAIN_LEADERS = { Karmic:'Sciabola', Noble:'Valore', Baudo:'Aquila', Swine:'Ade', Colt:'Cobra', Puffo:'Pericolo', Drius:'Valchiria', Copter:'Bastione' };
