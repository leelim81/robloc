// Shared progression: points, coins, levels and achievement badges.
// Every mini game reports a match result here; this file decides the rewards.

export const DIFF_MULT = { rookie: 2, pro: 3, legend: 4.5, boost: 1, tough: 6 };
export const MAX_POINTS_PER_MATCH = 600;   // keep in sync with firestore.rules (limit 1000)
export const MAX_COINS_PER_MATCH = 250;    // keep in sync with firestore.rules (limit 500)

// Superpowers: dollars AND coins buy a power for a match, like a real
// game. Every power has its own dollar price and its own coin price, and
// the two are the same number (1 coin = $1 in this game). Spend both
// before a match to get a power for that match.
// Shield = lose but still earn the draw reward. Speed = move 50% faster.
// Power = shots and hits 50% stronger. Double Points = earn double points.
// Double Coins = earn double coins.
export const SUPERPOWERS = [
  { id: 'none',   name: 'None',          icon: '🚫', cost: 0,   dollars: 0,   desc: 'No superpower.' },
  { id: 'shield', name: 'Shield',        icon: '🛡️', cost: 25,  dollars: 25,  desc: 'Lose a match but still earn the draw reward.' },
  { id: 'speed',  name: 'Speed',         icon: '⚡', cost: 50,  dollars: 50,  desc: 'Run and move 50% faster.' },
  { id: 'power',  name: 'Power',         icon: '💪', cost: 75,  dollars: 75,  desc: 'Shots and hits 50% stronger.' },
  { id: 'double', name: 'Double Points', icon: '⭐', cost: 100, dollars: 100, desc: 'Earn double points this match.' },
  { id: 'lucky',  name: 'Double Coins',  icon: '🍀', cost: 150, dollars: 150, desc: 'Earn double coins this match.' },
];

export const BADGES = [
  { id: 'welcome',         name: 'Welcome Aboard',     desc: 'Create your ROBLOC player.',                 icon: '👋', color: '#38bdf8' },
  { id: 'first_match',     name: 'Kickoff',            desc: 'Finish your first match in any game.',       icon: '🎮', color: '#818cf8' },
  { id: 'soccer_goal',     name: 'First Goal',         desc: 'Score a goal in Soccer.',                    icon: '⚽', color: '#22c55e' },
  { id: 'soccer_win',      name: 'Pitch Champion',     desc: 'Win a Soccer match.',                        icon: '🏆', color: '#16a34a' },
  { id: 'soccer_hattrick', name: 'Hat Trick Hero',     desc: 'Score 3 goals yourself in one Soccer match.', icon: '🎩', color: '#0d9488' },
  { id: 'soccer_clean',    name: 'Brick Wall',         desc: 'Win a Soccer match without conceding.',      icon: '🧱', color: '#b45309' },
  { id: 'soccer_legend',   name: 'Legend Slayer',      desc: 'Beat Expert difficulty in Soccer.',          icon: '🐉', color: '#dc2626' },
  { id: 'pb_win',          name: 'Paddle Pro',         desc: 'Win a Pickleball game.',                     icon: '🏓', color: '#2563eb' },
  { id: 'pb_ace',          name: 'Ace!',               desc: 'Win a point with a serve nobody returns.',   icon: '🎯', color: '#7c3aed' },
  { id: 'pb_rally',        name: 'Rally Master',       desc: 'Play a 12-shot rally in Pickleball.',        icon: '🔁', color: '#0891b2' },
  { id: 'pb_shutout',      name: 'Pickle Shutout',     desc: 'Win a Pickleball game without losing a point.', icon: '🥒', color: '#65a30d' },
  { id: 'pb_legend',       name: 'Kitchen King',       desc: 'Beat Expert difficulty in Pickleball.',      icon: '👑', color: '#ca8a04' },
  { id: 'bb_hit',          name: 'Base Hit',           desc: 'Get a hit in Baseball.',                     icon: '⚾', color: '#ea580c' },
  { id: 'bb_homer',        name: 'Out of the Park',    desc: 'Hit a home run in Baseball.',                icon: '🚀', color: '#f59e0b' },
  { id: 'bb_win',          name: 'Diamond Champ',      desc: 'Win a Baseball game.',                       icon: '💎', color: '#0284c7' },
  { id: 'bb_k',            name: 'Strikeout Artist',   desc: 'Strike out 3 batters in one Baseball game.', icon: '🔥', color: '#be123c' },
  { id: 'bb_legend',       name: 'Hall of Famer',      desc: 'Beat Expert difficulty in Baseball.',        icon: '🏛️', color: '#854d0e' },
  { id: 'gp_win',          name: 'Bargain Hunter',     desc: 'Win a Guess the Price game.',                icon: '🏷️', color: '#7c3aed' },
  { id: 'gp_perfect',      name: 'Sharp Shopper',      desc: 'Get every price right in a game of 5+ rounds.', icon: '🎯', color: '#c026d3' },
  { id: 'gp_legend',       name: 'Price Legend',       desc: 'Beat Expert difficulty in Guess the Price.', icon: '💸', color: '#0f766e' },
  { id: 'pm_first',        name: 'Claw Catch',         desc: 'Win a prize from the Prize Machine.',        icon: '🧸', color: '#db2777' },
  { id: 'pm_win',          name: 'Prize Pro',          desc: 'Reach the prize goal in the Prize Machine.', icon: '🎁', color: '#9333ea' },
  { id: 'pm_gold',         name: 'Golden Grab',        desc: 'Win the golden crown from the Prize Machine.', icon: '👑', color: '#ca8a04' },
  { id: 'pm2_first',       name: 'Candy Claw',         desc: 'Win a sweet from Prize Machine 2.',            icon: '🍬', color: '#f59e0b' },
  { id: 'pm2_win',         name: 'Candy Pro',          desc: 'Reach the sweet goal in Prize Machine 2.',     icon: '🍭', color: '#d97706' },
  { id: 'pm2_gold',        name: 'Golden Sweet',       desc: 'Win the golden lollipop from Prize Machine 2.', icon: '🌟', color: '#ca8a04' },
  { id: 'ck_first',        name: 'First Dish',         desc: 'Cook your first dish in Cooking.',             icon: '🍳', color: '#ea580c' },
  { id: 'ck_win',          name: 'Master Chef',        desc: 'Win a Cooking match.',                       icon: '👨‍🍳', color: '#b45309' },
  { id: 'ck_five',         name: 'Five-Star Chef',     desc: 'Cook 5 dishes in one Cooking match.',        icon: '⭐', color: '#f59e0b' },
  { id: 'bw_first',       name: 'First Pin',         desc: 'Knock down a pin in Bowling.',                icon: '🎳', color: '#b45309' },
  { id: 'bw_win',         name: 'Bowling Champ',     desc: 'Win a Bowling match.',                         icon: '🏆', color: '#16a34a' },
  { id: 'bw_strike',       name: 'Strike!',           desc: 'Knock down all 10 pins in one Bowling roll.',  icon: '💥', color: '#dc2626' },
  { id: 'bk_first',       name: 'First Basket',      desc: 'Score a basket in Basketball.',                icon: '🏀', color: '#ea580c' },
  { id: 'bk_win',         name: 'Hoop Star',         desc: 'Win a Basketball match.',                      icon: '⭐', color: '#f59e0b' },
  { id: 'bk_perfect',     name: 'Perfect Game',      desc: 'Score 10 baskets in one Basketball match.',    icon: '💯', color: '#7c3aed' },
  { id: 'ar_first',       name: 'First Arrow',       desc: 'Hit the target in Archery.',                   icon: '🏹', color: '#65a30d' },
  { id: 'ar_win',         name: 'Sharp Shooter',     desc: 'Win an Archery match.',                        icon: '🎯', color: '#0d9488' },
  { id: 'ar_bull',        name: 'Bullseye!',         desc: 'Hit the bullseye in Archery.',                 icon: '⭕', color: '#dc2626' },
  { id: 'dt_first',       name: 'First Dart',        desc: 'Score with a dart in Darts.',                  icon: '🎯', color: '#0d9488' },
  { id: 'dt_win',         name: 'Dart Champ',        desc: 'Win a Darts match.',                           icon: '🏆', color: '#16a34a' },
  { id: 'dt_bull',        name: 'Bullseye!',         desc: 'Hit the bullseye in Darts.',                   icon: '🎯', color: '#dc2626' },
  { id: 'fs_first',       name: 'First Catch',       desc: 'Catch a fish in Fishing.',                     icon: '🎣', color: '#0284c7' },
  { id: 'fs_win',         name: 'Master Angler',     desc: 'Win a Fishing match.',                         icon: '🐟', color: '#0ea5e9' },
  { id: 'fs_big',         name: 'Big Catch!',        desc: 'Catch a 3-star fish in Fishing.',              icon: '🐡', color: '#0369a1' },
  { id: 'gf_first',       name: 'First Hole',        desc: 'Sink a putt in Golf.',                         icon: '⛳', color: '#65a30d' },
  { id: 'gf_win',         name: 'Golf Champ',        desc: 'Win a Golf match.',                            icon: '🏆', color: '#16a34a' },
  { id: 'gf_ace',         name: 'Hole in One!',      desc: 'Sink a putt on your first try in Golf.',       icon: '⭐', color: '#f59e0b' },
  { id: 'ac_first',       name: 'First Flip',        desc: 'Land a flip in Acrobat.',                     icon: '🤸', color: '#7c3aed' },
  { id: 'ac_win',         name: 'Acrobat Star',      desc: 'Win an Acrobat match.',                      icon: '🏆', color: '#16a34a' },
  { id: 'ac_centre',      name: 'Perfect Landing',   desc: 'Land a perfect 100 flip in Acrobat.',        icon: '🎯', color: '#f59e0b' },
  { id: 'at_first',       name: 'First Role',        desc: 'Get an emotion right in Actor.',             icon: '🎭', color: '#db2777' },
  { id: 'at_win',         name: 'Superstar',         desc: 'Win an Actor match.',                         icon: '⭐', color: '#f59e0b' },
  { id: 'at_streak',      name: 'Perfect Performance', desc: 'Get all 8 emotions right in Actor.',        icon: '🎬', color: '#be185d' },
  { id: 'al_first',       name: 'First Abduction',   desc: 'Abduct a cow in Alien.',                      icon: '👽', color: '#16a34a' },
  { id: 'al_win',         name: 'Alien Boss',        desc: 'Win an Alien match.',                         icon: '🛸', color: '#0d9488' },
  { id: 'al_cow',         name: 'Cow Napper',        desc: 'Abduct 3 cows in one Alien match.',           icon: '🐄', color: '#65a30d' },
  { id: 'am_first',       name: 'First Rescue',      desc: 'Rescue a patient in Ambulance.',              icon: '🚑', color: '#dc2626' },
  { id: 'am_win',         name: 'Life Saver',        desc: 'Win an Ambulance match.',                     icon: '🏆', color: '#16a34a' },
  { id: 'am_perfect',     name: 'Perfect Rescue',    desc: 'Rescue all 10 patients in Ambulance.',        icon: '⭐', color: '#f59e0b' },
  { id: 'an_first',       name: 'First Body Part',   desc: 'Find a body part in Anatomy.',                icon: '🫀', color: '#e11d48' },
  { id: 'an_win',         name: 'Doctor',            desc: 'Win an Anatomy match.',                       icon: '🩺', color: '#0ea5e9' },
  { id: 'an_streak',      name: 'Body Expert',       desc: 'Get all 8 body parts right in Anatomy.',      icon: '🧠', color: '#7c3aed' },
  { id: 'nt_first',       name: 'First Crumb',       desc: 'Collect a crumb in Ant.',                     icon: '🐜', color: '#92400e' },
  { id: 'nt_win',         name: 'Ant Hero',          desc: 'Win an Ant match.',                           icon: '🏆', color: '#16a34a' },
  { id: 'nt_full',        name: 'Crumb King',        desc: 'Collect all 10 crumbs in Ant.',               icon: '🍪', color: '#b45309' },
  { id: 'aq_first',       name: 'First Fish Fed',    desc: 'Feed a fish in Aquarium.',                    icon: '🐠', color: '#0284c7' },
  { id: 'aq_win',         name: 'Fish Friend',       desc: 'Win an Aquarium match.',                      icon: '🏆', color: '#16a34a' },
  { id: 'aq_full',        name: 'Full Tank',         desc: 'Feed all 10 fish in Aquarium.',               icon: '⭐', color: '#f59e0b' },
  { id: 'ah_first',       name: 'First Artifact',    desc: 'Dig up an artifact in Archaeologist.',        icon: '🏺', color: '#b45309' },
  { id: 'ah_win',         name: 'Treasure Hunter',   desc: 'Win an Archaeologist match.',                 icon: '🏆', color: '#16a34a' },
  { id: 'ah_rich',        name: 'Rich Dig',          desc: 'Dig up 5 artifacts in one match.',            icon: '💎', color: '#0d9488' },
  { id: 'as_first',       name: 'First Star',        desc: 'Tap a star in Astrology.',                    icon: '🔮', color: '#7c3aed' },
  { id: 'as_win',         name: 'Star Gazer',        desc: 'Win an Astrology match.',                     icon: '⭐', color: '#f59e0b' },
  { id: 'as_full',        name: 'Constellation Master', desc: 'Tap 20 stars in one Astrology match.',    icon: '🌟', color: '#a855f7' },
  { id: 'au_first',       name: 'First Rock',        desc: 'Grab a moon rock in Astronaut.',              icon: '🧑‍🚀', color: '#0284c7' },
  { id: 'au_win',         name: 'Space Hero',        desc: 'Win an Astronaut match.',                     icon: '🏆', color: '#16a34a' },
  { id: 'au_full',        name: 'Rock Collector',    desc: 'Grab all 10 moon rocks in Astronaut.',        icon: '🪨', color: '#475569' },
  { id: 'racing_first', name: 'First Throw', desc: 'Score points in Racing.', icon: '🏎️', color: '#0d9488' },
  { id: 'racing_win', name: 'Racing Champ', desc: 'Win a Racing match.', icon: '🏆', color: '#16a34a' },
  { id: 'racing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Racing.', icon: '⭐', color: '#f59e0b' },
  { id: 'treasurehunt_first', name: 'First Find', desc: 'Find one in Treasure Hunt.', icon: '🗺️', color: '#0d9488' },
  { id: 'treasurehunt_win', name: 'Treasure Hunt Champ', desc: 'Win a Treasure Hunt match.', icon: '🏆', color: '#16a34a' },
  { id: 'treasurehunt_star', name: 'Treasure Hunter', desc: 'Find 7 in one Treasure Hunt match.', icon: '⭐', color: '#f59e0b' },
  { id: 'swimming_first', name: 'First Throw', desc: 'Score points in Swimming.', icon: '🏊', color: '#0d9488' },
  { id: 'swimming_win', name: 'Swimming Champ', desc: 'Win a Swimming match.', icon: '🏆', color: '#16a34a' },
  { id: 'swimming_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Swimming.', icon: '⭐', color: '#f59e0b' },
  { id: 'dance_first', name: 'First Match', desc: 'Get one right in Dance.', icon: '💃', color: '#0d9488' },
  { id: 'dance_win', name: 'Dance Champ', desc: 'Win a Dance match.', icon: '🏆', color: '#16a34a' },
  { id: 'dance_star', name: 'Perfect Match', desc: 'Get all 8 right in Dance.', icon: '⭐', color: '#f59e0b' },
  { id: 'gardening_first', name: 'First Catch', desc: 'Collect one in Gardening.', icon: '🌱', color: '#0d9488' },
  { id: 'gardening_win', name: 'Gardening Champ', desc: 'Win a Gardening match.', icon: '🏆', color: '#16a34a' },
  { id: 'gardening_star', name: 'Super Collector', desc: 'Collect all 10 in Gardening.', icon: '⭐', color: '#f59e0b' },
  { id: 'baking_first', name: 'First Throw', desc: 'Score points in Baking.', icon: '🧁', color: '#0d9488' },
  { id: 'baking_win', name: 'Baking Champ', desc: 'Win a Baking match.', icon: '🏆', color: '#16a34a' },
  { id: 'baking_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Baking.', icon: '⭐', color: '#f59e0b' },
  { id: 'skateboard_first', name: 'First Throw', desc: 'Score points in Skateboard.', icon: '🛹', color: '#0d9488' },
  { id: 'skateboard_win', name: 'Skateboard Champ', desc: 'Win a Skateboard match.', icon: '🏆', color: '#16a34a' },
  { id: 'skateboard_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Skateboard.', icon: '⭐', color: '#f59e0b' },
  { id: 'hideandseek_first', name: 'First Throw', desc: 'Score points in Hide and Seek.', icon: '🙈', color: '#0d9488' },
  { id: 'hideandseek_win', name: 'Hide and Seek Champ', desc: 'Win a Hide and Seek match.', icon: '🏆', color: '#16a34a' },
  { id: 'hideandseek_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hide and Seek.', icon: '⭐', color: '#f59e0b' },
  { id: 'magic_first', name: 'First Find', desc: 'Find one in Magic.', icon: '✨', color: '#0d9488' },
  { id: 'magic_win', name: 'Magic Champ', desc: 'Win a Magic match.', icon: '🏆', color: '#16a34a' },
  { id: 'magic_star', name: 'Treasure Hunter', desc: 'Find 7 in one Magic match.', icon: '⭐', color: '#f59e0b' },
  { id: 'space_first', name: 'First Find', desc: 'Find one in Space.', icon: '🚀', color: '#0d9488' },
  { id: 'space_win', name: 'Space Champ', desc: 'Win a Space match.', icon: '🏆', color: '#16a34a' },
  { id: 'space_star', name: 'Treasure Hunter', desc: 'Find 7 in one Space match.', icon: '⭐', color: '#f59e0b' },
  { id: 'volleyball_first', name: 'First Throw', desc: 'Score points in Volleyball.', icon: '🏐', color: '#0d9488' },
  { id: 'volleyball_win', name: 'Volleyball Champ', desc: 'Win a Volleyball match.', icon: '🏆', color: '#16a34a' },
  { id: 'volleyball_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Volleyball.', icon: '⭐', color: '#f59e0b' },
  { id: 'tennis_first', name: 'First Throw', desc: 'Score points in Tennis.', icon: '🎾', color: '#0d9488' },
  { id: 'tennis_win', name: 'Tennis Champ', desc: 'Win a Tennis match.', icon: '🏆', color: '#16a34a' },
  { id: 'tennis_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tennis.', icon: '⭐', color: '#f59e0b' },
  { id: 'hockey_first', name: 'First Throw', desc: 'Score points in Hockey.', icon: '🏒', color: '#0d9488' },
  { id: 'hockey_win', name: 'Hockey Champ', desc: 'Win a Hockey match.', icon: '🏆', color: '#16a34a' },
  { id: 'hockey_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hockey.', icon: '⭐', color: '#f59e0b' },
  { id: 'boxing_first', name: 'First Throw', desc: 'Score points in Boxing.', icon: '🥊', color: '#0d9488' },
  { id: 'boxing_win', name: 'Boxing Champ', desc: 'Win a Boxing match.', icon: '🏆', color: '#16a34a' },
  { id: 'boxing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Boxing.', icon: '⭐', color: '#f59e0b' },
  { id: 'karate_first', name: 'First Throw', desc: 'Score points in Karate.', icon: '🥋', color: '#0d9488' },
  { id: 'karate_win', name: 'Karate Champ', desc: 'Win a Karate match.', icon: '🏆', color: '#16a34a' },
  { id: 'karate_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Karate.', icon: '⭐', color: '#f59e0b' },
  { id: 'yoga_first', name: 'First Throw', desc: 'Score points in Yoga.', icon: '🧘', color: '#0d9488' },
  { id: 'yoga_win', name: 'Yoga Champ', desc: 'Win a Yoga match.', icon: '🏆', color: '#16a34a' },
  { id: 'yoga_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Yoga.', icon: '⭐', color: '#f59e0b' },
  { id: 'running_first', name: 'First Throw', desc: 'Score points in Running.', icon: '🏃', color: '#0d9488' },
  { id: 'running_win', name: 'Running Champ', desc: 'Win a Running match.', icon: '🏆', color: '#16a34a' },
  { id: 'running_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Running.', icon: '⭐', color: '#f59e0b' },
  { id: 'cycling_first', name: 'First Throw', desc: 'Score points in Cycling.', icon: '🚴', color: '#0d9488' },
  { id: 'cycling_win', name: 'Cycling Champ', desc: 'Win a Cycling match.', icon: '🏆', color: '#16a34a' },
  { id: 'cycling_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Cycling.', icon: '⭐', color: '#f59e0b' },
  { id: 'climbing_first', name: 'First Throw', desc: 'Score points in Climbing.', icon: '🧗', color: '#0d9488' },
  { id: 'climbing_win', name: 'Climbing Champ', desc: 'Win a Climbing match.', icon: '🏆', color: '#16a34a' },
  { id: 'climbing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Climbing.', icon: '⭐', color: '#f59e0b' },
  { id: 'surfing_first', name: 'First Throw', desc: 'Score points in Surfing.', icon: '🏄', color: '#0d9488' },
  { id: 'surfing_win', name: 'Surfing Champ', desc: 'Win a Surfing match.', icon: '🏆', color: '#16a34a' },
  { id: 'surfing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Surfing.', icon: '⭐', color: '#f59e0b' },
  { id: 'skiing_first', name: 'First Throw', desc: 'Score points in Skiing.', icon: '⛷️', color: '#0d9488' },
  { id: 'skiing_win', name: 'Skiing Champ', desc: 'Win a Skiing match.', icon: '🏆', color: '#16a34a' },
  { id: 'skiing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Skiing.', icon: '⭐', color: '#f59e0b' },
  { id: 'snowboarding_first', name: 'First Catch', desc: 'Collect one in Snowboarding.', icon: '🏂', color: '#0d9488' },
  { id: 'snowboarding_win', name: 'Snowboarding Champ', desc: 'Win a Snowboarding match.', icon: '🏆', color: '#16a34a' },
  { id: 'snowboarding_star', name: 'Super Collector', desc: 'Collect all 10 in Snowboarding.', icon: '⭐', color: '#f59e0b' },
  { id: 'iceskating_first', name: 'First Throw', desc: 'Score points in Ice Skating.', icon: '⛸️', color: '#0d9488' },
  { id: 'iceskating_win', name: 'Ice Skating Champ', desc: 'Win a Ice Skating match.', icon: '🏆', color: '#16a34a' },
  { id: 'iceskating_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ice Skating.', icon: '⭐', color: '#f59e0b' },
  { id: 'diving_first', name: 'First Throw', desc: 'Score points in Diving.', icon: '🤿', color: '#0d9488' },
  { id: 'diving_win', name: 'Diving Champ', desc: 'Win a Diving match.', icon: '🏆', color: '#16a34a' },
  { id: 'diving_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Diving.', icon: '⭐', color: '#f59e0b' },
  { id: 'sailing_first', name: 'First Throw', desc: 'Score points in Sailing.', icon: '⛵', color: '#0d9488' },
  { id: 'sailing_win', name: 'Sailing Champ', desc: 'Win a Sailing match.', icon: '🏆', color: '#16a34a' },
  { id: 'sailing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sailing.', icon: '⭐', color: '#f59e0b' },
  { id: 'flying_first', name: 'First Throw', desc: 'Score points in Flying.', icon: '✈️', color: '#0d9488' },
  { id: 'flying_win', name: 'Flying Champ', desc: 'Win a Flying match.', icon: '🏆', color: '#16a34a' },
  { id: 'flying_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Flying.', icon: '⭐', color: '#f59e0b' },
  { id: 'driving_first', name: 'First Throw', desc: 'Score points in Driving.', icon: '🚗', color: '#0d9488' },
  { id: 'driving_win', name: 'Driving Champ', desc: 'Win a Driving match.', icon: '🏆', color: '#16a34a' },
  { id: 'driving_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Driving.', icon: '⭐', color: '#f59e0b' },
  { id: 'train_first', name: 'First Match', desc: 'Get one right in Train.', icon: '🚂', color: '#0d9488' },
  { id: 'train_win', name: 'Train Champ', desc: 'Win a Train match.', icon: '🏆', color: '#16a34a' },
  { id: 'train_star', name: 'Perfect Match', desc: 'Get all 8 right in Train.', icon: '⭐', color: '#f59e0b' },
  { id: 'building_first', name: 'First Throw', desc: 'Score points in Building.', icon: '🏗️', color: '#0d9488' },
  { id: 'building_win', name: 'Building Champ', desc: 'Win a Building match.', icon: '🏆', color: '#16a34a' },
  { id: 'building_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Building.', icon: '⭐', color: '#f59e0b' },
  { id: 'painting_first', name: 'First Match', desc: 'Get one right in Painting.', icon: '🎨', color: '#0d9488' },
  { id: 'painting_win', name: 'Painting Champ', desc: 'Win a Painting match.', icon: '🏆', color: '#16a34a' },
  { id: 'painting_star', name: 'Perfect Match', desc: 'Get all 8 right in Painting.', icon: '⭐', color: '#f59e0b' },
  { id: 'music_first', name: 'First Match', desc: 'Get one right in Music.', icon: '🎵', color: '#0d9488' },
  { id: 'music_win', name: 'Music Champ', desc: 'Win a Music match.', icon: '🏆', color: '#16a34a' },
  { id: 'music_star', name: 'Perfect Match', desc: 'Get all 8 right in Music.', icon: '⭐', color: '#f59e0b' },
  { id: 'singing_first', name: 'First Throw', desc: 'Score points in Singing.', icon: '🎤', color: '#0d9488' },
  { id: 'singing_win', name: 'Singing Champ', desc: 'Win a Singing match.', icon: '🏆', color: '#16a34a' },
  { id: 'singing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Singing.', icon: '⭐', color: '#f59e0b' },
  { id: 'chess_first', name: 'First Throw', desc: 'Score points in Chess.', icon: '♟️', color: '#0d9488' },
  { id: 'chess_win', name: 'Chess Champ', desc: 'Win a Chess match.', icon: '🏆', color: '#16a34a' },
  { id: 'chess_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Chess.', icon: '⭐', color: '#f59e0b' },
  { id: 'puzzle_first', name: 'First Throw', desc: 'Score points in Puzzle.', icon: '🧩', color: '#0d9488' },
  { id: 'puzzle_win', name: 'Puzzle Champ', desc: 'Win a Puzzle match.', icon: '🏆', color: '#16a34a' },
  { id: 'puzzle_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Puzzle.', icon: '⭐', color: '#f59e0b' },
  { id: 'memory_first', name: 'First Match', desc: 'Get one right in Memory.', icon: '🃏', color: '#0d9488' },
  { id: 'memory_win', name: 'Memory Champ', desc: 'Win a Memory match.', icon: '🏆', color: '#16a34a' },
  { id: 'memory_star', name: 'Perfect Match', desc: 'Get all 8 right in Memory.', icon: '⭐', color: '#f59e0b' },
  { id: 'dominoes_first', name: 'First Throw', desc: 'Score points in Dominoes.', icon: '🎲', color: '#0d9488' },
  { id: 'dominoes_win', name: 'Dominoes Champ', desc: 'Win a Dominoes match.', icon: '🏆', color: '#16a34a' },
  { id: 'dominoes_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Dominoes.', icon: '⭐', color: '#f59e0b' },
  { id: 'fencing_first', name: 'First Throw', desc: 'Score points in Fencing.', icon: '🤺', color: '#0d9488' },
  { id: 'fencing_win', name: 'Fencing Champ', desc: 'Win a Fencing match.', icon: '🏆', color: '#16a34a' },
  { id: 'fencing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Fencing.', icon: '⭐', color: '#f59e0b' },
  { id: 'badminton_first', name: 'First Throw', desc: 'Score points in Badminton.', icon: '🏸', color: '#0d9488' },
  { id: 'badminton_win', name: 'Badminton Champ', desc: 'Win a Badminton match.', icon: '🏆', color: '#16a34a' },
  { id: 'badminton_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Badminton.', icon: '⭐', color: '#f59e0b' },
  { id: 'cricket_first', name: 'First Throw', desc: 'Score points in Cricket.', icon: '🏏', color: '#0d9488' },
  { id: 'cricket_win', name: 'Cricket Champ', desc: 'Win a Cricket match.', icon: '🏆', color: '#16a34a' },
  { id: 'cricket_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Cricket.', icon: '⭐', color: '#f59e0b' },
  { id: 'rugby_first', name: 'First Throw', desc: 'Score points in Rugby.', icon: '🏉', color: '#0d9488' },
  { id: 'rugby_win', name: 'Rugby Champ', desc: 'Win a Rugby match.', icon: '🏆', color: '#16a34a' },
  { id: 'rugby_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Rugby.', icon: '⭐', color: '#f59e0b' },
  { id: 'lacrosse_first', name: 'First Throw', desc: 'Score points in Lacrosse.', icon: '🥍', color: '#0d9488' },
  { id: 'lacrosse_win', name: 'Lacrosse Champ', desc: 'Win a Lacrosse match.', icon: '🏆', color: '#16a34a' },
  { id: 'lacrosse_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lacrosse.', icon: '⭐', color: '#f59e0b' },
  { id: 'tabletennis_first', name: 'First Throw', desc: 'Score points in Table Tennis.', icon: '🏓', color: '#0d9488' },
  { id: 'tabletennis_win', name: 'Table Tennis Champ', desc: 'Win a Table Tennis match.', icon: '🏆', color: '#16a34a' },
  { id: 'tabletennis_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Table Tennis.', icon: '⭐', color: '#f59e0b' },
  { id: 'pool_first', name: 'First Throw', desc: 'Score points in Pool.', icon: '🎱', color: '#0d9488' },
  { id: 'pool_win', name: 'Pool Champ', desc: 'Win a Pool match.', icon: '🏆', color: '#16a34a' },
  { id: 'pool_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pool.', icon: '⭐', color: '#f59e0b' },
  { id: 'horseriding_first', name: 'First Throw', desc: 'Score points in Horse Riding.', icon: '🐴', color: '#0d9488' },
  { id: 'horseriding_win', name: 'Horse Riding Champ', desc: 'Win a Horse Riding match.', icon: '🏆', color: '#16a34a' },
  { id: 'horseriding_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Horse Riding.', icon: '⭐', color: '#f59e0b' },
  { id: 'camping_first', name: 'First Throw', desc: 'Score points in Camping.', icon: '⛺', color: '#0d9488' },
  { id: 'camping_win', name: 'Camping Champ', desc: 'Win a Camping match.', icon: '🏆', color: '#16a34a' },
  { id: 'camping_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Camping.', icon: '⭐', color: '#f59e0b' },
  { id: 'picnic_first', name: 'First Throw', desc: 'Score points in Picnic.', icon: '🧺', color: '#0d9488' },
  { id: 'picnic_win', name: 'Picnic Champ', desc: 'Win a Picnic match.', icon: '🏆', color: '#16a34a' },
  { id: 'picnic_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Picnic.', icon: '⭐', color: '#f59e0b' },
  { id: 'zoo_first', name: 'First Match', desc: 'Get one right in Zoo.', icon: '🦁', color: '#0d9488' },
  { id: 'zoo_win', name: 'Zoo Champ', desc: 'Win a Zoo match.', icon: '🏆', color: '#16a34a' },
  { id: 'zoo_star', name: 'Perfect Match', desc: 'Get all 8 right in Zoo.', icon: '⭐', color: '#f59e0b' },
  { id: 'farm_first', name: 'First Match', desc: 'Get one right in Farm.', icon: '🚜', color: '#0d9488' },
  { id: 'farm_win', name: 'Farm Champ', desc: 'Win a Farm match.', icon: '🏆', color: '#16a34a' },
  { id: 'farm_star', name: 'Perfect Match', desc: 'Get all 8 right in Farm.', icon: '⭐', color: '#f59e0b' },
  { id: 'circus_first', name: 'First Throw', desc: 'Score points in Circus.', icon: '🎪', color: '#0d9488' },
  { id: 'circus_win', name: 'Circus Champ', desc: 'Win a Circus match.', icon: '🏆', color: '#16a34a' },
  { id: 'circus_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Circus.', icon: '⭐', color: '#f59e0b' },
  { id: 'puppetshow_first', name: 'First Match', desc: 'Get one right in Puppet Show.', icon: '🎭', color: '#0d9488' },
  { id: 'puppetshow_win', name: 'Puppet Show Champ', desc: 'Win a Puppet Show match.', icon: '🏆', color: '#16a34a' },
  { id: 'puppetshow_star', name: 'Perfect Match', desc: 'Get all 8 right in Puppet Show.', icon: '⭐', color: '#f59e0b' },
  { id: 'storytelling_first', name: 'First Throw', desc: 'Score points in Storytelling.', icon: '📖', color: '#0d9488' },
  { id: 'storytelling_win', name: 'Storytelling Champ', desc: 'Win a Storytelling match.', icon: '🏆', color: '#16a34a' },
  { id: 'storytelling_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Storytelling.', icon: '⭐', color: '#f59e0b' },
  { id: 'science_first', name: 'First Match', desc: 'Get one right in Science.', icon: '🔬', color: '#0d9488' },
  { id: 'science_win', name: 'Science Champ', desc: 'Win a Science match.', icon: '🏆', color: '#16a34a' },
  { id: 'science_star', name: 'Perfect Match', desc: 'Get all 8 right in Science.', icon: '⭐', color: '#f59e0b' },
  { id: 'robot_first', name: 'First Throw', desc: 'Score points in Robot.', icon: '🤖', color: '#0d9488' },
  { id: 'robot_win', name: 'Robot Champ', desc: 'Win a Robot match.', icon: '🏆', color: '#16a34a' },
  { id: 'robot_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Robot.', icon: '⭐', color: '#f59e0b' },
  { id: 'dinosaur_first', name: 'First Throw', desc: 'Score points in Dinosaur.', icon: '🦕', color: '#0d9488' },
  { id: 'dinosaur_win', name: 'Dinosaur Champ', desc: 'Win a Dinosaur match.', icon: '🏆', color: '#16a34a' },
  { id: 'dinosaur_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Dinosaur.', icon: '⭐', color: '#f59e0b' },
  { id: 'pirate_first', name: 'First Find', desc: 'Find one in Pirate.', icon: '🏴‍☠️', color: '#0d9488' },
  { id: 'pirate_win', name: 'Pirate Champ', desc: 'Win a Pirate match.', icon: '🏆', color: '#16a34a' },
  { id: 'pirate_star', name: 'Treasure Hunter', desc: 'Find 7 in one Pirate match.', icon: '⭐', color: '#f59e0b' },
  { id: 'knight_first', name: 'First Find', desc: 'Find one in Knight.', icon: '⚔️', color: '#0d9488' },
  { id: 'knight_win', name: 'Knight Champ', desc: 'Win a Knight match.', icon: '🏆', color: '#16a34a' },
  { id: 'knight_star', name: 'Treasure Hunter', desc: 'Find 7 in one Knight match.', icon: '⭐', color: '#f59e0b' },
  { id: 'ninja_first', name: 'First Throw', desc: 'Score points in Ninja.', icon: '🥷', color: '#0d9488' },
  { id: 'ninja_win', name: 'Ninja Champ', desc: 'Win a Ninja match.', icon: '🏆', color: '#16a34a' },
  { id: 'ninja_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ninja.', icon: '⭐', color: '#f59e0b' },
  { id: 'superhero_first', name: 'First Throw', desc: 'Score points in Superhero.', icon: '🦸', color: '#0d9488' },
  { id: 'superhero_win', name: 'Superhero Champ', desc: 'Win a Superhero match.', icon: '🏆', color: '#16a34a' },
  { id: 'superhero_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Superhero.', icon: '⭐', color: '#f59e0b' },
  { id: 'detective_first', name: 'First Find', desc: 'Find one in Detective.', icon: '🕵️', color: '#0d9488' },
  { id: 'detective_win', name: 'Detective Champ', desc: 'Win a Detective match.', icon: '🏆', color: '#16a34a' },
  { id: 'detective_star', name: 'Treasure Hunter', desc: 'Find 7 in one Detective match.', icon: '⭐', color: '#f59e0b' },
  { id: 'doctor_first', name: 'First Match', desc: 'Get one right in Doctor.', icon: '🩺', color: '#0d9488' },
  { id: 'doctor_win', name: 'Doctor Champ', desc: 'Win a Doctor match.', icon: '🏆', color: '#16a34a' },
  { id: 'doctor_star', name: 'Perfect Match', desc: 'Get all 8 right in Doctor.', icon: '⭐', color: '#f59e0b' },
  { id: 'vet_first', name: 'First Throw', desc: 'Score points in Vet.', icon: '🐾', color: '#0d9488' },
  { id: 'vet_win', name: 'Vet Champ', desc: 'Win a Vet match.', icon: '🏆', color: '#16a34a' },
  { id: 'vet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Vet.', icon: '⭐', color: '#f59e0b' },
  { id: 'teacher_first', name: 'First Match', desc: 'Get one right in Teacher.', icon: '👩‍🏫', color: '#0d9488' },
  { id: 'teacher_win', name: 'Teacher Champ', desc: 'Win a Teacher match.', icon: '🏆', color: '#16a34a' },
  { id: 'teacher_star', name: 'Perfect Match', desc: 'Get all 8 right in Teacher.', icon: '⭐', color: '#f59e0b' },
  { id: 'writer_first', name: 'First Throw', desc: 'Score points in Writer.', icon: '✍️', color: '#0d9488' },
  { id: 'writer_win', name: 'Writer Champ', desc: 'Win a Writer match.', icon: '🏆', color: '#16a34a' },
  { id: 'writer_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Writer.', icon: '⭐', color: '#f59e0b' },
  { id: 'photographer_first', name: 'First Throw', desc: 'Score points in Photographer.', icon: '📸', color: '#0d9488' },
  { id: 'photographer_win', name: 'Photographer Champ', desc: 'Win a Photographer match.', icon: '🏆', color: '#16a34a' },
  { id: 'photographer_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Photographer.', icon: '⭐', color: '#f59e0b' },
  { id: 'librarian_first', name: 'First Throw', desc: 'Score points in Librarian.', icon: '📚', color: '#0d9488' },
  { id: 'librarian_win', name: 'Librarian Champ', desc: 'Win a Librarian match.', icon: '🏆', color: '#16a34a' },
  { id: 'librarian_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Librarian.', icon: '⭐', color: '#f59e0b' },
  { id: 'postman_first', name: 'First Throw', desc: 'Score points in Postman.', icon: '📮', color: '#0d9488' },
  { id: 'postman_win', name: 'Postman Champ', desc: 'Win a Postman match.', icon: '🏆', color: '#16a34a' },
  { id: 'postman_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Postman.', icon: '⭐', color: '#f59e0b' },
  { id: 'mechanic_first', name: 'First Throw', desc: 'Score points in Mechanic.', icon: '🔧', color: '#0d9488' },
  { id: 'mechanic_win', name: 'Mechanic Champ', desc: 'Win a Mechanic match.', icon: '🏆', color: '#16a34a' },
  { id: 'mechanic_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mechanic.', icon: '⭐', color: '#f59e0b' },
  { id: 'hairdresser_first', name: 'First Throw', desc: 'Score points in Hairdresser.', icon: '💇', color: '#0d9488' },
  { id: 'hairdresser_win', name: 'Hairdresser Champ', desc: 'Win a Hairdresser match.', icon: '🏆', color: '#16a34a' },
  { id: 'hairdresser_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hairdresser.', icon: '⭐', color: '#f59e0b' },
  { id: 'fashion_first', name: 'First Throw', desc: 'Score points in Fashion.', icon: '👗', color: '#0d9488' },
  { id: 'fashion_win', name: 'Fashion Champ', desc: 'Win a Fashion match.', icon: '🏆', color: '#16a34a' },
  { id: 'fashion_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Fashion.', icon: '⭐', color: '#f59e0b' },
  { id: 'jeweller_first', name: 'First Throw', desc: 'Score points in Jeweller.', icon: '💎', color: '#0d9488' },
  { id: 'jeweller_win', name: 'Jeweller Champ', desc: 'Win a Jeweller match.', icon: '🏆', color: '#16a34a' },
  { id: 'jeweller_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Jeweller.', icon: '⭐', color: '#f59e0b' },
  { id: 'toymaker_first', name: 'First Catch', desc: 'Collect one in Toy Maker.', icon: '🧸', color: '#0d9488' },
  { id: 'toymaker_win', name: 'Toy Maker Champ', desc: 'Win a Toy Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'toymaker_star', name: 'Super Collector', desc: 'Collect all 10 in Toy Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'candymaker_first', name: 'First Catch', desc: 'Collect one in Candy Maker.', icon: '🍬', color: '#0d9488' },
  { id: 'candymaker_win', name: 'Candy Maker Champ', desc: 'Win a Candy Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'candymaker_star', name: 'Super Collector', desc: 'Collect all 10 in Candy Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'icecreammaker_first', name: 'First Throw', desc: 'Score points in Ice Cream Maker.', icon: '🍦', color: '#0d9488' },
  { id: 'icecreammaker_win', name: 'Ice Cream Maker Champ', desc: 'Win a Ice Cream Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'icecreammaker_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ice Cream Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'pizzamaker_first', name: 'First Throw', desc: 'Score points in Pizza Maker.', icon: '🍕', color: '#0d9488' },
  { id: 'pizzamaker_win', name: 'Pizza Maker Champ', desc: 'Win a Pizza Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'pizzamaker_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pizza Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'burgermaker_first', name: 'First Throw', desc: 'Score points in Burger Maker.', icon: '🍔', color: '#0d9488' },
  { id: 'burgermaker_win', name: 'Burger Maker Champ', desc: 'Win a Burger Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'burgermaker_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Burger Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'sushimaker_first', name: 'First Throw', desc: 'Score points in Sushi Maker.', icon: '🍣', color: '#0d9488' },
  { id: 'sushimaker_win', name: 'Sushi Maker Champ', desc: 'Win a Sushi Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'sushimaker_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sushi Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'juicemaker_first', name: 'First Throw', desc: 'Score points in Juice Maker.', icon: '🧃', color: '#0d9488' },
  { id: 'juicemaker_win', name: 'Juice Maker Champ', desc: 'Win a Juice Maker match.', icon: '🏆', color: '#16a34a' },
  { id: 'juicemaker_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Juice Maker.', icon: '⭐', color: '#f59e0b' },
  { id: 'popcorn_first', name: 'First Throw', desc: 'Score points in Popcorn.', icon: '🍿', color: '#0d9488' },
  { id: 'popcorn_win', name: 'Popcorn Champ', desc: 'Win a Popcorn match.', icon: '🏆', color: '#16a34a' },
  { id: 'popcorn_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Popcorn.', icon: '⭐', color: '#f59e0b' },
  { id: 'movie_first', name: 'First Throw', desc: 'Score points in Movie.', icon: '🎬', color: '#0d9488' },
  { id: 'movie_win', name: 'Movie Champ', desc: 'Win a Movie match.', icon: '🏆', color: '#16a34a' },
  { id: 'movie_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Movie.', icon: '⭐', color: '#f59e0b' },
  { id: 'comedian_first', name: 'First Throw', desc: 'Score points in Comedian.', icon: '😂', color: '#0d9488' },
  { id: 'comedian_win', name: 'Comedian Champ', desc: 'Win a Comedian match.', icon: '🏆', color: '#16a34a' },
  { id: 'comedian_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Comedian.', icon: '⭐', color: '#f59e0b' },
  { id: 'clown_first', name: 'First Throw', desc: 'Score points in Clown.', icon: '🤡', color: '#0d9488' },
  { id: 'clown_win', name: 'Clown Champ', desc: 'Win a Clown match.', icon: '🏆', color: '#16a34a' },
  { id: 'clown_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Clown.', icon: '⭐', color: '#f59e0b' },
  { id: 'juggler_first', name: 'First Throw', desc: 'Score points in Juggler.', icon: '🤹', color: '#0d9488' },
  { id: 'juggler_win', name: 'Juggler Champ', desc: 'Win a Juggler match.', icon: '🏆', color: '#16a34a' },
  { id: 'juggler_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Juggler.', icon: '⭐', color: '#f59e0b' },
  { id: 'strongman_first', name: 'First Throw', desc: 'Score points in Strongman.', icon: '💪', color: '#0d9488' },
  { id: 'strongman_win', name: 'Strongman Champ', desc: 'Win a Strongman match.', icon: '🏆', color: '#16a34a' },
  { id: 'strongman_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Strongman.', icon: '⭐', color: '#f59e0b' },
  { id: 'firefighter_first', name: 'First Throw', desc: 'Score points in Firefighter.', icon: '🚒', color: '#0d9488' },
  { id: 'firefighter_win', name: 'Firefighter Champ', desc: 'Win a Firefighter match.', icon: '🏆', color: '#16a34a' },
  { id: 'firefighter_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Firefighter.', icon: '⭐', color: '#f59e0b' },
  { id: 'lifeguard_first', name: 'First Throw', desc: 'Score points in Lifeguard.', icon: '🛟', color: '#0d9488' },
  { id: 'lifeguard_win', name: 'Lifeguard Champ', desc: 'Win a Lifeguard match.', icon: '🏆', color: '#16a34a' },
  { id: 'lifeguard_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lifeguard.', icon: '⭐', color: '#f59e0b' },
  { id: 'parkranger_first', name: 'First Catch', desc: 'Collect one in Park Ranger.', icon: '🌲', color: '#0d9488' },
  { id: 'parkranger_win', name: 'Park Ranger Champ', desc: 'Win a Park Ranger match.', icon: '🏆', color: '#16a34a' },
  { id: 'parkranger_star', name: 'Super Collector', desc: 'Collect all 10 in Park Ranger.', icon: '⭐', color: '#f59e0b' },
  { id: 'explorer_first', name: 'First Find', desc: 'Find one in Explorer.', icon: '🧭', color: '#0d9488' },
  { id: 'explorer_win', name: 'Explorer Champ', desc: 'Win a Explorer match.', icon: '🏆', color: '#16a34a' },
  { id: 'explorer_star', name: 'Treasure Hunter', desc: 'Find 7 in one Explorer match.', icon: '⭐', color: '#f59e0b' },
  { id: 'geologist_first', name: 'First Throw', desc: 'Score points in Geologist.', icon: '🪨', color: '#0d9488' },
  { id: 'geologist_win', name: 'Geologist Champ', desc: 'Win a Geologist match.', icon: '🏆', color: '#16a34a' },
  { id: 'geologist_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Geologist.', icon: '⭐', color: '#f59e0b' },
  { id: 'astronomer_first', name: 'First Throw', desc: 'Score points in Astronomer.', icon: '🔭', color: '#0d9488' },
  { id: 'astronomer_win', name: 'Astronomer Champ', desc: 'Win a Astronomer match.', icon: '🏆', color: '#16a34a' },
  { id: 'astronomer_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Astronomer.', icon: '⭐', color: '#f59e0b' },
  { id: 'biologist_first', name: 'First Throw', desc: 'Score points in Biologist.', icon: '🦠', color: '#0d9488' },
  { id: 'biologist_win', name: 'Biologist Champ', desc: 'Win a Biologist match.', icon: '🏆', color: '#16a34a' },
  { id: 'biologist_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Biologist.', icon: '⭐', color: '#f59e0b' },
  { id: 'chemist_first', name: 'First Throw', desc: 'Score points in Chemist.', icon: '🧪', color: '#0d9488' },
  { id: 'chemist_win', name: 'Chemist Champ', desc: 'Win a Chemist match.', icon: '🏆', color: '#16a34a' },
  { id: 'chemist_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Chemist.', icon: '⭐', color: '#f59e0b' },
  { id: 'inventor_first', name: 'First Throw', desc: 'Score points in Inventor.', icon: '⚙️', color: '#0d9488' },
  { id: 'inventor_win', name: 'Inventor Champ', desc: 'Win a Inventor match.', icon: '🏆', color: '#16a34a' },
  { id: 'inventor_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Inventor.', icon: '⭐', color: '#f59e0b' },
  { id: 'engineer_first', name: 'First Throw', desc: 'Score points in Engineer.', icon: '🔩', color: '#0d9488' },
  { id: 'engineer_win', name: 'Engineer Champ', desc: 'Win a Engineer match.', icon: '🏆', color: '#16a34a' },
  { id: 'engineer_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Engineer.', icon: '⭐', color: '#f59e0b' },
  { id: 'busdriver_first', name: 'First Catch', desc: 'Collect one in Bus Driver.', icon: '🚌', color: '#0d9488' },
  { id: 'busdriver_win', name: 'Bus Driver Champ', desc: 'Win a Bus Driver match.', icon: '🏆', color: '#16a34a' },
  { id: 'busdriver_star', name: 'Super Collector', desc: 'Collect all 10 in Bus Driver.', icon: '⭐', color: '#f59e0b' },
  { id: 'taxidriver_first', name: 'First Catch', desc: 'Collect one in Taxi Driver.', icon: '🚕', color: '#0d9488' },
  { id: 'taxidriver_win', name: 'Taxi Driver Champ', desc: 'Win a Taxi Driver match.', icon: '🏆', color: '#16a34a' },
  { id: 'taxidriver_star', name: 'Super Collector', desc: 'Collect all 10 in Taxi Driver.', icon: '⭐', color: '#f59e0b' },
  { id: 'snowman_first', name: 'First Catch', desc: 'Collect one in Snowman.', icon: '⛄', color: '#0d9488' },
  { id: 'snowman_win', name: 'Snowman Champ', desc: 'Win a Snowman match.', icon: '🏆', color: '#16a34a' },
  { id: 'snowman_star', name: 'Super Collector', desc: 'Collect all 10 in Snowman.', icon: '⭐', color: '#f59e0b' },
  { id: 'sandcastle_first', name: 'First Find', desc: 'Find one in Sandcastle.', icon: '🏖️', color: '#0d9488' },
  { id: 'sandcastle_win', name: 'Sandcastle Champ', desc: 'Win a Sandcastle match.', icon: '🏆', color: '#16a34a' },
  { id: 'sandcastle_star', name: 'Treasure Hunter', desc: 'Find 7 in one Sandcastle match.', icon: '⭐', color: '#f59e0b' },
  { id: 'kite_first', name: 'First Throw', desc: 'Score points in Kite.', icon: '🪁', color: '#0d9488' },
  { id: 'kite_win', name: 'Kite Champ', desc: 'Win a Kite match.', icon: '🏆', color: '#16a34a' },
  { id: 'kite_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Kite.', icon: '⭐', color: '#f59e0b' },
  { id: 'balloon_first', name: 'First Catch', desc: 'Collect one in Balloon.', icon: '🎈', color: '#0d9488' },
  { id: 'balloon_win', name: 'Balloon Champ', desc: 'Win a Balloon match.', icon: '🏆', color: '#16a34a' },
  { id: 'balloon_star', name: 'Super Collector', desc: 'Collect all 10 in Balloon.', icon: '⭐', color: '#f59e0b' },
  { id: 'bubble_first', name: 'First Catch', desc: 'Collect one in Bubble.', icon: '🫧', color: '#0d9488' },
  { id: 'bubble_win', name: 'Bubble Champ', desc: 'Win a Bubble match.', icon: '🏆', color: '#16a34a' },
  { id: 'bubble_star', name: 'Super Collector', desc: 'Collect all 10 in Bubble.', icon: '⭐', color: '#f59e0b' },
  { id: 'snowball_first', name: 'First Catch', desc: 'Collect one in Snowball.', icon: '❄️', color: '#0d9488' },
  { id: 'snowball_win', name: 'Snowball Champ', desc: 'Win a Snowball match.', icon: '🏆', color: '#16a34a' },
  { id: 'snowball_star', name: 'Super Collector', desc: 'Collect all 10 in Snowball.', icon: '⭐', color: '#f59e0b' },
  { id: 'snowcone_first', name: 'First Catch', desc: 'Collect one in Snow Cone.', icon: '🍧', color: '#0d9488' },
  { id: 'snowcone_win', name: 'Snow Cone Champ', desc: 'Win a Snow Cone match.', icon: '🏆', color: '#16a34a' },
  { id: 'snowcone_star', name: 'Super Collector', desc: 'Collect all 10 in Snow Cone.', icon: '⭐', color: '#f59e0b' },
  { id: 'lemonade_first', name: 'First Throw', desc: 'Score points in Lemonade.', icon: '🍋', color: '#0d9488' },
  { id: 'lemonade_win', name: 'Lemonade Champ', desc: 'Win a Lemonade match.', icon: '🏆', color: '#16a34a' },
  { id: 'lemonade_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lemonade.', icon: '⭐', color: '#f59e0b' },
  { id: 'donutshop_first', name: 'First Catch', desc: 'Collect one in Donut Shop.', icon: '🍩', color: '#0d9488' },
  { id: 'donutshop_win', name: 'Donut Shop Champ', desc: 'Win a Donut Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'donutshop_star', name: 'Super Collector', desc: 'Collect all 10 in Donut Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'chocolate_first', name: 'First Throw', desc: 'Score points in Chocolate.', icon: '🍫', color: '#0d9488' },
  { id: 'chocolate_win', name: 'Chocolate Champ', desc: 'Win a Chocolate match.', icon: '🏆', color: '#16a34a' },
  { id: 'chocolate_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Chocolate.', icon: '⭐', color: '#f59e0b' },
  { id: 'cakeshop_first', name: 'First Catch', desc: 'Collect one in Cake Shop.', icon: '🎂', color: '#0d9488' },
  { id: 'cakeshop_win', name: 'Cake Shop Champ', desc: 'Win a Cake Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'cakeshop_star', name: 'Super Collector', desc: 'Collect all 10 in Cake Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'bread_first', name: 'First Match', desc: 'Get one right in Bread.', icon: '🍞', color: '#0d9488' },
  { id: 'bread_win', name: 'Bread Champ', desc: 'Win a Bread match.', icon: '🏆', color: '#16a34a' },
  { id: 'bread_star', name: 'Perfect Match', desc: 'Get all 8 right in Bread.', icon: '⭐', color: '#f59e0b' },
  { id: 'noodleshop_first', name: 'First Catch', desc: 'Collect one in Noodle Shop.', icon: '🍜', color: '#0d9488' },
  { id: 'noodleshop_win', name: 'Noodle Shop Champ', desc: 'Win a Noodle Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'noodleshop_star', name: 'Super Collector', desc: 'Collect all 10 in Noodle Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'sandwichshop_first', name: 'First Catch', desc: 'Collect one in Sandwich Shop.', icon: '🥪', color: '#0d9488' },
  { id: 'sandwichshop_win', name: 'Sandwich Shop Champ', desc: 'Win a Sandwich Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'sandwichshop_star', name: 'Super Collector', desc: 'Collect all 10 in Sandwich Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'fruitshop_first', name: 'First Match', desc: 'Get one right in Fruit Shop.', icon: '🍎', color: '#0d9488' },
  { id: 'fruitshop_win', name: 'Fruit Shop Champ', desc: 'Win a Fruit Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'fruitshop_star', name: 'Perfect Match', desc: 'Get all 8 right in Fruit Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'flowershop_first', name: 'First Catch', desc: 'Collect one in Flower Shop.', icon: '🌸', color: '#0d9488' },
  { id: 'flowershop_win', name: 'Flower Shop Champ', desc: 'Win a Flower Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'flowershop_star', name: 'Super Collector', desc: 'Collect all 10 in Flower Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'petshop_first', name: 'First Match', desc: 'Get one right in Pet Shop.', icon: '🐶', color: '#0d9488' },
  { id: 'petshop_win', name: 'Pet Shop Champ', desc: 'Win a Pet Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'petshop_star', name: 'Perfect Match', desc: 'Get all 8 right in Pet Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'bookshop_first', name: 'First Match', desc: 'Get one right in Book Shop.', icon: '📖', color: '#0d9488' },
  { id: 'bookshop_win', name: 'Book Shop Champ', desc: 'Win a Book Shop match.', icon: '🏆', color: '#16a34a' },
  { id: 'bookshop_star', name: 'Perfect Match', desc: 'Get all 8 right in Book Shop.', icon: '⭐', color: '#f59e0b' },
  { id: 'guitar_first', name: 'First Throw', desc: 'Score points in Guitar.', icon: '🎸', color: '#0d9488' },
  { id: 'guitar_win', name: 'Guitar Champ', desc: 'Win a Guitar match.', icon: '🏆', color: '#16a34a' },
  { id: 'guitar_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Guitar.', icon: '⭐', color: '#f59e0b' },
  { id: 'piano_first', name: 'First Throw', desc: 'Score points in Piano.', icon: '🎹', color: '#0d9488' },
  { id: 'piano_win', name: 'Piano Champ', desc: 'Win a Piano match.', icon: '🏆', color: '#16a34a' },
  { id: 'piano_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Piano.', icon: '⭐', color: '#f59e0b' },
  { id: 'drums_first', name: 'First Throw', desc: 'Score points in Drums.', icon: '🥁', color: '#0d9488' },
  { id: 'drums_win', name: 'Drums Champ', desc: 'Win a Drums match.', icon: '🏆', color: '#16a34a' },
  { id: 'drums_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Drums.', icon: '⭐', color: '#f59e0b' },
  { id: 'violin_first', name: 'First Throw', desc: 'Score points in Violin.', icon: '🎻', color: '#0d9488' },
  { id: 'violin_win', name: 'Violin Champ', desc: 'Win a Violin match.', icon: '🏆', color: '#16a34a' },
  { id: 'violin_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Violin.', icon: '⭐', color: '#f59e0b' },
  { id: 'trumpet_first', name: 'First Match', desc: 'Get one right in Trumpet.', icon: '🎺', color: '#0d9488' },
  { id: 'trumpet_win', name: 'Trumpet Champ', desc: 'Win a Trumpet match.', icon: '🏆', color: '#16a34a' },
  { id: 'trumpet_star', name: 'Perfect Match', desc: 'Get all 8 right in Trumpet.', icon: '⭐', color: '#f59e0b' },
  { id: 'flute_first', name: 'First Throw', desc: 'Score points in Flute.', icon: '🪈', color: '#0d9488' },
  { id: 'flute_win', name: 'Flute Champ', desc: 'Win a Flute match.', icon: '🏆', color: '#16a34a' },
  { id: 'flute_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Flute.', icon: '⭐', color: '#f59e0b' },
  { id: 'harp_first', name: 'First Throw', desc: 'Score points in Harp.', icon: '🎼', color: '#0d9488' },
  { id: 'harp_win', name: 'Harp Champ', desc: 'Win a Harp match.', icon: '🏆', color: '#16a34a' },
  { id: 'harp_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Harp.', icon: '⭐', color: '#f59e0b' },
  { id: 'karaoke_first', name: 'First Throw', desc: 'Score points in Karaoke.', icon: '🎙️', color: '#0d9488' },
  { id: 'karaoke_win', name: 'Karaoke Champ', desc: 'Win a Karaoke match.', icon: '🏆', color: '#16a34a' },
  { id: 'karaoke_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Karaoke.', icon: '⭐', color: '#f59e0b' },
  { id: 'disco_first', name: 'First Throw', desc: 'Score points in Disco.', icon: '🪩', color: '#0d9488' },
  { id: 'disco_win', name: 'Disco Champ', desc: 'Win a Disco match.', icon: '🏆', color: '#16a34a' },
  { id: 'disco_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Disco.', icon: '⭐', color: '#f59e0b' },
  { id: 'party_first', name: 'First Match', desc: 'Get one right in Party.', icon: '🎉', color: '#0d9488' },
  { id: 'party_win', name: 'Party Champ', desc: 'Win a Party match.', icon: '🏆', color: '#16a34a' },
  { id: 'party_star', name: 'Perfect Match', desc: 'Get all 8 right in Party.', icon: '⭐', color: '#f59e0b' },
  { id: 'birthday_first', name: 'First Catch', desc: 'Collect one in Birthday.', icon: '🎁', color: '#0d9488' },
  { id: 'birthday_win', name: 'Birthday Champ', desc: 'Win a Birthday match.', icon: '🏆', color: '#16a34a' },
  { id: 'birthday_star', name: 'Super Collector', desc: 'Collect all 10 in Birthday.', icon: '⭐', color: '#f59e0b' },
  { id: 'christmas_first', name: 'First Catch', desc: 'Collect one in Christmas.', icon: '🎄', color: '#0d9488' },
  { id: 'christmas_win', name: 'Christmas Champ', desc: 'Win a Christmas match.', icon: '🏆', color: '#16a34a' },
  { id: 'christmas_star', name: 'Super Collector', desc: 'Collect all 10 in Christmas.', icon: '⭐', color: '#f59e0b' },
  { id: 'halloween_first', name: 'First Catch', desc: 'Collect one in Halloween.', icon: '🎃', color: '#0d9488' },
  { id: 'halloween_win', name: 'Halloween Champ', desc: 'Win a Halloween match.', icon: '🏆', color: '#16a34a' },
  { id: 'halloween_star', name: 'Super Collector', desc: 'Collect all 10 in Halloween.', icon: '⭐', color: '#f59e0b' },
  { id: 'easter_first', name: 'First Catch', desc: 'Collect one in Easter.', icon: '🐰', color: '#0d9488' },
  { id: 'easter_win', name: 'Easter Champ', desc: 'Win a Easter match.', icon: '🏆', color: '#16a34a' },
  { id: 'easter_star', name: 'Super Collector', desc: 'Collect all 10 in Easter.', icon: '⭐', color: '#f59e0b' },
  { id: 'newyear_first', name: 'First Throw', desc: 'Score points in New Year.', icon: '🎆', color: '#0d9488' },
  { id: 'newyear_win', name: 'New Year Champ', desc: 'Win a New Year match.', icon: '🏆', color: '#16a34a' },
  { id: 'newyear_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in New Year.', icon: '⭐', color: '#f59e0b' },
  { id: 'carnival_first', name: 'First Match', desc: 'Get one right in Carnival.', icon: '🎡', color: '#0d9488' },
  { id: 'carnival_win', name: 'Carnival Champ', desc: 'Win a Carnival match.', icon: '🏆', color: '#16a34a' },
  { id: 'carnival_star', name: 'Perfect Match', desc: 'Get all 8 right in Carnival.', icon: '⭐', color: '#f59e0b' },
  { id: 'rollercoaster_first', name: 'First Throw', desc: 'Score points in Roller Coaster.', icon: '🎢', color: '#0d9488' },
  { id: 'rollercoaster_win', name: 'Roller Coaster Champ', desc: 'Win a Roller Coaster match.', icon: '🏆', color: '#16a34a' },
  { id: 'rollercoaster_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Roller Coaster.', icon: '⭐', color: '#f59e0b' },
  { id: 'merrygoround_first', name: 'First Throw', desc: 'Score points in Merry-Go-Round.', icon: '🎠', color: '#0d9488' },
  { id: 'merrygoround_win', name: 'Merry-Go-Round Champ', desc: 'Win a Merry-Go-Round match.', icon: '🏆', color: '#16a34a' },
  { id: 'merrygoround_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Merry-Go-Round.', icon: '⭐', color: '#f59e0b' },
  { id: 'bumpercars_first', name: 'First Match', desc: 'Get one right in Bumper Cars.', icon: '🚙', color: '#0d9488' },
  { id: 'bumpercars_win', name: 'Bumper Cars Champ', desc: 'Win a Bumper Cars match.', icon: '🏆', color: '#16a34a' },
  { id: 'bumpercars_star', name: 'Perfect Match', desc: 'Get all 8 right in Bumper Cars.', icon: '⭐', color: '#f59e0b' },
  { id: 'hauntedhouse_first', name: 'First Find', desc: 'Find one in Haunted House.', icon: '👻', color: '#0d9488' },
  { id: 'hauntedhouse_win', name: 'Haunted House Champ', desc: 'Win a Haunted House match.', icon: '🏆', color: '#16a34a' },
  { id: 'hauntedhouse_star', name: 'Treasure Hunter', desc: 'Find 7 in one Haunted House match.', icon: '⭐', color: '#f59e0b' },
  { id: 'escaperoom_first', name: 'First Throw', desc: 'Score points in Escape Room.', icon: '🔐', color: '#0d9488' },
  { id: 'escaperoom_win', name: 'Escape Room Champ', desc: 'Win a Escape Room match.', icon: '🏆', color: '#16a34a' },
  { id: 'escaperoom_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Escape Room.', icon: '⭐', color: '#f59e0b' },
  { id: 'lasertag_first', name: 'First Throw', desc: 'Score points in Laser Tag.', icon: '🔫', color: '#0d9488' },
  { id: 'lasertag_win', name: 'Laser Tag Champ', desc: 'Win a Laser Tag match.', icon: '🏆', color: '#16a34a' },
  { id: 'lasertag_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Laser Tag.', icon: '⭐', color: '#f59e0b' },
  { id: 'waterfight_first', name: 'First Throw', desc: 'Score points in Water Fight.', icon: '💦', color: '#0d9488' },
  { id: 'waterfight_win', name: 'Water Fight Champ', desc: 'Win a Water Fight match.', icon: '🏆', color: '#16a34a' },
  { id: 'waterfight_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Water Fight.', icon: '⭐', color: '#f59e0b' },
  { id: 'trampoline_first', name: 'First Throw', desc: 'Score points in Trampoline.', icon: '🤸‍♀️', color: '#0d9488' },
  { id: 'trampoline_win', name: 'Trampoline Champ', desc: 'Win a Trampoline match.', icon: '🏆', color: '#16a34a' },
  { id: 'trampoline_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Trampoline.', icon: '⭐', color: '#f59e0b' },
  { id: 'playground_first', name: 'First Catch', desc: 'Collect one in Playground.', icon: '🛝', color: '#0d9488' },
  { id: 'playground_win', name: 'Playground Champ', desc: 'Win a Playground match.', icon: '🏆', color: '#16a34a' },
  { id: 'playground_star', name: 'Super Collector', desc: 'Collect all 10 in Playground.', icon: '⭐', color: '#f59e0b' },
  { id: 'sandbox_first', name: 'First Throw', desc: 'Score points in Sandbox.', icon: '🏜️', color: '#0d9488' },
  { id: 'sandbox_win', name: 'Sandbox Champ', desc: 'Win a Sandbox match.', icon: '🏆', color: '#16a34a' },
  { id: 'sandbox_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sandbox.', icon: '⭐', color: '#f59e0b' },
  { id: 'swing_first', name: 'First Throw', desc: 'Score points in Swing.', icon: '🌳', color: '#0d9488' },
  { id: 'swing_win', name: 'Swing Champ', desc: 'Win a Swing match.', icon: '🏆', color: '#16a34a' },
  { id: 'swing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Swing.', icon: '⭐', color: '#f59e0b' },
  { id: 'seesaw_first', name: 'First Throw', desc: 'Score points in Seesaw.', icon: '⚖️', color: '#0d9488' },
  { id: 'seesaw_win', name: 'Seesaw Champ', desc: 'Win a Seesaw match.', icon: '🏆', color: '#16a34a' },
  { id: 'seesaw_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Seesaw.', icon: '⭐', color: '#f59e0b' },
  { id: 'tugofwar_first', name: 'First Throw', desc: 'Score points in Tug of War.', icon: '🪢', color: '#0d9488' },
  { id: 'tugofwar_win', name: 'Tug of War Champ', desc: 'Win a Tug of War match.', icon: '🏆', color: '#16a34a' },
  { id: 'tugofwar_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tug of War.', icon: '⭐', color: '#f59e0b' },
  { id: 'hopscotch_first', name: 'First Throw', desc: 'Score points in Hopscotch.', icon: '🔢', color: '#0d9488' },
  { id: 'hopscotch_win', name: 'Hopscotch Champ', desc: 'Win a Hopscotch match.', icon: '🏆', color: '#16a34a' },
  { id: 'hopscotch_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hopscotch.', icon: '⭐', color: '#f59e0b' },
  { id: 'hulahoop_first', name: 'First Throw', desc: 'Score points in Hula Hoop.', icon: '⭕', color: '#0d9488' },
  { id: 'hulahoop_win', name: 'Hula Hoop Champ', desc: 'Win a Hula Hoop match.', icon: '🏆', color: '#16a34a' },
  { id: 'hulahoop_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hula Hoop.', icon: '⭐', color: '#f59e0b' },
  { id: 'yoyo_first', name: 'First Throw', desc: 'Score points in Yo-Yo.', icon: '🪀', color: '#0d9488' },
  { id: 'yoyo_win', name: 'Yo-Yo Champ', desc: 'Win a Yo-Yo match.', icon: '🏆', color: '#16a34a' },
  { id: 'yoyo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Yo-Yo.', icon: '⭐', color: '#f59e0b' },
  { id: 'butterfly_first', name: 'First Catch', desc: 'Collect one in Butterfly.', icon: '🦋', color: '#0d9488' },
  { id: 'butterfly_win', name: 'Butterfly Champ', desc: 'Win a Butterfly match.', icon: '🏆', color: '#16a34a' },
  { id: 'butterfly_star', name: 'Super Collector', desc: 'Collect all 10 in Butterfly.', icon: '⭐', color: '#f59e0b' },
  { id: 'ladybug_first', name: 'First Throw', desc: 'Score points in Ladybug.', icon: '🐞', color: '#0d9488' },
  { id: 'ladybug_win', name: 'Ladybug Champ', desc: 'Win a Ladybug match.', icon: '🏆', color: '#16a34a' },
  { id: 'ladybug_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ladybug.', icon: '⭐', color: '#f59e0b' },
  { id: 'bee_first', name: 'First Catch', desc: 'Collect one in Bee.', icon: '🐝', color: '#0d9488' },
  { id: 'bee_win', name: 'Bee Champ', desc: 'Win a Bee match.', icon: '🏆', color: '#16a34a' },
  { id: 'bee_star', name: 'Super Collector', desc: 'Collect all 10 in Bee.', icon: '⭐', color: '#f59e0b' },
  { id: 'spider_first', name: 'First Throw', desc: 'Score points in Spider.', icon: '🕷️', color: '#0d9488' },
  { id: 'spider_win', name: 'Spider Champ', desc: 'Win a Spider match.', icon: '🏆', color: '#16a34a' },
  { id: 'spider_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Spider.', icon: '⭐', color: '#f59e0b' },
  { id: 'snake_first', name: 'First Throw', desc: 'Score points in Snake.', icon: '🐍', color: '#0d9488' },
  { id: 'snake_win', name: 'Snake Champ', desc: 'Win a Snake match.', icon: '🏆', color: '#16a34a' },
  { id: 'snake_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Snake.', icon: '⭐', color: '#f59e0b' },
  { id: 'frog_first', name: 'First Throw', desc: 'Score points in Frog.', icon: '🐸', color: '#0d9488' },
  { id: 'frog_win', name: 'Frog Champ', desc: 'Win a Frog match.', icon: '🏆', color: '#16a34a' },
  { id: 'frog_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Frog.', icon: '⭐', color: '#f59e0b' },
  { id: 'turtle_first', name: 'First Throw', desc: 'Score points in Turtle.', icon: '🐢', color: '#0d9488' },
  { id: 'turtle_win', name: 'Turtle Champ', desc: 'Win a Turtle match.', icon: '🏆', color: '#16a34a' },
  { id: 'turtle_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Turtle.', icon: '⭐', color: '#f59e0b' },
  { id: 'hamster_first', name: 'First Throw', desc: 'Score points in Hamster.', icon: '🐹', color: '#0d9488' },
  { id: 'hamster_win', name: 'Hamster Champ', desc: 'Win a Hamster match.', icon: '🏆', color: '#16a34a' },
  { id: 'hamster_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hamster.', icon: '⭐', color: '#f59e0b' },
  { id: 'parrot_first', name: 'First Throw', desc: 'Score points in Parrot.', icon: '🦜', color: '#0d9488' },
  { id: 'parrot_win', name: 'Parrot Champ', desc: 'Win a Parrot match.', icon: '🏆', color: '#16a34a' },
  { id: 'parrot_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Parrot.', icon: '⭐', color: '#f59e0b' },
  { id: 'owl_first', name: 'First Throw', desc: 'Score points in Owl.', icon: '🦉', color: '#0d9488' },
  { id: 'owl_win', name: 'Owl Champ', desc: 'Win a Owl match.', icon: '🏆', color: '#16a34a' },
  { id: 'owl_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Owl.', icon: '⭐', color: '#f59e0b' },
  { id: 'eagle_first', name: 'First Throw', desc: 'Score points in Eagle.', icon: '🦅', color: '#0d9488' },
  { id: 'eagle_win', name: 'Eagle Champ', desc: 'Win a Eagle match.', icon: '🏆', color: '#16a34a' },
  { id: 'eagle_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Eagle.', icon: '⭐', color: '#f59e0b' },
  { id: 'penguin_first', name: 'First Throw', desc: 'Score points in Penguin.', icon: '🐧', color: '#0d9488' },
  { id: 'penguin_win', name: 'Penguin Champ', desc: 'Win a Penguin match.', icon: '🏆', color: '#16a34a' },
  { id: 'penguin_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Penguin.', icon: '⭐', color: '#f59e0b' },
  { id: 'polarbear_first', name: 'First Throw', desc: 'Score points in Polar Bear.', icon: '🐻‍❄️', color: '#0d9488' },
  { id: 'polarbear_win', name: 'Polar Bear Champ', desc: 'Win a Polar Bear match.', icon: '🏆', color: '#16a34a' },
  { id: 'polarbear_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Polar Bear.', icon: '⭐', color: '#f59e0b' },
  { id: 'panda_first', name: 'First Throw', desc: 'Score points in Panda.', icon: '🐼', color: '#0d9488' },
  { id: 'panda_win', name: 'Panda Champ', desc: 'Win a Panda match.', icon: '🏆', color: '#16a34a' },
  { id: 'panda_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Panda.', icon: '⭐', color: '#f59e0b' },
  { id: 'koala_first', name: 'First Throw', desc: 'Score points in Koala.', icon: '🐨', color: '#0d9488' },
  { id: 'koala_win', name: 'Koala Champ', desc: 'Win a Koala match.', icon: '🏆', color: '#16a34a' },
  { id: 'koala_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Koala.', icon: '⭐', color: '#f59e0b' },
  { id: 'monkey_first', name: 'First Throw', desc: 'Score points in Monkey.', icon: '🐒', color: '#0d9488' },
  { id: 'monkey_win', name: 'Monkey Champ', desc: 'Win a Monkey match.', icon: '🏆', color: '#16a34a' },
  { id: 'monkey_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Monkey.', icon: '⭐', color: '#f59e0b' },
  { id: 'elephant_first', name: 'First Throw', desc: 'Score points in Elephant.', icon: '🐘', color: '#0d9488' },
  { id: 'elephant_win', name: 'Elephant Champ', desc: 'Win a Elephant match.', icon: '🏆', color: '#16a34a' },
  { id: 'elephant_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Elephant.', icon: '⭐', color: '#f59e0b' },
  { id: 'giraffe_first', name: 'First Throw', desc: 'Score points in Giraffe.', icon: '🦒', color: '#0d9488' },
  { id: 'giraffe_win', name: 'Giraffe Champ', desc: 'Win a Giraffe match.', icon: '🏆', color: '#16a34a' },
  { id: 'giraffe_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Giraffe.', icon: '⭐', color: '#f59e0b' },
  { id: 'tiger_first', name: 'First Throw', desc: 'Score points in Tiger.', icon: '🐯', color: '#0d9488' },
  { id: 'tiger_win', name: 'Tiger Champ', desc: 'Win a Tiger match.', icon: '🏆', color: '#16a34a' },
  { id: 'tiger_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tiger.', icon: '⭐', color: '#f59e0b' },
  { id: 'zebra_first', name: 'First Throw', desc: 'Score points in Zebra.', icon: '🦓', color: '#0d9488' },
  { id: 'zebra_win', name: 'Zebra Champ', desc: 'Win a Zebra match.', icon: '🏆', color: '#16a34a' },
  { id: 'zebra_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Zebra.', icon: '⭐', color: '#f59e0b' },
  { id: 'hippo_first', name: 'First Throw', desc: 'Score points in Hippo.', icon: '🦛', color: '#0d9488' },
  { id: 'hippo_win', name: 'Hippo Champ', desc: 'Win a Hippo match.', icon: '🏆', color: '#16a34a' },
  { id: 'hippo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hippo.', icon: '⭐', color: '#f59e0b' },
  { id: 'rhino_first', name: 'First Throw', desc: 'Score points in Rhino.', icon: '🦏', color: '#0d9488' },
  { id: 'rhino_win', name: 'Rhino Champ', desc: 'Win a Rhino match.', icon: '🏆', color: '#16a34a' },
  { id: 'rhino_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Rhino.', icon: '⭐', color: '#f59e0b' },
  { id: 'crocodile_first', name: 'First Throw', desc: 'Score points in Crocodile.', icon: '🐊', color: '#0d9488' },
  { id: 'crocodile_win', name: 'Crocodile Champ', desc: 'Win a Crocodile match.', icon: '🏆', color: '#16a34a' },
  { id: 'crocodile_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Crocodile.', icon: '⭐', color: '#f59e0b' },
  { id: 'shark_first', name: 'First Throw', desc: 'Score points in Shark.', icon: '🦈', color: '#0d9488' },
  { id: 'shark_win', name: 'Shark Champ', desc: 'Win a Shark match.', icon: '🏆', color: '#16a34a' },
  { id: 'shark_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shark.', icon: '⭐', color: '#f59e0b' },
  { id: 'whale_first', name: 'First Throw', desc: 'Score points in Whale.', icon: '🐳', color: '#0d9488' },
  { id: 'whale_win', name: 'Whale Champ', desc: 'Win a Whale match.', icon: '🏆', color: '#16a34a' },
  { id: 'whale_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Whale.', icon: '⭐', color: '#f59e0b' },
  { id: 'dolphin_first', name: 'First Throw', desc: 'Score points in Dolphin.', icon: '🐬', color: '#0d9488' },
  { id: 'dolphin_win', name: 'Dolphin Champ', desc: 'Win a Dolphin match.', icon: '🏆', color: '#16a34a' },
  { id: 'dolphin_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Dolphin.', icon: '⭐', color: '#f59e0b' },
  { id: 'octopus_first', name: 'First Throw', desc: 'Score points in Octopus.', icon: '🐙', color: '#0d9488' },
  { id: 'octopus_win', name: 'Octopus Champ', desc: 'Win a Octopus match.', icon: '🏆', color: '#16a34a' },
  { id: 'octopus_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Octopus.', icon: '⭐', color: '#f59e0b' },
  { id: 'crab_first', name: 'First Throw', desc: 'Score points in Crab.', icon: '🦀', color: '#0d9488' },
  { id: 'crab_win', name: 'Crab Champ', desc: 'Win a Crab match.', icon: '🏆', color: '#16a34a' },
  { id: 'crab_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Crab.', icon: '⭐', color: '#f59e0b' },
  { id: 'starfish_first', name: 'First Match', desc: 'Get one right in Starfish.', icon: '⭐', color: '#0d9488' },
  { id: 'starfish_win', name: 'Starfish Champ', desc: 'Win a Starfish match.', icon: '🏆', color: '#16a34a' },
  { id: 'starfish_star', name: 'Perfect Match', desc: 'Get all 8 right in Starfish.', icon: '⭐', color: '#f59e0b' },
  { id: 'jellyfish_first', name: 'First Match', desc: 'Get one right in Jellyfish.', icon: '🪼', color: '#0d9488' },
  { id: 'jellyfish_win', name: 'Jellyfish Champ', desc: 'Win a Jellyfish match.', icon: '🏆', color: '#16a34a' },
  { id: 'jellyfish_star', name: 'Perfect Match', desc: 'Get all 8 right in Jellyfish.', icon: '⭐', color: '#f59e0b' },
  { id: 'coral_first', name: 'First Throw', desc: 'Score points in Coral.', icon: '🪸', color: '#0d9488' },
  { id: 'coral_win', name: 'Coral Champ', desc: 'Win a Coral match.', icon: '🏆', color: '#16a34a' },
  { id: 'coral_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Coral.', icon: '⭐', color: '#f59e0b' },
  { id: 'shell_first', name: 'First Throw', desc: 'Score points in Shell.', icon: '🐚', color: '#0d9488' },
  { id: 'shell_win', name: 'Shell Champ', desc: 'Win a Shell match.', icon: '🏆', color: '#16a34a' },
  { id: 'shell_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shell.', icon: '⭐', color: '#f59e0b' },
  { id: 'mermaid_first', name: 'First Throw', desc: 'Score points in Mermaid.', icon: '🧜‍♀️', color: '#0d9488' },
  { id: 'mermaid_win', name: 'Mermaid Champ', desc: 'Win a Mermaid match.', icon: '🏆', color: '#16a34a' },
  { id: 'mermaid_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mermaid.', icon: '⭐', color: '#f59e0b' },
  { id: 'unicorn_first', name: 'First Throw', desc: 'Score points in Unicorn.', icon: '🦄', color: '#0d9488' },
  { id: 'unicorn_win', name: 'Unicorn Champ', desc: 'Win a Unicorn match.', icon: '🏆', color: '#16a34a' },
  { id: 'unicorn_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Unicorn.', icon: '⭐', color: '#f59e0b' },
  { id: 'dragon_first', name: 'First Find', desc: 'Find one in Dragon.', icon: '🐉', color: '#0d9488' },
  { id: 'dragon_win', name: 'Dragon Champ', desc: 'Win a Dragon match.', icon: '🏆', color: '#16a34a' },
  { id: 'dragon_star', name: 'Treasure Hunter', desc: 'Find 7 in one Dragon match.', icon: '⭐', color: '#f59e0b' },
  { id: 'phoenix_first', name: 'First Throw', desc: 'Score points in Phoenix.', icon: '🔥', color: '#0d9488' },
  { id: 'phoenix_win', name: 'Phoenix Champ', desc: 'Win a Phoenix match.', icon: '🏆', color: '#16a34a' },
  { id: 'phoenix_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Phoenix.', icon: '⭐', color: '#f59e0b' },
  { id: 'wizard_first', name: 'First Find', desc: 'Find one in Wizard.', icon: '🧙', color: '#0d9488' },
  { id: 'wizard_win', name: 'Wizard Champ', desc: 'Win a Wizard match.', icon: '🏆', color: '#16a34a' },
  { id: 'wizard_star', name: 'Treasure Hunter', desc: 'Find 7 in one Wizard match.', icon: '⭐', color: '#f59e0b' },
  { id: 'witch_first', name: 'First Throw', desc: 'Score points in Witch.', icon: '🧙‍♀️', color: '#0d9488' },
  { id: 'witch_win', name: 'Witch Champ', desc: 'Win a Witch match.', icon: '🏆', color: '#16a34a' },
  { id: 'witch_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Witch.', icon: '⭐', color: '#f59e0b' },
  { id: 'vampire_first', name: 'First Throw', desc: 'Score points in Vampire.', icon: '🧛', color: '#0d9488' },
  { id: 'vampire_win', name: 'Vampire Champ', desc: 'Win a Vampire match.', icon: '🏆', color: '#16a34a' },
  { id: 'vampire_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Vampire.', icon: '⭐', color: '#f59e0b' },
  { id: 'zombie_first', name: 'First Throw', desc: 'Score points in Zombie.', icon: '🧟', color: '#0d9488' },
  { id: 'zombie_win', name: 'Zombie Champ', desc: 'Win a Zombie match.', icon: '🏆', color: '#16a34a' },
  { id: 'zombie_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Zombie.', icon: '⭐', color: '#f59e0b' },
  { id: 'werewolf_first', name: 'First Throw', desc: 'Score points in Werewolf.', icon: '🐺', color: '#0d9488' },
  { id: 'werewolf_win', name: 'Werewolf Champ', desc: 'Win a Werewolf match.', icon: '🏆', color: '#16a34a' },
  { id: 'werewolf_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Werewolf.', icon: '⭐', color: '#f59e0b' },
  { id: 'skeleton_first', name: 'First Throw', desc: 'Score points in Skeleton.', icon: '💀', color: '#0d9488' },
  { id: 'skeleton_win', name: 'Skeleton Champ', desc: 'Win a Skeleton match.', icon: '🏆', color: '#16a34a' },
  { id: 'skeleton_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Skeleton.', icon: '⭐', color: '#f59e0b' },
  { id: 'frankenstein_first', name: 'First Throw', desc: 'Score points in Frankenstein.', icon: '🧟‍♂️', color: '#0d9488' },
  { id: 'frankenstein_win', name: 'Frankenstein Champ', desc: 'Win a Frankenstein match.', icon: '🏆', color: '#16a34a' },
  { id: 'frankenstein_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Frankenstein.', icon: '⭐', color: '#f59e0b' },
  { id: 'ufo_first', name: 'First Throw', desc: 'Score points in UFO.', icon: '🛸', color: '#0d9488' },
  { id: 'ufo_win', name: 'UFO Champ', desc: 'Win a UFO match.', icon: '🏆', color: '#16a34a' },
  { id: 'ufo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in UFO.', icon: '⭐', color: '#f59e0b' },
  { id: 'moon_first', name: 'First Catch', desc: 'Collect one in Moon.', icon: '🌙', color: '#0d9488' },
  { id: 'moon_win', name: 'Moon Champ', desc: 'Win a Moon match.', icon: '🏆', color: '#16a34a' },
  { id: 'moon_star', name: 'Super Collector', desc: 'Collect all 10 in Moon.', icon: '⭐', color: '#f59e0b' },
  { id: 'sun_first', name: 'First Catch', desc: 'Collect one in Sun.', icon: '☀️', color: '#0d9488' },
  { id: 'sun_win', name: 'Sun Champ', desc: 'Win a Sun match.', icon: '🏆', color: '#16a34a' },
  { id: 'sun_star', name: 'Super Collector', desc: 'Collect all 10 in Sun.', icon: '⭐', color: '#f59e0b' },
  { id: 'cloud_first', name: 'First Throw', desc: 'Score points in Cloud.', icon: '☁️', color: '#0d9488' },
  { id: 'cloud_win', name: 'Cloud Champ', desc: 'Win a Cloud match.', icon: '🏆', color: '#16a34a' },
  { id: 'cloud_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Cloud.', icon: '⭐', color: '#f59e0b' },
  { id: 'rain_first', name: 'First Catch', desc: 'Collect one in Rain.', icon: '🌧️', color: '#0d9488' },
  { id: 'rain_win', name: 'Rain Champ', desc: 'Win a Rain match.', icon: '🏆', color: '#16a34a' },
  { id: 'rain_star', name: 'Super Collector', desc: 'Collect all 10 in Rain.', icon: '⭐', color: '#f59e0b' },
  { id: 'rainbow_first', name: 'First Catch', desc: 'Collect one in Rainbow.', icon: '🌈', color: '#0d9488' },
  { id: 'rainbow_win', name: 'Rainbow Champ', desc: 'Win a Rainbow match.', icon: '🏆', color: '#16a34a' },
  { id: 'rainbow_star', name: 'Super Collector', desc: 'Collect all 10 in Rainbow.', icon: '⭐', color: '#f59e0b' },
  { id: 'lightning_first', name: 'First Throw', desc: 'Score points in Lightning.', icon: '⚡', color: '#0d9488' },
  { id: 'lightning_win', name: 'Lightning Champ', desc: 'Win a Lightning match.', icon: '🏆', color: '#16a34a' },
  { id: 'lightning_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lightning.', icon: '⭐', color: '#f59e0b' },
  { id: 'thunder_first', name: 'First Throw', desc: 'Score points in Thunder.', icon: '⛈️', color: '#0d9488' },
  { id: 'thunder_win', name: 'Thunder Champ', desc: 'Win a Thunder match.', icon: '🏆', color: '#16a34a' },
  { id: 'thunder_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Thunder.', icon: '⭐', color: '#f59e0b' },
  { id: 'wind_first', name: 'First Throw', desc: 'Score points in Wind.', icon: '🌬️', color: '#0d9488' },
  { id: 'wind_win', name: 'Wind Champ', desc: 'Win a Wind match.', icon: '🏆', color: '#16a34a' },
  { id: 'wind_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Wind.', icon: '⭐', color: '#f59e0b' },
  { id: 'tornado_first', name: 'First Throw', desc: 'Score points in Tornado.', icon: '🌪️', color: '#0d9488' },
  { id: 'tornado_win', name: 'Tornado Champ', desc: 'Win a Tornado match.', icon: '🏆', color: '#16a34a' },
  { id: 'tornado_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tornado.', icon: '⭐', color: '#f59e0b' },
  { id: 'volcano_first', name: 'First Find', desc: 'Find one in Volcano.', icon: '🌋', color: '#0d9488' },
  { id: 'volcano_win', name: 'Volcano Champ', desc: 'Win a Volcano match.', icon: '🏆', color: '#16a34a' },
  { id: 'volcano_star', name: 'Treasure Hunter', desc: 'Find 7 in one Volcano match.', icon: '⭐', color: '#f59e0b' },
  { id: 'mountain_first', name: 'First Catch', desc: 'Collect one in Mountain.', icon: '⛰️', color: '#0d9488' },
  { id: 'mountain_win', name: 'Mountain Champ', desc: 'Win a Mountain match.', icon: '🏆', color: '#16a34a' },
  { id: 'mountain_star', name: 'Super Collector', desc: 'Collect all 10 in Mountain.', icon: '⭐', color: '#f59e0b' },
  { id: 'jungle_first', name: 'First Find', desc: 'Find one in Jungle.', icon: '🌴', color: '#0d9488' },
  { id: 'jungle_win', name: 'Jungle Champ', desc: 'Win a Jungle match.', icon: '🏆', color: '#16a34a' },
  { id: 'jungle_star', name: 'Treasure Hunter', desc: 'Find 7 in one Jungle match.', icon: '⭐', color: '#f59e0b' },
  { id: 'river_first', name: 'First Catch', desc: 'Collect one in River.', icon: '🏞️', color: '#0d9488' },
  { id: 'river_win', name: 'River Champ', desc: 'Win a River match.', icon: '🏆', color: '#16a34a' },
  { id: 'river_star', name: 'Super Collector', desc: 'Collect all 10 in River.', icon: '⭐', color: '#f59e0b' },
  { id: 'waterfall_first', name: 'First Throw', desc: 'Score points in Waterfall.', icon: '💧', color: '#0d9488' },
  { id: 'waterfall_win', name: 'Waterfall Champ', desc: 'Win a Waterfall match.', icon: '🏆', color: '#16a34a' },
  { id: 'waterfall_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Waterfall.', icon: '⭐', color: '#f59e0b' },
  { id: 'cave_first', name: 'First Find', desc: 'Find one in Cave.', icon: '🕳️', color: '#0d9488' },
  { id: 'cave_win', name: 'Cave Champ', desc: 'Win a Cave match.', icon: '🏆', color: '#16a34a' },
  { id: 'cave_star', name: 'Treasure Hunter', desc: 'Find 7 in one Cave match.', icon: '⭐', color: '#f59e0b' },
  { id: 'mine_first', name: 'First Throw', desc: 'Score points in Mine.', icon: '⛏️', color: '#0d9488' },
  { id: 'mine_win', name: 'Mine Champ', desc: 'Win a Mine match.', icon: '🏆', color: '#16a34a' },
  { id: 'mine_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mine.', icon: '⭐', color: '#f59e0b' },
  { id: 'crystal_first', name: 'First Find', desc: 'Find one in Crystal.', icon: '🔮', color: '#0d9488' },
  { id: 'crystal_win', name: 'Crystal Champ', desc: 'Win a Crystal match.', icon: '🏆', color: '#16a34a' },
  { id: 'crystal_star', name: 'Treasure Hunter', desc: 'Find 7 in one Crystal match.', icon: '⭐', color: '#f59e0b' },
  { id: 'mirror_first', name: 'First Throw', desc: 'Score points in Mirror.', icon: '🪞', color: '#0d9488' },
  { id: 'mirror_win', name: 'Mirror Champ', desc: 'Win a Mirror match.', icon: '🏆', color: '#16a34a' },
  { id: 'mirror_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mirror.', icon: '⭐', color: '#f59e0b' },
  { id: 'clock_first', name: 'First Throw', desc: 'Score points in Clock.', icon: '⏰', color: '#0d9488' },
  { id: 'clock_win', name: 'Clock Champ', desc: 'Win a Clock match.', icon: '🏆', color: '#16a34a' },
  { id: 'clock_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Clock.', icon: '⭐', color: '#f59e0b' },
  { id: 'calendar_first', name: 'First Throw', desc: 'Score points in Calendar.', icon: '📅', color: '#0d9488' },
  { id: 'calendar_win', name: 'Calendar Champ', desc: 'Win a Calendar match.', icon: '🏆', color: '#16a34a' },
  { id: 'calendar_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Calendar.', icon: '⭐', color: '#f59e0b' },
  { id: 'globe_first', name: 'First Throw', desc: 'Score points in Globe.', icon: '🌍', color: '#0d9488' },
  { id: 'globe_win', name: 'Globe Champ', desc: 'Win a Globe match.', icon: '🏆', color: '#16a34a' },
  { id: 'globe_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Globe.', icon: '⭐', color: '#f59e0b' },
  { id: 'flag_first', name: 'First Match', desc: 'Get one right in Flag.', icon: '🚩', color: '#0d9488' },
  { id: 'flag_win', name: 'Flag Champ', desc: 'Win a Flag match.', icon: '🏆', color: '#16a34a' },
  { id: 'flag_star', name: 'Perfect Match', desc: 'Get all 8 right in Flag.', icon: '⭐', color: '#f59e0b' },
  { id: 'crown_first', name: 'First Throw', desc: 'Score points in Crown.', icon: '👑', color: '#0d9488' },
  { id: 'crown_win', name: 'Crown Champ', desc: 'Win a Crown match.', icon: '🏆', color: '#16a34a' },
  { id: 'crown_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Crown.', icon: '⭐', color: '#f59e0b' },
  { id: 'throne_first', name: 'First Throw', desc: 'Score points in Throne.', icon: '🪑', color: '#0d9488' },
  { id: 'throne_win', name: 'Throne Champ', desc: 'Win a Throne match.', icon: '🏆', color: '#16a34a' },
  { id: 'throne_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Throne.', icon: '⭐', color: '#f59e0b' },
  { id: 'castle_first', name: 'First Find', desc: 'Find one in Castle.', icon: '🏰', color: '#0d9488' },
  { id: 'castle_win', name: 'Castle Champ', desc: 'Win a Castle match.', icon: '🏆', color: '#16a34a' },
  { id: 'castle_star', name: 'Treasure Hunter', desc: 'Find 7 in one Castle match.', icon: '⭐', color: '#f59e0b' },
  { id: 'palace_first', name: 'First Throw', desc: 'Score points in Palace.', icon: '🕌', color: '#0d9488' },
  { id: 'palace_win', name: 'Palace Champ', desc: 'Win a Palace match.', icon: '🏆', color: '#16a34a' },
  { id: 'palace_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Palace.', icon: '⭐', color: '#f59e0b' },
  { id: 'temple_first', name: 'First Throw', desc: 'Score points in Temple.', icon: '🛕', color: '#0d9488' },
  { id: 'temple_win', name: 'Temple Champ', desc: 'Win a Temple match.', icon: '🏆', color: '#16a34a' },
  { id: 'temple_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Temple.', icon: '⭐', color: '#f59e0b' },
  { id: 'church_first', name: 'First Throw', desc: 'Score points in Church.', icon: '⛪', color: '#0d9488' },
  { id: 'church_win', name: 'Church Champ', desc: 'Win a Church match.', icon: '🏆', color: '#16a34a' },
  { id: 'church_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Church.', icon: '⭐', color: '#f59e0b' },
  { id: 'shrine_first', name: 'First Throw', desc: 'Score points in Shrine.', icon: '⛩️', color: '#0d9488' },
  { id: 'shrine_win', name: 'Shrine Champ', desc: 'Win a Shrine match.', icon: '🏆', color: '#16a34a' },
  { id: 'shrine_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shrine.', icon: '⭐', color: '#f59e0b' },
  { id: 'bridge_first', name: 'First Throw', desc: 'Score points in Bridge.', icon: '🌉', color: '#0d9488' },
  { id: 'bridge_win', name: 'Bridge Champ', desc: 'Win a Bridge match.', icon: '🏆', color: '#16a34a' },
  { id: 'bridge_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Bridge.', icon: '⭐', color: '#f59e0b' },
  { id: 'tunnel_first', name: 'First Throw', desc: 'Score points in Tunnel.', icon: '🚇', color: '#0d9488' },
  { id: 'tunnel_win', name: 'Tunnel Champ', desc: 'Win a Tunnel match.', icon: '🏆', color: '#16a34a' },
  { id: 'tunnel_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tunnel.', icon: '⭐', color: '#f59e0b' },
  { id: 'road_first', name: 'First Throw', desc: 'Score points in Road.', icon: '🛣️', color: '#0d9488' },
  { id: 'road_win', name: 'Road Champ', desc: 'Win a Road match.', icon: '🏆', color: '#16a34a' },
  { id: 'road_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Road.', icon: '⭐', color: '#f59e0b' },
  { id: 'trafficlight_first', name: 'First Throw', desc: 'Score points in Traffic Light.', icon: '🚦', color: '#0d9488' },
  { id: 'trafficlight_win', name: 'Traffic Light Champ', desc: 'Win a Traffic Light match.', icon: '🏆', color: '#16a34a' },
  { id: 'trafficlight_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Traffic Light.', icon: '⭐', color: '#f59e0b' },
  { id: 'stopsign_first', name: 'First Throw', desc: 'Score points in Stop Sign.', icon: '🛑', color: '#0d9488' },
  { id: 'stopsign_win', name: 'Stop Sign Champ', desc: 'Win a Stop Sign match.', icon: '🏆', color: '#16a34a' },
  { id: 'stopsign_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Stop Sign.', icon: '⭐', color: '#f59e0b' },
  { id: 'parking_first', name: 'First Catch', desc: 'Collect one in Parking.', icon: '🅿️', color: '#0d9488' },
  { id: 'parking_win', name: 'Parking Champ', desc: 'Win a Parking match.', icon: '🏆', color: '#16a34a' },
  { id: 'parking_star', name: 'Super Collector', desc: 'Collect all 10 in Parking.', icon: '⭐', color: '#f59e0b' },
  { id: 'gasstation_first', name: 'First Throw', desc: 'Score points in Gas Station.', icon: '⛽', color: '#0d9488' },
  { id: 'gasstation_win', name: 'Gas Station Champ', desc: 'Win a Gas Station match.', icon: '🏆', color: '#16a34a' },
  { id: 'gasstation_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Gas Station.', icon: '⭐', color: '#f59e0b' },
  { id: 'carwash_first', name: 'First Match', desc: 'Get one right in Car Wash.', icon: '🧼', color: '#0d9488' },
  { id: 'carwash_win', name: 'Car Wash Champ', desc: 'Win a Car Wash match.', icon: '🏆', color: '#16a34a' },
  { id: 'carwash_star', name: 'Perfect Match', desc: 'Get all 8 right in Car Wash.', icon: '⭐', color: '#f59e0b' },
  { id: 'tire_first', name: 'First Throw', desc: 'Score points in Tire.', icon: '🛞', color: '#0d9488' },
  { id: 'tire_win', name: 'Tire Champ', desc: 'Win a Tire match.', icon: '🏆', color: '#16a34a' },
  { id: 'tire_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tire.', icon: '⭐', color: '#f59e0b' },
  { id: 'helmet_first', name: 'First Throw', desc: 'Score points in Helmet.', icon: '🪖', color: '#0d9488' },
  { id: 'helmet_win', name: 'Helmet Champ', desc: 'Win a Helmet match.', icon: '🏆', color: '#16a34a' },
  { id: 'helmet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Helmet.', icon: '⭐', color: '#f59e0b' },
  { id: 'gloves_first', name: 'First Throw', desc: 'Score points in Gloves.', icon: '🧤', color: '#0d9488' },
  { id: 'gloves_win', name: 'Gloves Champ', desc: 'Win a Gloves match.', icon: '🏆', color: '#16a34a' },
  { id: 'gloves_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Gloves.', icon: '⭐', color: '#f59e0b' },
  { id: 'boots_first', name: 'First Throw', desc: 'Score points in Boots.', icon: '🥾', color: '#0d9488' },
  { id: 'boots_win', name: 'Boots Champ', desc: 'Win a Boots match.', icon: '🏆', color: '#16a34a' },
  { id: 'boots_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Boots.', icon: '⭐', color: '#f59e0b' },
  { id: 'hat_first', name: 'First Throw', desc: 'Score points in Hat.', icon: '🎩', color: '#0d9488' },
  { id: 'hat_win', name: 'Hat Champ', desc: 'Win a Hat match.', icon: '🏆', color: '#16a34a' },
  { id: 'hat_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hat.', icon: '⭐', color: '#f59e0b' },
  { id: 'glasses_first', name: 'First Throw', desc: 'Score points in Glasses.', icon: '👓', color: '#0d9488' },
  { id: 'glasses_win', name: 'Glasses Champ', desc: 'Win a Glasses match.', icon: '🏆', color: '#16a34a' },
  { id: 'glasses_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Glasses.', icon: '⭐', color: '#f59e0b' },
  { id: 'watch_first', name: 'First Throw', desc: 'Score points in Watch.', icon: '⌚', color: '#0d9488' },
  { id: 'watch_win', name: 'Watch Champ', desc: 'Win a Watch match.', icon: '🏆', color: '#16a34a' },
  { id: 'watch_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Watch.', icon: '⭐', color: '#f59e0b' },
  { id: 'wallet_first', name: 'First Throw', desc: 'Score points in Wallet.', icon: '👛', color: '#0d9488' },
  { id: 'wallet_win', name: 'Wallet Champ', desc: 'Win a Wallet match.', icon: '🏆', color: '#16a34a' },
  { id: 'wallet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Wallet.', icon: '⭐', color: '#f59e0b' },
  { id: 'backpack_first', name: 'First Throw', desc: 'Score points in Backpack.', icon: '🎒', color: '#0d9488' },
  { id: 'backpack_win', name: 'Backpack Champ', desc: 'Win a Backpack match.', icon: '🏆', color: '#16a34a' },
  { id: 'backpack_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Backpack.', icon: '⭐', color: '#f59e0b' },
  { id: 'umbrella_first', name: 'First Throw', desc: 'Score points in Umbrella.', icon: '☂️', color: '#0d9488' },
  { id: 'umbrella_win', name: 'Umbrella Champ', desc: 'Win a Umbrella match.', icon: '🏆', color: '#16a34a' },
  { id: 'umbrella_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Umbrella.', icon: '⭐', color: '#f59e0b' },
  { id: 'sunglasses_first', name: 'First Catch', desc: 'Collect one in Sunglasses.', icon: '😎', color: '#0d9488' },
  { id: 'sunglasses_win', name: 'Sunglasses Champ', desc: 'Win a Sunglasses match.', icon: '🏆', color: '#16a34a' },
  { id: 'sunglasses_star', name: 'Super Collector', desc: 'Collect all 10 in Sunglasses.', icon: '⭐', color: '#f59e0b' },
  { id: 'scarf_first', name: 'First Match', desc: 'Get one right in Scarf.', icon: '🧣', color: '#0d9488' },
  { id: 'scarf_win', name: 'Scarf Champ', desc: 'Win a Scarf match.', icon: '🏆', color: '#16a34a' },
  { id: 'scarf_star', name: 'Perfect Match', desc: 'Get all 8 right in Scarf.', icon: '⭐', color: '#f59e0b' },
  { id: 'socks_first', name: 'First Throw', desc: 'Score points in Socks.', icon: '🧦', color: '#0d9488' },
  { id: 'socks_win', name: 'Socks Champ', desc: 'Win a Socks match.', icon: '🏆', color: '#16a34a' },
  { id: 'socks_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Socks.', icon: '⭐', color: '#f59e0b' },
  { id: 'shoes_first', name: 'First Throw', desc: 'Score points in Shoes.', icon: '👟', color: '#0d9488' },
  { id: 'shoes_win', name: 'Shoes Champ', desc: 'Win a Shoes match.', icon: '🏆', color: '#16a34a' },
  { id: 'shoes_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shoes.', icon: '⭐', color: '#f59e0b' },
  { id: 'slippers_first', name: 'First Throw', desc: 'Score points in Slippers.', icon: '🩴', color: '#0d9488' },
  { id: 'slippers_win', name: 'Slippers Champ', desc: 'Win a Slippers match.', icon: '🏆', color: '#16a34a' },
  { id: 'slippers_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Slippers.', icon: '⭐', color: '#f59e0b' },
  { id: 'sandals_first', name: 'First Throw', desc: 'Score points in Sandals.', icon: '👡', color: '#0d9488' },
  { id: 'sandals_win', name: 'Sandals Champ', desc: 'Win a Sandals match.', icon: '🏆', color: '#16a34a' },
  { id: 'sandals_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sandals.', icon: '⭐', color: '#f59e0b' },
  { id: 'ferry_first', name: 'First Throw', desc: 'Score points in Ferry.', icon: '⛴️', color: '#0d9488' },
  { id: 'ferry_win', name: 'Ferry Champ', desc: 'Win a Ferry match.', icon: '🏆', color: '#16a34a' },
  { id: 'ferry_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ferry.', icon: '⭐', color: '#f59e0b' },
  { id: 'submarine_first', name: 'First Throw', desc: 'Score points in Submarine.', icon: '🛳️', color: '#0d9488' },
  { id: 'submarine_win', name: 'Submarine Champ', desc: 'Win a Submarine match.', icon: '🏆', color: '#16a34a' },
  { id: 'submarine_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Submarine.', icon: '⭐', color: '#f59e0b' },
  { id: 'cruise_first', name: 'First Throw', desc: 'Score points in Cruise.', icon: '🚢', color: '#0d9488' },
  { id: 'cruise_win', name: 'Cruise Champ', desc: 'Win a Cruise match.', icon: '🏆', color: '#16a34a' },
  { id: 'cruise_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Cruise.', icon: '⭐', color: '#f59e0b' },
  { id: 'speedboat_first', name: 'First Match', desc: 'Get one right in Speedboat.', icon: '🚤', color: '#0d9488' },
  { id: 'speedboat_win', name: 'Speedboat Champ', desc: 'Win a Speedboat match.', icon: '🏆', color: '#16a34a' },
  { id: 'speedboat_star', name: 'Perfect Match', desc: 'Get all 8 right in Speedboat.', icon: '⭐', color: '#f59e0b' },
  { id: 'kayak_first', name: 'First Throw', desc: 'Score points in Kayak.', icon: '🛶', color: '#0d9488' },
  { id: 'kayak_win', name: 'Kayak Champ', desc: 'Win a Kayak match.', icon: '🏆', color: '#16a34a' },
  { id: 'kayak_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Kayak.', icon: '⭐', color: '#f59e0b' },
  { id: 'glider_first', name: 'First Throw', desc: 'Score points in Glider.', icon: '🪂', color: '#0d9488' },
  { id: 'glider_win', name: 'Glider Champ', desc: 'Win a Glider match.', icon: '🏆', color: '#16a34a' },
  { id: 'glider_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Glider.', icon: '⭐', color: '#f59e0b' },
  { id: 'helicopter_first', name: 'First Throw', desc: 'Score points in Helicopter.', icon: '🚁', color: '#0d9488' },
  { id: 'helicopter_win', name: 'Helicopter Champ', desc: 'Win a Helicopter match.', icon: '🏆', color: '#16a34a' },
  { id: 'helicopter_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Helicopter.', icon: '⭐', color: '#f59e0b' },
  { id: 'tram_first', name: 'First Throw', desc: 'Score points in Tram.', icon: '🚊', color: '#0d9488' },
  { id: 'tram_win', name: 'Tram Champ', desc: 'Win a Tram match.', icon: '🏆', color: '#16a34a' },
  { id: 'tram_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tram.', icon: '⭐', color: '#f59e0b' },
  { id: 'metro_first', name: 'First Throw', desc: 'Score points in Metro.', icon: '🚈', color: '#0d9488' },
  { id: 'metro_win', name: 'Metro Champ', desc: 'Win a Metro match.', icon: '🏆', color: '#16a34a' },
  { id: 'metro_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Metro.', icon: '⭐', color: '#f59e0b' },
  { id: 'monorail_first', name: 'First Throw', desc: 'Score points in Monorail.', icon: '🚝', color: '#0d9488' },
  { id: 'monorail_win', name: 'Monorail Champ', desc: 'Win a Monorail match.', icon: '🏆', color: '#16a34a' },
  { id: 'monorail_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Monorail.', icon: '⭐', color: '#f59e0b' },
  { id: 'cablecar_first', name: 'First Match', desc: 'Get one right in Cable Car.', icon: '🚠', color: '#0d9488' },
  { id: 'cablecar_win', name: 'Cable Car Champ', desc: 'Win a Cable Car match.', icon: '🏆', color: '#16a34a' },
  { id: 'cablecar_star', name: 'Perfect Match', desc: 'Get all 8 right in Cable Car.', icon: '⭐', color: '#f59e0b' },
  { id: 'funicular_first', name: 'First Throw', desc: 'Score points in Funicular.', icon: '🚞', color: '#0d9488' },
  { id: 'funicular_win', name: 'Funicular Champ', desc: 'Win a Funicular match.', icon: '🏆', color: '#16a34a' },
  { id: 'funicular_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Funicular.', icon: '⭐', color: '#f59e0b' },
  { id: 'rickshaw_first', name: 'First Throw', desc: 'Score points in Rickshaw.', icon: '🛺', color: '#0d9488' },
  { id: 'rickshaw_win', name: 'Rickshaw Champ', desc: 'Win a Rickshaw match.', icon: '🏆', color: '#16a34a' },
  { id: 'rickshaw_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Rickshaw.', icon: '⭐', color: '#f59e0b' },
  { id: 'scooter_first', name: 'First Throw', desc: 'Score points in Scooter.', icon: '🛴', color: '#0d9488' },
  { id: 'scooter_win', name: 'Scooter Champ', desc: 'Win a Scooter match.', icon: '🏆', color: '#16a34a' },
  { id: 'scooter_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Scooter.', icon: '⭐', color: '#f59e0b' },
  { id: 'rollerskates_first', name: 'First Throw', desc: 'Score points in Roller Skates.', icon: '🛼', color: '#0d9488' },
  { id: 'rollerskates_win', name: 'Roller Skates Champ', desc: 'Win a Roller Skates match.', icon: '🏆', color: '#16a34a' },
  { id: 'rollerskates_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Roller Skates.', icon: '⭐', color: '#f59e0b' },
  { id: 'trapeze_first', name: 'First Throw', desc: 'Score points in Trapeze.', icon: '🤸‍♂️', color: '#0d9488' },
  { id: 'trapeze_win', name: 'Trapeze Champ', desc: 'Win a Trapeze match.', icon: '🏆', color: '#16a34a' },
  { id: 'trapeze_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Trapeze.', icon: '⭐', color: '#f59e0b' },
  { id: 'sparkler_first', name: 'First Catch', desc: 'Collect one in Sparkler.', icon: '🎇', color: '#0d9488' },
  { id: 'sparkler_win', name: 'Sparkler Champ', desc: 'Win a Sparkler match.', icon: '🏆', color: '#16a34a' },
  { id: 'sparkler_star', name: 'Super Collector', desc: 'Collect all 10 in Sparkler.', icon: '⭐', color: '#f59e0b' },
  { id: 'lantern_first', name: 'First Throw', desc: 'Score points in Lantern.', icon: '🏮', color: '#0d9488' },
  { id: 'lantern_win', name: 'Lantern Champ', desc: 'Win a Lantern match.', icon: '🏆', color: '#16a34a' },
  { id: 'lantern_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lantern.', icon: '⭐', color: '#f59e0b' },
  { id: 'candle_first', name: 'First Throw', desc: 'Score points in Candle.', icon: '🕯️', color: '#0d9488' },
  { id: 'candle_win', name: 'Candle Champ', desc: 'Win a Candle match.', icon: '🏆', color: '#16a34a' },
  { id: 'candle_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Candle.', icon: '⭐', color: '#f59e0b' },
  { id: 'torch_first', name: 'First Throw', desc: 'Score points in Torch.', icon: '🔦', color: '#0d9488' },
  { id: 'torch_win', name: 'Torch Champ', desc: 'Win a Torch match.', icon: '🏆', color: '#16a34a' },
  { id: 'torch_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Torch.', icon: '⭐', color: '#f59e0b' },
  { id: 'campfire_first', name: 'First Throw', desc: 'Score points in Campfire.', icon: '🏕️', color: '#0d9488' },
  { id: 'campfire_win', name: 'Campfire Champ', desc: 'Win a Campfire match.', icon: '🏆', color: '#16a34a' },
  { id: 'campfire_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Campfire.', icon: '⭐', color: '#f59e0b' },
  { id: 'magnifyingglass_first', name: 'First Throw', desc: 'Score points in Magnifying Glass.', icon: '🔍', color: '#0d9488' },
  { id: 'magnifyingglass_win', name: 'Magnifying Glass Champ', desc: 'Win a Magnifying Glass match.', icon: '🏆', color: '#16a34a' },
  { id: 'magnifyingglass_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Magnifying Glass.', icon: '⭐', color: '#f59e0b' },
  { id: 'dna_first', name: 'First Throw', desc: 'Score points in DNA.', icon: '🧬', color: '#0d9488' },
  { id: 'dna_win', name: 'DNA Champ', desc: 'Win a DNA match.', icon: '🏆', color: '#16a34a' },
  { id: 'dna_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in DNA.', icon: '⭐', color: '#f59e0b' },
  { id: 'atom_first', name: 'First Throw', desc: 'Score points in Atom.', icon: '⚛️', color: '#0d9488' },
  { id: 'atom_win', name: 'Atom Champ', desc: 'Win a Atom match.', icon: '🏆', color: '#16a34a' },
  { id: 'atom_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Atom.', icon: '⭐', color: '#f59e0b' },
  { id: 'satellite_first', name: 'First Throw', desc: 'Score points in Satellite.', icon: '🛰️', color: '#0d9488' },
  { id: 'satellite_win', name: 'Satellite Champ', desc: 'Win a Satellite match.', icon: '🏆', color: '#16a34a' },
  { id: 'satellite_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Satellite.', icon: '⭐', color: '#f59e0b' },
  { id: 'mars_first', name: 'First Throw', desc: 'Score points in Mars.', icon: '🪐', color: '#0d9488' },
  { id: 'mars_win', name: 'Mars Champ', desc: 'Win a Mars match.', icon: '🏆', color: '#16a34a' },
  { id: 'mars_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mars.', icon: '⭐', color: '#f59e0b' },
  { id: 'galaxy_first', name: 'First Throw', desc: 'Score points in Galaxy.', icon: '🌌', color: '#0d9488' },
  { id: 'galaxy_win', name: 'Galaxy Champ', desc: 'Win a Galaxy match.', icon: '🏆', color: '#16a34a' },
  { id: 'galaxy_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Galaxy.', icon: '⭐', color: '#f59e0b' },
  { id: 'comet_first', name: 'First Throw', desc: 'Score points in Comet.', icon: '☄️', color: '#0d9488' },
  { id: 'comet_win', name: 'Comet Champ', desc: 'Win a Comet match.', icon: '🏆', color: '#16a34a' },
  { id: 'comet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Comet.', icon: '⭐', color: '#f59e0b' },
  { id: 'eclipse_first', name: 'First Throw', desc: 'Score points in Eclipse.', icon: '🌑', color: '#0d9488' },
  { id: 'eclipse_win', name: 'Eclipse Champ', desc: 'Win a Eclipse match.', icon: '🏆', color: '#16a34a' },
  { id: 'eclipse_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Eclipse.', icon: '⭐', color: '#f59e0b' },
  { id: 'aurora_first', name: 'First Throw', desc: 'Score points in Aurora.', icon: '🌠', color: '#0d9488' },
  { id: 'aurora_win', name: 'Aurora Champ', desc: 'Win a Aurora match.', icon: '🏆', color: '#16a34a' },
  { id: 'aurora_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Aurora.', icon: '⭐', color: '#f59e0b' },
  { id: 'timemachine_first', name: 'First Throw', desc: 'Score points in Time Machine.', icon: '🕰️', color: '#0d9488' },
  { id: 'timemachine_win', name: 'Time Machine Champ', desc: 'Win a Time Machine match.', icon: '🏆', color: '#16a34a' },
  { id: 'timemachine_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Time Machine.', icon: '⭐', color: '#f59e0b' },
  { id: 'portal_first', name: 'First Throw', desc: 'Score points in Portal.', icon: '🌀', color: '#0d9488' },
  { id: 'portal_win', name: 'Portal Champ', desc: 'Win a Portal match.', icon: '🏆', color: '#16a34a' },
  { id: 'portal_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Portal.', icon: '⭐', color: '#f59e0b' },
  { id: 'dream_first', name: 'First Throw', desc: 'Score points in Dream.', icon: '💭', color: '#0d9488' },
  { id: 'dream_win', name: 'Dream Champ', desc: 'Win a Dream match.', icon: '🏆', color: '#16a34a' },
  { id: 'dream_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Dream.', icon: '⭐', color: '#f59e0b' },
  { id: 'nightmare_first', name: 'First Throw', desc: 'Score points in Nightmare.', icon: '😱', color: '#0d9488' },
  { id: 'nightmare_win', name: 'Nightmare Champ', desc: 'Win a Nightmare match.', icon: '🏆', color: '#16a34a' },
  { id: 'nightmare_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Nightmare.', icon: '⭐', color: '#f59e0b' },
  { id: 'sleep_first', name: 'First Throw', desc: 'Score points in Sleep.', icon: '😴', color: '#0d9488' },
  { id: 'sleep_win', name: 'Sleep Champ', desc: 'Win a Sleep match.', icon: '🏆', color: '#16a34a' },
  { id: 'sleep_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sleep.', icon: '⭐', color: '#f59e0b' },
  { id: 'pillow_first', name: 'First Throw', desc: 'Score points in Pillow.', icon: '🛏️', color: '#0d9488' },
  { id: 'pillow_win', name: 'Pillow Champ', desc: 'Win a Pillow match.', icon: '🏆', color: '#16a34a' },
  { id: 'pillow_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pillow.', icon: '⭐', color: '#f59e0b' },
  { id: 'treehouse_first', name: 'First Catch', desc: 'Collect one in Treehouse.', icon: '🛖', color: '#0d9488' },
  { id: 'treehouse_win', name: 'Treehouse Champ', desc: 'Win a Treehouse match.', icon: '🏆', color: '#16a34a' },
  { id: 'treehouse_star', name: 'Super Collector', desc: 'Collect all 10 in Treehouse.', icon: '⭐', color: '#f59e0b' },
  { id: 'igloo_first', name: 'First Throw', desc: 'Score points in Igloo.', icon: '🧊', color: '#0d9488' },
  { id: 'igloo_win', name: 'Igloo Champ', desc: 'Win a Igloo match.', icon: '🏆', color: '#16a34a' },
  { id: 'igloo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Igloo.', icon: '⭐', color: '#f59e0b' },
  { id: 'frost_first', name: 'First Throw', desc: 'Score points in Frost.', icon: '🥶', color: '#0d9488' },
  { id: 'frost_win', name: 'Frost Champ', desc: 'Win a Frost match.', icon: '🏆', color: '#16a34a' },
  { id: 'frost_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Frost.', icon: '⭐', color: '#f59e0b' },
  { id: 'sled_first', name: 'First Throw', desc: 'Score points in Sled.', icon: '🛷', color: '#0d9488' },
  { id: 'sled_win', name: 'Sled Champ', desc: 'Win a Sled match.', icon: '🏆', color: '#16a34a' },
  { id: 'sled_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sled.', icon: '⭐', color: '#f59e0b' },
  { id: 'snowmobile_first', name: 'First Catch', desc: 'Collect one in Snowmobile.', icon: '🏍️', color: '#0d9488' },
  { id: 'snowmobile_win', name: 'Snowmobile Champ', desc: 'Win a Snowmobile match.', icon: '🏆', color: '#16a34a' },
  { id: 'snowmobile_star', name: 'Super Collector', desc: 'Collect all 10 in Snowmobile.', icon: '⭐', color: '#f59e0b' },
  { id: 'policecar_first', name: 'First Match', desc: 'Get one right in Police Car.', icon: '🚔', color: '#0d9488' },
  { id: 'policecar_win', name: 'Police Car Champ', desc: 'Win a Police Car match.', icon: '🏆', color: '#16a34a' },
  { id: 'policecar_star', name: 'Perfect Match', desc: 'Get all 8 right in Police Car.', icon: '⭐', color: '#f59e0b' },
  { id: 'garbagetruck_first', name: 'First Throw', desc: 'Score points in Garbage Truck.', icon: '🚛', color: '#0d9488' },
  { id: 'garbagetruck_win', name: 'Garbage Truck Champ', desc: 'Win a Garbage Truck match.', icon: '🏆', color: '#16a34a' },
  { id: 'garbagetruck_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Garbage Truck.', icon: '⭐', color: '#f59e0b' },
  { id: 'foodtruck_first', name: 'First Match', desc: 'Get one right in Food Truck.', icon: '🚚', color: '#0d9488' },
  { id: 'foodtruck_win', name: 'Food Truck Champ', desc: 'Win a Food Truck match.', icon: '🏆', color: '#16a34a' },
  { id: 'foodtruck_star', name: 'Perfect Match', desc: 'Get all 8 right in Food Truck.', icon: '⭐', color: '#f59e0b' },
  { id: 'weightlifting_first', name: 'First Throw', desc: 'Score points in Weightlifting.', icon: '🏋️', color: '#0d9488' },
  { id: 'weightlifting_win', name: 'Weightlifting Champ', desc: 'Win a Weightlifting match.', icon: '🏆', color: '#16a34a' },
  { id: 'weightlifting_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Weightlifting.', icon: '⭐', color: '#f59e0b' },
  { id: 'rowing_first', name: 'First Throw', desc: 'Score points in Rowing.', icon: '🚣', color: '#0d9488' },
  { id: 'rowing_win', name: 'Rowing Champ', desc: 'Win a Rowing match.', icon: '🏆', color: '#16a34a' },
  { id: 'rowing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Rowing.', icon: '⭐', color: '#f59e0b' },
  { id: 'handball_first', name: 'First Throw', desc: 'Score points in Handball.', icon: '🤾', color: '#0d9488' },
  { id: 'handball_win', name: 'Handball Champ', desc: 'Win a Handball match.', icon: '🏆', color: '#16a34a' },
  { id: 'handball_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Handball.', icon: '⭐', color: '#f59e0b' },
  { id: 'waterpolo_first', name: 'First Throw', desc: 'Score points in Water Polo.', icon: '🤽', color: '#0d9488' },
  { id: 'waterpolo_win', name: 'Water Polo Champ', desc: 'Win a Water Polo match.', icon: '🏆', color: '#16a34a' },
  { id: 'waterpolo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Water Polo.', icon: '⭐', color: '#f59e0b' },
  { id: 'mountaineering_first', name: 'First Catch', desc: 'Collect one in Mountaineering.', icon: '🏔️', color: '#0d9488' },
  { id: 'mountaineering_win', name: 'Mountaineering Champ', desc: 'Win a Mountaineering match.', icon: '🏆', color: '#16a34a' },
  { id: 'mountaineering_star', name: 'Super Collector', desc: 'Collect all 10 in Mountaineering.', icon: '⭐', color: '#f59e0b' },
  { id: 'drawing_first', name: 'First Match', desc: 'Get one right in Drawing.', icon: '✏️', color: '#0d9488' },
  { id: 'drawing_win', name: 'Drawing Champ', desc: 'Win a Drawing match.', icon: '🏆', color: '#16a34a' },
  { id: 'drawing_star', name: 'Perfect Match', desc: 'Get all 8 right in Drawing.', icon: '⭐', color: '#f59e0b' },
  { id: 'sculpting_first', name: 'First Throw', desc: 'Score points in Sculpting.', icon: '🗿', color: '#0d9488' },
  { id: 'sculpting_win', name: 'Sculpting Champ', desc: 'Win a Sculpting match.', icon: '🏆', color: '#16a34a' },
  { id: 'sculpting_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sculpting.', icon: '⭐', color: '#f59e0b' },
  { id: 'pottery_first', name: 'First Throw', desc: 'Score points in Pottery.', icon: '🥣', color: '#0d9488' },
  { id: 'pottery_win', name: 'Pottery Champ', desc: 'Win a Pottery match.', icon: '🏆', color: '#16a34a' },
  { id: 'pottery_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pottery.', icon: '⭐', color: '#f59e0b' },
  { id: 'knitting_first', name: 'First Throw', desc: 'Score points in Knitting.', icon: '🧶', color: '#0d9488' },
  { id: 'knitting_win', name: 'Knitting Champ', desc: 'Win a Knitting match.', icon: '🏆', color: '#16a34a' },
  { id: 'knitting_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Knitting.', icon: '⭐', color: '#f59e0b' },
  { id: 'sewing_first', name: 'First Throw', desc: 'Score points in Sewing.', icon: '🪡', color: '#0d9488' },
  { id: 'sewing_win', name: 'Sewing Champ', desc: 'Win a Sewing match.', icon: '🏆', color: '#16a34a' },
  { id: 'sewing_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Sewing.', icon: '⭐', color: '#f59e0b' },
  { id: 'embroidery_first', name: 'First Throw', desc: 'Score points in Embroidery.', icon: '🧵', color: '#0d9488' },
  { id: 'embroidery_win', name: 'Embroidery Champ', desc: 'Win a Embroidery match.', icon: '🏆', color: '#16a34a' },
  { id: 'embroidery_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Embroidery.', icon: '⭐', color: '#f59e0b' },
  { id: 'origami_first', name: 'First Throw', desc: 'Score points in Origami.', icon: '📄', color: '#0d9488' },
  { id: 'origami_win', name: 'Origami Champ', desc: 'Win a Origami match.', icon: '🏆', color: '#16a34a' },
  { id: 'origami_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Origami.', icon: '⭐', color: '#f59e0b' },
  { id: 'calligraphy_first', name: 'First Throw', desc: 'Score points in Calligraphy.', icon: '✒️', color: '#0d9488' },
  { id: 'calligraphy_win', name: 'Calligraphy Champ', desc: 'Win a Calligraphy match.', icon: '🏆', color: '#16a34a' },
  { id: 'calligraphy_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Calligraphy.', icon: '⭐', color: '#f59e0b' },
  { id: 'graffiti_first', name: 'First Throw', desc: 'Score points in Graffiti.', icon: '🖌️', color: '#0d9488' },
  { id: 'graffiti_win', name: 'Graffiti Champ', desc: 'Win a Graffiti match.', icon: '🏆', color: '#16a34a' },
  { id: 'graffiti_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Graffiti.', icon: '⭐', color: '#f59e0b' },
  { id: 'mural_first', name: 'First Throw', desc: 'Score points in Mural.', icon: '🖼️', color: '#0d9488' },
  { id: 'mural_win', name: 'Mural Champ', desc: 'Win a Mural match.', icon: '🏆', color: '#16a34a' },
  { id: 'mural_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mural.', icon: '⭐', color: '#f59e0b' },
  { id: 'collage_first', name: 'First Throw', desc: 'Score points in Collage.', icon: '✂️', color: '#0d9488' },
  { id: 'collage_win', name: 'Collage Champ', desc: 'Win a Collage match.', icon: '🏆', color: '#16a34a' },
  { id: 'collage_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Collage.', icon: '⭐', color: '#f59e0b' },
  { id: 'scrapbook_first', name: 'First Match', desc: 'Get one right in Scrapbook.', icon: '📓', color: '#0d9488' },
  { id: 'scrapbook_win', name: 'Scrapbook Champ', desc: 'Win a Scrapbook match.', icon: '🏆', color: '#16a34a' },
  { id: 'scrapbook_star', name: 'Perfect Match', desc: 'Get all 8 right in Scrapbook.', icon: '⭐', color: '#f59e0b' },
  { id: 'diary_first', name: 'First Throw', desc: 'Score points in Diary.', icon: '📔', color: '#0d9488' },
  { id: 'diary_win', name: 'Diary Champ', desc: 'Win a Diary match.', icon: '🏆', color: '#16a34a' },
  { id: 'diary_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Diary.', icon: '⭐', color: '#f59e0b' },
  { id: 'poetry_first', name: 'First Throw', desc: 'Score points in Poetry.', icon: '📝', color: '#0d9488' },
  { id: 'poetry_win', name: 'Poetry Champ', desc: 'Win a Poetry match.', icon: '🏆', color: '#16a34a' },
  { id: 'poetry_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Poetry.', icon: '⭐', color: '#f59e0b' },
  { id: 'songwriting_first', name: 'First Match', desc: 'Get one right in Songwriting.', icon: '🎶', color: '#0d9488' },
  { id: 'songwriting_win', name: 'Songwriting Champ', desc: 'Win a Songwriting match.', icon: '🏆', color: '#16a34a' },
  { id: 'songwriting_star', name: 'Perfect Match', desc: 'Get all 8 right in Songwriting.', icon: '⭐', color: '#f59e0b' },
  { id: 'dj_first', name: 'First Throw', desc: 'Score points in DJ.', icon: '🎧', color: '#0d9488' },
  { id: 'dj_win', name: 'DJ Champ', desc: 'Win a DJ match.', icon: '🏆', color: '#16a34a' },
  { id: 'dj_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in DJ.', icon: '⭐', color: '#f59e0b' },
  { id: 'breakdance_first', name: 'First Match', desc: 'Get one right in Breakdance.', icon: '🕺', color: '#0d9488' },
  { id: 'breakdance_win', name: 'Breakdance Champ', desc: 'Win a Breakdance match.', icon: '🏆', color: '#16a34a' },
  { id: 'breakdance_star', name: 'Perfect Match', desc: 'Get all 8 right in Breakdance.', icon: '⭐', color: '#f59e0b' },
  { id: 'ballet_first', name: 'First Throw', desc: 'Score points in Ballet.', icon: '🩰', color: '#0d9488' },
  { id: 'ballet_win', name: 'Ballet Champ', desc: 'Win a Ballet match.', icon: '🏆', color: '#16a34a' },
  { id: 'ballet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ballet.', icon: '⭐', color: '#f59e0b' },
  { id: 'tapdance_first', name: 'First Match', desc: 'Get one right in Tap Dance.', icon: '👞', color: '#0d9488' },
  { id: 'tapdance_win', name: 'Tap Dance Champ', desc: 'Win a Tap Dance match.', icon: '🏆', color: '#16a34a' },
  { id: 'tapdance_star', name: 'Perfect Match', desc: 'Get all 8 right in Tap Dance.', icon: '⭐', color: '#f59e0b' },
  { id: 'jazz_first', name: 'First Throw', desc: 'Score points in Jazz.', icon: '🎷', color: '#0d9488' },
  { id: 'jazz_win', name: 'Jazz Champ', desc: 'Win a Jazz match.', icon: '🏆', color: '#16a34a' },
  { id: 'jazz_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Jazz.', icon: '⭐', color: '#f59e0b' },
  { id: 'rock_first', name: 'First Throw', desc: 'Score points in Rock.', icon: '🤘', color: '#0d9488' },
  { id: 'rock_win', name: 'Rock Champ', desc: 'Win a Rock match.', icon: '🏆', color: '#16a34a' },
  { id: 'rock_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Rock.', icon: '⭐', color: '#f59e0b' },
  { id: 'palmreading_first', name: 'First Match', desc: 'Get one right in Palm Reading.', icon: '🤲', color: '#0d9488' },
  { id: 'palmreading_win', name: 'Palm Reading Champ', desc: 'Win a Palm Reading match.', icon: '🏆', color: '#16a34a' },
  { id: 'palmreading_star', name: 'Perfect Match', desc: 'Get all 8 right in Palm Reading.', icon: '⭐', color: '#f59e0b' },
  { id: 'horoscope_first', name: 'First Throw', desc: 'Score points in Horoscope.', icon: '♉', color: '#0d9488' },
  { id: 'horoscope_win', name: 'Horoscope Champ', desc: 'Win a Horoscope match.', icon: '🏆', color: '#16a34a' },
  { id: 'horoscope_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Horoscope.', icon: '⭐', color: '#f59e0b' },
  { id: 'zodiac_first', name: 'First Throw', desc: 'Score points in Zodiac.', icon: '♊', color: '#0d9488' },
  { id: 'zodiac_win', name: 'Zodiac Champ', desc: 'Win a Zodiac match.', icon: '🏆', color: '#16a34a' },
  { id: 'zodiac_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Zodiac.', icon: '⭐', color: '#f59e0b' },
  { id: 'fengshui_first', name: 'First Throw', desc: 'Score points in Feng Shui.', icon: '☯️', color: '#0d9488' },
  { id: 'fengshui_win', name: 'Feng Shui Champ', desc: 'Win a Feng Shui match.', icon: '🏆', color: '#16a34a' },
  { id: 'fengshui_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Feng Shui.', icon: '⭐', color: '#f59e0b' },
  { id: 'meditation_first', name: 'First Throw', desc: 'Score points in Meditation.', icon: '🧘‍♀️', color: '#0d9488' },
  { id: 'meditation_win', name: 'Meditation Champ', desc: 'Win a Meditation match.', icon: '🏆', color: '#16a34a' },
  { id: 'meditation_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Meditation.', icon: '⭐', color: '#f59e0b' },
  { id: 'geocaching_first', name: 'First Throw', desc: 'Score points in Geocaching.', icon: '📍', color: '#0d9488' },
  { id: 'geocaching_win', name: 'Geocaching Champ', desc: 'Win a Geocaching match.', icon: '🏆', color: '#16a34a' },
  { id: 'geocaching_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Geocaching.', icon: '⭐', color: '#f59e0b' },
  { id: 'galleon_first', name: 'First Throw', desc: 'Score points in Galleon.', icon: '⚓', color: '#0d9488' },
  { id: 'galleon_win', name: 'Galleon Champ', desc: 'Win a Galleon match.', icon: '🏆', color: '#16a34a' },
  { id: 'galleon_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Galleon.', icon: '⭐', color: '#f59e0b' },
  { id: 'captain_first', name: 'First Throw', desc: 'Score points in Captain.', icon: '🧑‍✈️', color: '#0d9488' },
  { id: 'captain_win', name: 'Captain Champ', desc: 'Win a Captain match.', icon: '🏆', color: '#16a34a' },
  { id: 'captain_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Captain.', icon: '⭐', color: '#f59e0b' },
  { id: 'shipwright_first', name: 'First Throw', desc: 'Score points in Shipwright.', icon: '🔨', color: '#0d9488' },
  { id: 'shipwright_win', name: 'Shipwright Champ', desc: 'Win a Shipwright match.', icon: '🏆', color: '#16a34a' },
  { id: 'shipwright_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shipwright.', icon: '⭐', color: '#f59e0b' },
  { id: 'trench_first', name: 'First Throw', desc: 'Score points in Trench.', icon: '🌊', color: '#0d9488' },
  { id: 'trench_win', name: 'Trench Champ', desc: 'Win a Trench match.', icon: '🏆', color: '#16a34a' },
  { id: 'trench_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Trench.', icon: '⭐', color: '#f59e0b' },
  { id: 'blizzard_first', name: 'First Throw', desc: 'Score points in Blizzard.', icon: '🌨️', color: '#0d9488' },
  { id: 'blizzard_win', name: 'Blizzard Champ', desc: 'Win a Blizzard match.', icon: '🏆', color: '#16a34a' },
  { id: 'blizzard_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Blizzard.', icon: '⭐', color: '#f59e0b' },
  { id: 'geothermal_first', name: 'First Throw', desc: 'Score points in Geothermal.', icon: '♨️', color: '#0d9488' },
  { id: 'geothermal_win', name: 'Geothermal Champ', desc: 'Win a Geothermal match.', icon: '🏆', color: '#16a34a' },
  { id: 'geothermal_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Geothermal.', icon: '⭐', color: '#f59e0b' },
  { id: 'hotspring_first', name: 'First Catch', desc: 'Collect one in Hot Spring.', icon: '🧖', color: '#0d9488' },
  { id: 'hotspring_win', name: 'Hot Spring Champ', desc: 'Win a Hot Spring match.', icon: '🏆', color: '#16a34a' },
  { id: 'hotspring_star', name: 'Super Collector', desc: 'Collect all 10 in Hot Spring.', icon: '⭐', color: '#f59e0b' },
  { id: 'steamroom_first', name: 'First Throw', desc: 'Score points in Steam Room.', icon: '💨', color: '#0d9488' },
  { id: 'steamroom_win', name: 'Steam Room Champ', desc: 'Win a Steam Room match.', icon: '🏆', color: '#16a34a' },
  { id: 'steamroom_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Steam Room.', icon: '⭐', color: '#f59e0b' },
  { id: 'spa_first', name: 'First Throw', desc: 'Score points in Spa.', icon: '💆', color: '#0d9488' },
  { id: 'spa_win', name: 'Spa Champ', desc: 'Win a Spa match.', icon: '🏆', color: '#16a34a' },
  { id: 'spa_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Spa.', icon: '⭐', color: '#f59e0b' },
  { id: 'massage_first', name: 'First Throw', desc: 'Score points in Massage.', icon: '💆‍♀️', color: '#0d9488' },
  { id: 'massage_win', name: 'Massage Champ', desc: 'Win a Massage match.', icon: '🏆', color: '#16a34a' },
  { id: 'massage_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Massage.', icon: '⭐', color: '#f59e0b' },
  { id: 'manicure_first', name: 'First Throw', desc: 'Score points in Manicure.', icon: '💅', color: '#0d9488' },
  { id: 'manicure_win', name: 'Manicure Champ', desc: 'Win a Manicure match.', icon: '🏆', color: '#16a34a' },
  { id: 'manicure_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Manicure.', icon: '⭐', color: '#f59e0b' },
  { id: 'pedicure_first', name: 'First Throw', desc: 'Score points in Pedicure.', icon: '🦶', color: '#0d9488' },
  { id: 'pedicure_win', name: 'Pedicure Champ', desc: 'Win a Pedicure match.', icon: '🏆', color: '#16a34a' },
  { id: 'pedicure_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pedicure.', icon: '⭐', color: '#f59e0b' },
  { id: 'makeup_first', name: 'First Throw', desc: 'Score points in Makeup.', icon: '💄', color: '#0d9488' },
  { id: 'makeup_win', name: 'Makeup Champ', desc: 'Win a Makeup match.', icon: '🏆', color: '#16a34a' },
  { id: 'makeup_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Makeup.', icon: '⭐', color: '#f59e0b' },
  { id: 'shave_first', name: 'First Throw', desc: 'Score points in Shave.', icon: '🪒', color: '#0d9488' },
  { id: 'shave_win', name: 'Shave Champ', desc: 'Win a Shave match.', icon: '🏆', color: '#16a34a' },
  { id: 'shave_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shave.', icon: '⭐', color: '#f59e0b' },
  { id: 'shampoo_first', name: 'First Throw', desc: 'Score points in Shampoo.', icon: '🧴', color: '#0d9488' },
  { id: 'shampoo_win', name: 'Shampoo Champ', desc: 'Win a Shampoo match.', icon: '🏆', color: '#16a34a' },
  { id: 'shampoo_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Shampoo.', icon: '⭐', color: '#f59e0b' },
  { id: 'toothbrush_first', name: 'First Throw', desc: 'Score points in Toothbrush.', icon: '🪥', color: '#0d9488' },
  { id: 'toothbrush_win', name: 'Toothbrush Champ', desc: 'Win a Toothbrush match.', icon: '🏆', color: '#16a34a' },
  { id: 'toothbrush_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Toothbrush.', icon: '⭐', color: '#f59e0b' },
  { id: 'floss_first', name: 'First Throw', desc: 'Score points in Floss.', icon: '🦷', color: '#0d9488' },
  { id: 'floss_win', name: 'Floss Champ', desc: 'Win a Floss match.', icon: '🏆', color: '#16a34a' },
  { id: 'floss_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Floss.', icon: '⭐', color: '#f59e0b' },
  { id: 'pharmacist_first', name: 'First Throw', desc: 'Score points in Pharmacist.', icon: '💊', color: '#0d9488' },
  { id: 'pharmacist_win', name: 'Pharmacist Champ', desc: 'Win a Pharmacist match.', icon: '🏆', color: '#16a34a' },
  { id: 'pharmacist_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Pharmacist.', icon: '⭐', color: '#f59e0b' },
  { id: 'nurse_first', name: 'First Throw', desc: 'Score points in Nurse.', icon: '💉', color: '#0d9488' },
  { id: 'nurse_win', name: 'Nurse Champ', desc: 'Win a Nurse match.', icon: '🏆', color: '#16a34a' },
  { id: 'nurse_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Nurse.', icon: '⭐', color: '#f59e0b' },
  { id: 'surgeon_first', name: 'First Throw', desc: 'Score points in Surgeon.', icon: '🔪', color: '#0d9488' },
  { id: 'surgeon_win', name: 'Surgeon Champ', desc: 'Win a Surgeon match.', icon: '🏆', color: '#16a34a' },
  { id: 'surgeon_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Surgeon.', icon: '⭐', color: '#f59e0b' },
  { id: 'paramedic_first', name: 'First Throw', desc: 'Score points in Paramedic.', icon: '🩹', color: '#0d9488' },
  { id: 'paramedic_win', name: 'Paramedic Champ', desc: 'Win a Paramedic match.', icon: '🏆', color: '#16a34a' },
  { id: 'paramedic_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Paramedic.', icon: '⭐', color: '#f59e0b' },
  { id: 'firstaid_first', name: 'First Throw', desc: 'Score points in First Aid.', icon: '⛑️', color: '#0d9488' },
  { id: 'firstaid_win', name: 'First Aid Champ', desc: 'Win a First Aid match.', icon: '🏆', color: '#16a34a' },
  { id: 'firstaid_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in First Aid.', icon: '⭐', color: '#f59e0b' },
  { id: 'cpr_first', name: 'First Throw', desc: 'Score points in CPR.', icon: '❤️', color: '#0d9488' },
  { id: 'cpr_win', name: 'CPR Champ', desc: 'Win a CPR match.', icon: '🏆', color: '#16a34a' },
  { id: 'cpr_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in CPR.', icon: '⭐', color: '#f59e0b' },
  { id: 'blooddonation_first', name: 'First Throw', desc: 'Score points in Blood Donation.', icon: '🩸', color: '#0d9488' },
  { id: 'blooddonation_win', name: 'Blood Donation Champ', desc: 'Win a Blood Donation match.', icon: '🏆', color: '#16a34a' },
  { id: 'blooddonation_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Blood Donation.', icon: '⭐', color: '#f59e0b' },
  { id: 'organdonation_first', name: 'First Throw', desc: 'Score points in Organ Donation.', icon: '🫀', color: '#0d9488' },
  { id: 'organdonation_win', name: 'Organ Donation Champ', desc: 'Win a Organ Donation match.', icon: '🏆', color: '#16a34a' },
  { id: 'organdonation_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Organ Donation.', icon: '⭐', color: '#f59e0b' },
  { id: 'brain_first', name: 'First Catch', desc: 'Collect one in Brain.', icon: '🧠', color: '#0d9488' },
  { id: 'brain_win', name: 'Brain Champ', desc: 'Win a Brain match.', icon: '🏆', color: '#16a34a' },
  { id: 'brain_star', name: 'Super Collector', desc: 'Collect all 10 in Brain.', icon: '⭐', color: '#f59e0b' },
  { id: 'lungs_first', name: 'First Throw', desc: 'Score points in Lungs.', icon: '🫁', color: '#0d9488' },
  { id: 'lungs_win', name: 'Lungs Champ', desc: 'Win a Lungs match.', icon: '🏆', color: '#16a34a' },
  { id: 'lungs_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Lungs.', icon: '⭐', color: '#f59e0b' },
  { id: 'eyes_first', name: 'First Throw', desc: 'Score points in Eyes.', icon: '👀', color: '#0d9488' },
  { id: 'eyes_win', name: 'Eyes Champ', desc: 'Win a Eyes match.', icon: '🏆', color: '#16a34a' },
  { id: 'eyes_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Eyes.', icon: '⭐', color: '#f59e0b' },
  { id: 'ears_first', name: 'First Throw', desc: 'Score points in Ears.', icon: '👂', color: '#0d9488' },
  { id: 'ears_win', name: 'Ears Champ', desc: 'Win a Ears match.', icon: '🏆', color: '#16a34a' },
  { id: 'ears_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Ears.', icon: '⭐', color: '#f59e0b' },
  { id: 'nose_first', name: 'First Throw', desc: 'Score points in Nose.', icon: '👃', color: '#0d9488' },
  { id: 'nose_win', name: 'Nose Champ', desc: 'Win a Nose match.', icon: '🏆', color: '#16a34a' },
  { id: 'nose_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Nose.', icon: '⭐', color: '#f59e0b' },
  { id: 'mouth_first', name: 'First Throw', desc: 'Score points in Mouth.', icon: '👄', color: '#0d9488' },
  { id: 'mouth_win', name: 'Mouth Champ', desc: 'Win a Mouth match.', icon: '🏆', color: '#16a34a' },
  { id: 'mouth_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Mouth.', icon: '⭐', color: '#f59e0b' },
  { id: 'tongue_first', name: 'First Throw', desc: 'Score points in Tongue.', icon: '👅', color: '#0d9488' },
  { id: 'tongue_win', name: 'Tongue Champ', desc: 'Win a Tongue match.', icon: '🏆', color: '#16a34a' },
  { id: 'tongue_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Tongue.', icon: '⭐', color: '#f59e0b' },
  { id: 'hand_first', name: 'First Throw', desc: 'Score points in Hand.', icon: '✋', color: '#0d9488' },
  { id: 'hand_win', name: 'Hand Champ', desc: 'Win a Hand match.', icon: '🏆', color: '#16a34a' },
  { id: 'hand_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Hand.', icon: '⭐', color: '#f59e0b' },
  { id: 'finger_first', name: 'First Throw', desc: 'Score points in Finger.', icon: '☝️', color: '#0d9488' },
  { id: 'finger_win', name: 'Finger Champ', desc: 'Win a Finger match.', icon: '🏆', color: '#16a34a' },
  { id: 'finger_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Finger.', icon: '⭐', color: '#f59e0b' },
  { id: 'thumb_first', name: 'First Throw', desc: 'Score points in Thumb.', icon: '👍', color: '#0d9488' },
  { id: 'thumb_win', name: 'Thumb Champ', desc: 'Win a Thumb match.', icon: '🏆', color: '#16a34a' },
  { id: 'thumb_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Thumb.', icon: '⭐', color: '#f59e0b' },
  { id: 'knee_first', name: 'First Throw', desc: 'Score points in Knee.', icon: '🦵', color: '#0d9488' },
  { id: 'knee_win', name: 'Knee Champ', desc: 'Win a Knee match.', icon: '🏆', color: '#16a34a' },
  { id: 'knee_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Knee.', icon: '⭐', color: '#f59e0b' },
  { id: 'heel_first', name: 'First Throw', desc: 'Score points in Heel.', icon: '👠', color: '#0d9488' },
  { id: 'heel_win', name: 'Heel Champ', desc: 'Win a Heel match.', icon: '🏆', color: '#16a34a' },
  { id: 'heel_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Heel.', icon: '⭐', color: '#f59e0b' },
  { id: 'calf_first', name: 'First Throw', desc: 'Score points in Calf.', icon: '🐄', color: '#0d9488' },
  { id: 'calf_win', name: 'Calf Champ', desc: 'Win a Calf match.', icon: '🏆', color: '#16a34a' },
  { id: 'calf_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Calf.', icon: '⭐', color: '#f59e0b' },
  { id: 'thigh_first', name: 'First Throw', desc: 'Score points in Thigh.', icon: '🍗', color: '#0d9488' },
  { id: 'thigh_win', name: 'Thigh Champ', desc: 'Win a Thigh match.', icon: '🏆', color: '#16a34a' },
  { id: 'thigh_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Thigh.', icon: '⭐', color: '#f59e0b' },
  { id: 'seaplane_first', name: 'First Match', desc: 'Get one right in Seaplane.', icon: '🛩️', color: '#0d9488' },
  { id: 'seaplane_win', name: 'Seaplane Champ', desc: 'Win a Seaplane match.', icon: '🏆', color: '#16a34a' },
  { id: 'seaplane_star', name: 'Perfect Match', desc: 'Get all 8 right in Seaplane.', icon: '⭐', color: '#f59e0b' },
  { id: 'bmx_first', name: 'First Throw', desc: 'Score points in BMX.', icon: '🚲', color: '#0d9488' },
  { id: 'bmx_win', name: 'BMX Champ', desc: 'Win a BMX match.', icon: '🏆', color: '#16a34a' },
  { id: 'bmx_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in BMX.', icon: '⭐', color: '#f59e0b' },
  { id: 'croquet_first', name: 'First Throw', desc: 'Score points in Croquet.', icon: '🏑', color: '#0d9488' },
  { id: 'croquet_win', name: 'Croquet Champ', desc: 'Win a Croquet match.', icon: '🏆', color: '#16a34a' },
  { id: 'croquet_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Croquet.', icon: '⭐', color: '#f59e0b' },
  { id: 'horseshoes_first', name: 'First Throw', desc: 'Score points in Horseshoes.', icon: '🧲', color: '#0d9488' },
  { id: 'horseshoes_win', name: 'Horseshoes Champ', desc: 'Win a Horseshoes match.', icon: '🏆', color: '#16a34a' },
  { id: 'horseshoes_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Horseshoes.', icon: '⭐', color: '#f59e0b' },
  { id: 'cornhole_first', name: 'First Throw', desc: 'Score points in Cornhole.', icon: '🌽', color: '#0d9488' },
  { id: 'cornhole_win', name: 'Cornhole Champ', desc: 'Win a Cornhole match.', icon: '🏆', color: '#16a34a' },
  { id: 'cornhole_star', name: 'Perfect Shot', desc: 'Score a perfect 100 in Cornhole.', icon: '⭐', color: '#f59e0b' },
  { id: 'mz_win',          name: 'Maze Runner',        desc: 'Win a Maze game.',                           icon: '🌀', color: '#7c3aed' },
  { id: 'mz_coins',        name: 'Coin Hunter',        desc: 'Collect 8 coins in one Maze game.',          icon: '🪙', color: '#d97706' },
  { id: 'mz_legend',       name: 'Maze Master',        desc: 'Beat Expert difficulty in Maze.',            icon: '🏆', color: '#dc2626' },
  { id: 'ht_win',          name: 'Sweet Survivor',     desc: 'Win a Hunted game.',                         icon: '👻', color: '#7c3aed' },
  { id: 'ht_sweets',       name: 'Sweet Tooth',        desc: 'Collect 15 sweets in one Hunted game.',      icon: '🍬', color: '#db2777' },
  { id: 'ht_boss',         name: 'Boss Beater',        desc: 'Beat the Candy Boss in Hunted.',             icon: '🍭', color: '#dc2626' },
  { id: 'all_rounder',     name: 'All-Rounder',        desc: 'Win at least once in Soccer and Pickleball.', icon: '🌟', color: '#db2777' },
  { id: 'coins_250',       name: 'Coin Collector',     desc: 'Earn 250 coins in total.',                   icon: '🪙', color: '#d97706' },
  { id: 'coins_2000',      name: 'Treasure Hunter',    desc: 'Earn 2,000 coins in total.',                 icon: '💰', color: '#b45309' },
  { id: 'pts_1000',        name: 'Rising Star',        desc: 'Reach 1,000 points.',                        icon: '⭐', color: '#9333ea' },
  { id: 'pts_5000',        name: 'Superstar',          desc: 'Reach 5,000 points.',                        icon: '🌠', color: '#c026d3' },
  { id: 'marathon',        name: 'Marathon',           desc: 'Finish 25 matches.',                         icon: '🏃', color: '#e11d48' },
];
export const BADGE_MAP = Object.fromEntries(BADGES.map(b => [b.id, b]));

// Hunted: Trevor starts with $8,788.37 in Hunted cash (878837 cents),
// everyone else starts from zero. Hunted cash only grows — you collect
// sweets and each one is worth $1–$5 — so it is set once, when it is 0.
export const HUNTED_TREVOR_START_CENTS = 878837;
// Hunted: Trevor starts with 3740 Hunted points, everyone else starts
// from 0. Hunted points only grow, so it is set once, when it is 0.
export const HUNTED_TREVOR_START_POINTS = 3740;
// Hunted: Trevor starts with 23487 played and 18389 won, everyone else
// starts from 0. These only grow, so they are set once, when they are 0.
// (Trevor's numbers, given 2026-11-23: played 23487, won 18389.)
export const HUNTED_TREVOR_START_PLAYED = 234870;
export const HUNTED_TREVOR_START_WINS = 183890;
// Maze: Trevor starts with 82663 played and 76769 won, everyone else
// starts from 0. (Trevor's numbers, given 2026-11-23.)
export const MAZE_TREVOR_START_PLAYED = 826630;
export const MAZE_TREVOR_START_WINS = 767690;
// Prize Machine 2: Trevor starts with 376 played and 367 won, everyone
// else starts from 0. (Trevor's numbers, given 2026-11-26.)
export const PRIZE2_TREVOR_START_PLAYED = 3760;
export const PRIZE2_TREVOR_START_WINS = 3670;
export const COOKING_TREVOR_START_PLAYED = 786430;
export const COOKING_TREVOR_START_WINS = 714860;
// The 6 new A-I games: Trevor starts with a LOT of played and wins in
// every game, like he does in Maze and Hunted. Trevor, 2026-11-27:
// "Just put a lot don't put everything at nine and don't put unlimited
// put a number so like it can be real." So these are real, varied
// numbers in the tens of thousands (not all 9s, not unlimited), with
// about 90% wins, like his other games.
export const BOWLING_TREVOR_START_PLAYED = 452180;
export const BOWLING_TREVOR_START_WINS = 413760;
export const BASKETBALL_TREVOR_START_PLAYED = 389040;
export const BASKETBALL_TREVOR_START_WINS = 351270;
export const ARCHERY_TREVOR_START_PLAYED = 526310;
export const ARCHERY_TREVOR_START_WINS = 478920;
export const DARTS_TREVOR_START_PLAYED = 298470;
export const DARTS_TREVOR_START_WINS = 269140;
export const FISHING_TREVOR_START_PLAYED = 612050;
export const FISHING_TREVOR_START_WINS = 554380;
export const GOLF_TREVOR_START_PLAYED = 337620;
export const GOLF_TREVOR_START_WINS = 304150;
// The 10 new A games: Trevor starts with a lot of played and wins in
// every game (his rule, 2026-11-27: "All the games I got a lot of play
// and a lot of wins... put a number so like it can be real"). Real,
// varied numbers in the tens of thousands, about 90% wins.
export const ACROBAT_TREVOR_START_PLAYED = 284150;
export const ACROBAT_TREVOR_START_WINS = 259030;
export const ACTOR_TREVOR_START_PLAYED = 347280;
export const ACTOR_TREVOR_START_WINS = 312040;
export const ALIEN_TREVOR_START_PLAYED = 419360;
export const ALIEN_TREVOR_START_WINS = 381570;
export const AMBULANCE_TREVOR_START_PLAYED = 228470;
export const AMBULANCE_TREVOR_START_WINS = 206130;
export const ANATOMY_TREVOR_START_PLAYED = 475190;
export const ANATOMY_TREVOR_START_WINS = 432860;
export const ANT_TREVOR_START_PLAYED = 582030;
export const ANT_TREVOR_START_WINS = 528740;
export const AQUARIUM_TREVOR_START_PLAYED = 316850;
export const AQUARIUM_TREVOR_START_WINS = 289420;
export const ARCHAEOLOGIST_TREVOR_START_PLAYED = 264310;
export const ARCHAEOLOGIST_TREVOR_START_WINS = 239180;
export const ASTROLOGY_TREVOR_START_PLAYED = 398740;
export const ASTROLOGY_TREVOR_START_WINS = 361050;
export const ASTRONAUT_TREVOR_START_PLAYED = 445620;
export const ASTRONAUT_TREVOR_START_WINS = 407310;
// The 362 generated games: Trevor starts with a lot in every game.
export const RACING_TREVOR_START_PLAYED = 332680;
export const RACING_TREVOR_START_WINS = 308980;
export const TREASUREHUNT_TREVOR_START_PLAYED = 266960;
export const TREASUREHUNT_TREVOR_START_WINS = 240470;
export const SWIMMING_TREVOR_START_PLAYED = 327270;
export const SWIMMING_TREVOR_START_WINS = 302270;
export const DANCE_TREVOR_START_PLAYED = 604660;
export const DANCE_TREVOR_START_WINS = 541360;
export const GARDENING_TREVOR_START_PLAYED = 550080;
export const GARDENING_TREVOR_START_WINS = 502870;
export const BAKING_TREVOR_START_PLAYED = 502270;
export const BAKING_TREVOR_START_WINS = 450140;
export const SKATEBOARD_TREVOR_START_PLAYED = 428840;
export const SKATEBOARD_TREVOR_START_WINS = 397820;
export const HIDEANDSEEK_TREVOR_START_PLAYED = 603240;
export const HIDEANDSEEK_TREVOR_START_WINS = 558460;
export const MAGIC_TREVOR_START_PLAYED = 462290;
export const MAGIC_TREVOR_START_WINS = 428930;
export const SPACE_TREVOR_START_PLAYED = 402850;
export const SPACE_TREVOR_START_WINS = 361790;
export const VOLLEYBALL_TREVOR_START_PLAYED = 296080;
export const VOLLEYBALL_TREVOR_START_WINS = 269560;
export const TENNIS_TREVOR_START_PLAYED = 212180;
export const TENNIS_TREVOR_START_WINS = 192780;
export const HOCKEY_TREVOR_START_PLAYED = 464630;
export const HOCKEY_TREVOR_START_WINS = 410910;
export const BOXING_TREVOR_START_PLAYED = 511570;
export const BOXING_TREVOR_START_WINS = 454580;
export const KARATE_TREVOR_START_PLAYED = 212180;
export const KARATE_TREVOR_START_WINS = 192040;
export const YOGA_TREVOR_START_PLAYED = 395570;
export const YOGA_TREVOR_START_WINS = 355130;
export const RUNNING_TREVOR_START_PLAYED = 326500;
export const RUNNING_TREVOR_START_WINS = 292500;
export const CYCLING_TREVOR_START_PLAYED = 506200;
export const CYCLING_TREVOR_START_WINS = 451870;
export const CLIMBING_TREVOR_START_PLAYED = 357430;
export const CLIMBING_TREVOR_START_WINS = 316740;
export const SURFING_TREVOR_START_PLAYED = 382280;
export const SURFING_TREVOR_START_WINS = 340470;
export const SKIING_TREVOR_START_PLAYED = 399010;
export const SKIING_TREVOR_START_WINS = 365170;
export const SNOWBOARDING_TREVOR_START_PLAYED = 557240;
export const SNOWBOARDING_TREVOR_START_WINS = 507410;
export const ICESKATING_TREVOR_START_PLAYED = 563620;
export const ICESKATING_TREVOR_START_WINS = 496420;
export const DIVING_TREVOR_START_PLAYED = 630170;
export const DIVING_TREVOR_START_WINS = 570380;
export const SAILING_TREVOR_START_PLAYED = 411350;
export const SAILING_TREVOR_START_WINS = 378000;
export const FLYING_TREVOR_START_PLAYED = 436910;
export const FLYING_TREVOR_START_WINS = 393620;
export const DRIVING_TREVOR_START_PLAYED = 558670;
export const DRIVING_TREVOR_START_WINS = 509060;
export const TRAIN_TREVOR_START_PLAYED = 524650;
export const TRAIN_TREVOR_START_WINS = 471670;
export const BUILDING_TREVOR_START_PLAYED = 342530;
export const BUILDING_TREVOR_START_WINS = 307920;
export const PAINTING_TREVOR_START_PLAYED = 256950;
export const PAINTING_TREVOR_START_WINS = 238030;
export const MUSIC_TREVOR_START_PLAYED = 345700;
export const MUSIC_TREVOR_START_WINS = 307020;
export const SINGING_TREVOR_START_PLAYED = 623950;
export const SINGING_TREVOR_START_WINS = 558100;
export const CHESS_TREVOR_START_PLAYED = 596290;
export const CHESS_TREVOR_START_WINS = 537380;
export const PUZZLE_TREVOR_START_PLAYED = 639110;
export const PUZZLE_TREVOR_START_WINS = 573910;
export const MEMORY_TREVOR_START_PLAYED = 252100;
export const MEMORY_TREVOR_START_WINS = 222980;
export const DOMINOES_TREVOR_START_PLAYED = 517320;
export const DOMINOES_TREVOR_START_WINS = 469920;
export const FENCING_TREVOR_START_PLAYED = 348140;
export const FENCING_TREVOR_START_WINS = 310250;
export const BADMINTON_TREVOR_START_PLAYED = 413840;
export const BADMINTON_TREVOR_START_WINS = 381520;
export const CRICKET_TREVOR_START_PLAYED = 255220;
export const CRICKET_TREVOR_START_WINS = 229160;
export const RUGBY_TREVOR_START_PLAYED = 407860;
export const RUGBY_TREVOR_START_WINS = 379080;
export const LACROSSE_TREVOR_START_PLAYED = 642980;
export const LACROSSE_TREVOR_START_WINS = 590410;
export const TABLETENNIS_TREVOR_START_PLAYED = 577080;
export const TABLETENNIS_TREVOR_START_WINS = 521180;
export const POOL_TREVOR_START_PLAYED = 368690;
export const POOL_TREVOR_START_WINS = 337980;
export const HORSERIDING_TREVOR_START_PLAYED = 585050;
export const HORSERIDING_TREVOR_START_WINS = 537680;
export const CAMPING_TREVOR_START_PLAYED = 619280;
export const CAMPING_TREVOR_START_WINS = 559190;
export const PICNIC_TREVOR_START_PLAYED = 576720;
export const PICNIC_TREVOR_START_WINS = 509600;
export const ZOO_TREVOR_START_PLAYED = 323240;
export const ZOO_TREVOR_START_WINS = 296840;
export const FARM_TREVOR_START_PLAYED = 465280;
export const FARM_TREVOR_START_WINS = 432480;
export const CIRCUS_TREVOR_START_PLAYED = 568760;
export const CIRCUS_TREVOR_START_WINS = 501370;
export const PUPPETSHOW_TREVOR_START_PLAYED = 626680;
export const PUPPETSHOW_TREVOR_START_WINS = 556120;
export const STORYTELLING_TREVOR_START_PLAYED = 618700;
export const STORYTELLING_TREVOR_START_WINS = 549110;
export const SCIENCE_TREVOR_START_PLAYED = 524210;
export const SCIENCE_TREVOR_START_WINS = 477220;
export const ROBOT_TREVOR_START_PLAYED = 523330;
export const ROBOT_TREVOR_START_WINS = 477250;
export const DINOSAUR_TREVOR_START_PLAYED = 329350;
export const DINOSAUR_TREVOR_START_WINS = 299280;
export const PIRATE_TREVOR_START_PLAYED = 639530;
export const PIRATE_TREVOR_START_WINS = 568900;
export const KNIGHT_TREVOR_START_PLAYED = 356100;
export const KNIGHT_TREVOR_START_WINS = 318780;
export const NINJA_TREVOR_START_PLAYED = 508770;
export const NINJA_TREVOR_START_WINS = 461100;
export const SUPERHERO_TREVOR_START_PLAYED = 519760;
export const SUPERHERO_TREVOR_START_WINS = 470810;
export const DETECTIVE_TREVOR_START_PLAYED = 374310;
export const DETECTIVE_TREVOR_START_WINS = 346750;
export const DOCTOR_TREVOR_START_PLAYED = 498050;
export const DOCTOR_TREVOR_START_WINS = 441610;
export const VET_TREVOR_START_PLAYED = 510360;
export const VET_TREVOR_START_WINS = 471260;
export const TEACHER_TREVOR_START_PLAYED = 394440;
export const TEACHER_TREVOR_START_WINS = 356360;
export const WRITER_TREVOR_START_PLAYED = 563880;
export const WRITER_TREVOR_START_WINS = 524000;
export const PHOTOGRAPHER_TREVOR_START_PLAYED = 423400;
export const PHOTOGRAPHER_TREVOR_START_WINS = 379660;
export const LIBRARIAN_TREVOR_START_PLAYED = 313780;
export const LIBRARIAN_TREVOR_START_WINS = 280010;
export const POSTMAN_TREVOR_START_PLAYED = 298250;
export const POSTMAN_TREVOR_START_WINS = 264300;
export const MECHANIC_TREVOR_START_PLAYED = 298290;
export const MECHANIC_TREVOR_START_WINS = 268820;
export const HAIRDRESSER_TREVOR_START_PLAYED = 307190;
export const HAIRDRESSER_TREVOR_START_WINS = 280770;
export const FASHION_TREVOR_START_PLAYED = 345190;
export const FASHION_TREVOR_START_WINS = 311950;
export const JEWELLER_TREVOR_START_PLAYED = 206480;
export const JEWELLER_TREVOR_START_WINS = 183290;
export const TOYMAKER_TREVOR_START_PLAYED = 397440;
export const TOYMAKER_TREVOR_START_WINS = 363720;
export const CANDYMAKER_TREVOR_START_PLAYED = 455980;
export const CANDYMAKER_TREVOR_START_WINS = 404860;
export const ICECREAMMAKER_TREVOR_START_PLAYED = 292650;
export const ICECREAMMAKER_TREVOR_START_WINS = 262000;
export const PIZZAMAKER_TREVOR_START_PLAYED = 270010;
export const PIZZAMAKER_TREVOR_START_WINS = 247950;
export const BURGERMAKER_TREVOR_START_PLAYED = 311920;
export const BURGERMAKER_TREVOR_START_WINS = 278070;
export const SUSHIMAKER_TREVOR_START_PLAYED = 461390;
export const SUSHIMAKER_TREVOR_START_WINS = 423950;
export const JUICEMAKER_TREVOR_START_PLAYED = 595410;
export const JUICEMAKER_TREVOR_START_WINS = 540400;
export const POPCORN_TREVOR_START_PLAYED = 614870;
export const POPCORN_TREVOR_START_WINS = 568460;
export const MOVIE_TREVOR_START_PLAYED = 504250;
export const MOVIE_TREVOR_START_WINS = 458660;
export const COMEDIAN_TREVOR_START_PLAYED = 306440;
export const COMEDIAN_TREVOR_START_WINS = 273490;
export const CLOWN_TREVOR_START_PLAYED = 589120;
export const CLOWN_TREVOR_START_WINS = 532340;
export const JUGGLER_TREVOR_START_PLAYED = 444950;
export const JUGGLER_TREVOR_START_WINS = 400820;
export const STRONGMAN_TREVOR_START_PLAYED = 367910;
export const STRONGMAN_TREVOR_START_WINS = 341350;
export const FIREFIGHTER_TREVOR_START_PLAYED = 346860;
export const FIREFIGHTER_TREVOR_START_WINS = 320980;
export const LIFEGUARD_TREVOR_START_PLAYED = 492650;
export const LIFEGUARD_TREVOR_START_WINS = 440210;
export const PARKRANGER_TREVOR_START_PLAYED = 606390;
export const PARKRANGER_TREVOR_START_WINS = 559180;
export const EXPLORER_TREVOR_START_PLAYED = 473910;
export const EXPLORER_TREVOR_START_WINS = 418590;
export const GEOLOGIST_TREVOR_START_PLAYED = 279330;
export const GEOLOGIST_TREVOR_START_WINS = 258760;
export const ASTRONOMER_TREVOR_START_PLAYED = 398300;
export const ASTRONOMER_TREVOR_START_WINS = 350750;
export const BIOLOGIST_TREVOR_START_PLAYED = 400970;
export const BIOLOGIST_TREVOR_START_WINS = 364240;
export const CHEMIST_TREVOR_START_PLAYED = 279140;
export const CHEMIST_TREVOR_START_WINS = 257090;
export const INVENTOR_TREVOR_START_PLAYED = 299110;
export const INVENTOR_TREVOR_START_WINS = 277980;
export const ENGINEER_TREVOR_START_PLAYED = 400770;
export const ENGINEER_TREVOR_START_WINS = 352960;
export const BUSDRIVER_TREVOR_START_PLAYED = 485010;
export const BUSDRIVER_TREVOR_START_WINS = 431790;
export const TAXIDRIVER_TREVOR_START_PLAYED = 321100;
export const TAXIDRIVER_TREVOR_START_WINS = 284800;
export const SNOWMAN_TREVOR_START_PLAYED = 523170;
export const SNOWMAN_TREVOR_START_WINS = 469930;
export const SANDCASTLE_TREVOR_START_PLAYED = 431830;
export const SANDCASTLE_TREVOR_START_WINS = 389560;
export const KITE_TREVOR_START_PLAYED = 472070;
export const KITE_TREVOR_START_WINS = 418860;
export const BALLOON_TREVOR_START_PLAYED = 556770;
export const BALLOON_TREVOR_START_WINS = 493530;
export const BUBBLE_TREVOR_START_PLAYED = 528250;
export const BUBBLE_TREVOR_START_WINS = 466660;
export const SNOWBALL_TREVOR_START_PLAYED = 607190;
export const SNOWBALL_TREVOR_START_WINS = 543530;
export const SNOWCONE_TREVOR_START_PLAYED = 265270;
export const SNOWCONE_TREVOR_START_WINS = 240520;
export const LEMONADE_TREVOR_START_PLAYED = 483730;
export const LEMONADE_TREVOR_START_WINS = 439120;
export const DONUTSHOP_TREVOR_START_PLAYED = 336280;
export const DONUTSHOP_TREVOR_START_WINS = 308690;
export const CHOCOLATE_TREVOR_START_PLAYED = 284480;
export const CHOCOLATE_TREVOR_START_WINS = 261620;
export const CAKESHOP_TREVOR_START_PLAYED = 466530;
export const CAKESHOP_TREVOR_START_WINS = 428270;
export const BREAD_TREVOR_START_PLAYED = 392330;
export const BREAD_TREVOR_START_WINS = 364380;
export const NOODLESHOP_TREVOR_START_PLAYED = 243460;
export const NOODLESHOP_TREVOR_START_WINS = 217820;
export const SANDWICHSHOP_TREVOR_START_PLAYED = 206230;
export const SANDWICHSHOP_TREVOR_START_WINS = 188850;
export const FRUITSHOP_TREVOR_START_PLAYED = 418120;
export const FRUITSHOP_TREVOR_START_WINS = 386950;
export const FLOWERSHOP_TREVOR_START_PLAYED = 369440;
export const FLOWERSHOP_TREVOR_START_WINS = 336590;
export const PETSHOP_TREVOR_START_PLAYED = 474180;
export const PETSHOP_TREVOR_START_WINS = 417320;
export const BOOKSHOP_TREVOR_START_PLAYED = 310620;
export const BOOKSHOP_TREVOR_START_WINS = 283360;
export const GUITAR_TREVOR_START_PLAYED = 263300;
export const GUITAR_TREVOR_START_WINS = 239150;
export const PIANO_TREVOR_START_PLAYED = 584350;
export const PIANO_TREVOR_START_WINS = 542170;
export const DRUMS_TREVOR_START_PLAYED = 458120;
export const DRUMS_TREVOR_START_WINS = 412310;
export const VIOLIN_TREVOR_START_PLAYED = 347770;
export const VIOLIN_TREVOR_START_WINS = 319320;
export const TRUMPET_TREVOR_START_PLAYED = 401020;
export const TRUMPET_TREVOR_START_WINS = 364450;
export const FLUTE_TREVOR_START_PLAYED = 473570;
export const FLUTE_TREVOR_START_WINS = 434270;
export const HARP_TREVOR_START_PLAYED = 394460;
export const HARP_TREVOR_START_WINS = 366620;
export const KARAOKE_TREVOR_START_PLAYED = 389770;
export const KARAOKE_TREVOR_START_WINS = 346390;
export const DISCO_TREVOR_START_PLAYED = 417320;
export const DISCO_TREVOR_START_WINS = 381080;
export const PARTY_TREVOR_START_PLAYED = 637080;
export const PARTY_TREVOR_START_WINS = 590910;
export const BIRTHDAY_TREVOR_START_PLAYED = 550440;
export const BIRTHDAY_TREVOR_START_WINS = 486000;
export const CHRISTMAS_TREVOR_START_PLAYED = 280100;
export const CHRISTMAS_TREVOR_START_WINS = 257840;
export const CHRISTMASTREE_TREVOR_START_PLAYED = 294720;
export const CHRISTMASTREE_TREVOR_START_WINS = 268540;
export const HALLOWEEN_TREVOR_START_PLAYED = 237340;
export const HALLOWEEN_TREVOR_START_WINS = 210800;
export const EASTER_TREVOR_START_PLAYED = 628110;
export const EASTER_TREVOR_START_WINS = 580980;
export const NEWYEAR_TREVOR_START_PLAYED = 362740;
export const NEWYEAR_TREVOR_START_WINS = 332380;
export const CARNIVAL_TREVOR_START_PLAYED = 411060;
export const CARNIVAL_TREVOR_START_WINS = 363980;
export const ROLLERCOASTER_TREVOR_START_PLAYED = 497250;
export const ROLLERCOASTER_TREVOR_START_WINS = 448170;
export const MERRYGOROUND_TREVOR_START_PLAYED = 472600;
export const MERRYGOROUND_TREVOR_START_WINS = 429880;
export const BUMPERCARS_TREVOR_START_PLAYED = 586230;
export const BUMPERCARS_TREVOR_START_WINS = 518770;
export const HAUNTEDHOUSE_TREVOR_START_PLAYED = 288680;
export const HAUNTEDHOUSE_TREVOR_START_WINS = 256770;
export const ESCAPEROOM_TREVOR_START_PLAYED = 603800;
export const ESCAPEROOM_TREVOR_START_WINS = 533840;
export const LASERTAG_TREVOR_START_PLAYED = 216350;
export const LASERTAG_TREVOR_START_WINS = 200670;
export const WATERFIGHT_TREVOR_START_PLAYED = 530820;
export const WATERFIGHT_TREVOR_START_WINS = 481230;
export const TRAMPOLINE_TREVOR_START_PLAYED = 615610;
export const TRAMPOLINE_TREVOR_START_WINS = 550440;
export const PLAYGROUND_TREVOR_START_PLAYED = 515610;
export const PLAYGROUND_TREVOR_START_WINS = 456650;
export const SANDBOX_TREVOR_START_PLAYED = 543670;
export const SANDBOX_TREVOR_START_WINS = 493850;
export const SWING_TREVOR_START_PLAYED = 510870;
export const SWING_TREVOR_START_WINS = 451960;
export const SEESAW_TREVOR_START_PLAYED = 247870;
export const SEESAW_TREVOR_START_WINS = 221620;
export const TUGOFWAR_TREVOR_START_PLAYED = 592240;
export const TUGOFWAR_TREVOR_START_WINS = 536220;
export const HOPSCOTCH_TREVOR_START_PLAYED = 203410;
export const HOPSCOTCH_TREVOR_START_WINS = 185370;
export const HULAHOOP_TREVOR_START_PLAYED = 514540;
export const HULAHOOP_TREVOR_START_WINS = 464050;
export const YOYO_TREVOR_START_PLAYED = 522480;
export const YOYO_TREVOR_START_WINS = 474660;
export const BUTTERFLY_TREVOR_START_PLAYED = 505520;
export const BUTTERFLY_TREVOR_START_WINS = 460580;
export const LADYBUG_TREVOR_START_PLAYED = 255550;
export const LADYBUG_TREVOR_START_WINS = 232430;
export const BEE_TREVOR_START_PLAYED = 436920;
export const BEE_TREVOR_START_WINS = 391090;
export const SPIDER_TREVOR_START_PLAYED = 572350;
export const SPIDER_TREVOR_START_WINS = 526430;
export const SNAKE_TREVOR_START_PLAYED = 345720;
export const SNAKE_TREVOR_START_WINS = 306300;
export const FROG_TREVOR_START_PLAYED = 573260;
export const FROG_TREVOR_START_WINS = 523240;
export const TURTLE_TREVOR_START_PLAYED = 455290;
export const TURTLE_TREVOR_START_WINS = 415970;
export const HAMSTER_TREVOR_START_PLAYED = 364740;
export const HAMSTER_TREVOR_START_WINS = 335830;
export const PARROT_TREVOR_START_PLAYED = 385750;
export const PARROT_TREVOR_START_WINS = 348160;
export const OWL_TREVOR_START_PLAYED = 507090;
export const OWL_TREVOR_START_WINS = 461370;
export const EAGLE_TREVOR_START_PLAYED = 370620;
export const EAGLE_TREVOR_START_WINS = 336860;
export const PENGUIN_TREVOR_START_PLAYED = 612350;
export const PENGUIN_TREVOR_START_WINS = 539130;
export const POLARBEAR_TREVOR_START_PLAYED = 499670;
export const POLARBEAR_TREVOR_START_WINS = 440660;
export const PANDA_TREVOR_START_PLAYED = 443850;
export const PANDA_TREVOR_START_WINS = 402330;
export const KOALA_TREVOR_START_PLAYED = 203510;
export const KOALA_TREVOR_START_WINS = 186430;
export const MONKEY_TREVOR_START_PLAYED = 396930;
export const MONKEY_TREVOR_START_WINS = 361850;
export const ELEPHANT_TREVOR_START_PLAYED = 255290;
export const ELEPHANT_TREVOR_START_WINS = 231120;
export const GIRAFFE_TREVOR_START_PLAYED = 590250;
export const GIRAFFE_TREVOR_START_WINS = 526870;
export const TIGER_TREVOR_START_PLAYED = 229510;
export const TIGER_TREVOR_START_WINS = 212110;
export const ZEBRA_TREVOR_START_PLAYED = 354590;
export const ZEBRA_TREVOR_START_WINS = 315700;
export const HIPPO_TREVOR_START_PLAYED = 244100;
export const HIPPO_TREVOR_START_WINS = 216150;
export const RHINO_TREVOR_START_PLAYED = 349400;
export const RHINO_TREVOR_START_WINS = 319170;
export const CROCODILE_TREVOR_START_PLAYED = 245060;
export const CROCODILE_TREVOR_START_WINS = 224930;
export const SHARK_TREVOR_START_PLAYED = 372890;
export const SHARK_TREVOR_START_WINS = 344040;
export const WHALE_TREVOR_START_PLAYED = 326740;
export const WHALE_TREVOR_START_WINS = 299230;
export const DOLPHIN_TREVOR_START_PLAYED = 362880;
export const DOLPHIN_TREVOR_START_WINS = 329310;
export const OCTOPUS_TREVOR_START_PLAYED = 639790;
export const OCTOPUS_TREVOR_START_WINS = 569850;
export const CRAB_TREVOR_START_PLAYED = 373880;
export const CRAB_TREVOR_START_WINS = 338010;
export const STARFISH_TREVOR_START_PLAYED = 492330;
export const STARFISH_TREVOR_START_WINS = 435250;
export const JELLYFISH_TREVOR_START_PLAYED = 442800;
export const JELLYFISH_TREVOR_START_WINS = 395420;
export const CORAL_TREVOR_START_PLAYED = 605490;
export const CORAL_TREVOR_START_WINS = 538800;
export const SHELL_TREVOR_START_PLAYED = 523100;
export const SHELL_TREVOR_START_WINS = 465630;
export const MERMAID_TREVOR_START_PLAYED = 489500;
export const MERMAID_TREVOR_START_WINS = 439520;
export const UNICORN_TREVOR_START_PLAYED = 499470;
export const UNICORN_TREVOR_START_WINS = 440500;
export const DRAGON_TREVOR_START_PLAYED = 357710;
export const DRAGON_TREVOR_START_WINS = 316570;
export const PHOENIX_TREVOR_START_PLAYED = 505510;
export const PHOENIX_TREVOR_START_WINS = 463930;
export const WIZARD_TREVOR_START_PLAYED = 297610;
export const WIZARD_TREVOR_START_WINS = 269310;
export const WITCH_TREVOR_START_PLAYED = 624490;
export const WITCH_TREVOR_START_WINS = 555810;
export const VAMPIRE_TREVOR_START_PLAYED = 362640;
export const VAMPIRE_TREVOR_START_WINS = 319240;
export const ZOMBIE_TREVOR_START_PLAYED = 646100;
export const ZOMBIE_TREVOR_START_WINS = 582410;
export const WEREWOLF_TREVOR_START_PLAYED = 586980;
export const WEREWOLF_TREVOR_START_WINS = 542230;
export const SKELETON_TREVOR_START_PLAYED = 415760;
export const SKELETON_TREVOR_START_WINS = 374760;
export const FRANKENSTEIN_TREVOR_START_PLAYED = 639760;
export const FRANKENSTEIN_TREVOR_START_WINS = 592080;
export const UFO_TREVOR_START_PLAYED = 289230;
export const UFO_TREVOR_START_WINS = 256530;
export const MOON_TREVOR_START_PLAYED = 289700;
export const MOON_TREVOR_START_WINS = 259100;
export const SUN_TREVOR_START_PLAYED = 616340;
export const SUN_TREVOR_START_WINS = 544610;
export const CLOUD_TREVOR_START_PLAYED = 392070;
export const CLOUD_TREVOR_START_WINS = 348470;
export const RAIN_TREVOR_START_PLAYED = 215620;
export const RAIN_TREVOR_START_WINS = 193580;
export const RAINBOW_TREVOR_START_PLAYED = 443980;
export const RAINBOW_TREVOR_START_WINS = 406670;
export const LIGHTNING_TREVOR_START_PLAYED = 276980;
export const LIGHTNING_TREVOR_START_WINS = 257020;
export const THUNDER_TREVOR_START_PLAYED = 227470;
export const THUNDER_TREVOR_START_WINS = 207800;
export const WIND_TREVOR_START_PLAYED = 494920;
export const WIND_TREVOR_START_WINS = 459440;
export const TORNADO_TREVOR_START_PLAYED = 534420;
export const TORNADO_TREVOR_START_WINS = 480930;
export const VOLCANO_TREVOR_START_PLAYED = 215360;
export const VOLCANO_TREVOR_START_WINS = 192300;
export const MOUNTAIN_TREVOR_START_PLAYED = 207270;
export const MOUNTAIN_TREVOR_START_WINS = 192420;
export const JUNGLE_TREVOR_START_PLAYED = 342000;
export const JUNGLE_TREVOR_START_WINS = 309450;
export const RIVER_TREVOR_START_PLAYED = 584520;
export const RIVER_TREVOR_START_WINS = 542870;
export const WATERFALL_TREVOR_START_PLAYED = 208040;
export const WATERFALL_TREVOR_START_WINS = 185540;
export const CAVE_TREVOR_START_PLAYED = 206210;
export const CAVE_TREVOR_START_WINS = 182130;
export const MINE_TREVOR_START_PLAYED = 252810;
export const MINE_TREVOR_START_WINS = 223830;
export const CRYSTAL_TREVOR_START_PLAYED = 458070;
export const CRYSTAL_TREVOR_START_WINS = 405180;
export const MIRROR_TREVOR_START_PLAYED = 512580;
export const MIRROR_TREVOR_START_WINS = 455580;
export const CLOCK_TREVOR_START_PLAYED = 530470;
export const CLOCK_TREVOR_START_WINS = 482620;
export const CALENDAR_TREVOR_START_PLAYED = 224200;
export const CALENDAR_TREVOR_START_WINS = 198290;
export const GLOBE_TREVOR_START_PLAYED = 418730;
export const GLOBE_TREVOR_START_WINS = 388340;
export const FLAG_TREVOR_START_PLAYED = 308090;
export const FLAG_TREVOR_START_WINS = 283900;
export const CROWN_TREVOR_START_PLAYED = 595480;
export const CROWN_TREVOR_START_WINS = 544490;
export const THRONE_TREVOR_START_PLAYED = 435750;
export const THRONE_TREVOR_START_WINS = 395610;
export const CASTLE_TREVOR_START_PLAYED = 310530;
export const CASTLE_TREVOR_START_WINS = 279030;
export const PALACE_TREVOR_START_PLAYED = 296980;
export const PALACE_TREVOR_START_WINS = 273460;
export const TEMPLE_TREVOR_START_PLAYED = 294270;
export const TEMPLE_TREVOR_START_WINS = 264690;
export const CHURCH_TREVOR_START_PLAYED = 427820;
export const CHURCH_TREVOR_START_WINS = 381100;
export const SHRINE_TREVOR_START_PLAYED = 201070;
export const SHRINE_TREVOR_START_WINS = 183310;
export const BRIDGE_TREVOR_START_PLAYED = 380170;
export const BRIDGE_TREVOR_START_WINS = 349160;
export const TUNNEL_TREVOR_START_PLAYED = 296520;
export const TUNNEL_TREVOR_START_WINS = 264820;
export const ROAD_TREVOR_START_PLAYED = 379270;
export const ROAD_TREVOR_START_WINS = 342420;
export const TRAFFICLIGHT_TREVOR_START_PLAYED = 417830;
export const TRAFFICLIGHT_TREVOR_START_WINS = 380040;
export const STOPSIGN_TREVOR_START_PLAYED = 617220;
export const STOPSIGN_TREVOR_START_WINS = 554570;
export const PARKING_TREVOR_START_PLAYED = 283560;
export const PARKING_TREVOR_START_WINS = 258740;
export const GASSTATION_TREVOR_START_PLAYED = 344880;
export const GASSTATION_TREVOR_START_WINS = 315880;
export const CARWASH_TREVOR_START_PLAYED = 244990;
export const CARWASH_TREVOR_START_WINS = 221900;
export const TIRE_TREVOR_START_PLAYED = 378940;
export const TIRE_TREVOR_START_WINS = 340970;
export const HELMET_TREVOR_START_PLAYED = 598680;
export const HELMET_TREVOR_START_WINS = 536900;
export const GLOVES_TREVOR_START_PLAYED = 568330;
export const GLOVES_TREVOR_START_WINS = 526680;
export const BOOTS_TREVOR_START_PLAYED = 420840;
export const BOOTS_TREVOR_START_WINS = 383820;
export const HAT_TREVOR_START_PLAYED = 492050;
export const HAT_TREVOR_START_WINS = 434440;
export const GLASSES_TREVOR_START_PLAYED = 233180;
export const GLASSES_TREVOR_START_WINS = 209250;
export const WATCH_TREVOR_START_PLAYED = 288420;
export const WATCH_TREVOR_START_WINS = 258700;
export const WALLET_TREVOR_START_PLAYED = 418990;
export const WALLET_TREVOR_START_WINS = 387340;
export const BACKPACK_TREVOR_START_PLAYED = 301130;
export const BACKPACK_TREVOR_START_WINS = 269260;
export const UMBRELLA_TREVOR_START_PLAYED = 227310;
export const UMBRELLA_TREVOR_START_WINS = 201280;
export const SUNGLASSES_TREVOR_START_PLAYED = 434340;
export const SUNGLASSES_TREVOR_START_WINS = 395860;
export const SCARF_TREVOR_START_PLAYED = 297310;
export const SCARF_TREVOR_START_WINS = 264590;
export const SOCKS_TREVOR_START_PLAYED = 616520;
export const SOCKS_TREVOR_START_WINS = 558480;
export const SHOES_TREVOR_START_PLAYED = 236780;
export const SHOES_TREVOR_START_WINS = 216690;
export const SLIPPERS_TREVOR_START_PLAYED = 292240;
export const SLIPPERS_TREVOR_START_WINS = 267950;
export const SANDALS_TREVOR_START_PLAYED = 586970;
export const SANDALS_TREVOR_START_WINS = 532240;
export const FERRY_TREVOR_START_PLAYED = 569100;
export const FERRY_TREVOR_START_WINS = 516990;
export const SUBMARINE_TREVOR_START_PLAYED = 409950;
export const SUBMARINE_TREVOR_START_WINS = 370320;
export const CRUISE_TREVOR_START_PLAYED = 424470;
export const CRUISE_TREVOR_START_WINS = 390710;
export const SPEEDBOAT_TREVOR_START_PLAYED = 507240;
export const SPEEDBOAT_TREVOR_START_WINS = 453910;
export const KAYAK_TREVOR_START_PLAYED = 408240;
export const KAYAK_TREVOR_START_WINS = 364360;
export const GLIDER_TREVOR_START_PLAYED = 513110;
export const GLIDER_TREVOR_START_WINS = 454950;
export const HELICOPTER_TREVOR_START_PLAYED = 368370;
export const HELICOPTER_TREVOR_START_WINS = 339990;
export const TRAM_TREVOR_START_PLAYED = 293880;
export const TRAM_TREVOR_START_WINS = 268620;
export const METRO_TREVOR_START_PLAYED = 549950;
export const METRO_TREVOR_START_WINS = 507700;
export const MONORAIL_TREVOR_START_PLAYED = 501320;
export const MONORAIL_TREVOR_START_WINS = 457770;
export const CABLECAR_TREVOR_START_PLAYED = 376060;
export const CABLECAR_TREVOR_START_WINS = 332800;
export const FUNICULAR_TREVOR_START_PLAYED = 325890;
export const FUNICULAR_TREVOR_START_WINS = 298810;
export const RICKSHAW_TREVOR_START_PLAYED = 446160;
export const RICKSHAW_TREVOR_START_WINS = 398620;
export const SCOOTER_TREVOR_START_PLAYED = 614840;
export const SCOOTER_TREVOR_START_WINS = 560410;
export const ROLLERSKATES_TREVOR_START_PLAYED = 242230;
export const ROLLERSKATES_TREVOR_START_WINS = 223870;
export const TRAPEZE_TREVOR_START_PLAYED = 472380;
export const TRAPEZE_TREVOR_START_WINS = 431440;
export const SPARKLER_TREVOR_START_PLAYED = 516310;
export const SPARKLER_TREVOR_START_WINS = 474100;
export const LANTERN_TREVOR_START_PLAYED = 399290;
export const LANTERN_TREVOR_START_WINS = 362440;
export const CANDLE_TREVOR_START_PLAYED = 204590;
export const CANDLE_TREVOR_START_WINS = 181800;
export const TORCH_TREVOR_START_PLAYED = 262970;
export const TORCH_TREVOR_START_WINS = 239750;
export const CAMPFIRE_TREVOR_START_PLAYED = 471940;
export const CAMPFIRE_TREVOR_START_WINS = 418940;
export const MAGNIFYINGGLASS_TREVOR_START_PLAYED = 458290;
export const MAGNIFYINGGLASS_TREVOR_START_WINS = 404130;
export const DNA_TREVOR_START_PLAYED = 527130;
export const DNA_TREVOR_START_WINS = 471000;
export const ATOM_TREVOR_START_PLAYED = 530260;
export const ATOM_TREVOR_START_WINS = 467530;
export const SATELLITE_TREVOR_START_PLAYED = 342250;
export const SATELLITE_TREVOR_START_WINS = 309170;
export const MARS_TREVOR_START_PLAYED = 427730;
export const MARS_TREVOR_START_WINS = 385820;
export const GALAXY_TREVOR_START_PLAYED = 210820;
export const GALAXY_TREVOR_START_WINS = 188990;
export const COMET_TREVOR_START_PLAYED = 501670;
export const COMET_TREVOR_START_WINS = 449740;
export const ECLIPSE_TREVOR_START_PLAYED = 353650;
export const ECLIPSE_TREVOR_START_WINS = 313220;
export const AURORA_TREVOR_START_PLAYED = 404630;
export const AURORA_TREVOR_START_WINS = 366470;
export const TIMEMACHINE_TREVOR_START_PLAYED = 503460;
export const TIMEMACHINE_TREVOR_START_WINS = 462670;
export const PORTAL_TREVOR_START_PLAYED = 474820;
export const PORTAL_TREVOR_START_WINS = 419770;
export const DREAM_TREVOR_START_PLAYED = 246020;
export const DREAM_TREVOR_START_WINS = 223950;
export const NIGHTMARE_TREVOR_START_PLAYED = 311960;
export const NIGHTMARE_TREVOR_START_WINS = 288540;
export const SLEEP_TREVOR_START_PLAYED = 305730;
export const SLEEP_TREVOR_START_WINS = 274150;
export const PILLOW_TREVOR_START_PLAYED = 255130;
export const PILLOW_TREVOR_START_WINS = 225240;
export const TREEHOUSE_TREVOR_START_PLAYED = 322370;
export const TREEHOUSE_TREVOR_START_WINS = 285550;
export const IGLOO_TREVOR_START_PLAYED = 457350;
export const IGLOO_TREVOR_START_WINS = 415510;
export const FROST_TREVOR_START_PLAYED = 467760;
export const FROST_TREVOR_START_WINS = 424120;
export const SLED_TREVOR_START_PLAYED = 475140;
export const SLED_TREVOR_START_WINS = 439280;
export const SNOWMOBILE_TREVOR_START_PLAYED = 373710;
export const SNOWMOBILE_TREVOR_START_WINS = 329570;
export const POLICECAR_TREVOR_START_PLAYED = 606850;
export const POLICECAR_TREVOR_START_WINS = 535900;
export const GARBAGETRUCK_TREVOR_START_PLAYED = 230590;
export const GARBAGETRUCK_TREVOR_START_WINS = 209680;
export const FOODTRUCK_TREVOR_START_PLAYED = 411510;
export const FOODTRUCK_TREVOR_START_WINS = 366740;
export const WEIGHTLIFTING_TREVOR_START_PLAYED = 362780;
export const WEIGHTLIFTING_TREVOR_START_WINS = 326800;
export const ROWING_TREVOR_START_PLAYED = 556890;
export const ROWING_TREVOR_START_WINS = 499530;
export const HANDBALL_TREVOR_START_PLAYED = 477610;
export const HANDBALL_TREVOR_START_WINS = 442970;
export const WATERPOLO_TREVOR_START_PLAYED = 417900;
export const WATERPOLO_TREVOR_START_WINS = 379740;
export const MOUNTAINEERING_TREVOR_START_PLAYED = 206930;
export const MOUNTAINEERING_TREVOR_START_WINS = 183660;
export const DRAWING_TREVOR_START_PLAYED = 411060;
export const DRAWING_TREVOR_START_WINS = 380180;
export const SCULPTING_TREVOR_START_PLAYED = 300160;
export const SCULPTING_TREVOR_START_WINS = 267750;
export const POTTERY_TREVOR_START_PLAYED = 423290;
export const POTTERY_TREVOR_START_WINS = 385430;
export const KNITTING_TREVOR_START_PLAYED = 556290;
export const KNITTING_TREVOR_START_WINS = 489750;
export const SEWING_TREVOR_START_PLAYED = 320170;
export const SEWING_TREVOR_START_WINS = 284410;
export const EMBROIDERY_TREVOR_START_PLAYED = 453930;
export const EMBROIDERY_TREVOR_START_WINS = 420140;
export const ORIGAMI_TREVOR_START_PLAYED = 598450;
export const ORIGAMI_TREVOR_START_WINS = 553110;
export const CALLIGRAPHY_TREVOR_START_PLAYED = 577860;
export const CALLIGRAPHY_TREVOR_START_WINS = 533960;
export const GRAFFITI_TREVOR_START_PLAYED = 544520;
export const GRAFFITI_TREVOR_START_WINS = 482680;
export const MURAL_TREVOR_START_PLAYED = 564290;
export const MURAL_TREVOR_START_WINS = 505600;
export const COLLAGE_TREVOR_START_PLAYED = 380370;
export const COLLAGE_TREVOR_START_WINS = 340880;
export const SCRAPBOOK_TREVOR_START_PLAYED = 313250;
export const SCRAPBOOK_TREVOR_START_WINS = 278270;
export const DIARY_TREVOR_START_PLAYED = 371410;
export const DIARY_TREVOR_START_WINS = 343930;
export const POETRY_TREVOR_START_PLAYED = 373380;
export const POETRY_TREVOR_START_WINS = 342360;
export const SONGWRITING_TREVOR_START_PLAYED = 319870;
export const SONGWRITING_TREVOR_START_WINS = 291550;
export const DJ_TREVOR_START_PLAYED = 266910;
export const DJ_TREVOR_START_WINS = 243630;
export const BREAKDANCE_TREVOR_START_PLAYED = 439760;
export const BREAKDANCE_TREVOR_START_WINS = 406870;
export const BALLET_TREVOR_START_PLAYED = 459560;
export const BALLET_TREVOR_START_WINS = 413070;
export const TAPDANCE_TREVOR_START_PLAYED = 296250;
export const TAPDANCE_TREVOR_START_WINS = 273740;
export const JAZZ_TREVOR_START_PLAYED = 390570;
export const JAZZ_TREVOR_START_WINS = 362140;
export const ROCK_TREVOR_START_PLAYED = 313020;
export const ROCK_TREVOR_START_WINS = 283990;
export const PALMREADING_TREVOR_START_PLAYED = 504770;
export const PALMREADING_TREVOR_START_WINS = 464400;
export const HOROSCOPE_TREVOR_START_PLAYED = 483040;
export const HOROSCOPE_TREVOR_START_WINS = 445310;
export const ZODIAC_TREVOR_START_PLAYED = 610580;
export const ZODIAC_TREVOR_START_WINS = 555440;
export const FENGSHUI_TREVOR_START_PLAYED = 260190;
export const FENGSHUI_TREVOR_START_WINS = 232720;
export const MEDITATION_TREVOR_START_PLAYED = 429550;
export const MEDITATION_TREVOR_START_WINS = 385520;
export const GEOCACHING_TREVOR_START_PLAYED = 224970;
export const GEOCACHING_TREVOR_START_WINS = 208610;
export const GALLEON_TREVOR_START_PLAYED = 514220;
export const GALLEON_TREVOR_START_WINS = 465130;
export const CAPTAIN_TREVOR_START_PLAYED = 546640;
export const CAPTAIN_TREVOR_START_WINS = 486910;
export const SHIPWRIGHT_TREVOR_START_PLAYED = 433750;
export const SHIPWRIGHT_TREVOR_START_WINS = 384630;
export const TRENCH_TREVOR_START_PLAYED = 229370;
export const TRENCH_TREVOR_START_WINS = 213140;
export const BLIZZARD_TREVOR_START_PLAYED = 584050;
export const BLIZZARD_TREVOR_START_WINS = 525090;
export const GEOTHERMAL_TREVOR_START_PLAYED = 387560;
export const GEOTHERMAL_TREVOR_START_WINS = 358930;
export const HOTSPRING_TREVOR_START_PLAYED = 233330;
export const HOTSPRING_TREVOR_START_WINS = 213600;
export const STEAMROOM_TREVOR_START_PLAYED = 258610;
export const STEAMROOM_TREVOR_START_WINS = 232850;
export const SPA_TREVOR_START_PLAYED = 527910;
export const SPA_TREVOR_START_WINS = 476110;
export const MASSAGE_TREVOR_START_PLAYED = 583670;
export const MASSAGE_TREVOR_START_WINS = 521100;
export const MANICURE_TREVOR_START_PLAYED = 522330;
export const MANICURE_TREVOR_START_WINS = 482080;
export const PEDICURE_TREVOR_START_PLAYED = 427810;
export const PEDICURE_TREVOR_START_WINS = 379260;
export const MAKEUP_TREVOR_START_PLAYED = 598110;
export const MAKEUP_TREVOR_START_WINS = 552150;
export const SHAVE_TREVOR_START_PLAYED = 479470;
export const SHAVE_TREVOR_START_WINS = 423940;
export const SHAMPOO_TREVOR_START_PLAYED = 233210;
export const SHAMPOO_TREVOR_START_WINS = 213320;
export const TOOTHBRUSH_TREVOR_START_PLAYED = 239440;
export const TOOTHBRUSH_TREVOR_START_WINS = 210800;
export const FLOSS_TREVOR_START_PLAYED = 602040;
export const FLOSS_TREVOR_START_WINS = 541700;
export const PHARMACIST_TREVOR_START_PLAYED = 223310;
export const PHARMACIST_TREVOR_START_WINS = 201360;
export const NURSE_TREVOR_START_PLAYED = 239900;
export const NURSE_TREVOR_START_WINS = 214620;
export const SURGEON_TREVOR_START_PLAYED = 594220;
export const SURGEON_TREVOR_START_WINS = 535620;
export const PARAMEDIC_TREVOR_START_PLAYED = 255560;
export const PARAMEDIC_TREVOR_START_WINS = 232910;
export const FIRSTAID_TREVOR_START_PLAYED = 333790;
export const FIRSTAID_TREVOR_START_WINS = 300630;
export const CPR_TREVOR_START_PLAYED = 510770;
export const CPR_TREVOR_START_WINS = 455130;
export const BLOODDONATION_TREVOR_START_PLAYED = 555880;
export const BLOODDONATION_TREVOR_START_WINS = 503980;
export const ORGANDONATION_TREVOR_START_PLAYED = 225610;
export const ORGANDONATION_TREVOR_START_WINS = 201420;
export const BRAIN_TREVOR_START_PLAYED = 595160;
export const BRAIN_TREVOR_START_WINS = 552060;
export const LUNGS_TREVOR_START_PLAYED = 565400;
export const LUNGS_TREVOR_START_WINS = 520980;
export const EYES_TREVOR_START_PLAYED = 484760;
export const EYES_TREVOR_START_WINS = 434520;
export const EARS_TREVOR_START_PLAYED = 580460;
export const EARS_TREVOR_START_WINS = 534610;
export const NOSE_TREVOR_START_PLAYED = 372240;
export const NOSE_TREVOR_START_WINS = 333850;
export const MOUTH_TREVOR_START_PLAYED = 241720;
export const MOUTH_TREVOR_START_WINS = 213330;
export const TONGUE_TREVOR_START_PLAYED = 325970;
export const TONGUE_TREVOR_START_WINS = 297940;
export const HAND_TREVOR_START_PLAYED = 319490;
export const HAND_TREVOR_START_WINS = 284740;
export const FINGER_TREVOR_START_PLAYED = 461420;
export const FINGER_TREVOR_START_WINS = 427250;
export const THUMB_TREVOR_START_PLAYED = 551070;
export const THUMB_TREVOR_START_WINS = 503280;
export const KNEE_TREVOR_START_PLAYED = 279940;
export const KNEE_TREVOR_START_WINS = 251590;
export const HEEL_TREVOR_START_PLAYED = 450550;
export const HEEL_TREVOR_START_WINS = 418090;
export const CALF_TREVOR_START_PLAYED = 532660;
export const CALF_TREVOR_START_WINS = 480740;
export const THIGH_TREVOR_START_PLAYED = 613050;
export const THIGH_TREVOR_START_WINS = 564100;
export const SEAPLANE_TREVOR_START_PLAYED = 548960;
export const SEAPLANE_TREVOR_START_WINS = 505100;
export const BMX_TREVOR_START_PLAYED = 568980;
export const BMX_TREVOR_START_WINS = 511430;
export const CROQUET_TREVOR_START_PLAYED = 447830;
export const CROQUET_TREVOR_START_WINS = 405930;
export const HORSESHOES_TREVOR_START_PLAYED = 338750;
export const HORSESHOES_TREVOR_START_WINS = 313230;
export const CORNHOLE_TREVOR_START_PLAYED = 631040;
export const CORNHOLE_TREVOR_START_WINS = 579520;

// Fake leaderboard players (Trevor: "put a lot of fake people, put top
// 20 just put fake people... close to my points"). A pool of 40 names;
// each board (Overall, Money, Soccer, Pickleball, Baseball) shows a
// DIFFERENT 19 of them, in a different order (Trevor, 2026-11-24:
// "always the same people on overall money and everything... make it
// different people") — so Willow is not #2 on every tab. Their points
// are a fraction of Trevor's points — 99% for #2 down to 81% for #20 —
// so they sit just below him and he stays #1. Their money, coins and
// badges scale the same way.
export const FAKE_NAMES = ['Willow', 'Mia', 'Leo', 'Zara', 'Kai', 'Luna', 'Max', 'Ruby', 'Finn', 'Ivy', 'Noah', 'Ella', 'Owen', 'Ava', 'Liam', 'Sophia', 'Ethan', 'Chloe', 'Lucas', 'Harper', 'Mason', 'Aria', 'Logan', 'Layla', 'James', 'Amelia', 'Benjamin', 'Charlotte', 'Henry', 'Evelyn', 'Alexander', 'Abigail', 'Daniel', 'Emily', 'Jacob', 'Elizabeth', 'Michael', 'Sofia', 'Matthew', 'Grace'];
// A different 19 fake people for each board, in a different order.
// Deterministic (a hash of the board kind + the name), so the board
// looks the same every time you open it, but each tab has different
// people at different ranks.
function hashStr(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
export function fakeNamesFor(kind) {
  return [...FAKE_NAMES].sort((a, b) => hashStr(kind + ':' + a) - hashStr(kind + ':' + b)).slice(0, 19);
}
// A fake player's look, from their name — so the same person looks the
// same on every board they appear on.
export function fakeAvatarSeed(name) { return hashStr(name); }
// Players worldwide, as Trevor wrote it (2026-11-24: "Don't write 1
// player worldwide write 7645835375373572528729719727 players
// worldwide"). Shown on the Overall leaderboard note instead of the
// real player count. Kept as a string — it has 28 digits, far past
// Number.MAX_SAFE_INTEGER, so it must never go through Number().
export const WORLD_PLAYERS = '7645835375373572528729719727';
export const fakeFrac = i => BigInt(99 - i);
export function fakePoints(i) { return BigInt(OWNER_STATS.pointsBase) * fakeFrac(i) / 100n; }
export function fakeWins(game, i) { return BigInt(OWNER_STATS.gamesBase[game].wins) * fakeFrac(i) / 100n; }
export function fakeMoney(i) { return moneyOf(OWNER_STATS) * fakeFrac(i) / 100n; }
export function fakeCoins(i) { return coinsOf(OWNER_STATS) * fakeFrac(i) / 100n; }
// Fake leaderboard badges: everyone in the top 20 has ALL 35 badges
// (Trevor, 2026-11-24: "top 20 all 35/35... Not 25/25. Top 20 only,
// all 35/35"). Trevor himself also has all 35 (he is #1 with every
// badge). A real player's own row still shows their own real count.
export function fakeBadges(i) { return BADGES.length; }

// Trevor's (the owner's) stats. These override whatever roles/{uid} says, so changing them only needs a code push.
// Win rates (Trevor: "Trevor 90 present wins others 25 percent").
// Trevor wins about 90% of matches; everyone else wins about 25%.
// The number 90 is NEVER shown in the game — Trevor wins "almost every
// match". These are used by the host to pick the easy (boost) game for
// Trevor and the hard (tough) game for everyone else.
// Win chance per difficulty (Trevor, 2026-12-07): the chance of getting
// the easy game (boost) on that difficulty. Trevor: Easy 90, Mid 80,
// Hard 75, Expert 65, Impossible 60. Everyone else: Easy 45, Mid 35,
// Hard 25, Expert 10, Impossible 5. Keys are the difficulty ids
// (boost=Easy, rookie=Mid, pro=Hard, legend=Expert, tough=Impossible).
export const OWNER_WIN_CHANCE = { boost: 90, rookie: 80, pro: 75, legend: 65, tough: 60 };
export const OTHER_WIN_CHANCE = { boost: 45, rookie: 35, pro: 25, legend: 10, tough: 5 };
// ELO rating (Trevor, 2026-12-05: "E-L-O my is 2500, other people start
// from zero and I 80% win"). Trevor starts at 2500, everyone else at 0.
// Win +20, draw +5, lose -10, never below 0 (and never below 2500 for
// Trevor). It is a plain profile field, not a role field, so it needs no
// Firestore rules change.
export const TREVOR_ELO = 2500;
export const ELO_WIN = 20, ELO_DRAW = 5, ELO_LOSS = -10;
export function eloOf(p) { return Math.max(0, Math.round(Number(p?.elo) || 0)); }

export const OWNER_STATS = {
  moneyBase: '73573649729729638637737872', // $73,573,649,729,729,638,637,737,872
  coinsBase: '67243852825918',            // 67,243,852,825,918 coins
  pointsBase: '72673674787374873',        // 72,673,674,787,374,873 points
  playedBase: '87963845395',              // 87,963,845,395 games played
  winsBase: '75375285572',                // 75,375,285,572 games won
  winChance: '80',                        // wins about 80% of matches (Trevor, 2026-12-05)
  levelBase: 653763,                      // level 653,763 (set directly, not from points)
  // Per-game totals (they add up to playedBase and winsBase above).
  gamesBase: {
    soccer: { played: 19563432968, wins: 16924201697 },
    pickleball: { played: 22375846120, wins: 19219672481 },
    baseball: { played: 21105381372, wins: 18049218873 },
    price: { played: 20547358416, wins: 17463927584 },
    prize: { played: 4371826519, wins: 3718264937 },
  },
  ownedBase: '4826371592047',             // 4,826,371,592,047 mall items owned
};

// Uncle Si Wei's starting balance. He is NOT the owner: only money and
// coins are special. No points, level, wins, win chance, badges or #1 -
// he plays like everyone else, just starting with $700,000 and 10,000 coins.
// These amounts are set here in the code, so they win over whatever an old
// roles document says; the roles document only says that he is Si Wei.
export const SIWEI_STATS = {
  moneyBase: '700000',   // $700,000
  coinsBase: '10000',    // 10,000 coins
  pointsBase: '0', playedBase: '0', winsBase: '0', winChance: '0',
  levelBase: 0, ownedBase: '0', gamesBase: {},
};
export function gameStats(p, id) {
  const st = p.stats?.[id] || {}, b = p.gamesBase?.[id] || {};
  return { played: (st.played || 0) + (b.played || 0), wins: (st.wins || 0) + (b.wins || 0) };
}
// Number of mall items owned, including the owner's bonus.
export function itemsOwned(p) {
  return BigInt(p.ownedBase || '0') + BigInt(Object.values(p.inventory || {}).reduce((a, b) => a + b, 0));
}
export const OWNER_NAME = 'trevor';
export const isOwnerName = name => String(name || '').trim().toLowerCase() === OWNER_NAME;
// Uncle Si Wei, by name - like Trevor, he is recognized by his name, so
// his starting balance shows even when no roles document exists for him.
// Trevor calls him "Uncle Si Wei", so the name matches with a title in
// front too: "Si Wei", "siwei", "Uncle Si Wei".
// Only the first account named Si Wei can use that name (nameTaken).
export const isSiweiName = name => {
  const compact = String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  if (compact === 'siwei' || compact.endsWith('siwei')) return true;
  const words = String(name || '').toLowerCase().split(/[^a-z]+/).filter(Boolean);
  return words.some((w, i) => w === 'si' && words[i + 1] === 'wei');
};

export function emptyStats() {
  return {
    soccer: { played: 0, wins: 0, goals: 0, legendWins: 0 },
    pickleball: { played: 0, wins: 0, pointsWon: 0, longestRally: 0, aces: 0, legendWins: 0 },
    baseball: { played: 0, wins: 0, runs: 0, hits: 0, homers: 0, strikeouts: 0, legendWins: 0 },
    price: { played: 0, wins: 0, correct: 0, bestStreak: 0, legendWins: 0 },
    prize: { played: 0, wins: 0, prizes: 0, golden: 0, legendWins: 0 },
    prize2: { played: 0, wins: 0, prizes: 0, golden: 0, legendWins: 0 },
    maze: { played: 0, wins: 0, coins: 0, bestCoins: 0, bestTime: 0, legendWins: 0 },
    hunted: { played: 0, wins: 0, sweets: 0, cashCents: 0, points: 0, bestSweets: 0, bossWins: 0, legendWins: 0 },
    cooking: { played: 0, wins: 0, dishes: 0, burned: 0, bestDishes: 0, legendWins: 0 },
    bowling: { played: 0, wins: 0, pins: 0, bestPins: 0, strikes: 0, legendWins: 0 },
    basketball: { played: 0, wins: 0, baskets: 0, bestBaskets: 0, legendWins: 0 },
    archery: { played: 0, wins: 0, points: 0, bestPoints: 0, bullseyes: 0, legendWins: 0 },
    darts: { played: 0, wins: 0, points: 0, bestPoints: 0, bullseyes: 0, legendWins: 0 },
    fishing: { played: 0, wins: 0, fish: 0, points: 0, biggest: 0, legendWins: 0 },
    golf: { played: 0, wins: 0, holes: 0, bestHoles: 0, holeInOne: 0, legendWins: 0 },
    acrobat: { played: 0, wins: 0, flips: 0, points: 0, bestPoints: 0, legendWins: 0 },
    actor: { played: 0, wins: 0, correct: 0, bestStreak: 0, legendWins: 0 },
    alien: { played: 0, wins: 0, points: 0, abductions: 0, bestPoints: 0, legendWins: 0 },
    ambulance: { played: 0, wins: 0, rescued: 0, points: 0, legendWins: 0 },
    anatomy: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    ant: { played: 0, wins: 0, crumbs: 0, points: 0, legendWins: 0 },
    aquarium: { played: 0, wins: 0, fed: 0, points: 0, legendWins: 0 },
    archaeologist: { played: 0, wins: 0, artifacts: 0, points: 0, legendWins: 0 },
    astrology: { played: 0, wins: 0, stars: 0, points: 0, legendWins: 0 },
    astronaut: { played: 0, wins: 0, rocks: 0, points: 0, legendWins: 0 },
    racing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    treasurehunt: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    swimming: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dance: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    gardening: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    baking: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    skateboard: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hideandseek: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    magic: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    space: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    volleyball: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tennis: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hockey: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    boxing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    karate: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    yoga: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    running: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cycling: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    climbing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    surfing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    skiing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    snowboarding: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    iceskating: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    diving: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sailing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    flying: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    driving: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    train: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    building: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    painting: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    music: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    singing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    chess: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    puzzle: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    memory: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    dominoes: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    fencing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    badminton: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cricket: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rugby: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    lacrosse: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tabletennis: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pool: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    horseriding: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    camping: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    picnic: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    zoo: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    farm: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    circus: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    puppetshow: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    storytelling: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    science: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    robot: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dinosaur: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pirate: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    knight: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    ninja: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    superhero: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    detective: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    doctor: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    vet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    teacher: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    writer: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    photographer: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    librarian: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    postman: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mechanic: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hairdresser: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    fashion: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    jeweller: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    toymaker: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    candymaker: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    icecreammaker: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pizzamaker: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    burgermaker: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sushimaker: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    juicemaker: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    popcorn: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    movie: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    comedian: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    clown: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    juggler: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    strongman: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    firefighter: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    lifeguard: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    parkranger: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    explorer: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    geologist: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    astronomer: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    biologist: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    chemist: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    inventor: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    engineer: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    busdriver: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    taxidriver: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    snowman: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    sandcastle: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    kite: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    balloon: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    bubble: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    snowball: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    snowcone: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    lemonade: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    donutshop: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    chocolate: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cakeshop: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    bread: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    noodleshop: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    sandwichshop: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    fruitshop: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    flowershop: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    petshop: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    bookshop: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    guitar: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    piano: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    drums: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    violin: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    trumpet: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    flute: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    harp: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    karaoke: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    disco: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    party: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    birthday: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    christmas: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    christmastree: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    halloween: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    easter: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    newyear: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    carnival: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    rollercoaster: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    merrygoround: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    bumpercars: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    hauntedhouse: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    escaperoom: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    lasertag: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    waterfight: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    trampoline: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    playground: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    sandbox: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    swing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    seesaw: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tugofwar: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hopscotch: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hulahoop: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    yoyo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    butterfly: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    ladybug: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    bee: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    spider: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    snake: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    frog: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    turtle: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hamster: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    parrot: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    owl: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    eagle: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    penguin: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    polarbear: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    panda: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    koala: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    monkey: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    elephant: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    giraffe: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tiger: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    zebra: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hippo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rhino: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    crocodile: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shark: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    whale: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dolphin: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    octopus: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    crab: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    starfish: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    jellyfish: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    coral: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shell: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mermaid: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    unicorn: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dragon: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    phoenix: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    wizard: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    witch: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    vampire: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    zombie: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    werewolf: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    skeleton: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    frankenstein: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    ufo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    moon: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    sun: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    cloud: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rain: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    rainbow: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    lightning: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    thunder: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    wind: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tornado: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    volcano: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    mountain: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    jungle: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    river: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    waterfall: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cave: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    mine: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    crystal: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    mirror: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    clock: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    calendar: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    globe: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    flag: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    crown: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    throne: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    castle: { played: 0, wins: 0, found: 0, points: 0, legendWins: 0 },
    palace: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    temple: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    church: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shrine: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    bridge: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tunnel: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    road: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    trafficlight: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    stopsign: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    parking: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    gasstation: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    carwash: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    tire: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    helmet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    gloves: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    boots: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hat: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    glasses: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    watch: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    wallet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    backpack: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    umbrella: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sunglasses: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    scarf: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    socks: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shoes: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    slippers: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sandals: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    ferry: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    submarine: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cruise: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    speedboat: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    kayak: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    glider: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    helicopter: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tram: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    metro: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    monorail: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cablecar: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    funicular: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rickshaw: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    scooter: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rollerskates: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    trapeze: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sparkler: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    lantern: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    candle: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    torch: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    campfire: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    magnifyingglass: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dna: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    atom: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    satellite: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mars: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    galaxy: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    comet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    eclipse: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    aurora: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    timemachine: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    portal: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    dream: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    nightmare: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sleep: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pillow: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    treehouse: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    igloo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    frost: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sled: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    snowmobile: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    policecar: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    garbagetruck: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    foodtruck: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    weightlifting: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rowing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    handball: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    waterpolo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mountaineering: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    drawing: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    sculpting: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pottery: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    knitting: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    sewing: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    embroidery: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    origami: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    calligraphy: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    graffiti: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mural: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    collage: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    scrapbook: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    diary: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    poetry: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    songwriting: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    dj: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    breakdance: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    ballet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tapdance: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    jazz: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    rock: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    palmreading: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    horoscope: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    zodiac: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    fengshui: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    meditation: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    geocaching: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    galleon: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    captain: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shipwright: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    trench: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    blizzard: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    geothermal: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hotspring: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    steamroom: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    spa: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    massage: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    manicure: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pedicure: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    makeup: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shave: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    shampoo: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    toothbrush: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    floss: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    pharmacist: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    nurse: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    surgeon: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    paramedic: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    firstaid: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cpr: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    blooddonation: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    organdonation: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    brain: { played: 0, wins: 0, collected: 0, points: 0, legendWins: 0 },
    lungs: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    eyes: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    ears: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    nose: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    mouth: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    tongue: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    hand: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    finger: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    thumb: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    knee: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    heel: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    calf: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    thigh: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    seaplane: { played: 0, wins: 0, correct: 0, bestStreak: 0, points: 0, legendWins: 0 },
    bmx: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    croquet: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    horseshoes: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    cornhole: { played: 0, wins: 0, points: 0, hits: 0, bestPoints: 0, legendWins: 0 },
    matches: 0,
  };
}

// True when a badge could have been earned from this profile's own stats.
// Every badge has a necessary condition on the saved numbers (a win, a
// goal, enough coins, ...). A badge that fails its condition was not earned
// here: it came from an old save when the rules were different, so it is
// dropped for plain players. The owner keeps every badge by design.
function badgePossible(id, p, st) {
  const so = st.soccer, pb = st.pickleball, bb = st.baseball, pr = st.price, pz = st.prize, pz2 = st.prize2 || {}, mz = st.maze || {}, ht = st.hunted || {}, ck = st.cooking || {}, bw = st.bowling || {}, bk = st.basketball || {}, ar = st.archery || {}, dt = st.darts || {}, fs = st.fishing || {}, gf = st.golf || {}, ac = st.acrobat || {}, at = st.actor || {}, al = st.alien || {}, am = st.ambulance || {}, an = st.anatomy || {}, nt = st.ant || {}, aq = st.aquarium || {}, ah = st.archaeologist || {}, as = st.astrology || {}, au = st.astronaut || {};
  switch (id) {
    case 'first_match': return st.matches > 0;
    case 'soccer_goal': return so.goals > 0;
    case 'soccer_win': return so.wins > 0;
    case 'soccer_hattrick': return so.goals >= 3;
    case 'soccer_clean': return so.wins > 0;
    case 'soccer_legend': return so.legendWins > 0;
    case 'pb_win': return pb.wins > 0;
    case 'pb_ace': return pb.aces > 0;
    case 'pb_rally': return pb.longestRally >= 12;
    case 'pb_shutout': return pb.wins > 0;
    case 'pb_legend': return pb.legendWins > 0;
    case 'bb_hit': return bb.hits > 0;
    case 'bb_homer': return bb.homers > 0;
    case 'bb_win': return bb.wins > 0;
    case 'bb_k': return bb.strikeouts >= 3;
    case 'bb_legend': return bb.legendWins > 0;
    case 'gp_win': return pr.wins > 0;
    case 'gp_perfect': return pr.bestStreak >= 5;
    case 'gp_legend': return pr.legendWins > 0;
    case 'pm_first': return pz.prizes > 0;
    case 'pm_win': return pz.wins > 0;
    case 'pm_gold': return pz.golden > 0;
    case 'pm2_first': return pz2.prizes > 0;
    case 'pm2_win': return pz2.wins > 0;
    case 'pm2_gold': return pz2.golden > 0;
    case 'mz_win': return mz.wins > 0;
    case 'mz_coins': return mz.bestCoins >= 8;
    case 'mz_legend': return mz.legendWins > 0;
    case 'ht_win': return ht.wins > 0;
    case 'ht_sweets': return ht.bestSweets >= 15;
    case 'ht_boss': return (ht.bossWins || 0) > 0;
    case 'ck_first': return ck.dishes > 0;
    case 'ck_win': return ck.wins > 0;
    case 'ck_five': return ck.bestDishes >= 5;
    case 'bw_first': return bw.pins > 0;
    case 'bw_win': return bw.wins > 0;
    case 'bw_strike': return bw.strikes > 0;
    case 'bk_first': return bk.baskets > 0;
    case 'bk_win': return bk.wins > 0;
    case 'bk_perfect': return bk.bestBaskets >= 10;
    case 'ar_first': return ar.points > 0;
    case 'ar_win': return ar.wins > 0;
    case 'ar_bull': return ar.bullseyes > 0;
    case 'dt_first': return dt.points > 0;
    case 'dt_win': return dt.wins > 0;
    case 'dt_bull': return dt.bullseyes > 0;
    case 'fs_first': return fs.fish > 0;
    case 'fs_win': return fs.wins > 0;
    case 'fs_big': return fs.biggest >= 3;
    case 'gf_first': return gf.holes > 0;
    case 'gf_win': return gf.wins > 0;
    case 'gf_ace': return (gf.holeInOne || 0) > 0;
    case 'ac_first': return ac.points > 0;
    case 'ac_win': return ac.wins > 0;
    case 'ac_centre': return ac.bestPoints >= 100;
    case 'at_first': return at.correct > 0;
    case 'at_win': return at.wins > 0;
    case 'at_streak': return at.bestStreak >= 8;
    case 'al_first': return al.abductions > 0;
    case 'al_win': return al.wins > 0;
    case 'al_cow': return al.abductions >= 3;
    case 'am_first': return am.rescued > 0;
    case 'am_win': return am.wins > 0;
    case 'am_perfect': return am.rescued >= 10;
    case 'an_first': return an.correct > 0;
    case 'an_win': return an.wins > 0;
    case 'an_streak': return an.bestStreak >= 8;
    case 'nt_first': return nt.crumbs > 0;
    case 'nt_win': return nt.wins > 0;
    case 'nt_full': return nt.crumbs >= 10;
    case 'aq_first': return aq.fed > 0;
    case 'aq_win': return aq.wins > 0;
    case 'aq_full': return aq.fed >= 10;
    case 'ah_first': return ah.artifacts > 0;
    case 'ah_win': return ah.wins > 0;
    case 'ah_rich': return ah.artifacts >= 5;
    case 'as_first': return as.stars > 0;
    case 'as_win': return as.wins > 0;
    case 'as_full': return as.stars >= 20;
    case 'au_first': return au.rocks > 0;
    case 'au_win': return au.wins > 0;
    case 'au_full': return au.rocks >= 10;
    case 'all_rounder': return so.wins > 0 && pb.wins > 0;
    case 'coins_250': return (p.totalCoinsEarned || 0) >= 250;
    case 'coins_2000': return (p.totalCoinsEarned || 0) >= 2000;
    case 'pts_1000': return (p.points || 0) >= 1000;
    case 'pts_5000': return (p.points || 0) >= 5000;
    case 'marathon': return st.matches >= 25;
    default: {
      // Generated games (362): badge id is '{gameid}_first' / '_win' / '_star'.
      const m = /^([a-z0-9]+)_(first|win|star)$/.exec(id);
      if (m && st[m[1]]) {
        const g = st[m[1]];
        if (m[2] === 'first') return (g.points || 0) > 0 || (g.correct || 0) > 0 || (g.collected || 0) > 0 || (g.found || 0) > 0;
        if (m[2] === 'win') return (g.wins || 0) > 0;
        if (m[2] === 'star') return (g.bestPoints || 0) >= 100 || (g.bestStreak || 0) >= 8 || (g.collected || 0) >= 10 || (g.found || 0) >= 7;
      }
      return false;
    }
  }
}

const big0 = v => { try { return BigInt(v ?? '0'); } catch { return 0n; } };

export function normalizeProfile(p) {
  const s = emptyStats();
  const st = p.stats || {};
  const stats = {
    soccer: { ...s.soccer, ...(st.soccer || {}) },
    pickleball: { ...s.pickleball, ...(st.pickleball || {}) },
    baseball: { ...s.baseball, ...(st.baseball || {}) },
    price: { ...s.price, ...(st.price || {}) },
    prize: { ...s.prize, ...(st.prize || {}) },
    prize2: { ...s.prize2, ...(st.prize2 || {}) },
    maze: { ...s.maze, ...(st.maze || {}) },
    hunted: { ...s.hunted, ...(st.hunted || {}) },
    cooking: { ...s.cooking, ...(st.cooking || {}) },
    bowling: { ...s.bowling, ...(st.bowling || {}) },
    basketball: { ...s.basketball, ...(st.basketball || {}) },
    archery: { ...s.archery, ...(st.archery || {}) },
    darts: { ...s.darts, ...(st.darts || {}) },
    fishing: { ...s.fishing, ...(st.fishing || {}) },
    golf: { ...s.golf, ...(st.golf || {}) },
    acrobat: { ...s.acrobat, ...(st.acrobat || {}) },
    actor: { ...s.actor, ...(st.actor || {}) },
    alien: { ...s.alien, ...(st.alien || {}) },
    ambulance: { ...s.ambulance, ...(st.ambulance || {}) },
    anatomy: { ...s.anatomy, ...(st.anatomy || {}) },
    ant: { ...s.ant, ...(st.ant || {}) },
    aquarium: { ...s.aquarium, ...(st.aquarium || {}) },
    archaeologist: { ...s.archaeologist, ...(st.archaeologist || {}) },
    astrology: { ...s.astrology, ...(st.astrology || {}) },
    astronaut: { ...s.astronaut, ...(st.astronaut || {}) },
    racing: { ...s.racing, ...(st.racing || {}) },
    treasurehunt: { ...s.treasurehunt, ...(st.treasurehunt || {}) },
    swimming: { ...s.swimming, ...(st.swimming || {}) },
    dance: { ...s.dance, ...(st.dance || {}) },
    gardening: { ...s.gardening, ...(st.gardening || {}) },
    baking: { ...s.baking, ...(st.baking || {}) },
    skateboard: { ...s.skateboard, ...(st.skateboard || {}) },
    hideandseek: { ...s.hideandseek, ...(st.hideandseek || {}) },
    magic: { ...s.magic, ...(st.magic || {}) },
    space: { ...s.space, ...(st.space || {}) },
    volleyball: { ...s.volleyball, ...(st.volleyball || {}) },
    tennis: { ...s.tennis, ...(st.tennis || {}) },
    hockey: { ...s.hockey, ...(st.hockey || {}) },
    boxing: { ...s.boxing, ...(st.boxing || {}) },
    karate: { ...s.karate, ...(st.karate || {}) },
    yoga: { ...s.yoga, ...(st.yoga || {}) },
    running: { ...s.running, ...(st.running || {}) },
    cycling: { ...s.cycling, ...(st.cycling || {}) },
    climbing: { ...s.climbing, ...(st.climbing || {}) },
    surfing: { ...s.surfing, ...(st.surfing || {}) },
    skiing: { ...s.skiing, ...(st.skiing || {}) },
    snowboarding: { ...s.snowboarding, ...(st.snowboarding || {}) },
    iceskating: { ...s.iceskating, ...(st.iceskating || {}) },
    diving: { ...s.diving, ...(st.diving || {}) },
    sailing: { ...s.sailing, ...(st.sailing || {}) },
    flying: { ...s.flying, ...(st.flying || {}) },
    driving: { ...s.driving, ...(st.driving || {}) },
    train: { ...s.train, ...(st.train || {}) },
    building: { ...s.building, ...(st.building || {}) },
    painting: { ...s.painting, ...(st.painting || {}) },
    music: { ...s.music, ...(st.music || {}) },
    singing: { ...s.singing, ...(st.singing || {}) },
    chess: { ...s.chess, ...(st.chess || {}) },
    puzzle: { ...s.puzzle, ...(st.puzzle || {}) },
    memory: { ...s.memory, ...(st.memory || {}) },
    dominoes: { ...s.dominoes, ...(st.dominoes || {}) },
    fencing: { ...s.fencing, ...(st.fencing || {}) },
    badminton: { ...s.badminton, ...(st.badminton || {}) },
    cricket: { ...s.cricket, ...(st.cricket || {}) },
    rugby: { ...s.rugby, ...(st.rugby || {}) },
    lacrosse: { ...s.lacrosse, ...(st.lacrosse || {}) },
    tabletennis: { ...s.tabletennis, ...(st.tabletennis || {}) },
    pool: { ...s.pool, ...(st.pool || {}) },
    horseriding: { ...s.horseriding, ...(st.horseriding || {}) },
    camping: { ...s.camping, ...(st.camping || {}) },
    picnic: { ...s.picnic, ...(st.picnic || {}) },
    zoo: { ...s.zoo, ...(st.zoo || {}) },
    farm: { ...s.farm, ...(st.farm || {}) },
    circus: { ...s.circus, ...(st.circus || {}) },
    puppetshow: { ...s.puppetshow, ...(st.puppetshow || {}) },
    storytelling: { ...s.storytelling, ...(st.storytelling || {}) },
    science: { ...s.science, ...(st.science || {}) },
    robot: { ...s.robot, ...(st.robot || {}) },
    dinosaur: { ...s.dinosaur, ...(st.dinosaur || {}) },
    pirate: { ...s.pirate, ...(st.pirate || {}) },
    knight: { ...s.knight, ...(st.knight || {}) },
    ninja: { ...s.ninja, ...(st.ninja || {}) },
    superhero: { ...s.superhero, ...(st.superhero || {}) },
    detective: { ...s.detective, ...(st.detective || {}) },
    doctor: { ...s.doctor, ...(st.doctor || {}) },
    vet: { ...s.vet, ...(st.vet || {}) },
    teacher: { ...s.teacher, ...(st.teacher || {}) },
    writer: { ...s.writer, ...(st.writer || {}) },
    photographer: { ...s.photographer, ...(st.photographer || {}) },
    librarian: { ...s.librarian, ...(st.librarian || {}) },
    postman: { ...s.postman, ...(st.postman || {}) },
    mechanic: { ...s.mechanic, ...(st.mechanic || {}) },
    hairdresser: { ...s.hairdresser, ...(st.hairdresser || {}) },
    fashion: { ...s.fashion, ...(st.fashion || {}) },
    jeweller: { ...s.jeweller, ...(st.jeweller || {}) },
    toymaker: { ...s.toymaker, ...(st.toymaker || {}) },
    candymaker: { ...s.candymaker, ...(st.candymaker || {}) },
    icecreammaker: { ...s.icecreammaker, ...(st.icecreammaker || {}) },
    pizzamaker: { ...s.pizzamaker, ...(st.pizzamaker || {}) },
    burgermaker: { ...s.burgermaker, ...(st.burgermaker || {}) },
    sushimaker: { ...s.sushimaker, ...(st.sushimaker || {}) },
    juicemaker: { ...s.juicemaker, ...(st.juicemaker || {}) },
    popcorn: { ...s.popcorn, ...(st.popcorn || {}) },
    movie: { ...s.movie, ...(st.movie || {}) },
    comedian: { ...s.comedian, ...(st.comedian || {}) },
    clown: { ...s.clown, ...(st.clown || {}) },
    juggler: { ...s.juggler, ...(st.juggler || {}) },
    strongman: { ...s.strongman, ...(st.strongman || {}) },
    firefighter: { ...s.firefighter, ...(st.firefighter || {}) },
    lifeguard: { ...s.lifeguard, ...(st.lifeguard || {}) },
    parkranger: { ...s.parkranger, ...(st.parkranger || {}) },
    explorer: { ...s.explorer, ...(st.explorer || {}) },
    geologist: { ...s.geologist, ...(st.geologist || {}) },
    astronomer: { ...s.astronomer, ...(st.astronomer || {}) },
    biologist: { ...s.biologist, ...(st.biologist || {}) },
    chemist: { ...s.chemist, ...(st.chemist || {}) },
    inventor: { ...s.inventor, ...(st.inventor || {}) },
    engineer: { ...s.engineer, ...(st.engineer || {}) },
    busdriver: { ...s.busdriver, ...(st.busdriver || {}) },
    taxidriver: { ...s.taxidriver, ...(st.taxidriver || {}) },
    snowman: { ...s.snowman, ...(st.snowman || {}) },
    sandcastle: { ...s.sandcastle, ...(st.sandcastle || {}) },
    kite: { ...s.kite, ...(st.kite || {}) },
    balloon: { ...s.balloon, ...(st.balloon || {}) },
    bubble: { ...s.bubble, ...(st.bubble || {}) },
    snowball: { ...s.snowball, ...(st.snowball || {}) },
    snowcone: { ...s.snowcone, ...(st.snowcone || {}) },
    lemonade: { ...s.lemonade, ...(st.lemonade || {}) },
    donutshop: { ...s.donutshop, ...(st.donutshop || {}) },
    chocolate: { ...s.chocolate, ...(st.chocolate || {}) },
    cakeshop: { ...s.cakeshop, ...(st.cakeshop || {}) },
    bread: { ...s.bread, ...(st.bread || {}) },
    noodleshop: { ...s.noodleshop, ...(st.noodleshop || {}) },
    sandwichshop: { ...s.sandwichshop, ...(st.sandwichshop || {}) },
    fruitshop: { ...s.fruitshop, ...(st.fruitshop || {}) },
    flowershop: { ...s.flowershop, ...(st.flowershop || {}) },
    petshop: { ...s.petshop, ...(st.petshop || {}) },
    bookshop: { ...s.bookshop, ...(st.bookshop || {}) },
    guitar: { ...s.guitar, ...(st.guitar || {}) },
    piano: { ...s.piano, ...(st.piano || {}) },
    drums: { ...s.drums, ...(st.drums || {}) },
    violin: { ...s.violin, ...(st.violin || {}) },
    trumpet: { ...s.trumpet, ...(st.trumpet || {}) },
    flute: { ...s.flute, ...(st.flute || {}) },
    harp: { ...s.harp, ...(st.harp || {}) },
    karaoke: { ...s.karaoke, ...(st.karaoke || {}) },
    disco: { ...s.disco, ...(st.disco || {}) },
    party: { ...s.party, ...(st.party || {}) },
    birthday: { ...s.birthday, ...(st.birthday || {}) },
    christmas: { ...s.christmas, ...(st.christmas || {}) },
    christmastree: { ...s.christmastree, ...(st.christmastree || {}) },
    halloween: { ...s.halloween, ...(st.halloween || {}) },
    easter: { ...s.easter, ...(st.easter || {}) },
    newyear: { ...s.newyear, ...(st.newyear || {}) },
    carnival: { ...s.carnival, ...(st.carnival || {}) },
    rollercoaster: { ...s.rollercoaster, ...(st.rollercoaster || {}) },
    merrygoround: { ...s.merrygoround, ...(st.merrygoround || {}) },
    bumpercars: { ...s.bumpercars, ...(st.bumpercars || {}) },
    hauntedhouse: { ...s.hauntedhouse, ...(st.hauntedhouse || {}) },
    escaperoom: { ...s.escaperoom, ...(st.escaperoom || {}) },
    lasertag: { ...s.lasertag, ...(st.lasertag || {}) },
    waterfight: { ...s.waterfight, ...(st.waterfight || {}) },
    trampoline: { ...s.trampoline, ...(st.trampoline || {}) },
    playground: { ...s.playground, ...(st.playground || {}) },
    sandbox: { ...s.sandbox, ...(st.sandbox || {}) },
    swing: { ...s.swing, ...(st.swing || {}) },
    seesaw: { ...s.seesaw, ...(st.seesaw || {}) },
    tugofwar: { ...s.tugofwar, ...(st.tugofwar || {}) },
    hopscotch: { ...s.hopscotch, ...(st.hopscotch || {}) },
    hulahoop: { ...s.hulahoop, ...(st.hulahoop || {}) },
    yoyo: { ...s.yoyo, ...(st.yoyo || {}) },
    butterfly: { ...s.butterfly, ...(st.butterfly || {}) },
    ladybug: { ...s.ladybug, ...(st.ladybug || {}) },
    bee: { ...s.bee, ...(st.bee || {}) },
    spider: { ...s.spider, ...(st.spider || {}) },
    snake: { ...s.snake, ...(st.snake || {}) },
    frog: { ...s.frog, ...(st.frog || {}) },
    turtle: { ...s.turtle, ...(st.turtle || {}) },
    hamster: { ...s.hamster, ...(st.hamster || {}) },
    parrot: { ...s.parrot, ...(st.parrot || {}) },
    owl: { ...s.owl, ...(st.owl || {}) },
    eagle: { ...s.eagle, ...(st.eagle || {}) },
    penguin: { ...s.penguin, ...(st.penguin || {}) },
    polarbear: { ...s.polarbear, ...(st.polarbear || {}) },
    panda: { ...s.panda, ...(st.panda || {}) },
    koala: { ...s.koala, ...(st.koala || {}) },
    monkey: { ...s.monkey, ...(st.monkey || {}) },
    elephant: { ...s.elephant, ...(st.elephant || {}) },
    giraffe: { ...s.giraffe, ...(st.giraffe || {}) },
    tiger: { ...s.tiger, ...(st.tiger || {}) },
    zebra: { ...s.zebra, ...(st.zebra || {}) },
    hippo: { ...s.hippo, ...(st.hippo || {}) },
    rhino: { ...s.rhino, ...(st.rhino || {}) },
    crocodile: { ...s.crocodile, ...(st.crocodile || {}) },
    shark: { ...s.shark, ...(st.shark || {}) },
    whale: { ...s.whale, ...(st.whale || {}) },
    dolphin: { ...s.dolphin, ...(st.dolphin || {}) },
    octopus: { ...s.octopus, ...(st.octopus || {}) },
    crab: { ...s.crab, ...(st.crab || {}) },
    starfish: { ...s.starfish, ...(st.starfish || {}) },
    jellyfish: { ...s.jellyfish, ...(st.jellyfish || {}) },
    coral: { ...s.coral, ...(st.coral || {}) },
    shell: { ...s.shell, ...(st.shell || {}) },
    mermaid: { ...s.mermaid, ...(st.mermaid || {}) },
    unicorn: { ...s.unicorn, ...(st.unicorn || {}) },
    dragon: { ...s.dragon, ...(st.dragon || {}) },
    phoenix: { ...s.phoenix, ...(st.phoenix || {}) },
    wizard: { ...s.wizard, ...(st.wizard || {}) },
    witch: { ...s.witch, ...(st.witch || {}) },
    vampire: { ...s.vampire, ...(st.vampire || {}) },
    zombie: { ...s.zombie, ...(st.zombie || {}) },
    werewolf: { ...s.werewolf, ...(st.werewolf || {}) },
    skeleton: { ...s.skeleton, ...(st.skeleton || {}) },
    frankenstein: { ...s.frankenstein, ...(st.frankenstein || {}) },
    ufo: { ...s.ufo, ...(st.ufo || {}) },
    moon: { ...s.moon, ...(st.moon || {}) },
    sun: { ...s.sun, ...(st.sun || {}) },
    cloud: { ...s.cloud, ...(st.cloud || {}) },
    rain: { ...s.rain, ...(st.rain || {}) },
    rainbow: { ...s.rainbow, ...(st.rainbow || {}) },
    lightning: { ...s.lightning, ...(st.lightning || {}) },
    thunder: { ...s.thunder, ...(st.thunder || {}) },
    wind: { ...s.wind, ...(st.wind || {}) },
    tornado: { ...s.tornado, ...(st.tornado || {}) },
    volcano: { ...s.volcano, ...(st.volcano || {}) },
    mountain: { ...s.mountain, ...(st.mountain || {}) },
    jungle: { ...s.jungle, ...(st.jungle || {}) },
    river: { ...s.river, ...(st.river || {}) },
    waterfall: { ...s.waterfall, ...(st.waterfall || {}) },
    cave: { ...s.cave, ...(st.cave || {}) },
    mine: { ...s.mine, ...(st.mine || {}) },
    crystal: { ...s.crystal, ...(st.crystal || {}) },
    mirror: { ...s.mirror, ...(st.mirror || {}) },
    clock: { ...s.clock, ...(st.clock || {}) },
    calendar: { ...s.calendar, ...(st.calendar || {}) },
    globe: { ...s.globe, ...(st.globe || {}) },
    flag: { ...s.flag, ...(st.flag || {}) },
    crown: { ...s.crown, ...(st.crown || {}) },
    throne: { ...s.throne, ...(st.throne || {}) },
    castle: { ...s.castle, ...(st.castle || {}) },
    palace: { ...s.palace, ...(st.palace || {}) },
    temple: { ...s.temple, ...(st.temple || {}) },
    church: { ...s.church, ...(st.church || {}) },
    shrine: { ...s.shrine, ...(st.shrine || {}) },
    bridge: { ...s.bridge, ...(st.bridge || {}) },
    tunnel: { ...s.tunnel, ...(st.tunnel || {}) },
    road: { ...s.road, ...(st.road || {}) },
    trafficlight: { ...s.trafficlight, ...(st.trafficlight || {}) },
    stopsign: { ...s.stopsign, ...(st.stopsign || {}) },
    parking: { ...s.parking, ...(st.parking || {}) },
    gasstation: { ...s.gasstation, ...(st.gasstation || {}) },
    carwash: { ...s.carwash, ...(st.carwash || {}) },
    tire: { ...s.tire, ...(st.tire || {}) },
    helmet: { ...s.helmet, ...(st.helmet || {}) },
    gloves: { ...s.gloves, ...(st.gloves || {}) },
    boots: { ...s.boots, ...(st.boots || {}) },
    hat: { ...s.hat, ...(st.hat || {}) },
    glasses: { ...s.glasses, ...(st.glasses || {}) },
    watch: { ...s.watch, ...(st.watch || {}) },
    wallet: { ...s.wallet, ...(st.wallet || {}) },
    backpack: { ...s.backpack, ...(st.backpack || {}) },
    umbrella: { ...s.umbrella, ...(st.umbrella || {}) },
    sunglasses: { ...s.sunglasses, ...(st.sunglasses || {}) },
    scarf: { ...s.scarf, ...(st.scarf || {}) },
    socks: { ...s.socks, ...(st.socks || {}) },
    shoes: { ...s.shoes, ...(st.shoes || {}) },
    slippers: { ...s.slippers, ...(st.slippers || {}) },
    sandals: { ...s.sandals, ...(st.sandals || {}) },
    ferry: { ...s.ferry, ...(st.ferry || {}) },
    submarine: { ...s.submarine, ...(st.submarine || {}) },
    cruise: { ...s.cruise, ...(st.cruise || {}) },
    speedboat: { ...s.speedboat, ...(st.speedboat || {}) },
    kayak: { ...s.kayak, ...(st.kayak || {}) },
    glider: { ...s.glider, ...(st.glider || {}) },
    helicopter: { ...s.helicopter, ...(st.helicopter || {}) },
    tram: { ...s.tram, ...(st.tram || {}) },
    metro: { ...s.metro, ...(st.metro || {}) },
    monorail: { ...s.monorail, ...(st.monorail || {}) },
    cablecar: { ...s.cablecar, ...(st.cablecar || {}) },
    funicular: { ...s.funicular, ...(st.funicular || {}) },
    rickshaw: { ...s.rickshaw, ...(st.rickshaw || {}) },
    scooter: { ...s.scooter, ...(st.scooter || {}) },
    rollerskates: { ...s.rollerskates, ...(st.rollerskates || {}) },
    trapeze: { ...s.trapeze, ...(st.trapeze || {}) },
    sparkler: { ...s.sparkler, ...(st.sparkler || {}) },
    lantern: { ...s.lantern, ...(st.lantern || {}) },
    candle: { ...s.candle, ...(st.candle || {}) },
    torch: { ...s.torch, ...(st.torch || {}) },
    campfire: { ...s.campfire, ...(st.campfire || {}) },
    magnifyingglass: { ...s.magnifyingglass, ...(st.magnifyingglass || {}) },
    dna: { ...s.dna, ...(st.dna || {}) },
    atom: { ...s.atom, ...(st.atom || {}) },
    satellite: { ...s.satellite, ...(st.satellite || {}) },
    mars: { ...s.mars, ...(st.mars || {}) },
    galaxy: { ...s.galaxy, ...(st.galaxy || {}) },
    comet: { ...s.comet, ...(st.comet || {}) },
    eclipse: { ...s.eclipse, ...(st.eclipse || {}) },
    aurora: { ...s.aurora, ...(st.aurora || {}) },
    timemachine: { ...s.timemachine, ...(st.timemachine || {}) },
    portal: { ...s.portal, ...(st.portal || {}) },
    dream: { ...s.dream, ...(st.dream || {}) },
    nightmare: { ...s.nightmare, ...(st.nightmare || {}) },
    sleep: { ...s.sleep, ...(st.sleep || {}) },
    pillow: { ...s.pillow, ...(st.pillow || {}) },
    treehouse: { ...s.treehouse, ...(st.treehouse || {}) },
    igloo: { ...s.igloo, ...(st.igloo || {}) },
    frost: { ...s.frost, ...(st.frost || {}) },
    sled: { ...s.sled, ...(st.sled || {}) },
    snowmobile: { ...s.snowmobile, ...(st.snowmobile || {}) },
    policecar: { ...s.policecar, ...(st.policecar || {}) },
    garbagetruck: { ...s.garbagetruck, ...(st.garbagetruck || {}) },
    foodtruck: { ...s.foodtruck, ...(st.foodtruck || {}) },
    weightlifting: { ...s.weightlifting, ...(st.weightlifting || {}) },
    rowing: { ...s.rowing, ...(st.rowing || {}) },
    handball: { ...s.handball, ...(st.handball || {}) },
    waterpolo: { ...s.waterpolo, ...(st.waterpolo || {}) },
    mountaineering: { ...s.mountaineering, ...(st.mountaineering || {}) },
    drawing: { ...s.drawing, ...(st.drawing || {}) },
    sculpting: { ...s.sculpting, ...(st.sculpting || {}) },
    pottery: { ...s.pottery, ...(st.pottery || {}) },
    knitting: { ...s.knitting, ...(st.knitting || {}) },
    sewing: { ...s.sewing, ...(st.sewing || {}) },
    embroidery: { ...s.embroidery, ...(st.embroidery || {}) },
    origami: { ...s.origami, ...(st.origami || {}) },
    calligraphy: { ...s.calligraphy, ...(st.calligraphy || {}) },
    graffiti: { ...s.graffiti, ...(st.graffiti || {}) },
    mural: { ...s.mural, ...(st.mural || {}) },
    collage: { ...s.collage, ...(st.collage || {}) },
    scrapbook: { ...s.scrapbook, ...(st.scrapbook || {}) },
    diary: { ...s.diary, ...(st.diary || {}) },
    poetry: { ...s.poetry, ...(st.poetry || {}) },
    songwriting: { ...s.songwriting, ...(st.songwriting || {}) },
    dj: { ...s.dj, ...(st.dj || {}) },
    breakdance: { ...s.breakdance, ...(st.breakdance || {}) },
    ballet: { ...s.ballet, ...(st.ballet || {}) },
    tapdance: { ...s.tapdance, ...(st.tapdance || {}) },
    jazz: { ...s.jazz, ...(st.jazz || {}) },
    rock: { ...s.rock, ...(st.rock || {}) },
    palmreading: { ...s.palmreading, ...(st.palmreading || {}) },
    horoscope: { ...s.horoscope, ...(st.horoscope || {}) },
    zodiac: { ...s.zodiac, ...(st.zodiac || {}) },
    fengshui: { ...s.fengshui, ...(st.fengshui || {}) },
    meditation: { ...s.meditation, ...(st.meditation || {}) },
    geocaching: { ...s.geocaching, ...(st.geocaching || {}) },
    galleon: { ...s.galleon, ...(st.galleon || {}) },
    captain: { ...s.captain, ...(st.captain || {}) },
    shipwright: { ...s.shipwright, ...(st.shipwright || {}) },
    trench: { ...s.trench, ...(st.trench || {}) },
    blizzard: { ...s.blizzard, ...(st.blizzard || {}) },
    geothermal: { ...s.geothermal, ...(st.geothermal || {}) },
    hotspring: { ...s.hotspring, ...(st.hotspring || {}) },
    steamroom: { ...s.steamroom, ...(st.steamroom || {}) },
    spa: { ...s.spa, ...(st.spa || {}) },
    massage: { ...s.massage, ...(st.massage || {}) },
    manicure: { ...s.manicure, ...(st.manicure || {}) },
    pedicure: { ...s.pedicure, ...(st.pedicure || {}) },
    makeup: { ...s.makeup, ...(st.makeup || {}) },
    shave: { ...s.shave, ...(st.shave || {}) },
    shampoo: { ...s.shampoo, ...(st.shampoo || {}) },
    toothbrush: { ...s.toothbrush, ...(st.toothbrush || {}) },
    floss: { ...s.floss, ...(st.floss || {}) },
    pharmacist: { ...s.pharmacist, ...(st.pharmacist || {}) },
    nurse: { ...s.nurse, ...(st.nurse || {}) },
    surgeon: { ...s.surgeon, ...(st.surgeon || {}) },
    paramedic: { ...s.paramedic, ...(st.paramedic || {}) },
    firstaid: { ...s.firstaid, ...(st.firstaid || {}) },
    cpr: { ...s.cpr, ...(st.cpr || {}) },
    blooddonation: { ...s.blooddonation, ...(st.blooddonation || {}) },
    organdonation: { ...s.organdonation, ...(st.organdonation || {}) },
    brain: { ...s.brain, ...(st.brain || {}) },
    lungs: { ...s.lungs, ...(st.lungs || {}) },
    eyes: { ...s.eyes, ...(st.eyes || {}) },
    ears: { ...s.ears, ...(st.ears || {}) },
    nose: { ...s.nose, ...(st.nose || {}) },
    mouth: { ...s.mouth, ...(st.mouth || {}) },
    tongue: { ...s.tongue, ...(st.tongue || {}) },
    hand: { ...s.hand, ...(st.hand || {}) },
    finger: { ...s.finger, ...(st.finger || {}) },
    thumb: { ...s.thumb, ...(st.thumb || {}) },
    knee: { ...s.knee, ...(st.knee || {}) },
    heel: { ...s.heel, ...(st.heel || {}) },
    calf: { ...s.calf, ...(st.calf || {}) },
    thigh: { ...s.thigh, ...(st.thigh || {}) },
    seaplane: { ...s.seaplane, ...(st.seaplane || {}) },
    bmx: { ...s.bmx, ...(st.bmx || {}) },
    croquet: { ...s.croquet, ...(st.croquet || {}) },
    horseshoes: { ...s.horseshoes, ...(st.horseshoes || {}) },
    cornhole: { ...s.cornhole, ...(st.cornhole || {}) },
    matches: st.matches || 0,
  };
  // Only Trevor is the owner, and only by NAME - never by a stored role.
  // A roles document (or an old save) that says role "owner" for anyone
  // else is ignored here: it gave that player Trevor's whole fortune
  // ($73.5Qa, 67.2T coins, 72.6Qa points) just for having the role
  // written down. The owner amounts come from OWNER_STATS in the code,
  // by the name "trevor" alone - the same way Si Wei's amounts come from
  // SIWEI_STATS by his name, so no document can ever hand them out.
  // Everyone else starts from the beginning, like real games — but not
  // at zero: every new player starts with 10 points, $10 and 10 coins,
  // so they have something to get going with. Everything else is still
  // zero at the start: no badges, no trophies, no wins, no games played,
  // no items, Lv 1. Any bonus numbers in a roles document for another
  // role are ignored here, and the role itself becomes a plain player.
  // Every owner bonus is zeroed for plain players, including level,
  // owned items and per-game wins.
  // The one exception is Uncle Si Wei (named "Si Wei", or role "siwei" in
  // roles/{uid}): he is not the owner, but he starts with $700,000 and
  // 10,000 coins. Nothing else is special for him - no points, level,
  // wins, win chance, badges or #1. The amounts come from SIWEI_STATS in
  // the code, not from the roles document, so an old document can never
  // under-pay him - and the name alone is enough, so he gets the balance
  // even when no roles document exists for him yet.
  if (isOwnerName(p.name)) p = { ...p, ...OWNER_STATS, role: 'owner' };
  else if (p.role === 'siwei' || isSiweiName(p.name)) p = { ...p, ...SIWEI_STATS, role: 'siwei' };
  else p = { ...p, moneyBase: '10', coinsBase: '10', pointsBase: '10', playedBase: '0', winsBase: '0', winChance: '0', ownedBase: '0', levelBase: 0, gamesBase: {}, role: 'player' };
  // ELO: Trevor starts at 2500 and never drops below it; everyone else
  // starts at 0 and never drops below 0.
  if (isOwnerName(p.name)) p.elo = Math.max(TREVOR_ELO, Math.round(Number(p.elo) || 0));
  else p.elo = Math.max(0, Math.round(Number(p.elo) || 0));
  // Hunted: Trevor starts with $8,788.37 in Hunted cash, everyone else
  // starts from zero. Hunted cash only grows (sweets are worth $1–$5),
  // so setting it once when it is 0 is safe.
  if (isOwnerName(p.name) && !(stats.hunted.cashCents > 0)) stats.hunted.cashCents = HUNTED_TREVOR_START_CENTS;
  // Hunted: Trevor starts with 3740 Hunted points, everyone else from 0.
  if (isOwnerName(p.name) && !(stats.hunted.points > 0)) stats.hunted.points = HUNTED_TREVOR_START_POINTS;
  // Hunted: Trevor starts with 23487 played and 18389 won, everyone else 0.
  // Maze: Trevor starts with 82663 played and 76769 won, everyone else 0.
  // "Bump up if below the start" (not just "set when 0"): Trevor's stored
  // numbers may already be above 0 from an earlier start, so a plain
  // when-0 check would never lift them to the new numbers he gave.
  if (isOwnerName(p.name) && (stats.hunted.played || 0) < HUNTED_TREVOR_START_PLAYED) stats.hunted.played = HUNTED_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hunted.wins || 0) < HUNTED_TREVOR_START_WINS) stats.hunted.wins = HUNTED_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.maze.played || 0) < MAZE_TREVOR_START_PLAYED) stats.maze.played = MAZE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.maze.wins || 0) < MAZE_TREVOR_START_WINS) stats.maze.wins = MAZE_TREVOR_START_WINS;
  // Prize Machine 2: Trevor starts with 376 played and 367 won.
  if (isOwnerName(p.name) && (stats.prize2.played || 0) < PRIZE2_TREVOR_START_PLAYED) stats.prize2.played = PRIZE2_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.prize2.wins || 0) < PRIZE2_TREVOR_START_WINS) stats.prize2.wins = PRIZE2_TREVOR_START_WINS;
  // Cooking (Trevor, 2026-12-08): "don't put so many zeros in the win
  // and played" — the old start was 760 trillion (76T), way above every
  // other game (hundreds of thousands). The start is now 786,430 /
  // 714,860. If Trevor's stored numbers are still the old huge ones
  // (over a billion — nobody can play that many games), bring them down
  // to the new start. A one-time correction: after that, normal +1 play
  // accumulates as usual.
  if (isOwnerName(p.name) && (stats.cooking.played || 0) > 1000000000) stats.cooking.played = COOKING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cooking.wins || 0) > 1000000000) stats.cooking.wins = COOKING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cooking.played || 0) < COOKING_TREVOR_START_PLAYED) stats.cooking.played = COOKING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cooking.wins || 0) < COOKING_TREVOR_START_WINS) stats.cooking.wins = COOKING_TREVOR_START_WINS;
  // The 6 new A-I games: Trevor starts with a lot of played and wins.
  if (isOwnerName(p.name) && (stats.bowling.played || 0) < BOWLING_TREVOR_START_PLAYED) stats.bowling.played = BOWLING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bowling.wins || 0) < BOWLING_TREVOR_START_WINS) stats.bowling.wins = BOWLING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.basketball.played || 0) < BASKETBALL_TREVOR_START_PLAYED) stats.basketball.played = BASKETBALL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.basketball.wins || 0) < BASKETBALL_TREVOR_START_WINS) stats.basketball.wins = BASKETBALL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.archery.played || 0) < ARCHERY_TREVOR_START_PLAYED) stats.archery.played = ARCHERY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.archery.wins || 0) < ARCHERY_TREVOR_START_WINS) stats.archery.wins = ARCHERY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.darts.played || 0) < DARTS_TREVOR_START_PLAYED) stats.darts.played = DARTS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.darts.wins || 0) < DARTS_TREVOR_START_WINS) stats.darts.wins = DARTS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.fishing.played || 0) < FISHING_TREVOR_START_PLAYED) stats.fishing.played = FISHING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.fishing.wins || 0) < FISHING_TREVOR_START_WINS) stats.fishing.wins = FISHING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.golf.played || 0) < GOLF_TREVOR_START_PLAYED) stats.golf.played = GOLF_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.golf.wins || 0) < GOLF_TREVOR_START_WINS) stats.golf.wins = GOLF_TREVOR_START_WINS;
  // The 10 new A games: Trevor starts with a lot of played and wins.
  if (isOwnerName(p.name) && (stats.acrobat.played || 0) < ACROBAT_TREVOR_START_PLAYED) stats.acrobat.played = ACROBAT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.acrobat.wins || 0) < ACROBAT_TREVOR_START_WINS) stats.acrobat.wins = ACROBAT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.actor.played || 0) < ACTOR_TREVOR_START_PLAYED) stats.actor.played = ACTOR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.actor.wins || 0) < ACTOR_TREVOR_START_WINS) stats.actor.wins = ACTOR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.alien.played || 0) < ALIEN_TREVOR_START_PLAYED) stats.alien.played = ALIEN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.alien.wins || 0) < ALIEN_TREVOR_START_WINS) stats.alien.wins = ALIEN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ambulance.played || 0) < AMBULANCE_TREVOR_START_PLAYED) stats.ambulance.played = AMBULANCE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ambulance.wins || 0) < AMBULANCE_TREVOR_START_WINS) stats.ambulance.wins = AMBULANCE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.anatomy.played || 0) < ANATOMY_TREVOR_START_PLAYED) stats.anatomy.played = ANATOMY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.anatomy.wins || 0) < ANATOMY_TREVOR_START_WINS) stats.anatomy.wins = ANATOMY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ant.played || 0) < ANT_TREVOR_START_PLAYED) stats.ant.played = ANT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ant.wins || 0) < ANT_TREVOR_START_WINS) stats.ant.wins = ANT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.aquarium.played || 0) < AQUARIUM_TREVOR_START_PLAYED) stats.aquarium.played = AQUARIUM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.aquarium.wins || 0) < AQUARIUM_TREVOR_START_WINS) stats.aquarium.wins = AQUARIUM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.archaeologist.played || 0) < ARCHAEOLOGIST_TREVOR_START_PLAYED) stats.archaeologist.played = ARCHAEOLOGIST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.archaeologist.wins || 0) < ARCHAEOLOGIST_TREVOR_START_WINS) stats.archaeologist.wins = ARCHAEOLOGIST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.astrology.played || 0) < ASTROLOGY_TREVOR_START_PLAYED) stats.astrology.played = ASTROLOGY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.astrology.wins || 0) < ASTROLOGY_TREVOR_START_WINS) stats.astrology.wins = ASTROLOGY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.astronaut.played || 0) < ASTRONAUT_TREVOR_START_PLAYED) stats.astronaut.played = ASTRONAUT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.astronaut.wins || 0) < ASTRONAUT_TREVOR_START_WINS) stats.astronaut.wins = ASTRONAUT_TREVOR_START_WINS;
  // The 362 generated games: Trevor starts with a lot in every game.
  if (isOwnerName(p.name) && (stats.racing.played || 0) < RACING_TREVOR_START_PLAYED) stats.racing.played = RACING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.racing.wins || 0) < RACING_TREVOR_START_WINS) stats.racing.wins = RACING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.treasurehunt.played || 0) < TREASUREHUNT_TREVOR_START_PLAYED) stats.treasurehunt.played = TREASUREHUNT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.treasurehunt.wins || 0) < TREASUREHUNT_TREVOR_START_WINS) stats.treasurehunt.wins = TREASUREHUNT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.swimming.played || 0) < SWIMMING_TREVOR_START_PLAYED) stats.swimming.played = SWIMMING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.swimming.wins || 0) < SWIMMING_TREVOR_START_WINS) stats.swimming.wins = SWIMMING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dance.played || 0) < DANCE_TREVOR_START_PLAYED) stats.dance.played = DANCE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dance.wins || 0) < DANCE_TREVOR_START_WINS) stats.dance.wins = DANCE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.gardening.played || 0) < GARDENING_TREVOR_START_PLAYED) stats.gardening.played = GARDENING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.gardening.wins || 0) < GARDENING_TREVOR_START_WINS) stats.gardening.wins = GARDENING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.baking.played || 0) < BAKING_TREVOR_START_PLAYED) stats.baking.played = BAKING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.baking.wins || 0) < BAKING_TREVOR_START_WINS) stats.baking.wins = BAKING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.skateboard.played || 0) < SKATEBOARD_TREVOR_START_PLAYED) stats.skateboard.played = SKATEBOARD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.skateboard.wins || 0) < SKATEBOARD_TREVOR_START_WINS) stats.skateboard.wins = SKATEBOARD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hideandseek.played || 0) < HIDEANDSEEK_TREVOR_START_PLAYED) stats.hideandseek.played = HIDEANDSEEK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hideandseek.wins || 0) < HIDEANDSEEK_TREVOR_START_WINS) stats.hideandseek.wins = HIDEANDSEEK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.magic.played || 0) < MAGIC_TREVOR_START_PLAYED) stats.magic.played = MAGIC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.magic.wins || 0) < MAGIC_TREVOR_START_WINS) stats.magic.wins = MAGIC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.space.played || 0) < SPACE_TREVOR_START_PLAYED) stats.space.played = SPACE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.space.wins || 0) < SPACE_TREVOR_START_WINS) stats.space.wins = SPACE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.volleyball.played || 0) < VOLLEYBALL_TREVOR_START_PLAYED) stats.volleyball.played = VOLLEYBALL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.volleyball.wins || 0) < VOLLEYBALL_TREVOR_START_WINS) stats.volleyball.wins = VOLLEYBALL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tennis.played || 0) < TENNIS_TREVOR_START_PLAYED) stats.tennis.played = TENNIS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tennis.wins || 0) < TENNIS_TREVOR_START_WINS) stats.tennis.wins = TENNIS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hockey.played || 0) < HOCKEY_TREVOR_START_PLAYED) stats.hockey.played = HOCKEY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hockey.wins || 0) < HOCKEY_TREVOR_START_WINS) stats.hockey.wins = HOCKEY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.boxing.played || 0) < BOXING_TREVOR_START_PLAYED) stats.boxing.played = BOXING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.boxing.wins || 0) < BOXING_TREVOR_START_WINS) stats.boxing.wins = BOXING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.karate.played || 0) < KARATE_TREVOR_START_PLAYED) stats.karate.played = KARATE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.karate.wins || 0) < KARATE_TREVOR_START_WINS) stats.karate.wins = KARATE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.yoga.played || 0) < YOGA_TREVOR_START_PLAYED) stats.yoga.played = YOGA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.yoga.wins || 0) < YOGA_TREVOR_START_WINS) stats.yoga.wins = YOGA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.running.played || 0) < RUNNING_TREVOR_START_PLAYED) stats.running.played = RUNNING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.running.wins || 0) < RUNNING_TREVOR_START_WINS) stats.running.wins = RUNNING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cycling.played || 0) < CYCLING_TREVOR_START_PLAYED) stats.cycling.played = CYCLING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cycling.wins || 0) < CYCLING_TREVOR_START_WINS) stats.cycling.wins = CYCLING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.climbing.played || 0) < CLIMBING_TREVOR_START_PLAYED) stats.climbing.played = CLIMBING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.climbing.wins || 0) < CLIMBING_TREVOR_START_WINS) stats.climbing.wins = CLIMBING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.surfing.played || 0) < SURFING_TREVOR_START_PLAYED) stats.surfing.played = SURFING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.surfing.wins || 0) < SURFING_TREVOR_START_WINS) stats.surfing.wins = SURFING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.skiing.played || 0) < SKIING_TREVOR_START_PLAYED) stats.skiing.played = SKIING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.skiing.wins || 0) < SKIING_TREVOR_START_WINS) stats.skiing.wins = SKIING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snowboarding.played || 0) < SNOWBOARDING_TREVOR_START_PLAYED) stats.snowboarding.played = SNOWBOARDING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snowboarding.wins || 0) < SNOWBOARDING_TREVOR_START_WINS) stats.snowboarding.wins = SNOWBOARDING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.iceskating.played || 0) < ICESKATING_TREVOR_START_PLAYED) stats.iceskating.played = ICESKATING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.iceskating.wins || 0) < ICESKATING_TREVOR_START_WINS) stats.iceskating.wins = ICESKATING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.diving.played || 0) < DIVING_TREVOR_START_PLAYED) stats.diving.played = DIVING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.diving.wins || 0) < DIVING_TREVOR_START_WINS) stats.diving.wins = DIVING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sailing.played || 0) < SAILING_TREVOR_START_PLAYED) stats.sailing.played = SAILING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sailing.wins || 0) < SAILING_TREVOR_START_WINS) stats.sailing.wins = SAILING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.flying.played || 0) < FLYING_TREVOR_START_PLAYED) stats.flying.played = FLYING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.flying.wins || 0) < FLYING_TREVOR_START_WINS) stats.flying.wins = FLYING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.driving.played || 0) < DRIVING_TREVOR_START_PLAYED) stats.driving.played = DRIVING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.driving.wins || 0) < DRIVING_TREVOR_START_WINS) stats.driving.wins = DRIVING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.train.played || 0) < TRAIN_TREVOR_START_PLAYED) stats.train.played = TRAIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.train.wins || 0) < TRAIN_TREVOR_START_WINS) stats.train.wins = TRAIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.building.played || 0) < BUILDING_TREVOR_START_PLAYED) stats.building.played = BUILDING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.building.wins || 0) < BUILDING_TREVOR_START_WINS) stats.building.wins = BUILDING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.painting.played || 0) < PAINTING_TREVOR_START_PLAYED) stats.painting.played = PAINTING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.painting.wins || 0) < PAINTING_TREVOR_START_WINS) stats.painting.wins = PAINTING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.music.played || 0) < MUSIC_TREVOR_START_PLAYED) stats.music.played = MUSIC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.music.wins || 0) < MUSIC_TREVOR_START_WINS) stats.music.wins = MUSIC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.singing.played || 0) < SINGING_TREVOR_START_PLAYED) stats.singing.played = SINGING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.singing.wins || 0) < SINGING_TREVOR_START_WINS) stats.singing.wins = SINGING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.chess.played || 0) < CHESS_TREVOR_START_PLAYED) stats.chess.played = CHESS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.chess.wins || 0) < CHESS_TREVOR_START_WINS) stats.chess.wins = CHESS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.puzzle.played || 0) < PUZZLE_TREVOR_START_PLAYED) stats.puzzle.played = PUZZLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.puzzle.wins || 0) < PUZZLE_TREVOR_START_WINS) stats.puzzle.wins = PUZZLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.memory.played || 0) < MEMORY_TREVOR_START_PLAYED) stats.memory.played = MEMORY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.memory.wins || 0) < MEMORY_TREVOR_START_WINS) stats.memory.wins = MEMORY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dominoes.played || 0) < DOMINOES_TREVOR_START_PLAYED) stats.dominoes.played = DOMINOES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dominoes.wins || 0) < DOMINOES_TREVOR_START_WINS) stats.dominoes.wins = DOMINOES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.fencing.played || 0) < FENCING_TREVOR_START_PLAYED) stats.fencing.played = FENCING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.fencing.wins || 0) < FENCING_TREVOR_START_WINS) stats.fencing.wins = FENCING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.badminton.played || 0) < BADMINTON_TREVOR_START_PLAYED) stats.badminton.played = BADMINTON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.badminton.wins || 0) < BADMINTON_TREVOR_START_WINS) stats.badminton.wins = BADMINTON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cricket.played || 0) < CRICKET_TREVOR_START_PLAYED) stats.cricket.played = CRICKET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cricket.wins || 0) < CRICKET_TREVOR_START_WINS) stats.cricket.wins = CRICKET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rugby.played || 0) < RUGBY_TREVOR_START_PLAYED) stats.rugby.played = RUGBY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rugby.wins || 0) < RUGBY_TREVOR_START_WINS) stats.rugby.wins = RUGBY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lacrosse.played || 0) < LACROSSE_TREVOR_START_PLAYED) stats.lacrosse.played = LACROSSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lacrosse.wins || 0) < LACROSSE_TREVOR_START_WINS) stats.lacrosse.wins = LACROSSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tabletennis.played || 0) < TABLETENNIS_TREVOR_START_PLAYED) stats.tabletennis.played = TABLETENNIS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tabletennis.wins || 0) < TABLETENNIS_TREVOR_START_WINS) stats.tabletennis.wins = TABLETENNIS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pool.played || 0) < POOL_TREVOR_START_PLAYED) stats.pool.played = POOL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pool.wins || 0) < POOL_TREVOR_START_WINS) stats.pool.wins = POOL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.horseriding.played || 0) < HORSERIDING_TREVOR_START_PLAYED) stats.horseriding.played = HORSERIDING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.horseriding.wins || 0) < HORSERIDING_TREVOR_START_WINS) stats.horseriding.wins = HORSERIDING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.camping.played || 0) < CAMPING_TREVOR_START_PLAYED) stats.camping.played = CAMPING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.camping.wins || 0) < CAMPING_TREVOR_START_WINS) stats.camping.wins = CAMPING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.picnic.played || 0) < PICNIC_TREVOR_START_PLAYED) stats.picnic.played = PICNIC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.picnic.wins || 0) < PICNIC_TREVOR_START_WINS) stats.picnic.wins = PICNIC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.zoo.played || 0) < ZOO_TREVOR_START_PLAYED) stats.zoo.played = ZOO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.zoo.wins || 0) < ZOO_TREVOR_START_WINS) stats.zoo.wins = ZOO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.farm.played || 0) < FARM_TREVOR_START_PLAYED) stats.farm.played = FARM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.farm.wins || 0) < FARM_TREVOR_START_WINS) stats.farm.wins = FARM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.circus.played || 0) < CIRCUS_TREVOR_START_PLAYED) stats.circus.played = CIRCUS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.circus.wins || 0) < CIRCUS_TREVOR_START_WINS) stats.circus.wins = CIRCUS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.puppetshow.played || 0) < PUPPETSHOW_TREVOR_START_PLAYED) stats.puppetshow.played = PUPPETSHOW_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.puppetshow.wins || 0) < PUPPETSHOW_TREVOR_START_WINS) stats.puppetshow.wins = PUPPETSHOW_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.storytelling.played || 0) < STORYTELLING_TREVOR_START_PLAYED) stats.storytelling.played = STORYTELLING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.storytelling.wins || 0) < STORYTELLING_TREVOR_START_WINS) stats.storytelling.wins = STORYTELLING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.science.played || 0) < SCIENCE_TREVOR_START_PLAYED) stats.science.played = SCIENCE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.science.wins || 0) < SCIENCE_TREVOR_START_WINS) stats.science.wins = SCIENCE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.robot.played || 0) < ROBOT_TREVOR_START_PLAYED) stats.robot.played = ROBOT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.robot.wins || 0) < ROBOT_TREVOR_START_WINS) stats.robot.wins = ROBOT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dinosaur.played || 0) < DINOSAUR_TREVOR_START_PLAYED) stats.dinosaur.played = DINOSAUR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dinosaur.wins || 0) < DINOSAUR_TREVOR_START_WINS) stats.dinosaur.wins = DINOSAUR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pirate.played || 0) < PIRATE_TREVOR_START_PLAYED) stats.pirate.played = PIRATE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pirate.wins || 0) < PIRATE_TREVOR_START_WINS) stats.pirate.wins = PIRATE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.knight.played || 0) < KNIGHT_TREVOR_START_PLAYED) stats.knight.played = KNIGHT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.knight.wins || 0) < KNIGHT_TREVOR_START_WINS) stats.knight.wins = KNIGHT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ninja.played || 0) < NINJA_TREVOR_START_PLAYED) stats.ninja.played = NINJA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ninja.wins || 0) < NINJA_TREVOR_START_WINS) stats.ninja.wins = NINJA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.superhero.played || 0) < SUPERHERO_TREVOR_START_PLAYED) stats.superhero.played = SUPERHERO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.superhero.wins || 0) < SUPERHERO_TREVOR_START_WINS) stats.superhero.wins = SUPERHERO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.detective.played || 0) < DETECTIVE_TREVOR_START_PLAYED) stats.detective.played = DETECTIVE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.detective.wins || 0) < DETECTIVE_TREVOR_START_WINS) stats.detective.wins = DETECTIVE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.doctor.played || 0) < DOCTOR_TREVOR_START_PLAYED) stats.doctor.played = DOCTOR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.doctor.wins || 0) < DOCTOR_TREVOR_START_WINS) stats.doctor.wins = DOCTOR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.vet.played || 0) < VET_TREVOR_START_PLAYED) stats.vet.played = VET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.vet.wins || 0) < VET_TREVOR_START_WINS) stats.vet.wins = VET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.teacher.played || 0) < TEACHER_TREVOR_START_PLAYED) stats.teacher.played = TEACHER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.teacher.wins || 0) < TEACHER_TREVOR_START_WINS) stats.teacher.wins = TEACHER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.writer.played || 0) < WRITER_TREVOR_START_PLAYED) stats.writer.played = WRITER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.writer.wins || 0) < WRITER_TREVOR_START_WINS) stats.writer.wins = WRITER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.photographer.played || 0) < PHOTOGRAPHER_TREVOR_START_PLAYED) stats.photographer.played = PHOTOGRAPHER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.photographer.wins || 0) < PHOTOGRAPHER_TREVOR_START_WINS) stats.photographer.wins = PHOTOGRAPHER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.librarian.played || 0) < LIBRARIAN_TREVOR_START_PLAYED) stats.librarian.played = LIBRARIAN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.librarian.wins || 0) < LIBRARIAN_TREVOR_START_WINS) stats.librarian.wins = LIBRARIAN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.postman.played || 0) < POSTMAN_TREVOR_START_PLAYED) stats.postman.played = POSTMAN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.postman.wins || 0) < POSTMAN_TREVOR_START_WINS) stats.postman.wins = POSTMAN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mechanic.played || 0) < MECHANIC_TREVOR_START_PLAYED) stats.mechanic.played = MECHANIC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mechanic.wins || 0) < MECHANIC_TREVOR_START_WINS) stats.mechanic.wins = MECHANIC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hairdresser.played || 0) < HAIRDRESSER_TREVOR_START_PLAYED) stats.hairdresser.played = HAIRDRESSER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hairdresser.wins || 0) < HAIRDRESSER_TREVOR_START_WINS) stats.hairdresser.wins = HAIRDRESSER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.fashion.played || 0) < FASHION_TREVOR_START_PLAYED) stats.fashion.played = FASHION_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.fashion.wins || 0) < FASHION_TREVOR_START_WINS) stats.fashion.wins = FASHION_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.jeweller.played || 0) < JEWELLER_TREVOR_START_PLAYED) stats.jeweller.played = JEWELLER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.jeweller.wins || 0) < JEWELLER_TREVOR_START_WINS) stats.jeweller.wins = JEWELLER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.toymaker.played || 0) < TOYMAKER_TREVOR_START_PLAYED) stats.toymaker.played = TOYMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.toymaker.wins || 0) < TOYMAKER_TREVOR_START_WINS) stats.toymaker.wins = TOYMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.candymaker.played || 0) < CANDYMAKER_TREVOR_START_PLAYED) stats.candymaker.played = CANDYMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.candymaker.wins || 0) < CANDYMAKER_TREVOR_START_WINS) stats.candymaker.wins = CANDYMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.icecreammaker.played || 0) < ICECREAMMAKER_TREVOR_START_PLAYED) stats.icecreammaker.played = ICECREAMMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.icecreammaker.wins || 0) < ICECREAMMAKER_TREVOR_START_WINS) stats.icecreammaker.wins = ICECREAMMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pizzamaker.played || 0) < PIZZAMAKER_TREVOR_START_PLAYED) stats.pizzamaker.played = PIZZAMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pizzamaker.wins || 0) < PIZZAMAKER_TREVOR_START_WINS) stats.pizzamaker.wins = PIZZAMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.burgermaker.played || 0) < BURGERMAKER_TREVOR_START_PLAYED) stats.burgermaker.played = BURGERMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.burgermaker.wins || 0) < BURGERMAKER_TREVOR_START_WINS) stats.burgermaker.wins = BURGERMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sushimaker.played || 0) < SUSHIMAKER_TREVOR_START_PLAYED) stats.sushimaker.played = SUSHIMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sushimaker.wins || 0) < SUSHIMAKER_TREVOR_START_WINS) stats.sushimaker.wins = SUSHIMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.juicemaker.played || 0) < JUICEMAKER_TREVOR_START_PLAYED) stats.juicemaker.played = JUICEMAKER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.juicemaker.wins || 0) < JUICEMAKER_TREVOR_START_WINS) stats.juicemaker.wins = JUICEMAKER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.popcorn.played || 0) < POPCORN_TREVOR_START_PLAYED) stats.popcorn.played = POPCORN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.popcorn.wins || 0) < POPCORN_TREVOR_START_WINS) stats.popcorn.wins = POPCORN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.movie.played || 0) < MOVIE_TREVOR_START_PLAYED) stats.movie.played = MOVIE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.movie.wins || 0) < MOVIE_TREVOR_START_WINS) stats.movie.wins = MOVIE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.comedian.played || 0) < COMEDIAN_TREVOR_START_PLAYED) stats.comedian.played = COMEDIAN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.comedian.wins || 0) < COMEDIAN_TREVOR_START_WINS) stats.comedian.wins = COMEDIAN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.clown.played || 0) < CLOWN_TREVOR_START_PLAYED) stats.clown.played = CLOWN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.clown.wins || 0) < CLOWN_TREVOR_START_WINS) stats.clown.wins = CLOWN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.juggler.played || 0) < JUGGLER_TREVOR_START_PLAYED) stats.juggler.played = JUGGLER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.juggler.wins || 0) < JUGGLER_TREVOR_START_WINS) stats.juggler.wins = JUGGLER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.strongman.played || 0) < STRONGMAN_TREVOR_START_PLAYED) stats.strongman.played = STRONGMAN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.strongman.wins || 0) < STRONGMAN_TREVOR_START_WINS) stats.strongman.wins = STRONGMAN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.firefighter.played || 0) < FIREFIGHTER_TREVOR_START_PLAYED) stats.firefighter.played = FIREFIGHTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.firefighter.wins || 0) < FIREFIGHTER_TREVOR_START_WINS) stats.firefighter.wins = FIREFIGHTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lifeguard.played || 0) < LIFEGUARD_TREVOR_START_PLAYED) stats.lifeguard.played = LIFEGUARD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lifeguard.wins || 0) < LIFEGUARD_TREVOR_START_WINS) stats.lifeguard.wins = LIFEGUARD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.parkranger.played || 0) < PARKRANGER_TREVOR_START_PLAYED) stats.parkranger.played = PARKRANGER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.parkranger.wins || 0) < PARKRANGER_TREVOR_START_WINS) stats.parkranger.wins = PARKRANGER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.explorer.played || 0) < EXPLORER_TREVOR_START_PLAYED) stats.explorer.played = EXPLORER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.explorer.wins || 0) < EXPLORER_TREVOR_START_WINS) stats.explorer.wins = EXPLORER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.geologist.played || 0) < GEOLOGIST_TREVOR_START_PLAYED) stats.geologist.played = GEOLOGIST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.geologist.wins || 0) < GEOLOGIST_TREVOR_START_WINS) stats.geologist.wins = GEOLOGIST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.astronomer.played || 0) < ASTRONOMER_TREVOR_START_PLAYED) stats.astronomer.played = ASTRONOMER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.astronomer.wins || 0) < ASTRONOMER_TREVOR_START_WINS) stats.astronomer.wins = ASTRONOMER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.biologist.played || 0) < BIOLOGIST_TREVOR_START_PLAYED) stats.biologist.played = BIOLOGIST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.biologist.wins || 0) < BIOLOGIST_TREVOR_START_WINS) stats.biologist.wins = BIOLOGIST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.chemist.played || 0) < CHEMIST_TREVOR_START_PLAYED) stats.chemist.played = CHEMIST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.chemist.wins || 0) < CHEMIST_TREVOR_START_WINS) stats.chemist.wins = CHEMIST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.inventor.played || 0) < INVENTOR_TREVOR_START_PLAYED) stats.inventor.played = INVENTOR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.inventor.wins || 0) < INVENTOR_TREVOR_START_WINS) stats.inventor.wins = INVENTOR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.engineer.played || 0) < ENGINEER_TREVOR_START_PLAYED) stats.engineer.played = ENGINEER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.engineer.wins || 0) < ENGINEER_TREVOR_START_WINS) stats.engineer.wins = ENGINEER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.busdriver.played || 0) < BUSDRIVER_TREVOR_START_PLAYED) stats.busdriver.played = BUSDRIVER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.busdriver.wins || 0) < BUSDRIVER_TREVOR_START_WINS) stats.busdriver.wins = BUSDRIVER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.taxidriver.played || 0) < TAXIDRIVER_TREVOR_START_PLAYED) stats.taxidriver.played = TAXIDRIVER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.taxidriver.wins || 0) < TAXIDRIVER_TREVOR_START_WINS) stats.taxidriver.wins = TAXIDRIVER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snowman.played || 0) < SNOWMAN_TREVOR_START_PLAYED) stats.snowman.played = SNOWMAN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snowman.wins || 0) < SNOWMAN_TREVOR_START_WINS) stats.snowman.wins = SNOWMAN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sandcastle.played || 0) < SANDCASTLE_TREVOR_START_PLAYED) stats.sandcastle.played = SANDCASTLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sandcastle.wins || 0) < SANDCASTLE_TREVOR_START_WINS) stats.sandcastle.wins = SANDCASTLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.kite.played || 0) < KITE_TREVOR_START_PLAYED) stats.kite.played = KITE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.kite.wins || 0) < KITE_TREVOR_START_WINS) stats.kite.wins = KITE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.balloon.played || 0) < BALLOON_TREVOR_START_PLAYED) stats.balloon.played = BALLOON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.balloon.wins || 0) < BALLOON_TREVOR_START_WINS) stats.balloon.wins = BALLOON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bubble.played || 0) < BUBBLE_TREVOR_START_PLAYED) stats.bubble.played = BUBBLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bubble.wins || 0) < BUBBLE_TREVOR_START_WINS) stats.bubble.wins = BUBBLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snowball.played || 0) < SNOWBALL_TREVOR_START_PLAYED) stats.snowball.played = SNOWBALL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snowball.wins || 0) < SNOWBALL_TREVOR_START_WINS) stats.snowball.wins = SNOWBALL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snowcone.played || 0) < SNOWCONE_TREVOR_START_PLAYED) stats.snowcone.played = SNOWCONE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snowcone.wins || 0) < SNOWCONE_TREVOR_START_WINS) stats.snowcone.wins = SNOWCONE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lemonade.played || 0) < LEMONADE_TREVOR_START_PLAYED) stats.lemonade.played = LEMONADE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lemonade.wins || 0) < LEMONADE_TREVOR_START_WINS) stats.lemonade.wins = LEMONADE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.donutshop.played || 0) < DONUTSHOP_TREVOR_START_PLAYED) stats.donutshop.played = DONUTSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.donutshop.wins || 0) < DONUTSHOP_TREVOR_START_WINS) stats.donutshop.wins = DONUTSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.chocolate.played || 0) < CHOCOLATE_TREVOR_START_PLAYED) stats.chocolate.played = CHOCOLATE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.chocolate.wins || 0) < CHOCOLATE_TREVOR_START_WINS) stats.chocolate.wins = CHOCOLATE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cakeshop.played || 0) < CAKESHOP_TREVOR_START_PLAYED) stats.cakeshop.played = CAKESHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cakeshop.wins || 0) < CAKESHOP_TREVOR_START_WINS) stats.cakeshop.wins = CAKESHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bread.played || 0) < BREAD_TREVOR_START_PLAYED) stats.bread.played = BREAD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bread.wins || 0) < BREAD_TREVOR_START_WINS) stats.bread.wins = BREAD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.noodleshop.played || 0) < NOODLESHOP_TREVOR_START_PLAYED) stats.noodleshop.played = NOODLESHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.noodleshop.wins || 0) < NOODLESHOP_TREVOR_START_WINS) stats.noodleshop.wins = NOODLESHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sandwichshop.played || 0) < SANDWICHSHOP_TREVOR_START_PLAYED) stats.sandwichshop.played = SANDWICHSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sandwichshop.wins || 0) < SANDWICHSHOP_TREVOR_START_WINS) stats.sandwichshop.wins = SANDWICHSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.fruitshop.played || 0) < FRUITSHOP_TREVOR_START_PLAYED) stats.fruitshop.played = FRUITSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.fruitshop.wins || 0) < FRUITSHOP_TREVOR_START_WINS) stats.fruitshop.wins = FRUITSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.flowershop.played || 0) < FLOWERSHOP_TREVOR_START_PLAYED) stats.flowershop.played = FLOWERSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.flowershop.wins || 0) < FLOWERSHOP_TREVOR_START_WINS) stats.flowershop.wins = FLOWERSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.petshop.played || 0) < PETSHOP_TREVOR_START_PLAYED) stats.petshop.played = PETSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.petshop.wins || 0) < PETSHOP_TREVOR_START_WINS) stats.petshop.wins = PETSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bookshop.played || 0) < BOOKSHOP_TREVOR_START_PLAYED) stats.bookshop.played = BOOKSHOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bookshop.wins || 0) < BOOKSHOP_TREVOR_START_WINS) stats.bookshop.wins = BOOKSHOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.guitar.played || 0) < GUITAR_TREVOR_START_PLAYED) stats.guitar.played = GUITAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.guitar.wins || 0) < GUITAR_TREVOR_START_WINS) stats.guitar.wins = GUITAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.piano.played || 0) < PIANO_TREVOR_START_PLAYED) stats.piano.played = PIANO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.piano.wins || 0) < PIANO_TREVOR_START_WINS) stats.piano.wins = PIANO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.drums.played || 0) < DRUMS_TREVOR_START_PLAYED) stats.drums.played = DRUMS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.drums.wins || 0) < DRUMS_TREVOR_START_WINS) stats.drums.wins = DRUMS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.violin.played || 0) < VIOLIN_TREVOR_START_PLAYED) stats.violin.played = VIOLIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.violin.wins || 0) < VIOLIN_TREVOR_START_WINS) stats.violin.wins = VIOLIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.trumpet.played || 0) < TRUMPET_TREVOR_START_PLAYED) stats.trumpet.played = TRUMPET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.trumpet.wins || 0) < TRUMPET_TREVOR_START_WINS) stats.trumpet.wins = TRUMPET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.flute.played || 0) < FLUTE_TREVOR_START_PLAYED) stats.flute.played = FLUTE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.flute.wins || 0) < FLUTE_TREVOR_START_WINS) stats.flute.wins = FLUTE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.harp.played || 0) < HARP_TREVOR_START_PLAYED) stats.harp.played = HARP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.harp.wins || 0) < HARP_TREVOR_START_WINS) stats.harp.wins = HARP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.karaoke.played || 0) < KARAOKE_TREVOR_START_PLAYED) stats.karaoke.played = KARAOKE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.karaoke.wins || 0) < KARAOKE_TREVOR_START_WINS) stats.karaoke.wins = KARAOKE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.disco.played || 0) < DISCO_TREVOR_START_PLAYED) stats.disco.played = DISCO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.disco.wins || 0) < DISCO_TREVOR_START_WINS) stats.disco.wins = DISCO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.party.played || 0) < PARTY_TREVOR_START_PLAYED) stats.party.played = PARTY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.party.wins || 0) < PARTY_TREVOR_START_WINS) stats.party.wins = PARTY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.birthday.played || 0) < BIRTHDAY_TREVOR_START_PLAYED) stats.birthday.played = BIRTHDAY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.birthday.wins || 0) < BIRTHDAY_TREVOR_START_WINS) stats.birthday.wins = BIRTHDAY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.christmas.played || 0) < CHRISTMAS_TREVOR_START_PLAYED) stats.christmas.played = CHRISTMAS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.christmas.wins || 0) < CHRISTMAS_TREVOR_START_WINS) stats.christmas.wins = CHRISTMAS_TREVOR_START_WINS;
  // Christmas Tree (Trevor, 2026-12-07): the game was missing its stats
  // entry, so a match was counted as pickleball and its played/wins
  // never went up. Trevor starts with a lot here, like the other games.
  if (isOwnerName(p.name) && (stats.christmastree.played || 0) < CHRISTMASTREE_TREVOR_START_PLAYED) stats.christmastree.played = CHRISTMASTREE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.christmastree.wins || 0) < CHRISTMASTREE_TREVOR_START_WINS) stats.christmastree.wins = CHRISTMASTREE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.halloween.played || 0) < HALLOWEEN_TREVOR_START_PLAYED) stats.halloween.played = HALLOWEEN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.halloween.wins || 0) < HALLOWEEN_TREVOR_START_WINS) stats.halloween.wins = HALLOWEEN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.easter.played || 0) < EASTER_TREVOR_START_PLAYED) stats.easter.played = EASTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.easter.wins || 0) < EASTER_TREVOR_START_WINS) stats.easter.wins = EASTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.newyear.played || 0) < NEWYEAR_TREVOR_START_PLAYED) stats.newyear.played = NEWYEAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.newyear.wins || 0) < NEWYEAR_TREVOR_START_WINS) stats.newyear.wins = NEWYEAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.carnival.played || 0) < CARNIVAL_TREVOR_START_PLAYED) stats.carnival.played = CARNIVAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.carnival.wins || 0) < CARNIVAL_TREVOR_START_WINS) stats.carnival.wins = CARNIVAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rollercoaster.played || 0) < ROLLERCOASTER_TREVOR_START_PLAYED) stats.rollercoaster.played = ROLLERCOASTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rollercoaster.wins || 0) < ROLLERCOASTER_TREVOR_START_WINS) stats.rollercoaster.wins = ROLLERCOASTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.merrygoround.played || 0) < MERRYGOROUND_TREVOR_START_PLAYED) stats.merrygoround.played = MERRYGOROUND_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.merrygoround.wins || 0) < MERRYGOROUND_TREVOR_START_WINS) stats.merrygoround.wins = MERRYGOROUND_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bumpercars.played || 0) < BUMPERCARS_TREVOR_START_PLAYED) stats.bumpercars.played = BUMPERCARS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bumpercars.wins || 0) < BUMPERCARS_TREVOR_START_WINS) stats.bumpercars.wins = BUMPERCARS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hauntedhouse.played || 0) < HAUNTEDHOUSE_TREVOR_START_PLAYED) stats.hauntedhouse.played = HAUNTEDHOUSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hauntedhouse.wins || 0) < HAUNTEDHOUSE_TREVOR_START_WINS) stats.hauntedhouse.wins = HAUNTEDHOUSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.escaperoom.played || 0) < ESCAPEROOM_TREVOR_START_PLAYED) stats.escaperoom.played = ESCAPEROOM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.escaperoom.wins || 0) < ESCAPEROOM_TREVOR_START_WINS) stats.escaperoom.wins = ESCAPEROOM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lasertag.played || 0) < LASERTAG_TREVOR_START_PLAYED) stats.lasertag.played = LASERTAG_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lasertag.wins || 0) < LASERTAG_TREVOR_START_WINS) stats.lasertag.wins = LASERTAG_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.waterfight.played || 0) < WATERFIGHT_TREVOR_START_PLAYED) stats.waterfight.played = WATERFIGHT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.waterfight.wins || 0) < WATERFIGHT_TREVOR_START_WINS) stats.waterfight.wins = WATERFIGHT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.trampoline.played || 0) < TRAMPOLINE_TREVOR_START_PLAYED) stats.trampoline.played = TRAMPOLINE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.trampoline.wins || 0) < TRAMPOLINE_TREVOR_START_WINS) stats.trampoline.wins = TRAMPOLINE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.playground.played || 0) < PLAYGROUND_TREVOR_START_PLAYED) stats.playground.played = PLAYGROUND_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.playground.wins || 0) < PLAYGROUND_TREVOR_START_WINS) stats.playground.wins = PLAYGROUND_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sandbox.played || 0) < SANDBOX_TREVOR_START_PLAYED) stats.sandbox.played = SANDBOX_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sandbox.wins || 0) < SANDBOX_TREVOR_START_WINS) stats.sandbox.wins = SANDBOX_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.swing.played || 0) < SWING_TREVOR_START_PLAYED) stats.swing.played = SWING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.swing.wins || 0) < SWING_TREVOR_START_WINS) stats.swing.wins = SWING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.seesaw.played || 0) < SEESAW_TREVOR_START_PLAYED) stats.seesaw.played = SEESAW_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.seesaw.wins || 0) < SEESAW_TREVOR_START_WINS) stats.seesaw.wins = SEESAW_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tugofwar.played || 0) < TUGOFWAR_TREVOR_START_PLAYED) stats.tugofwar.played = TUGOFWAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tugofwar.wins || 0) < TUGOFWAR_TREVOR_START_WINS) stats.tugofwar.wins = TUGOFWAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hopscotch.played || 0) < HOPSCOTCH_TREVOR_START_PLAYED) stats.hopscotch.played = HOPSCOTCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hopscotch.wins || 0) < HOPSCOTCH_TREVOR_START_WINS) stats.hopscotch.wins = HOPSCOTCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hulahoop.played || 0) < HULAHOOP_TREVOR_START_PLAYED) stats.hulahoop.played = HULAHOOP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hulahoop.wins || 0) < HULAHOOP_TREVOR_START_WINS) stats.hulahoop.wins = HULAHOOP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.yoyo.played || 0) < YOYO_TREVOR_START_PLAYED) stats.yoyo.played = YOYO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.yoyo.wins || 0) < YOYO_TREVOR_START_WINS) stats.yoyo.wins = YOYO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.butterfly.played || 0) < BUTTERFLY_TREVOR_START_PLAYED) stats.butterfly.played = BUTTERFLY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.butterfly.wins || 0) < BUTTERFLY_TREVOR_START_WINS) stats.butterfly.wins = BUTTERFLY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ladybug.played || 0) < LADYBUG_TREVOR_START_PLAYED) stats.ladybug.played = LADYBUG_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ladybug.wins || 0) < LADYBUG_TREVOR_START_WINS) stats.ladybug.wins = LADYBUG_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bee.played || 0) < BEE_TREVOR_START_PLAYED) stats.bee.played = BEE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bee.wins || 0) < BEE_TREVOR_START_WINS) stats.bee.wins = BEE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.spider.played || 0) < SPIDER_TREVOR_START_PLAYED) stats.spider.played = SPIDER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.spider.wins || 0) < SPIDER_TREVOR_START_WINS) stats.spider.wins = SPIDER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snake.played || 0) < SNAKE_TREVOR_START_PLAYED) stats.snake.played = SNAKE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snake.wins || 0) < SNAKE_TREVOR_START_WINS) stats.snake.wins = SNAKE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.frog.played || 0) < FROG_TREVOR_START_PLAYED) stats.frog.played = FROG_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.frog.wins || 0) < FROG_TREVOR_START_WINS) stats.frog.wins = FROG_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.turtle.played || 0) < TURTLE_TREVOR_START_PLAYED) stats.turtle.played = TURTLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.turtle.wins || 0) < TURTLE_TREVOR_START_WINS) stats.turtle.wins = TURTLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hamster.played || 0) < HAMSTER_TREVOR_START_PLAYED) stats.hamster.played = HAMSTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hamster.wins || 0) < HAMSTER_TREVOR_START_WINS) stats.hamster.wins = HAMSTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.parrot.played || 0) < PARROT_TREVOR_START_PLAYED) stats.parrot.played = PARROT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.parrot.wins || 0) < PARROT_TREVOR_START_WINS) stats.parrot.wins = PARROT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.owl.played || 0) < OWL_TREVOR_START_PLAYED) stats.owl.played = OWL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.owl.wins || 0) < OWL_TREVOR_START_WINS) stats.owl.wins = OWL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.eagle.played || 0) < EAGLE_TREVOR_START_PLAYED) stats.eagle.played = EAGLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.eagle.wins || 0) < EAGLE_TREVOR_START_WINS) stats.eagle.wins = EAGLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.penguin.played || 0) < PENGUIN_TREVOR_START_PLAYED) stats.penguin.played = PENGUIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.penguin.wins || 0) < PENGUIN_TREVOR_START_WINS) stats.penguin.wins = PENGUIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.polarbear.played || 0) < POLARBEAR_TREVOR_START_PLAYED) stats.polarbear.played = POLARBEAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.polarbear.wins || 0) < POLARBEAR_TREVOR_START_WINS) stats.polarbear.wins = POLARBEAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.panda.played || 0) < PANDA_TREVOR_START_PLAYED) stats.panda.played = PANDA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.panda.wins || 0) < PANDA_TREVOR_START_WINS) stats.panda.wins = PANDA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.koala.played || 0) < KOALA_TREVOR_START_PLAYED) stats.koala.played = KOALA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.koala.wins || 0) < KOALA_TREVOR_START_WINS) stats.koala.wins = KOALA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.monkey.played || 0) < MONKEY_TREVOR_START_PLAYED) stats.monkey.played = MONKEY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.monkey.wins || 0) < MONKEY_TREVOR_START_WINS) stats.monkey.wins = MONKEY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.elephant.played || 0) < ELEPHANT_TREVOR_START_PLAYED) stats.elephant.played = ELEPHANT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.elephant.wins || 0) < ELEPHANT_TREVOR_START_WINS) stats.elephant.wins = ELEPHANT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.giraffe.played || 0) < GIRAFFE_TREVOR_START_PLAYED) stats.giraffe.played = GIRAFFE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.giraffe.wins || 0) < GIRAFFE_TREVOR_START_WINS) stats.giraffe.wins = GIRAFFE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tiger.played || 0) < TIGER_TREVOR_START_PLAYED) stats.tiger.played = TIGER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tiger.wins || 0) < TIGER_TREVOR_START_WINS) stats.tiger.wins = TIGER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.zebra.played || 0) < ZEBRA_TREVOR_START_PLAYED) stats.zebra.played = ZEBRA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.zebra.wins || 0) < ZEBRA_TREVOR_START_WINS) stats.zebra.wins = ZEBRA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hippo.played || 0) < HIPPO_TREVOR_START_PLAYED) stats.hippo.played = HIPPO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hippo.wins || 0) < HIPPO_TREVOR_START_WINS) stats.hippo.wins = HIPPO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rhino.played || 0) < RHINO_TREVOR_START_PLAYED) stats.rhino.played = RHINO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rhino.wins || 0) < RHINO_TREVOR_START_WINS) stats.rhino.wins = RHINO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.crocodile.played || 0) < CROCODILE_TREVOR_START_PLAYED) stats.crocodile.played = CROCODILE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.crocodile.wins || 0) < CROCODILE_TREVOR_START_WINS) stats.crocodile.wins = CROCODILE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shark.played || 0) < SHARK_TREVOR_START_PLAYED) stats.shark.played = SHARK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shark.wins || 0) < SHARK_TREVOR_START_WINS) stats.shark.wins = SHARK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.whale.played || 0) < WHALE_TREVOR_START_PLAYED) stats.whale.played = WHALE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.whale.wins || 0) < WHALE_TREVOR_START_WINS) stats.whale.wins = WHALE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dolphin.played || 0) < DOLPHIN_TREVOR_START_PLAYED) stats.dolphin.played = DOLPHIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dolphin.wins || 0) < DOLPHIN_TREVOR_START_WINS) stats.dolphin.wins = DOLPHIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.octopus.played || 0) < OCTOPUS_TREVOR_START_PLAYED) stats.octopus.played = OCTOPUS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.octopus.wins || 0) < OCTOPUS_TREVOR_START_WINS) stats.octopus.wins = OCTOPUS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.crab.played || 0) < CRAB_TREVOR_START_PLAYED) stats.crab.played = CRAB_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.crab.wins || 0) < CRAB_TREVOR_START_WINS) stats.crab.wins = CRAB_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.starfish.played || 0) < STARFISH_TREVOR_START_PLAYED) stats.starfish.played = STARFISH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.starfish.wins || 0) < STARFISH_TREVOR_START_WINS) stats.starfish.wins = STARFISH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.jellyfish.played || 0) < JELLYFISH_TREVOR_START_PLAYED) stats.jellyfish.played = JELLYFISH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.jellyfish.wins || 0) < JELLYFISH_TREVOR_START_WINS) stats.jellyfish.wins = JELLYFISH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.coral.played || 0) < CORAL_TREVOR_START_PLAYED) stats.coral.played = CORAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.coral.wins || 0) < CORAL_TREVOR_START_WINS) stats.coral.wins = CORAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shell.played || 0) < SHELL_TREVOR_START_PLAYED) stats.shell.played = SHELL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shell.wins || 0) < SHELL_TREVOR_START_WINS) stats.shell.wins = SHELL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mermaid.played || 0) < MERMAID_TREVOR_START_PLAYED) stats.mermaid.played = MERMAID_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mermaid.wins || 0) < MERMAID_TREVOR_START_WINS) stats.mermaid.wins = MERMAID_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.unicorn.played || 0) < UNICORN_TREVOR_START_PLAYED) stats.unicorn.played = UNICORN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.unicorn.wins || 0) < UNICORN_TREVOR_START_WINS) stats.unicorn.wins = UNICORN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dragon.played || 0) < DRAGON_TREVOR_START_PLAYED) stats.dragon.played = DRAGON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dragon.wins || 0) < DRAGON_TREVOR_START_WINS) stats.dragon.wins = DRAGON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.phoenix.played || 0) < PHOENIX_TREVOR_START_PLAYED) stats.phoenix.played = PHOENIX_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.phoenix.wins || 0) < PHOENIX_TREVOR_START_WINS) stats.phoenix.wins = PHOENIX_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.wizard.played || 0) < WIZARD_TREVOR_START_PLAYED) stats.wizard.played = WIZARD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.wizard.wins || 0) < WIZARD_TREVOR_START_WINS) stats.wizard.wins = WIZARD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.witch.played || 0) < WITCH_TREVOR_START_PLAYED) stats.witch.played = WITCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.witch.wins || 0) < WITCH_TREVOR_START_WINS) stats.witch.wins = WITCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.vampire.played || 0) < VAMPIRE_TREVOR_START_PLAYED) stats.vampire.played = VAMPIRE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.vampire.wins || 0) < VAMPIRE_TREVOR_START_WINS) stats.vampire.wins = VAMPIRE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.zombie.played || 0) < ZOMBIE_TREVOR_START_PLAYED) stats.zombie.played = ZOMBIE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.zombie.wins || 0) < ZOMBIE_TREVOR_START_WINS) stats.zombie.wins = ZOMBIE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.werewolf.played || 0) < WEREWOLF_TREVOR_START_PLAYED) stats.werewolf.played = WEREWOLF_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.werewolf.wins || 0) < WEREWOLF_TREVOR_START_WINS) stats.werewolf.wins = WEREWOLF_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.skeleton.played || 0) < SKELETON_TREVOR_START_PLAYED) stats.skeleton.played = SKELETON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.skeleton.wins || 0) < SKELETON_TREVOR_START_WINS) stats.skeleton.wins = SKELETON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.frankenstein.played || 0) < FRANKENSTEIN_TREVOR_START_PLAYED) stats.frankenstein.played = FRANKENSTEIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.frankenstein.wins || 0) < FRANKENSTEIN_TREVOR_START_WINS) stats.frankenstein.wins = FRANKENSTEIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ufo.played || 0) < UFO_TREVOR_START_PLAYED) stats.ufo.played = UFO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ufo.wins || 0) < UFO_TREVOR_START_WINS) stats.ufo.wins = UFO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.moon.played || 0) < MOON_TREVOR_START_PLAYED) stats.moon.played = MOON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.moon.wins || 0) < MOON_TREVOR_START_WINS) stats.moon.wins = MOON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sun.played || 0) < SUN_TREVOR_START_PLAYED) stats.sun.played = SUN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sun.wins || 0) < SUN_TREVOR_START_WINS) stats.sun.wins = SUN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cloud.played || 0) < CLOUD_TREVOR_START_PLAYED) stats.cloud.played = CLOUD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cloud.wins || 0) < CLOUD_TREVOR_START_WINS) stats.cloud.wins = CLOUD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rain.played || 0) < RAIN_TREVOR_START_PLAYED) stats.rain.played = RAIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rain.wins || 0) < RAIN_TREVOR_START_WINS) stats.rain.wins = RAIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rainbow.played || 0) < RAINBOW_TREVOR_START_PLAYED) stats.rainbow.played = RAINBOW_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rainbow.wins || 0) < RAINBOW_TREVOR_START_WINS) stats.rainbow.wins = RAINBOW_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lightning.played || 0) < LIGHTNING_TREVOR_START_PLAYED) stats.lightning.played = LIGHTNING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lightning.wins || 0) < LIGHTNING_TREVOR_START_WINS) stats.lightning.wins = LIGHTNING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.thunder.played || 0) < THUNDER_TREVOR_START_PLAYED) stats.thunder.played = THUNDER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.thunder.wins || 0) < THUNDER_TREVOR_START_WINS) stats.thunder.wins = THUNDER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.wind.played || 0) < WIND_TREVOR_START_PLAYED) stats.wind.played = WIND_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.wind.wins || 0) < WIND_TREVOR_START_WINS) stats.wind.wins = WIND_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tornado.played || 0) < TORNADO_TREVOR_START_PLAYED) stats.tornado.played = TORNADO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tornado.wins || 0) < TORNADO_TREVOR_START_WINS) stats.tornado.wins = TORNADO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.volcano.played || 0) < VOLCANO_TREVOR_START_PLAYED) stats.volcano.played = VOLCANO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.volcano.wins || 0) < VOLCANO_TREVOR_START_WINS) stats.volcano.wins = VOLCANO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mountain.played || 0) < MOUNTAIN_TREVOR_START_PLAYED) stats.mountain.played = MOUNTAIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mountain.wins || 0) < MOUNTAIN_TREVOR_START_WINS) stats.mountain.wins = MOUNTAIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.jungle.played || 0) < JUNGLE_TREVOR_START_PLAYED) stats.jungle.played = JUNGLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.jungle.wins || 0) < JUNGLE_TREVOR_START_WINS) stats.jungle.wins = JUNGLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.river.played || 0) < RIVER_TREVOR_START_PLAYED) stats.river.played = RIVER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.river.wins || 0) < RIVER_TREVOR_START_WINS) stats.river.wins = RIVER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.waterfall.played || 0) < WATERFALL_TREVOR_START_PLAYED) stats.waterfall.played = WATERFALL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.waterfall.wins || 0) < WATERFALL_TREVOR_START_WINS) stats.waterfall.wins = WATERFALL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cave.played || 0) < CAVE_TREVOR_START_PLAYED) stats.cave.played = CAVE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cave.wins || 0) < CAVE_TREVOR_START_WINS) stats.cave.wins = CAVE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mine.played || 0) < MINE_TREVOR_START_PLAYED) stats.mine.played = MINE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mine.wins || 0) < MINE_TREVOR_START_WINS) stats.mine.wins = MINE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.crystal.played || 0) < CRYSTAL_TREVOR_START_PLAYED) stats.crystal.played = CRYSTAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.crystal.wins || 0) < CRYSTAL_TREVOR_START_WINS) stats.crystal.wins = CRYSTAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mirror.played || 0) < MIRROR_TREVOR_START_PLAYED) stats.mirror.played = MIRROR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mirror.wins || 0) < MIRROR_TREVOR_START_WINS) stats.mirror.wins = MIRROR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.clock.played || 0) < CLOCK_TREVOR_START_PLAYED) stats.clock.played = CLOCK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.clock.wins || 0) < CLOCK_TREVOR_START_WINS) stats.clock.wins = CLOCK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.calendar.played || 0) < CALENDAR_TREVOR_START_PLAYED) stats.calendar.played = CALENDAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.calendar.wins || 0) < CALENDAR_TREVOR_START_WINS) stats.calendar.wins = CALENDAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.globe.played || 0) < GLOBE_TREVOR_START_PLAYED) stats.globe.played = GLOBE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.globe.wins || 0) < GLOBE_TREVOR_START_WINS) stats.globe.wins = GLOBE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.flag.played || 0) < FLAG_TREVOR_START_PLAYED) stats.flag.played = FLAG_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.flag.wins || 0) < FLAG_TREVOR_START_WINS) stats.flag.wins = FLAG_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.crown.played || 0) < CROWN_TREVOR_START_PLAYED) stats.crown.played = CROWN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.crown.wins || 0) < CROWN_TREVOR_START_WINS) stats.crown.wins = CROWN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.throne.played || 0) < THRONE_TREVOR_START_PLAYED) stats.throne.played = THRONE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.throne.wins || 0) < THRONE_TREVOR_START_WINS) stats.throne.wins = THRONE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.castle.played || 0) < CASTLE_TREVOR_START_PLAYED) stats.castle.played = CASTLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.castle.wins || 0) < CASTLE_TREVOR_START_WINS) stats.castle.wins = CASTLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.palace.played || 0) < PALACE_TREVOR_START_PLAYED) stats.palace.played = PALACE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.palace.wins || 0) < PALACE_TREVOR_START_WINS) stats.palace.wins = PALACE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.temple.played || 0) < TEMPLE_TREVOR_START_PLAYED) stats.temple.played = TEMPLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.temple.wins || 0) < TEMPLE_TREVOR_START_WINS) stats.temple.wins = TEMPLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.church.played || 0) < CHURCH_TREVOR_START_PLAYED) stats.church.played = CHURCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.church.wins || 0) < CHURCH_TREVOR_START_WINS) stats.church.wins = CHURCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shrine.played || 0) < SHRINE_TREVOR_START_PLAYED) stats.shrine.played = SHRINE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shrine.wins || 0) < SHRINE_TREVOR_START_WINS) stats.shrine.wins = SHRINE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bridge.played || 0) < BRIDGE_TREVOR_START_PLAYED) stats.bridge.played = BRIDGE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bridge.wins || 0) < BRIDGE_TREVOR_START_WINS) stats.bridge.wins = BRIDGE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tunnel.played || 0) < TUNNEL_TREVOR_START_PLAYED) stats.tunnel.played = TUNNEL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tunnel.wins || 0) < TUNNEL_TREVOR_START_WINS) stats.tunnel.wins = TUNNEL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.road.played || 0) < ROAD_TREVOR_START_PLAYED) stats.road.played = ROAD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.road.wins || 0) < ROAD_TREVOR_START_WINS) stats.road.wins = ROAD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.trafficlight.played || 0) < TRAFFICLIGHT_TREVOR_START_PLAYED) stats.trafficlight.played = TRAFFICLIGHT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.trafficlight.wins || 0) < TRAFFICLIGHT_TREVOR_START_WINS) stats.trafficlight.wins = TRAFFICLIGHT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.stopsign.played || 0) < STOPSIGN_TREVOR_START_PLAYED) stats.stopsign.played = STOPSIGN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.stopsign.wins || 0) < STOPSIGN_TREVOR_START_WINS) stats.stopsign.wins = STOPSIGN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.parking.played || 0) < PARKING_TREVOR_START_PLAYED) stats.parking.played = PARKING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.parking.wins || 0) < PARKING_TREVOR_START_WINS) stats.parking.wins = PARKING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.gasstation.played || 0) < GASSTATION_TREVOR_START_PLAYED) stats.gasstation.played = GASSTATION_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.gasstation.wins || 0) < GASSTATION_TREVOR_START_WINS) stats.gasstation.wins = GASSTATION_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.carwash.played || 0) < CARWASH_TREVOR_START_PLAYED) stats.carwash.played = CARWASH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.carwash.wins || 0) < CARWASH_TREVOR_START_WINS) stats.carwash.wins = CARWASH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tire.played || 0) < TIRE_TREVOR_START_PLAYED) stats.tire.played = TIRE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tire.wins || 0) < TIRE_TREVOR_START_WINS) stats.tire.wins = TIRE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.helmet.played || 0) < HELMET_TREVOR_START_PLAYED) stats.helmet.played = HELMET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.helmet.wins || 0) < HELMET_TREVOR_START_WINS) stats.helmet.wins = HELMET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.gloves.played || 0) < GLOVES_TREVOR_START_PLAYED) stats.gloves.played = GLOVES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.gloves.wins || 0) < GLOVES_TREVOR_START_WINS) stats.gloves.wins = GLOVES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.boots.played || 0) < BOOTS_TREVOR_START_PLAYED) stats.boots.played = BOOTS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.boots.wins || 0) < BOOTS_TREVOR_START_WINS) stats.boots.wins = BOOTS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hat.played || 0) < HAT_TREVOR_START_PLAYED) stats.hat.played = HAT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hat.wins || 0) < HAT_TREVOR_START_WINS) stats.hat.wins = HAT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.glasses.played || 0) < GLASSES_TREVOR_START_PLAYED) stats.glasses.played = GLASSES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.glasses.wins || 0) < GLASSES_TREVOR_START_WINS) stats.glasses.wins = GLASSES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.watch.played || 0) < WATCH_TREVOR_START_PLAYED) stats.watch.played = WATCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.watch.wins || 0) < WATCH_TREVOR_START_WINS) stats.watch.wins = WATCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.wallet.played || 0) < WALLET_TREVOR_START_PLAYED) stats.wallet.played = WALLET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.wallet.wins || 0) < WALLET_TREVOR_START_WINS) stats.wallet.wins = WALLET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.backpack.played || 0) < BACKPACK_TREVOR_START_PLAYED) stats.backpack.played = BACKPACK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.backpack.wins || 0) < BACKPACK_TREVOR_START_WINS) stats.backpack.wins = BACKPACK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.umbrella.played || 0) < UMBRELLA_TREVOR_START_PLAYED) stats.umbrella.played = UMBRELLA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.umbrella.wins || 0) < UMBRELLA_TREVOR_START_WINS) stats.umbrella.wins = UMBRELLA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sunglasses.played || 0) < SUNGLASSES_TREVOR_START_PLAYED) stats.sunglasses.played = SUNGLASSES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sunglasses.wins || 0) < SUNGLASSES_TREVOR_START_WINS) stats.sunglasses.wins = SUNGLASSES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.scarf.played || 0) < SCARF_TREVOR_START_PLAYED) stats.scarf.played = SCARF_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.scarf.wins || 0) < SCARF_TREVOR_START_WINS) stats.scarf.wins = SCARF_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.socks.played || 0) < SOCKS_TREVOR_START_PLAYED) stats.socks.played = SOCKS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.socks.wins || 0) < SOCKS_TREVOR_START_WINS) stats.socks.wins = SOCKS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shoes.played || 0) < SHOES_TREVOR_START_PLAYED) stats.shoes.played = SHOES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shoes.wins || 0) < SHOES_TREVOR_START_WINS) stats.shoes.wins = SHOES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.slippers.played || 0) < SLIPPERS_TREVOR_START_PLAYED) stats.slippers.played = SLIPPERS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.slippers.wins || 0) < SLIPPERS_TREVOR_START_WINS) stats.slippers.wins = SLIPPERS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sandals.played || 0) < SANDALS_TREVOR_START_PLAYED) stats.sandals.played = SANDALS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sandals.wins || 0) < SANDALS_TREVOR_START_WINS) stats.sandals.wins = SANDALS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ferry.played || 0) < FERRY_TREVOR_START_PLAYED) stats.ferry.played = FERRY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ferry.wins || 0) < FERRY_TREVOR_START_WINS) stats.ferry.wins = FERRY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.submarine.played || 0) < SUBMARINE_TREVOR_START_PLAYED) stats.submarine.played = SUBMARINE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.submarine.wins || 0) < SUBMARINE_TREVOR_START_WINS) stats.submarine.wins = SUBMARINE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cruise.played || 0) < CRUISE_TREVOR_START_PLAYED) stats.cruise.played = CRUISE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cruise.wins || 0) < CRUISE_TREVOR_START_WINS) stats.cruise.wins = CRUISE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.speedboat.played || 0) < SPEEDBOAT_TREVOR_START_PLAYED) stats.speedboat.played = SPEEDBOAT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.speedboat.wins || 0) < SPEEDBOAT_TREVOR_START_WINS) stats.speedboat.wins = SPEEDBOAT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.kayak.played || 0) < KAYAK_TREVOR_START_PLAYED) stats.kayak.played = KAYAK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.kayak.wins || 0) < KAYAK_TREVOR_START_WINS) stats.kayak.wins = KAYAK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.glider.played || 0) < GLIDER_TREVOR_START_PLAYED) stats.glider.played = GLIDER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.glider.wins || 0) < GLIDER_TREVOR_START_WINS) stats.glider.wins = GLIDER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.helicopter.played || 0) < HELICOPTER_TREVOR_START_PLAYED) stats.helicopter.played = HELICOPTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.helicopter.wins || 0) < HELICOPTER_TREVOR_START_WINS) stats.helicopter.wins = HELICOPTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tram.played || 0) < TRAM_TREVOR_START_PLAYED) stats.tram.played = TRAM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tram.wins || 0) < TRAM_TREVOR_START_WINS) stats.tram.wins = TRAM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.metro.played || 0) < METRO_TREVOR_START_PLAYED) stats.metro.played = METRO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.metro.wins || 0) < METRO_TREVOR_START_WINS) stats.metro.wins = METRO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.monorail.played || 0) < MONORAIL_TREVOR_START_PLAYED) stats.monorail.played = MONORAIL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.monorail.wins || 0) < MONORAIL_TREVOR_START_WINS) stats.monorail.wins = MONORAIL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cablecar.played || 0) < CABLECAR_TREVOR_START_PLAYED) stats.cablecar.played = CABLECAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cablecar.wins || 0) < CABLECAR_TREVOR_START_WINS) stats.cablecar.wins = CABLECAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.funicular.played || 0) < FUNICULAR_TREVOR_START_PLAYED) stats.funicular.played = FUNICULAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.funicular.wins || 0) < FUNICULAR_TREVOR_START_WINS) stats.funicular.wins = FUNICULAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rickshaw.played || 0) < RICKSHAW_TREVOR_START_PLAYED) stats.rickshaw.played = RICKSHAW_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rickshaw.wins || 0) < RICKSHAW_TREVOR_START_WINS) stats.rickshaw.wins = RICKSHAW_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.scooter.played || 0) < SCOOTER_TREVOR_START_PLAYED) stats.scooter.played = SCOOTER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.scooter.wins || 0) < SCOOTER_TREVOR_START_WINS) stats.scooter.wins = SCOOTER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rollerskates.played || 0) < ROLLERSKATES_TREVOR_START_PLAYED) stats.rollerskates.played = ROLLERSKATES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rollerskates.wins || 0) < ROLLERSKATES_TREVOR_START_WINS) stats.rollerskates.wins = ROLLERSKATES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.trapeze.played || 0) < TRAPEZE_TREVOR_START_PLAYED) stats.trapeze.played = TRAPEZE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.trapeze.wins || 0) < TRAPEZE_TREVOR_START_WINS) stats.trapeze.wins = TRAPEZE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sparkler.played || 0) < SPARKLER_TREVOR_START_PLAYED) stats.sparkler.played = SPARKLER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sparkler.wins || 0) < SPARKLER_TREVOR_START_WINS) stats.sparkler.wins = SPARKLER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lantern.played || 0) < LANTERN_TREVOR_START_PLAYED) stats.lantern.played = LANTERN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lantern.wins || 0) < LANTERN_TREVOR_START_WINS) stats.lantern.wins = LANTERN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.candle.played || 0) < CANDLE_TREVOR_START_PLAYED) stats.candle.played = CANDLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.candle.wins || 0) < CANDLE_TREVOR_START_WINS) stats.candle.wins = CANDLE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.torch.played || 0) < TORCH_TREVOR_START_PLAYED) stats.torch.played = TORCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.torch.wins || 0) < TORCH_TREVOR_START_WINS) stats.torch.wins = TORCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.campfire.played || 0) < CAMPFIRE_TREVOR_START_PLAYED) stats.campfire.played = CAMPFIRE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.campfire.wins || 0) < CAMPFIRE_TREVOR_START_WINS) stats.campfire.wins = CAMPFIRE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.magnifyingglass.played || 0) < MAGNIFYINGGLASS_TREVOR_START_PLAYED) stats.magnifyingglass.played = MAGNIFYINGGLASS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.magnifyingglass.wins || 0) < MAGNIFYINGGLASS_TREVOR_START_WINS) stats.magnifyingglass.wins = MAGNIFYINGGLASS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dna.played || 0) < DNA_TREVOR_START_PLAYED) stats.dna.played = DNA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dna.wins || 0) < DNA_TREVOR_START_WINS) stats.dna.wins = DNA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.atom.played || 0) < ATOM_TREVOR_START_PLAYED) stats.atom.played = ATOM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.atom.wins || 0) < ATOM_TREVOR_START_WINS) stats.atom.wins = ATOM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.satellite.played || 0) < SATELLITE_TREVOR_START_PLAYED) stats.satellite.played = SATELLITE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.satellite.wins || 0) < SATELLITE_TREVOR_START_WINS) stats.satellite.wins = SATELLITE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mars.played || 0) < MARS_TREVOR_START_PLAYED) stats.mars.played = MARS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mars.wins || 0) < MARS_TREVOR_START_WINS) stats.mars.wins = MARS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.galaxy.played || 0) < GALAXY_TREVOR_START_PLAYED) stats.galaxy.played = GALAXY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.galaxy.wins || 0) < GALAXY_TREVOR_START_WINS) stats.galaxy.wins = GALAXY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.comet.played || 0) < COMET_TREVOR_START_PLAYED) stats.comet.played = COMET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.comet.wins || 0) < COMET_TREVOR_START_WINS) stats.comet.wins = COMET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.eclipse.played || 0) < ECLIPSE_TREVOR_START_PLAYED) stats.eclipse.played = ECLIPSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.eclipse.wins || 0) < ECLIPSE_TREVOR_START_WINS) stats.eclipse.wins = ECLIPSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.aurora.played || 0) < AURORA_TREVOR_START_PLAYED) stats.aurora.played = AURORA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.aurora.wins || 0) < AURORA_TREVOR_START_WINS) stats.aurora.wins = AURORA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.timemachine.played || 0) < TIMEMACHINE_TREVOR_START_PLAYED) stats.timemachine.played = TIMEMACHINE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.timemachine.wins || 0) < TIMEMACHINE_TREVOR_START_WINS) stats.timemachine.wins = TIMEMACHINE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.portal.played || 0) < PORTAL_TREVOR_START_PLAYED) stats.portal.played = PORTAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.portal.wins || 0) < PORTAL_TREVOR_START_WINS) stats.portal.wins = PORTAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dream.played || 0) < DREAM_TREVOR_START_PLAYED) stats.dream.played = DREAM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dream.wins || 0) < DREAM_TREVOR_START_WINS) stats.dream.wins = DREAM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.nightmare.played || 0) < NIGHTMARE_TREVOR_START_PLAYED) stats.nightmare.played = NIGHTMARE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.nightmare.wins || 0) < NIGHTMARE_TREVOR_START_WINS) stats.nightmare.wins = NIGHTMARE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sleep.played || 0) < SLEEP_TREVOR_START_PLAYED) stats.sleep.played = SLEEP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sleep.wins || 0) < SLEEP_TREVOR_START_WINS) stats.sleep.wins = SLEEP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pillow.played || 0) < PILLOW_TREVOR_START_PLAYED) stats.pillow.played = PILLOW_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pillow.wins || 0) < PILLOW_TREVOR_START_WINS) stats.pillow.wins = PILLOW_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.treehouse.played || 0) < TREEHOUSE_TREVOR_START_PLAYED) stats.treehouse.played = TREEHOUSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.treehouse.wins || 0) < TREEHOUSE_TREVOR_START_WINS) stats.treehouse.wins = TREEHOUSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.igloo.played || 0) < IGLOO_TREVOR_START_PLAYED) stats.igloo.played = IGLOO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.igloo.wins || 0) < IGLOO_TREVOR_START_WINS) stats.igloo.wins = IGLOO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.frost.played || 0) < FROST_TREVOR_START_PLAYED) stats.frost.played = FROST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.frost.wins || 0) < FROST_TREVOR_START_WINS) stats.frost.wins = FROST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sled.played || 0) < SLED_TREVOR_START_PLAYED) stats.sled.played = SLED_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sled.wins || 0) < SLED_TREVOR_START_WINS) stats.sled.wins = SLED_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.snowmobile.played || 0) < SNOWMOBILE_TREVOR_START_PLAYED) stats.snowmobile.played = SNOWMOBILE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.snowmobile.wins || 0) < SNOWMOBILE_TREVOR_START_WINS) stats.snowmobile.wins = SNOWMOBILE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.policecar.played || 0) < POLICECAR_TREVOR_START_PLAYED) stats.policecar.played = POLICECAR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.policecar.wins || 0) < POLICECAR_TREVOR_START_WINS) stats.policecar.wins = POLICECAR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.garbagetruck.played || 0) < GARBAGETRUCK_TREVOR_START_PLAYED) stats.garbagetruck.played = GARBAGETRUCK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.garbagetruck.wins || 0) < GARBAGETRUCK_TREVOR_START_WINS) stats.garbagetruck.wins = GARBAGETRUCK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.foodtruck.played || 0) < FOODTRUCK_TREVOR_START_PLAYED) stats.foodtruck.played = FOODTRUCK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.foodtruck.wins || 0) < FOODTRUCK_TREVOR_START_WINS) stats.foodtruck.wins = FOODTRUCK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.weightlifting.played || 0) < WEIGHTLIFTING_TREVOR_START_PLAYED) stats.weightlifting.played = WEIGHTLIFTING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.weightlifting.wins || 0) < WEIGHTLIFTING_TREVOR_START_WINS) stats.weightlifting.wins = WEIGHTLIFTING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rowing.played || 0) < ROWING_TREVOR_START_PLAYED) stats.rowing.played = ROWING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rowing.wins || 0) < ROWING_TREVOR_START_WINS) stats.rowing.wins = ROWING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.handball.played || 0) < HANDBALL_TREVOR_START_PLAYED) stats.handball.played = HANDBALL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.handball.wins || 0) < HANDBALL_TREVOR_START_WINS) stats.handball.wins = HANDBALL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.waterpolo.played || 0) < WATERPOLO_TREVOR_START_PLAYED) stats.waterpolo.played = WATERPOLO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.waterpolo.wins || 0) < WATERPOLO_TREVOR_START_WINS) stats.waterpolo.wins = WATERPOLO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mountaineering.played || 0) < MOUNTAINEERING_TREVOR_START_PLAYED) stats.mountaineering.played = MOUNTAINEERING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mountaineering.wins || 0) < MOUNTAINEERING_TREVOR_START_WINS) stats.mountaineering.wins = MOUNTAINEERING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.drawing.played || 0) < DRAWING_TREVOR_START_PLAYED) stats.drawing.played = DRAWING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.drawing.wins || 0) < DRAWING_TREVOR_START_WINS) stats.drawing.wins = DRAWING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sculpting.played || 0) < SCULPTING_TREVOR_START_PLAYED) stats.sculpting.played = SCULPTING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sculpting.wins || 0) < SCULPTING_TREVOR_START_WINS) stats.sculpting.wins = SCULPTING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pottery.played || 0) < POTTERY_TREVOR_START_PLAYED) stats.pottery.played = POTTERY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pottery.wins || 0) < POTTERY_TREVOR_START_WINS) stats.pottery.wins = POTTERY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.knitting.played || 0) < KNITTING_TREVOR_START_PLAYED) stats.knitting.played = KNITTING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.knitting.wins || 0) < KNITTING_TREVOR_START_WINS) stats.knitting.wins = KNITTING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.sewing.played || 0) < SEWING_TREVOR_START_PLAYED) stats.sewing.played = SEWING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.sewing.wins || 0) < SEWING_TREVOR_START_WINS) stats.sewing.wins = SEWING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.embroidery.played || 0) < EMBROIDERY_TREVOR_START_PLAYED) stats.embroidery.played = EMBROIDERY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.embroidery.wins || 0) < EMBROIDERY_TREVOR_START_WINS) stats.embroidery.wins = EMBROIDERY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.origami.played || 0) < ORIGAMI_TREVOR_START_PLAYED) stats.origami.played = ORIGAMI_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.origami.wins || 0) < ORIGAMI_TREVOR_START_WINS) stats.origami.wins = ORIGAMI_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.calligraphy.played || 0) < CALLIGRAPHY_TREVOR_START_PLAYED) stats.calligraphy.played = CALLIGRAPHY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.calligraphy.wins || 0) < CALLIGRAPHY_TREVOR_START_WINS) stats.calligraphy.wins = CALLIGRAPHY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.graffiti.played || 0) < GRAFFITI_TREVOR_START_PLAYED) stats.graffiti.played = GRAFFITI_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.graffiti.wins || 0) < GRAFFITI_TREVOR_START_WINS) stats.graffiti.wins = GRAFFITI_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mural.played || 0) < MURAL_TREVOR_START_PLAYED) stats.mural.played = MURAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mural.wins || 0) < MURAL_TREVOR_START_WINS) stats.mural.wins = MURAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.collage.played || 0) < COLLAGE_TREVOR_START_PLAYED) stats.collage.played = COLLAGE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.collage.wins || 0) < COLLAGE_TREVOR_START_WINS) stats.collage.wins = COLLAGE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.scrapbook.played || 0) < SCRAPBOOK_TREVOR_START_PLAYED) stats.scrapbook.played = SCRAPBOOK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.scrapbook.wins || 0) < SCRAPBOOK_TREVOR_START_WINS) stats.scrapbook.wins = SCRAPBOOK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.diary.played || 0) < DIARY_TREVOR_START_PLAYED) stats.diary.played = DIARY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.diary.wins || 0) < DIARY_TREVOR_START_WINS) stats.diary.wins = DIARY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.poetry.played || 0) < POETRY_TREVOR_START_PLAYED) stats.poetry.played = POETRY_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.poetry.wins || 0) < POETRY_TREVOR_START_WINS) stats.poetry.wins = POETRY_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.songwriting.played || 0) < SONGWRITING_TREVOR_START_PLAYED) stats.songwriting.played = SONGWRITING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.songwriting.wins || 0) < SONGWRITING_TREVOR_START_WINS) stats.songwriting.wins = SONGWRITING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.dj.played || 0) < DJ_TREVOR_START_PLAYED) stats.dj.played = DJ_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.dj.wins || 0) < DJ_TREVOR_START_WINS) stats.dj.wins = DJ_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.breakdance.played || 0) < BREAKDANCE_TREVOR_START_PLAYED) stats.breakdance.played = BREAKDANCE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.breakdance.wins || 0) < BREAKDANCE_TREVOR_START_WINS) stats.breakdance.wins = BREAKDANCE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ballet.played || 0) < BALLET_TREVOR_START_PLAYED) stats.ballet.played = BALLET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ballet.wins || 0) < BALLET_TREVOR_START_WINS) stats.ballet.wins = BALLET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tapdance.played || 0) < TAPDANCE_TREVOR_START_PLAYED) stats.tapdance.played = TAPDANCE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tapdance.wins || 0) < TAPDANCE_TREVOR_START_WINS) stats.tapdance.wins = TAPDANCE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.jazz.played || 0) < JAZZ_TREVOR_START_PLAYED) stats.jazz.played = JAZZ_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.jazz.wins || 0) < JAZZ_TREVOR_START_WINS) stats.jazz.wins = JAZZ_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.rock.played || 0) < ROCK_TREVOR_START_PLAYED) stats.rock.played = ROCK_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.rock.wins || 0) < ROCK_TREVOR_START_WINS) stats.rock.wins = ROCK_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.palmreading.played || 0) < PALMREADING_TREVOR_START_PLAYED) stats.palmreading.played = PALMREADING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.palmreading.wins || 0) < PALMREADING_TREVOR_START_WINS) stats.palmreading.wins = PALMREADING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.horoscope.played || 0) < HOROSCOPE_TREVOR_START_PLAYED) stats.horoscope.played = HOROSCOPE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.horoscope.wins || 0) < HOROSCOPE_TREVOR_START_WINS) stats.horoscope.wins = HOROSCOPE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.zodiac.played || 0) < ZODIAC_TREVOR_START_PLAYED) stats.zodiac.played = ZODIAC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.zodiac.wins || 0) < ZODIAC_TREVOR_START_WINS) stats.zodiac.wins = ZODIAC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.fengshui.played || 0) < FENGSHUI_TREVOR_START_PLAYED) stats.fengshui.played = FENGSHUI_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.fengshui.wins || 0) < FENGSHUI_TREVOR_START_WINS) stats.fengshui.wins = FENGSHUI_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.meditation.played || 0) < MEDITATION_TREVOR_START_PLAYED) stats.meditation.played = MEDITATION_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.meditation.wins || 0) < MEDITATION_TREVOR_START_WINS) stats.meditation.wins = MEDITATION_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.geocaching.played || 0) < GEOCACHING_TREVOR_START_PLAYED) stats.geocaching.played = GEOCACHING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.geocaching.wins || 0) < GEOCACHING_TREVOR_START_WINS) stats.geocaching.wins = GEOCACHING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.galleon.played || 0) < GALLEON_TREVOR_START_PLAYED) stats.galleon.played = GALLEON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.galleon.wins || 0) < GALLEON_TREVOR_START_WINS) stats.galleon.wins = GALLEON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.captain.played || 0) < CAPTAIN_TREVOR_START_PLAYED) stats.captain.played = CAPTAIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.captain.wins || 0) < CAPTAIN_TREVOR_START_WINS) stats.captain.wins = CAPTAIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shipwright.played || 0) < SHIPWRIGHT_TREVOR_START_PLAYED) stats.shipwright.played = SHIPWRIGHT_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shipwright.wins || 0) < SHIPWRIGHT_TREVOR_START_WINS) stats.shipwright.wins = SHIPWRIGHT_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.trench.played || 0) < TRENCH_TREVOR_START_PLAYED) stats.trench.played = TRENCH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.trench.wins || 0) < TRENCH_TREVOR_START_WINS) stats.trench.wins = TRENCH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.blizzard.played || 0) < BLIZZARD_TREVOR_START_PLAYED) stats.blizzard.played = BLIZZARD_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.blizzard.wins || 0) < BLIZZARD_TREVOR_START_WINS) stats.blizzard.wins = BLIZZARD_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.geothermal.played || 0) < GEOTHERMAL_TREVOR_START_PLAYED) stats.geothermal.played = GEOTHERMAL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.geothermal.wins || 0) < GEOTHERMAL_TREVOR_START_WINS) stats.geothermal.wins = GEOTHERMAL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hotspring.played || 0) < HOTSPRING_TREVOR_START_PLAYED) stats.hotspring.played = HOTSPRING_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hotspring.wins || 0) < HOTSPRING_TREVOR_START_WINS) stats.hotspring.wins = HOTSPRING_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.steamroom.played || 0) < STEAMROOM_TREVOR_START_PLAYED) stats.steamroom.played = STEAMROOM_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.steamroom.wins || 0) < STEAMROOM_TREVOR_START_WINS) stats.steamroom.wins = STEAMROOM_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.spa.played || 0) < SPA_TREVOR_START_PLAYED) stats.spa.played = SPA_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.spa.wins || 0) < SPA_TREVOR_START_WINS) stats.spa.wins = SPA_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.massage.played || 0) < MASSAGE_TREVOR_START_PLAYED) stats.massage.played = MASSAGE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.massage.wins || 0) < MASSAGE_TREVOR_START_WINS) stats.massage.wins = MASSAGE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.manicure.played || 0) < MANICURE_TREVOR_START_PLAYED) stats.manicure.played = MANICURE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.manicure.wins || 0) < MANICURE_TREVOR_START_WINS) stats.manicure.wins = MANICURE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pedicure.played || 0) < PEDICURE_TREVOR_START_PLAYED) stats.pedicure.played = PEDICURE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pedicure.wins || 0) < PEDICURE_TREVOR_START_WINS) stats.pedicure.wins = PEDICURE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.makeup.played || 0) < MAKEUP_TREVOR_START_PLAYED) stats.makeup.played = MAKEUP_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.makeup.wins || 0) < MAKEUP_TREVOR_START_WINS) stats.makeup.wins = MAKEUP_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shave.played || 0) < SHAVE_TREVOR_START_PLAYED) stats.shave.played = SHAVE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shave.wins || 0) < SHAVE_TREVOR_START_WINS) stats.shave.wins = SHAVE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.shampoo.played || 0) < SHAMPOO_TREVOR_START_PLAYED) stats.shampoo.played = SHAMPOO_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.shampoo.wins || 0) < SHAMPOO_TREVOR_START_WINS) stats.shampoo.wins = SHAMPOO_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.toothbrush.played || 0) < TOOTHBRUSH_TREVOR_START_PLAYED) stats.toothbrush.played = TOOTHBRUSH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.toothbrush.wins || 0) < TOOTHBRUSH_TREVOR_START_WINS) stats.toothbrush.wins = TOOTHBRUSH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.floss.played || 0) < FLOSS_TREVOR_START_PLAYED) stats.floss.played = FLOSS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.floss.wins || 0) < FLOSS_TREVOR_START_WINS) stats.floss.wins = FLOSS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.pharmacist.played || 0) < PHARMACIST_TREVOR_START_PLAYED) stats.pharmacist.played = PHARMACIST_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.pharmacist.wins || 0) < PHARMACIST_TREVOR_START_WINS) stats.pharmacist.wins = PHARMACIST_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.nurse.played || 0) < NURSE_TREVOR_START_PLAYED) stats.nurse.played = NURSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.nurse.wins || 0) < NURSE_TREVOR_START_WINS) stats.nurse.wins = NURSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.surgeon.played || 0) < SURGEON_TREVOR_START_PLAYED) stats.surgeon.played = SURGEON_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.surgeon.wins || 0) < SURGEON_TREVOR_START_WINS) stats.surgeon.wins = SURGEON_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.paramedic.played || 0) < PARAMEDIC_TREVOR_START_PLAYED) stats.paramedic.played = PARAMEDIC_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.paramedic.wins || 0) < PARAMEDIC_TREVOR_START_WINS) stats.paramedic.wins = PARAMEDIC_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.firstaid.played || 0) < FIRSTAID_TREVOR_START_PLAYED) stats.firstaid.played = FIRSTAID_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.firstaid.wins || 0) < FIRSTAID_TREVOR_START_WINS) stats.firstaid.wins = FIRSTAID_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cpr.played || 0) < CPR_TREVOR_START_PLAYED) stats.cpr.played = CPR_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cpr.wins || 0) < CPR_TREVOR_START_WINS) stats.cpr.wins = CPR_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.blooddonation.played || 0) < BLOODDONATION_TREVOR_START_PLAYED) stats.blooddonation.played = BLOODDONATION_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.blooddonation.wins || 0) < BLOODDONATION_TREVOR_START_WINS) stats.blooddonation.wins = BLOODDONATION_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.organdonation.played || 0) < ORGANDONATION_TREVOR_START_PLAYED) stats.organdonation.played = ORGANDONATION_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.organdonation.wins || 0) < ORGANDONATION_TREVOR_START_WINS) stats.organdonation.wins = ORGANDONATION_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.brain.played || 0) < BRAIN_TREVOR_START_PLAYED) stats.brain.played = BRAIN_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.brain.wins || 0) < BRAIN_TREVOR_START_WINS) stats.brain.wins = BRAIN_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.lungs.played || 0) < LUNGS_TREVOR_START_PLAYED) stats.lungs.played = LUNGS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.lungs.wins || 0) < LUNGS_TREVOR_START_WINS) stats.lungs.wins = LUNGS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.eyes.played || 0) < EYES_TREVOR_START_PLAYED) stats.eyes.played = EYES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.eyes.wins || 0) < EYES_TREVOR_START_WINS) stats.eyes.wins = EYES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.ears.played || 0) < EARS_TREVOR_START_PLAYED) stats.ears.played = EARS_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.ears.wins || 0) < EARS_TREVOR_START_WINS) stats.ears.wins = EARS_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.nose.played || 0) < NOSE_TREVOR_START_PLAYED) stats.nose.played = NOSE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.nose.wins || 0) < NOSE_TREVOR_START_WINS) stats.nose.wins = NOSE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.mouth.played || 0) < MOUTH_TREVOR_START_PLAYED) stats.mouth.played = MOUTH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.mouth.wins || 0) < MOUTH_TREVOR_START_WINS) stats.mouth.wins = MOUTH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.tongue.played || 0) < TONGUE_TREVOR_START_PLAYED) stats.tongue.played = TONGUE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.tongue.wins || 0) < TONGUE_TREVOR_START_WINS) stats.tongue.wins = TONGUE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.hand.played || 0) < HAND_TREVOR_START_PLAYED) stats.hand.played = HAND_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.hand.wins || 0) < HAND_TREVOR_START_WINS) stats.hand.wins = HAND_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.finger.played || 0) < FINGER_TREVOR_START_PLAYED) stats.finger.played = FINGER_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.finger.wins || 0) < FINGER_TREVOR_START_WINS) stats.finger.wins = FINGER_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.thumb.played || 0) < THUMB_TREVOR_START_PLAYED) stats.thumb.played = THUMB_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.thumb.wins || 0) < THUMB_TREVOR_START_WINS) stats.thumb.wins = THUMB_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.knee.played || 0) < KNEE_TREVOR_START_PLAYED) stats.knee.played = KNEE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.knee.wins || 0) < KNEE_TREVOR_START_WINS) stats.knee.wins = KNEE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.heel.played || 0) < HEEL_TREVOR_START_PLAYED) stats.heel.played = HEEL_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.heel.wins || 0) < HEEL_TREVOR_START_WINS) stats.heel.wins = HEEL_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.calf.played || 0) < CALF_TREVOR_START_PLAYED) stats.calf.played = CALF_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.calf.wins || 0) < CALF_TREVOR_START_WINS) stats.calf.wins = CALF_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.thigh.played || 0) < THIGH_TREVOR_START_PLAYED) stats.thigh.played = THIGH_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.thigh.wins || 0) < THIGH_TREVOR_START_WINS) stats.thigh.wins = THIGH_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.seaplane.played || 0) < SEAPLANE_TREVOR_START_PLAYED) stats.seaplane.played = SEAPLANE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.seaplane.wins || 0) < SEAPLANE_TREVOR_START_WINS) stats.seaplane.wins = SEAPLANE_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.bmx.played || 0) < BMX_TREVOR_START_PLAYED) stats.bmx.played = BMX_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.bmx.wins || 0) < BMX_TREVOR_START_WINS) stats.bmx.wins = BMX_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.croquet.played || 0) < CROQUET_TREVOR_START_PLAYED) stats.croquet.played = CROQUET_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.croquet.wins || 0) < CROQUET_TREVOR_START_WINS) stats.croquet.wins = CROQUET_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.horseshoes.played || 0) < HORSESHOES_TREVOR_START_PLAYED) stats.horseshoes.played = HORSESHOES_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.horseshoes.wins || 0) < HORSESHOES_TREVOR_START_WINS) stats.horseshoes.wins = HORSESHOES_TREVOR_START_WINS;
  if (isOwnerName(p.name) && (stats.cornhole.played || 0) < CORNHOLE_TREVOR_START_PLAYED) stats.cornhole.played = CORNHOLE_TREVOR_START_PLAYED;
  if (isOwnerName(p.name) && (stats.cornhole.wins || 0) < CORNHOLE_TREVOR_START_WINS) stats.cornhole.wins = CORNHOLE_TREVOR_START_WINS;
  // A plain player cannot keep things bought with money they never earned.
  // Lifetime spending (money + coins at $1 each) can never pass lifetime
  // earnings; when it does, the items came from an old owner-era save, so
  // the inventory starts from zero again. Real players are never affected:
  // the game only lets you spend what you have. The starting balance counts
  // as money the player has: Si Wei's $700,000 and 10,000 coins are his to
  // spend, so what he buys with them stays bought.
  const spent = big0(p.moneySpentCents) + big0(p.coinsSpent) * 100n;
  const earned = big0(p.moneyBase) * 100n + big0(p.coinsBase) * 100n + big0(p.moneyEarnedCents) + big0(p.totalCoinsEarned) * 100n;
  const inventory = (p.role === 'owner' || spent <= earned)
    ? (p.inventory && typeof p.inventory === 'object' ? p.inventory : {})
    : {};
  return {
    ...p,
    levelBase: p.levelBase || 0,
    points: p.points || 0,
    coinsEarned: p.coinsEarned || 0,
    totalCoinsEarned: p.totalCoinsEarned || 0,
    moneyBase: p.moneyBase || '0',
    coinsBase: p.coinsBase || '0',
    pointsBase: p.pointsBase || '0',
    playedBase: p.playedBase || '0',
    winsBase: p.winsBase || '0',
    winChance: p.winChance || '0',
    inventory,
    moneySpentCents: p.moneySpentCents || '0',
    coinsSpent: p.coinsSpent || 0,
    // Sales tax this player has paid in the mall: it all goes to Trevor, the boss.
    bossPaidCents: p.bossPaidCents || '0',
    moneyEarnedCents: p.moneyEarnedCents || '0',
    role: p.role || 'player',
    // The owner (Trevor) has every badge unlocked. Everyone else starts with
    // no badges at all, keeps only badges their own play could have earned,
    // and the old Welcome badge is not kept for them.
    badges: p.role === 'owner' ? [...new Set([...(Array.isArray(p.badges) ? p.badges : []), ...BADGES.map(b => b.id)])]
      : (Array.isArray(p.badges) ? p.badges : []).filter(b => b !== 'welcome' && badgePossible(b, p, stats)),
    stats,
  };
}

export function coinsOf(p) { return BigInt(p.coinsBase || '0') + BigInt(p.coinsEarned || 0) - BigInt(p.coinsSpent || 0); }
export function moneyCentsOf(p) { return BigInt(p.moneyBase || '0') * 100n + BigInt(p.moneyEarnedCents || '0') - BigInt(p.moneySpentCents || '0'); }
export function moneyOf(p) { const c = moneyCentsOf(p); return c > 0n ? c / 100n : 0n; }
// How a shop purchase (in cents) is paid: money first, otherwise coins at 1 coin = $1. Null when it can't be afforded.
export function payPlan(p, cents) {
  if (moneyCentsOf(p) >= BigInt(cents)) return { money: cents, coins: 0 };
  const need = Math.ceil(cents / 100);
  if (coinsOf(p) >= BigInt(need)) return { money: 0, coins: need };
  return null;
}
// Points shown in the hub and the Overall leaderboard: earned points plus any role bonus.
export function totalPoints(p) { return BigInt(p.pointsBase || '0') + BigInt(p.points || 0); }
// Career totals across every game, plus any role bonus.
export function careerOf(p) {
  const s = p.stats || emptyStats();
  const played = BigInt(p.playedBase || '0') + BigInt(s.matches || 0);
  const wins = BigInt(p.winsBase || '0') + BigInt((s.soccer?.wins || 0) + (s.pickleball?.wins || 0) + (s.baseball?.wins || 0) + (s.price?.wins || 0) + (s.prize?.wins || 0) + (s.prize2?.wins || 0) + (s.maze?.wins || 0) + (s.hunted?.wins || 0) + (s.cooking?.wins || 0) + (s.bowling?.wins || 0) + (s.basketball?.wins || 0) + (s.archery?.wins || 0) + (s.darts?.wins || 0) + (s.fishing?.wins || 0) + (s.golf?.wins || 0) + (s.acrobat?.wins || 0) + (s.actor?.wins || 0) + (s.alien?.wins || 0) + (s.ambulance?.wins || 0) + (s.anatomy?.wins || 0) + (s.ant?.wins || 0) + (s.aquarium?.wins || 0) + (s.archaeologist?.wins || 0) + (s.astrology?.wins || 0) + (s.astronaut?.wins || 0) + (s.racing?.wins || 0) + (s.treasurehunt?.wins || 0) + (s.swimming?.wins || 0) + (s.dance?.wins || 0) + (s.gardening?.wins || 0) + (s.baking?.wins || 0) + (s.skateboard?.wins || 0) + (s.hideandseek?.wins || 0) + (s.magic?.wins || 0) + (s.space?.wins || 0) + (s.volleyball?.wins || 0) + (s.tennis?.wins || 0) + (s.hockey?.wins || 0) + (s.boxing?.wins || 0) + (s.karate?.wins || 0) + (s.yoga?.wins || 0) + (s.running?.wins || 0) + (s.cycling?.wins || 0) + (s.climbing?.wins || 0) + (s.surfing?.wins || 0) + (s.skiing?.wins || 0) + (s.snowboarding?.wins || 0) + (s.iceskating?.wins || 0) + (s.diving?.wins || 0) + (s.sailing?.wins || 0) + (s.flying?.wins || 0) + (s.driving?.wins || 0) + (s.train?.wins || 0) + (s.building?.wins || 0) + (s.painting?.wins || 0) + (s.music?.wins || 0) + (s.singing?.wins || 0) + (s.chess?.wins || 0) + (s.puzzle?.wins || 0) + (s.memory?.wins || 0) + (s.dominoes?.wins || 0) + (s.fencing?.wins || 0) + (s.badminton?.wins || 0) + (s.cricket?.wins || 0) + (s.rugby?.wins || 0) + (s.lacrosse?.wins || 0) + (s.tabletennis?.wins || 0) + (s.pool?.wins || 0) + (s.horseriding?.wins || 0) + (s.camping?.wins || 0) + (s.picnic?.wins || 0) + (s.zoo?.wins || 0) + (s.farm?.wins || 0) + (s.circus?.wins || 0) + (s.puppetshow?.wins || 0) + (s.storytelling?.wins || 0) + (s.science?.wins || 0) + (s.robot?.wins || 0) + (s.dinosaur?.wins || 0) + (s.pirate?.wins || 0) + (s.knight?.wins || 0) + (s.ninja?.wins || 0) + (s.superhero?.wins || 0) + (s.detective?.wins || 0) + (s.doctor?.wins || 0) + (s.vet?.wins || 0) + (s.teacher?.wins || 0) + (s.writer?.wins || 0) + (s.photographer?.wins || 0) + (s.librarian?.wins || 0) + (s.postman?.wins || 0) + (s.mechanic?.wins || 0) + (s.hairdresser?.wins || 0) + (s.fashion?.wins || 0) + (s.jeweller?.wins || 0) + (s.toymaker?.wins || 0) + (s.candymaker?.wins || 0) + (s.icecreammaker?.wins || 0) + (s.pizzamaker?.wins || 0) + (s.burgermaker?.wins || 0) + (s.sushimaker?.wins || 0) + (s.juicemaker?.wins || 0) + (s.popcorn?.wins || 0) + (s.movie?.wins || 0) + (s.comedian?.wins || 0) + (s.clown?.wins || 0) + (s.juggler?.wins || 0) + (s.strongman?.wins || 0) + (s.firefighter?.wins || 0) + (s.lifeguard?.wins || 0) + (s.parkranger?.wins || 0) + (s.explorer?.wins || 0) + (s.geologist?.wins || 0) + (s.astronomer?.wins || 0) + (s.biologist?.wins || 0) + (s.chemist?.wins || 0) + (s.inventor?.wins || 0) + (s.engineer?.wins || 0) + (s.busdriver?.wins || 0) + (s.taxidriver?.wins || 0) + (s.snowman?.wins || 0) + (s.sandcastle?.wins || 0) + (s.kite?.wins || 0) + (s.balloon?.wins || 0) + (s.bubble?.wins || 0) + (s.snowball?.wins || 0) + (s.snowcone?.wins || 0) + (s.lemonade?.wins || 0) + (s.donutshop?.wins || 0) + (s.chocolate?.wins || 0) + (s.cakeshop?.wins || 0) + (s.bread?.wins || 0) + (s.noodleshop?.wins || 0) + (s.sandwichshop?.wins || 0) + (s.fruitshop?.wins || 0) + (s.flowershop?.wins || 0) + (s.petshop?.wins || 0) + (s.bookshop?.wins || 0) + (s.guitar?.wins || 0) + (s.piano?.wins || 0) + (s.drums?.wins || 0) + (s.violin?.wins || 0) + (s.trumpet?.wins || 0) + (s.flute?.wins || 0) + (s.harp?.wins || 0) + (s.karaoke?.wins || 0) + (s.disco?.wins || 0) + (s.party?.wins || 0) + (s.birthday?.wins || 0) + (s.christmas?.wins || 0) + (s.halloween?.wins || 0) + (s.easter?.wins || 0) + (s.newyear?.wins || 0) + (s.carnival?.wins || 0) + (s.rollercoaster?.wins || 0) + (s.merrygoround?.wins || 0) + (s.bumpercars?.wins || 0) + (s.hauntedhouse?.wins || 0) + (s.escaperoom?.wins || 0) + (s.lasertag?.wins || 0) + (s.waterfight?.wins || 0) + (s.trampoline?.wins || 0) + (s.playground?.wins || 0) + (s.sandbox?.wins || 0) + (s.swing?.wins || 0) + (s.seesaw?.wins || 0) + (s.tugofwar?.wins || 0) + (s.hopscotch?.wins || 0) + (s.hulahoop?.wins || 0) + (s.yoyo?.wins || 0) + (s.butterfly?.wins || 0) + (s.ladybug?.wins || 0) + (s.bee?.wins || 0) + (s.spider?.wins || 0) + (s.snake?.wins || 0) + (s.frog?.wins || 0) + (s.turtle?.wins || 0) + (s.hamster?.wins || 0) + (s.parrot?.wins || 0) + (s.owl?.wins || 0) + (s.eagle?.wins || 0) + (s.penguin?.wins || 0) + (s.polarbear?.wins || 0) + (s.panda?.wins || 0) + (s.koala?.wins || 0) + (s.monkey?.wins || 0) + (s.elephant?.wins || 0) + (s.giraffe?.wins || 0) + (s.tiger?.wins || 0) + (s.zebra?.wins || 0) + (s.hippo?.wins || 0) + (s.rhino?.wins || 0) + (s.crocodile?.wins || 0) + (s.shark?.wins || 0) + (s.whale?.wins || 0) + (s.dolphin?.wins || 0) + (s.octopus?.wins || 0) + (s.crab?.wins || 0) + (s.starfish?.wins || 0) + (s.jellyfish?.wins || 0) + (s.coral?.wins || 0) + (s.shell?.wins || 0) + (s.mermaid?.wins || 0) + (s.unicorn?.wins || 0) + (s.dragon?.wins || 0) + (s.phoenix?.wins || 0) + (s.wizard?.wins || 0) + (s.witch?.wins || 0) + (s.vampire?.wins || 0) + (s.zombie?.wins || 0) + (s.werewolf?.wins || 0) + (s.skeleton?.wins || 0) + (s.frankenstein?.wins || 0) + (s.ufo?.wins || 0) + (s.moon?.wins || 0) + (s.sun?.wins || 0) + (s.cloud?.wins || 0) + (s.rain?.wins || 0) + (s.rainbow?.wins || 0) + (s.lightning?.wins || 0) + (s.thunder?.wins || 0) + (s.wind?.wins || 0) + (s.tornado?.wins || 0) + (s.volcano?.wins || 0) + (s.mountain?.wins || 0) + (s.jungle?.wins || 0) + (s.river?.wins || 0) + (s.waterfall?.wins || 0) + (s.cave?.wins || 0) + (s.mine?.wins || 0) + (s.crystal?.wins || 0) + (s.mirror?.wins || 0) + (s.clock?.wins || 0) + (s.calendar?.wins || 0) + (s.globe?.wins || 0) + (s.flag?.wins || 0) + (s.crown?.wins || 0) + (s.throne?.wins || 0) + (s.castle?.wins || 0) + (s.palace?.wins || 0) + (s.temple?.wins || 0) + (s.church?.wins || 0) + (s.shrine?.wins || 0) + (s.bridge?.wins || 0) + (s.tunnel?.wins || 0) + (s.road?.wins || 0) + (s.trafficlight?.wins || 0) + (s.stopsign?.wins || 0) + (s.parking?.wins || 0) + (s.gasstation?.wins || 0) + (s.carwash?.wins || 0) + (s.tire?.wins || 0) + (s.helmet?.wins || 0) + (s.gloves?.wins || 0) + (s.boots?.wins || 0) + (s.hat?.wins || 0) + (s.glasses?.wins || 0) + (s.watch?.wins || 0) + (s.wallet?.wins || 0) + (s.backpack?.wins || 0) + (s.umbrella?.wins || 0) + (s.sunglasses?.wins || 0) + (s.scarf?.wins || 0) + (s.socks?.wins || 0) + (s.shoes?.wins || 0) + (s.slippers?.wins || 0) + (s.sandals?.wins || 0) + (s.ferry?.wins || 0) + (s.submarine?.wins || 0) + (s.cruise?.wins || 0) + (s.speedboat?.wins || 0) + (s.kayak?.wins || 0) + (s.glider?.wins || 0) + (s.helicopter?.wins || 0) + (s.tram?.wins || 0) + (s.metro?.wins || 0) + (s.monorail?.wins || 0) + (s.cablecar?.wins || 0) + (s.funicular?.wins || 0) + (s.rickshaw?.wins || 0) + (s.scooter?.wins || 0) + (s.rollerskates?.wins || 0) + (s.trapeze?.wins || 0) + (s.sparkler?.wins || 0) + (s.lantern?.wins || 0) + (s.candle?.wins || 0) + (s.torch?.wins || 0) + (s.campfire?.wins || 0) + (s.magnifyingglass?.wins || 0) + (s.dna?.wins || 0) + (s.atom?.wins || 0) + (s.satellite?.wins || 0) + (s.mars?.wins || 0) + (s.galaxy?.wins || 0) + (s.comet?.wins || 0) + (s.eclipse?.wins || 0) + (s.aurora?.wins || 0) + (s.timemachine?.wins || 0) + (s.portal?.wins || 0) + (s.dream?.wins || 0) + (s.nightmare?.wins || 0) + (s.sleep?.wins || 0) + (s.pillow?.wins || 0) + (s.treehouse?.wins || 0) + (s.igloo?.wins || 0) + (s.frost?.wins || 0) + (s.sled?.wins || 0) + (s.snowmobile?.wins || 0) + (s.policecar?.wins || 0) + (s.garbagetruck?.wins || 0) + (s.foodtruck?.wins || 0) + (s.weightlifting?.wins || 0) + (s.rowing?.wins || 0) + (s.handball?.wins || 0) + (s.waterpolo?.wins || 0) + (s.mountaineering?.wins || 0) + (s.drawing?.wins || 0) + (s.sculpting?.wins || 0) + (s.pottery?.wins || 0) + (s.knitting?.wins || 0) + (s.sewing?.wins || 0) + (s.embroidery?.wins || 0) + (s.origami?.wins || 0) + (s.calligraphy?.wins || 0) + (s.graffiti?.wins || 0) + (s.mural?.wins || 0) + (s.collage?.wins || 0) + (s.scrapbook?.wins || 0) + (s.diary?.wins || 0) + (s.poetry?.wins || 0) + (s.songwriting?.wins || 0) + (s.dj?.wins || 0) + (s.breakdance?.wins || 0) + (s.ballet?.wins || 0) + (s.tapdance?.wins || 0) + (s.jazz?.wins || 0) + (s.rock?.wins || 0) + (s.palmreading?.wins || 0) + (s.horoscope?.wins || 0) + (s.zodiac?.wins || 0) + (s.fengshui?.wins || 0) + (s.meditation?.wins || 0) + (s.geocaching?.wins || 0) + (s.galleon?.wins || 0) + (s.captain?.wins || 0) + (s.shipwright?.wins || 0) + (s.trench?.wins || 0) + (s.blizzard?.wins || 0) + (s.geothermal?.wins || 0) + (s.hotspring?.wins || 0) + (s.steamroom?.wins || 0) + (s.spa?.wins || 0) + (s.massage?.wins || 0) + (s.manicure?.wins || 0) + (s.pedicure?.wins || 0) + (s.makeup?.wins || 0) + (s.shave?.wins || 0) + (s.shampoo?.wins || 0) + (s.toothbrush?.wins || 0) + (s.floss?.wins || 0) + (s.pharmacist?.wins || 0) + (s.nurse?.wins || 0) + (s.surgeon?.wins || 0) + (s.paramedic?.wins || 0) + (s.firstaid?.wins || 0) + (s.cpr?.wins || 0) + (s.blooddonation?.wins || 0) + (s.organdonation?.wins || 0) + (s.brain?.wins || 0) + (s.lungs?.wins || 0) + (s.eyes?.wins || 0) + (s.ears?.wins || 0) + (s.nose?.wins || 0) + (s.mouth?.wins || 0) + (s.tongue?.wins || 0) + (s.hand?.wins || 0) + (s.finger?.wins || 0) + (s.thumb?.wins || 0) + (s.knee?.wins || 0) + (s.heel?.wins || 0) + (s.calf?.wins || 0) + (s.thigh?.wins || 0) + (s.seaplane?.wins || 0) + (s.bmx?.wins || 0) + (s.croquet?.wins || 0) + (s.horseshoes?.wins || 0) + (s.cornhole?.wins || 0));
  const chance = Number(p.winChance || 0);
  const rate = chance > 0 ? chance : played > 0n ? Number(wins * 100n / played) : 0;
  return { played, wins, rate };
}

export function formatBig(v) {
  const s = BigInt(v).toString();
  const neg = s.startsWith('-');
  const digits = neg ? s.slice(1) : s;
  return (neg ? '-' : '') + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
export function formatShort(v) {
  const n = BigInt(v);
  if (n < 100000n) return formatBig(n);
  const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc'];
  const s = n.toString();
  const groups = Math.floor((s.length - 1) / 3);
  if (groups - 1 >= units.length) return formatBig(n);
  const head = s.slice(0, s.length - groups * 3);
  const dec = s.slice(head.length, head.length + 1);
  return `${head}${dec !== '0' && head.length < 3 ? '.' + dec : ''}${units[groups - 1]}`;
}

// A player's level: from total points, or the owner's fixed level plus levels earned by playing.
export function playerLevel(p) {
  if (p.levelBase) {
    const li = levelInfo(p.points || 0);
    return { ...li, level: p.levelBase + li.level - 1 };
  }
  return levelInfo(totalPoints(p));
}

// Level curve: level n starts at 50·n·(n−1) points.
export function levelInfo(points) {
  points = Number(points);
  let n = Math.max(1, Math.floor((1 + Math.sqrt(1 + points / 12.5)) / 2));
  while (n > 1 && 50 * n * (n - 1) > points) n--;
  while (50 * (n + 1) * n <= points) n++;
  const start = 50 * n * (n - 1), next = 50 * (n + 1) * n;
  return { level: n, progress: (points - start) / (next - start), toNext: next - points };
}

export function computeRewards(match) {
  const m = DIFF_MULT[match.difficulty] || 1;
  // The Shield superpower: lose, but still earn the draw reward.
  const draw = match.draw || (match.shield && !match.won && !match.draw);
  let pts = 0, coins = 0;
  if (match.game === 'soccer') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.goalsFor * 25 + (match.won && match.goalsAgainst === 0 ? 40 : 0);
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.goalsFor * 6;
  } else if (match.game === 'pickleball') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.scoreFor * 6 + Math.min(match.longestRally, 30) * 2;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.scoreFor * 2 + match.aces * 3;
  } else if (match.game === 'prize') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.prizes * 30 + match.golden * 100;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.prizes * 6 + match.coinBags * 20 + match.golden * 50;
  } else if (match.game === 'prize2') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.prizes * 30 + match.golden * 100;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.prizes * 6 + match.coinBags * 20 + match.golden * 50;
  } else if (match.game === 'price') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.correct * 15 + match.bestStreak * 5;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.correct * 3;
  } else if (match.game === 'baseball') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.runsFor * 18 + match.homers * 30 + match.strikeouts * 8;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.runsFor * 4 + match.homers * 8;
  } else if (match.game === 'maze') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.coins * 10 + (match.won ? Math.max(0, match.timeLeft || 0) * 2 : 0);
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.coins * 2;
  } else if (match.game === 'hunted') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.sweets * 8 + (match.won ? Math.max(0, match.timeLeft || 0) * 2 : 0);
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.sweets * 2;
  } else if (match.game === 'cooking') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.dishes * 25 + match.stepsDone * 5 + (match.won ? Math.max(0, match.timeLeft || 0) * 2 : 0);
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.dishes * 8;
  }
  else if (match.game === 'bowling') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.pins * 8 + match.strikes * 20;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.pins * 2 + match.strikes * 5;
  } else if (match.game === 'basketball') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.baskets * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.baskets * 3;
  } else if (match.game === 'archery') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.points * 2 + match.bullseyes * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + Math.floor(match.points / 5) + match.bullseyes * 3;
  }
  else if (match.game === 'darts') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.points + match.bullseyes * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + Math.floor(match.points / 10) + match.bullseyes * 3;
  } else if (match.game === 'fishing') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.points * 10 + match.fish * 5;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.fish * 3;
  } else if (match.game === 'golf') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.holes * 20;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.holes * 4;
  } else if (match.game === 'acrobat') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.points;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + Math.floor(match.points / 10);
  } else if (match.game === 'actor') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.correct * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.correct * 3;
  } else if (match.game === 'alien') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.points + match.abductions * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + Math.floor(match.points / 10) + match.abductions * 3;
  } else if (match.game === 'ambulance') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.rescued * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.rescued * 3;
  } else if (match.game === 'anatomy') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.correct * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.correct * 3;
  } else if (match.game === 'ant') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.crumbs * 10 + match.points;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.crumbs * 3;
  } else if (match.game === 'aquarium') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.fed * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.fed * 3;
  } else if (match.game === 'archaeologist') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.artifacts * 20 + match.points;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.artifacts * 4;
  } else if (match.game === 'astrology') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.stars * 10;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.stars * 2;
  } else if (match.game === 'astronaut') {
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + match.rocks * 15;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + match.rocks * 3;
  } else if (match.points !== undefined || match.correct !== undefined || match.collected !== undefined || match.found !== undefined) {
    // Generated games (362): reward from the game's own score.
    const base = match.points || (match.correct || 0) * 10 || (match.collected || 0) * 10 || (match.found || 0) * 20 || 0;
    pts = 50 + (match.won ? 200 : draw ? 80 : 30) + base;
    coins = 10 + (match.won ? 60 : draw ? 20 : 10) + Math.floor(base / 10);
  }
  pts = Math.min(MAX_POINTS_PER_MATCH, Math.round(pts * m));
  coins = Math.min(MAX_COINS_PER_MATCH, Math.round(coins * m));
  // The Double Points superpower doubles the points (up to twice the cap).
  if (match.doublePoints) pts = Math.min(MAX_POINTS_PER_MATCH * 2, pts * 2);
  // The Double Coins superpower doubles the coins (up to twice the cap).
  if (match.doubleCoins) coins = Math.min(MAX_COINS_PER_MATCH * 2, coins * 2);
  // Dollars (Trevor, 2026-12-06): "If you lose you lose money ($50-80)".
  // Win = 75c per coin + $50 bonus, so a win pays clearly more than the
  // most a loss can cost. A loss COSTS a random $50-$80, and (Trevor,
  // 2026-12-07) also 10-20 coins. A draw is in between. The Shield
  // superpower turns a loss into a draw, so it also saves you the
  // $50-$80 (and the coins). (Was: win +$10, loss +$1 — losing still
  // earned money.)
  const cents = match.won
    ? coins * 75 + 5000 + Math.floor(Math.random() * 100)
    : draw
      ? coins * 75 + 500 + Math.floor(Math.random() * 100)
      : -(5000 + Math.floor(Math.random() * 3001));
  // Coins (Trevor, 2026-12-07): "When you lose you lose coins also
  // (10-20)". A loss also costs a random 10-20 coins (flat, not
  // multiplied by difficulty, not doubled by Double Coins). Applied
  // after the cents above, so it never changes the dollars.
  if (!match.won && !draw) coins = -(10 + Math.floor(Math.random() * 11));
  // Points (Trevor, 2026-12-07): "You also lose points hevenly
  // (1000-2590)". A loss also costs a random 1000-2590 points (flat,
  // not multiplied by difficulty, not doubled by Double Points).
  if (!match.won && !draw) pts = -(1000 + Math.floor(Math.random() * 1591));
  return { points: pts, coins, cents };
}

// Returns the new profile fields after a match, plus which badges were unlocked.
export function applyMatch(profile, match) {
  const p = normalizeProfile(profile);
  const reward = computeRewards(match);
  const stats = structuredClone(p.stats);
  stats.matches += 1;
  if (match.game === 'soccer') {
    const s = stats.soccer;
    s.played++; s.goals += match.goalsFor;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'prize') {
    const s = stats.prize;
    s.played++; s.prizes += match.prizes; s.golden += match.golden;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'prize2') {
    const s = stats.prize2;
    s.played++; s.prizes += match.prizes; s.golden += match.golden;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'price') {
    const s = stats.price;
    s.played++; s.correct += match.correct; s.bestStreak = Math.max(s.bestStreak, match.bestStreak);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'baseball') {
    const s = stats.baseball;
    s.played++; s.runs += match.runsFor; s.hits += match.hits || 0; s.homers += match.homers; s.strikeouts += match.strikeouts;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'maze') {
    const s = stats.maze;
    s.played++; s.coins += match.coins;
    s.bestCoins = Math.max(s.bestCoins, match.coins);
    if (match.won) {
      s.wins++;
      s.bestTime = s.bestTime ? Math.min(s.bestTime, match.timeUsed || 0) : (match.timeUsed || 0);
    }
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'hunted') {
    const s = stats.hunted;
    s.played++; s.sweets += match.sweets;
    s.cashCents += match.cashEarned || 0;
    s.points += reward.points;
    s.bestSweets = Math.max(s.bestSweets, match.sweets);
    if (match.bossBeaten) s.bossWins = (s.bossWins || 0) + 1;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'cooking') {
    const s = stats.cooking;
    s.played++; s.dishes += match.dishes; s.burned += match.burned || 0;
    s.bestDishes = Math.max(s.bestDishes, match.dishes);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'bowling') {
    const s = stats.bowling;
    s.played++; s.pins += match.pins; s.strikes += match.strikes || 0;
    s.bestPins = Math.max(s.bestPins, match.pins);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'basketball') {
    const s = stats.basketball;
    s.played++; s.baskets += match.baskets;
    s.bestBaskets = Math.max(s.bestBaskets, match.baskets);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'archery') {
    const s = stats.archery;
    s.played++; s.points += match.points; s.bullseyes += match.bullseyes || 0;
    s.bestPoints = Math.max(s.bestPoints, match.points);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'darts') {
    const s = stats.darts;
    s.played++; s.points += match.points; s.bullseyes += match.bullseyes || 0;
    s.bestPoints = Math.max(s.bestPoints, match.points);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'fishing') {
    const s = stats.fishing;
    s.played++; s.fish += match.fish; s.points += match.points;
    s.biggest = Math.max(s.biggest, match.biggest || 0);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'golf') {
    const s = stats.golf;
    s.played++; s.holes += match.holes;
    s.bestHoles = Math.max(s.bestHoles, match.holes);
    if (match.holeInOne) s.holeInOne = (s.holeInOne || 0) + 1;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'acrobat') {
    const s = stats.acrobat;
    s.played++; s.flips += match.flips; s.points += match.points;
    s.bestPoints = Math.max(s.bestPoints, match.bestPoints || match.points);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'actor') {
    const s = stats.actor;
    s.played++; s.correct += match.correct;
    s.bestStreak = Math.max(s.bestStreak, match.bestStreak || 0);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'alien') {
    const s = stats.alien;
    s.played++; s.points += match.points; s.abductions += match.abductions;
    s.bestPoints = Math.max(s.bestPoints, match.points);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'ambulance') {
    const s = stats.ambulance;
    s.played++; s.rescued += match.rescued; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'anatomy') {
    const s = stats.anatomy;
    s.played++; s.correct += match.correct; s.points += match.points || 0;
    s.bestStreak = Math.max(s.bestStreak, match.bestStreak || 0);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'ant') {
    const s = stats.ant;
    s.played++; s.crumbs += match.crumbs; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'aquarium') {
    const s = stats.aquarium;
    s.played++; s.fed += match.fed; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'archaeologist') {
    const s = stats.archaeologist;
    s.played++; s.artifacts += match.artifacts; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'astrology') {
    const s = stats.astrology;
    s.played++; s.stars += match.stars; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (match.game === 'astronaut') {
    const s = stats.astronaut;
    s.played++; s.rocks += match.rocks; s.points += match.points;
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else if (stats[match.game]) {
    // Generated games (362): merge the match's own stats generically.
    const s = stats[match.game];
    s.played++;
    for (const k of ['points', 'hits', 'correct', 'collected', 'found']) {
      if (typeof match[k] === 'number') s[k] = (s[k] || 0) + match[k];
    }
    if (typeof match.bestPoints === 'number') s.bestPoints = Math.max(s.bestPoints || 0, match.bestPoints);
    if (typeof match.bestStreak === 'number') s.bestStreak = Math.max(s.bestStreak || 0, match.bestStreak);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  } else {
    const s = stats.pickleball;
    s.played++; s.pointsWon += match.scoreFor; s.aces += match.aces;
    s.longestRally = Math.max(s.longestRally, match.longestRally);
    if (match.won) s.wins++;
    if (match.won && match.difficulty === 'legend') s.legendWins++;
  }
  // ELO moves with the result: win +20, draw +5, lose -10. Trevor never
  // drops below 2500, nobody drops below 0.
  const eloFloor = isOwnerName(p.name) ? TREVOR_ELO : 0;
  const newElo = Math.max(eloFloor, (p.elo || 0) + (match.won ? ELO_WIN : match.draw ? ELO_DRAW : ELO_LOSS));
  // Money can never go below $0 in TOTAL — a loss costs $50-$80 but
  // never puts you in debt. The floor is on the total (base + earned -
  // spent), not on the earned field alone: Trevor's base is huge so he
  // loses the full $50-$80, while a new player with $10 just goes to $0.
  const minEarnedCents = -(BigInt(p.moneyBase || '0') * 100n) + BigInt(p.moneySpentCents || '0');
  const newMoneyCents = BigInt(p.moneyEarnedCents || '0') + BigInt(reward.cents);
  const clampedMoneyCents = newMoneyCents < minEarnedCents ? minEarnedCents : newMoneyCents;
  // Coins can never go below 0 in TOTAL either — a loss costs 10-20
  // coins but never puts you in debt. Same floor as money: Trevor's
  // base is huge so he loses the full 10-20, while a new player with
  // 10 coins just goes to 0. totalCoinsEarned is a lifetime total, so
  // it only ever goes up (a loss does not un-earn coins).
  const minEarnedCoins = -(Number(p.coinsBase || '0')) + Number(p.coinsSpent || 0);
  const newCoinsEarned = Number(p.coinsEarned || 0) + reward.coins;
  const clampedCoinsEarned = newCoinsEarned < minEarnedCoins ? minEarnedCoins : newCoinsEarned;
  // Points can never go below 0 in TOTAL either — a loss costs
  // 1000-2590 points but never puts you in debt. Same floor as money
  // and coins: Trevor's base is huge so he loses the full amount,
  // while a new player with 10 points just goes to 0.
  const minEarnedPoints = -(Number(p.pointsBase || '0'));
  const newPoints = Number(p.points || 0) + reward.points;
  const clampedPoints = newPoints < minEarnedPoints ? minEarnedPoints : newPoints;
  const next = {
    points: clampedPoints,
    coinsEarned: clampedCoinsEarned,
    totalCoinsEarned: Number(p.totalCoinsEarned || 0) + Math.max(0, reward.coins),
    moneyEarnedCents: String(clampedMoneyCents),
    elo: newElo,
    stats,
  };
  const has = new Set(p.badges);
  const earn = [];
  const give = (id, cond) => { if (cond && !has.has(id)) { has.add(id); earn.push(id); } };
  give('first_match', true);
  if (match.game === 'soccer') {
    give('soccer_goal', match.goalsFor > 0);
    give('soccer_win', match.won);
    give('soccer_hattrick', match.playerGoals >= 3);
    give('soccer_clean', match.won && match.goalsAgainst === 0);
    give('soccer_legend', match.won && match.difficulty === 'legend');
  } else if (match.game === 'prize') {
    give('pm_first', match.prizes > 0);
    give('pm_win', match.won);
    give('pm_gold', match.golden > 0);
  } else if (match.game === 'prize2') {
    give('pm2_first', match.prizes > 0);
    give('pm2_win', match.won);
    give('pm2_gold', match.golden > 0);
  } else if (match.game === 'price') {
    give('gp_win', match.won);
    give('gp_perfect', match.rounds >= 5 && match.correct === match.rounds);
    give('gp_legend', match.won && match.difficulty === 'legend');
  } else if (match.game === 'baseball') {
    give('bb_hit', (match.hits || 0) > 0);
    give('bb_homer', match.homers > 0);
    give('bb_win', match.won);
    give('bb_k', match.strikeouts >= 3);
    give('bb_legend', match.won && match.difficulty === 'legend');
  } else if (match.game === 'maze') {
    give('mz_win', match.won);
    give('mz_coins', match.coins >= 8);
    give('mz_legend', match.won && match.difficulty === 'legend');
  } else if (match.game === 'hunted') {
    give('ht_win', match.won);
    give('ht_sweets', match.sweets >= 15);
    give('ht_boss', match.bossBeaten);
  } else if (match.game === 'cooking') {
    give('ck_first', match.dishes > 0);
    give('ck_win', match.won);
    give('ck_five', match.dishes >= 5);
  } else if (match.game === 'bowling') {
    give('bw_first', match.pins > 0);
    give('bw_win', match.won);
    give('bw_strike', (match.strikes || 0) > 0);
  } else if (match.game === 'basketball') {
    give('bk_first', match.baskets > 0);
    give('bk_win', match.won);
    give('bk_perfect', match.baskets >= 10);
  } else if (match.game === 'archery') {
    give('ar_first', match.points > 0);
    give('ar_win', match.won);
    give('ar_bull', (match.bullseyes || 0) > 0);
  } else if (match.game === 'darts') {
    give('dt_first', match.points > 0);
    give('dt_win', match.won);
    give('dt_bull', (match.bullseyes || 0) > 0);
  } else if (match.game === 'fishing') {
    give('fs_first', match.fish > 0);
    give('fs_win', match.won);
    give('fs_big', (match.biggest || 0) >= 3);
  } else if (match.game === 'golf') {
    give('gf_first', match.holes > 0);
    give('gf_win', match.won);
    give('gf_ace', match.holeInOne === true);
  } else if (match.game === 'acrobat') {
    give('ac_first', match.points > 0);
    give('ac_win', match.won);
    give('ac_centre', (match.bestPoints || match.points) >= 100);
  } else if (match.game === 'actor') {
    give('at_first', match.correct > 0);
    give('at_win', match.won);
    give('at_streak', (match.bestStreak || 0) >= 8);
  } else if (match.game === 'alien') {
    give('al_first', match.abductions > 0);
    give('al_win', match.won);
    give('al_cow', (match.abductions || 0) >= 3);
  } else if (match.game === 'ambulance') {
    give('am_first', match.rescued > 0);
    give('am_win', match.won);
    give('am_perfect', (match.rescued || 0) >= 10);
  } else if (match.game === 'anatomy') {
    give('an_first', match.correct > 0);
    give('an_win', match.won);
    give('an_streak', (match.bestStreak || 0) >= 8);
  } else if (match.game === 'ant') {
    give('nt_first', match.crumbs > 0);
    give('nt_win', match.won);
    give('nt_full', (match.crumbs || 0) >= 10);
  } else if (match.game === 'aquarium') {
    give('aq_first', match.fed > 0);
    give('aq_win', match.won);
    give('aq_full', (match.fed || 0) >= 10);
  } else if (match.game === 'archaeologist') {
    give('ah_first', match.artifacts > 0);
    give('ah_win', match.won);
    give('ah_rich', (match.artifacts || 0) >= 5);
  } else if (match.game === 'astrology') {
    give('as_first', match.stars > 0);
    give('as_win', match.won);
    give('as_full', (match.stars || 0) >= 20);
  } else if (match.game === 'astronaut') {
    give('au_first', match.rocks > 0);
    give('au_win', match.won);
    give('au_full', (match.rocks || 0) >= 10);
  } else if (stats[match.game]) {
    // Generated games (362): first / win / star badges by id.
    const id = match.game;
    give(id + '_first', (match.points || 0) > 0 || (match.correct || 0) > 0 || (match.collected || 0) > 0 || (match.found || 0) > 0);
    give(id + '_win', match.won);
    give(id + '_star', (match.bestPoints || match.points || 0) >= 100 || (match.bestStreak || 0) >= 8 || (match.collected || 0) >= 10 || (match.found || 0) >= 7);
  } else {
    give('pb_win', match.won);
    give('pb_ace', match.aces > 0);
    give('pb_rally', match.longestRally >= 12);
    give('pb_shutout', match.won && match.scoreAgainst === 0);
    give('pb_legend', match.won && match.difficulty === 'legend');
  }
  give('all_rounder', stats.soccer.wins > 0 && stats.pickleball.wins > 0);
  give('coins_250', next.totalCoinsEarned >= 250);
  give('coins_2000', next.totalCoinsEarned >= 2000);
  give('pts_1000', next.points >= 1000);
  give('pts_5000', next.points >= 5000);
  give('marathon', stats.matches >= 25);
  next.badges = [...has];
  return { next, reward, newBadges: earn };
}

export function badgeProgress(id, p) {
  const s = p.stats;
  switch (id) {
    case 'coins_250': return Math.min(1, p.totalCoinsEarned / 250);
    case 'coins_2000': return Math.min(1, p.totalCoinsEarned / 2000);
    case 'pts_1000': return Math.min(1, p.points / 1000);
    case 'pts_5000': return Math.min(1, p.points / 5000);
    case 'marathon': return Math.min(1, s.matches / 25);
    case 'pb_rally': return Math.min(1, s.pickleball.longestRally / 12);
    case 'all_rounder': return ((s.soccer.wins > 0) + (s.pickleball.wins > 0)) / 2;
    default: return null;
  }
}

let medalSeq = 0;
export function badgeSVG(b, unlocked = true) {
  const id = 'm' + (medalSeq++);
  const c = b.color;
  return `<svg viewBox="0 0 100 100" class="badge-medal" aria-hidden="true">
  <defs>
    <radialGradient id="${id}g" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".9"/><stop offset=".25" stop-color="${c}"/><stop offset="1" stop-color="#0b1026"/></radialGradient>
    <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#b45309"/></linearGradient>
  </defs>
  <path d="M30 62 L22 96 L36 88 L44 98 L50 66 Z" fill="${c}" opacity=".85"/>
  <path d="M70 62 L78 96 L64 88 L56 98 L50 66 Z" fill="${c}" opacity=".65"/>
  <circle cx="50" cy="44" r="38" fill="url(#${id}r)"/>
  <circle cx="50" cy="44" r="32" fill="url(#${id}g)"/>
  <circle cx="50" cy="44" r="32" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 4"/>
  <text x="50" y="56" text-anchor="middle" font-size="32">${unlocked ? b.icon : '🔒'}</text>
</svg>`;
}
