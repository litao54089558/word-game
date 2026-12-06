// The word list: rhyme families. Each family names a target word the round asks the player to
// rhyme with, and every word that rhymes with it. All words are plain, common English words;
// a word only counts when it is in the round's family, so every family was checked by ear:
// words that only look alike (great/eat, love/move) never share a family.
//
// Lookup helpers live at the bottom: isKnownWord (is it a word at all?) and rhymesWith
// (is it in this family's list?). A typed word that is known but in no family of the round is
// the "doesn't rhyme" feedback; one in no family at all is "not in the word list".

export const FAMILIES = [
  { target: 'CAT', ending: '-at', words: ['bat', 'hat', 'mat', 'rat', 'sat', 'fat', 'pat', 'chat', 'flat', 'spat', 'brat', 'gnat'] },
  { target: 'DAY', ending: '-ay', words: ['say', 'play', 'way', 'may', 'pay', 'lay', 'bay', 'ray', 'hay', 'stay', 'gray', 'clay', 'tray', 'pray', 'sway'] },
  { target: 'LIGHT', ending: '-ight', words: ['night', 'right', 'fight', 'sight', 'tight', 'bright', 'flight', 'might', 'slight', 'height', 'white', 'kite', 'bite', 'site', 'quite', 'write'] },
  { target: 'MOON', ending: '-oon', words: ['soon', 'noon', 'spoon', 'tune', 'croon', 'boon', 'balloon', 'cocoon', 'platoon', 'baboon', 'afternoon'] },
  { target: 'SEE', ending: '-ee', words: ['bee', 'free', 'tree', 'knee', 'fee', 'sea', 'tea', 'key', 'three', 'flee', 'glee', 'pea', 'me', 'be', 'we', 'agree'] },
  { target: 'NEAR', ending: '-ear', words: ['dear', 'fear', 'hear', 'ear', 'tear', 'clear', 'gear', 'year', 'beer', 'cheer', 'deer', 'peer', 'rear', 'sheer', 'career'] },
  { target: 'AIR', ending: '-air', words: ['hair', 'fair', 'pair', 'care', 'dare', 'share', 'stair', 'chair', 'bear', 'pear', 'wear', 'rare', 'bare', 'flare', 'snare'] },
  { target: 'BALL', ending: '-all', words: ['call', 'fall', 'hall', 'wall', 'tall', 'small', 'mall', 'stall', 'crawl', 'brawl', 'install', 'overall'] },
  { target: 'BELL', ending: '-ell', words: ['tell', 'fell', 'sell', 'well', 'shell', 'smell', 'spell', 'yell', 'dwell', 'cell', 'swell', 'hotel'] },
  { target: 'HILL', ending: '-ill', words: ['bill', 'fill', 'will', 'still', 'chill', 'drill', 'grill', 'skill', 'mill', 'pill', 'spill', 'thrill', 'till', 'kill'] },
  { target: 'TOP', ending: '-op', words: ['hop', 'stop', 'mop', 'pop', 'shop', 'drop', 'crop', 'flop', 'chop', 'prop', 'cop', 'lollipop'] },
  { target: 'JUMP', ending: '-ump', words: ['bump', 'dump', 'pump', 'lump', 'stump', 'hump', 'slump', 'plump', 'trump', 'thump'] },
  { target: 'CASH', ending: '-ash', words: ['dash', 'flash', 'crash', 'mash', 'rash', 'sash', 'bash', 'clash', 'stash', 'splash', 'trash', 'smash'] },
  { target: 'BACK', ending: '-ack', words: ['pack', 'sack', 'tack', 'track', 'black', 'crack', 'snack', 'stack', 'quack', 'lack', 'hack', 'smack', 'attack'] },
  { target: 'SING', ending: '-ing', words: ['ring', 'king', 'wing', 'thing', 'bring', 'spring', 'string', 'swing', 'sting', 'ping', 'ding', 'fling', 'cling'] },
  { target: 'HAND', ending: '-and', words: ['band', 'land', 'sand', 'stand', 'grand', 'brand', 'gland', 'strand', 'demand', 'understand'] },
  { target: 'BEND', ending: '-end', words: ['send', 'lend', 'spend', 'trend', 'friend', 'mend', 'blend', 'defend', 'depend', 'extend', 'weekend'] },
  { target: 'BEST', ending: '-est', words: ['test', 'nest', 'west', 'rest', 'chest', 'guest', 'jest', 'pest', 'vest', 'quest', 'crest', 'least', 'feast'] },
  { target: 'MORE', ending: '-ore', words: ['store', 'core', 'sore', 'bore', 'door', 'floor', 'shore', 'snore', 'tore', 'wore', 'explore', 'adore', 'before'] },
  { target: 'ICE', ending: '-ice', words: ['nice', 'rice', 'price', 'twice', 'mice', 'dice', 'slice', 'spice', 'device', 'advice', 'precise', 'entice'] },
  { target: 'FACE', ending: '-ace', words: ['place', 'race', 'space', 'grace', 'trace', 'lace', 'pace', 'chase', 'brace', 'embrace', 'replace'] },
  { target: 'JAM', ending: '-am', words: ['ham', 'dam', 'ram', 'slam', 'cram', 'exam', 'gram', 'clam', 'tram', 'sham', 'swam', 'program'] },
  { target: 'CAN', ending: '-an', words: ['fan', 'man', 'pan', 'ran', 'tan', 'plan', 'than', 'ban', 'van', 'clan', 'scan', 'span', 'bran', 'began'] },
  { target: 'CAP', ending: '-ap', words: ['map', 'tap', 'lap', 'nap', 'gap', 'snap', 'clap', 'trap', 'flap', 'wrap', 'slap', 'rap', 'sap', 'chap'] },
  { target: 'CAR', ending: '-ar', words: ['bar', 'far', 'star', 'jar', 'tar', 'scar', 'mar', 'par', 'guitar', 'afar', 'cigar', 'avatar'] },
  { target: 'ART', ending: '-art', words: ['part', 'heart', 'start', 'smart', 'chart', 'cart', 'dart', 'apart', 'depart', 'tart', 'sweetheart'] },
  { target: 'DEEP', ending: '-eep', words: ['keep', 'sleep', 'sheep', 'creep', 'sweep', 'weep', 'steep', 'cheap', 'peep', 'beep', 'asleep'] },
  { target: 'EAT', ending: '-eat', words: ['heat', 'beat', 'seat', 'meat', 'neat', 'feat', 'wheat', 'treat', 'cheat', 'repeat', 'defeat', 'sweet', 'fleet'] },
  { target: 'WIN', ending: '-in', words: ['pin', 'sin', 'bin', 'tin', 'thin', 'spin', 'grin', 'chin', 'twin', 'skin', 'fin', 'din', 'kin', 'begin'] },
  { target: 'HIT', ending: '-it', words: ['bit', 'sit', 'fit', 'lit', 'pit', 'kit', 'wit', 'knit', 'split', 'admit', 'permit', 'visit', 'benefit'] },
  { target: 'DOG', ending: '-og', words: ['log', 'fog', 'hog', 'jog', 'frog', 'blog', 'clog', 'bog', 'smog', 'eggnog', 'hotdog'] },
  { target: 'HOT', ending: '-ot', words: ['pot', 'not', 'lot', 'dot', 'got', 'shot', 'spot', 'plot', 'rot', 'slot', 'trot', 'forgot', 'robot'] },
  { target: 'BUG', ending: '-ug', words: ['hug', 'rug', 'mug', 'jug', 'tug', 'dug', 'plug', 'snug', 'slug', 'shrug', 'thug', 'ladybug'] },
  { target: 'JUST', ending: '-ust', words: ['must', 'dust', 'rust', 'bust', 'trust', 'crust', 'gust', 'adjust', 'robust', 'unjust'] },
  { target: 'SHIP', ending: '-ip', words: ['lip', 'tip', 'sip', 'dip', 'trip', 'grip', 'clip', 'slip', 'flip', 'whip', 'chip', 'skip', 'drip'] },
  { target: 'ROCK', ending: '-ock', words: ['sock', 'lock', 'clock', 'block', 'knock', 'flock', 'shock', 'stock', 'dock', 'mock', 'hammock'] },
  { target: 'BOOK', ending: '-ook', words: ['look', 'cook', 'took', 'hook', 'shook', 'brook', 'crook', 'nook', 'rook', 'overlook'] },
  { target: 'OWN', ending: '-own', words: ['known', 'shown', 'blown', 'grown', 'loan', 'moan', 'groan', 'phone', 'alone', 'bone', 'tone', 'cone', 'zone', 'stone', 'clone'] },
  { target: 'NOW', ending: '-ow', words: ['how', 'cow', 'wow', 'bow', 'town', 'down', 'brown', 'clown', 'crown', 'frown', 'gown', 'owl', 'prowl', 'towel'] },
  { target: 'BOY', ending: '-oy', words: ['toy', 'joy', 'enjoy', 'employ', 'coy', 'soy', 'annoy', 'decoy', 'alloy', 'ahoy'] },
  { target: 'CLUB', ending: '-ub', words: ['tub', 'cub', 'rub', 'hub', 'snub', 'scrub', 'grub', 'stub', 'bathtub'] },
  { target: 'DUCK', ending: '-uck', words: ['luck', 'stuck', 'truck', 'buck', 'suck', 'tuck', 'chuck', 'pluck', 'struck', 'cluck', 'muck', 'woodchuck'] },
  { target: 'SUN', ending: '-un', words: ['fun', 'run', 'bun', 'gun', 'spun', 'stun', 'pun', 'nun', 'shun', 'begun', 'outrun'] },
  { target: 'SUNK', ending: '-unk', words: ['bunk', 'dunk', 'trunk', 'drunk', 'chunk', 'hunk', 'junk', 'monk', 'punk', 'shrunk', 'skunk'] },
  { target: 'BEEF', ending: '-eef', words: ['leaf', 'chief', 'brief', 'grief', 'thief', 'belief', 'relief', 'reef', 'debrief'] },
  { target: 'CLOUD', ending: '-oud', words: ['loud', 'proud', 'crowd', 'shroud', 'aloud', 'encloud'] },
  { target: 'RAIN', ending: '-ain', words: ['pain', 'gain', 'main', 'train', 'brain', 'chain', 'plain', 'again', 'explain', 'remain', 'strain'] },
  { target: 'CAKE', ending: '-ake', words: ['bake', 'take', 'make', 'lake', 'snake', 'wake', 'shake', 'brake', 'flake', 'mistake', 'awake'] },
  { target: 'FIRE', ending: '-ire', words: ['tire', 'wire', 'desire', 'entire', 'admire', 'inspire', 'require', 'retire'] },
];

/** Every word in every family, for the "is it a word at all?" check. Built once, at load. */
const KNOWN = new Set();
for (const family of FAMILIES) {
  KNOWN.add(family.target.toLowerCase());
  for (const word of family.words) KNOWN.add(word);
}

/** True when `word` is in any family (a word the game knows). */
export function isKnownWord(word) {
  return KNOWN.has(word);
}

/** True when `word` is one of `family`'s words (it rhymes with the target). */
export function rhymesWith(word, family) {
  return family.words.includes(word);
}

/** Words of `family` the player has not found yet, in list order. */
export function unfoundWords(family, found) {
  const have = new Set(found);
  return family.words.filter((word) => !have.has(word));
}
