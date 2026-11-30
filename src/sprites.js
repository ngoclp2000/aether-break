// ==================== 1. ENDESGA-32 PIXEL SPRITE SYSTEM ====================
const PAL = {
  k:'#181425', d:'#262b44', g:'#5a6988', s:'#8b9bb4', w:'#ffffff', c:'#ead4aa',
  y:'#fee761', o:'#feae34', f:'#f77622', r:'#e43b44', m:'#a22633', b:'#3e2731',
  n:'#733e39', p:'#68386c', v:'#b55088', u:'#a855f7', e:'#2ce8f5', a:'#0099db',
  z:'#124e89', h:'#63c74d', j:'#3e8948', t:'#193c3e'
};

const MATRICES = {
  h_kael: [
    '.....kkkkkk.....','....kssssssk....','...ksswwwwssk...','...ksddddddsk...',
    '...ksdeeeedsk...','....kssssssk....','..kkkrrrrrrkkk..','.krmkddddddkmrk.',
    '.krkddaaadddkrk.','.krkdaeeeaadkrk.','.k.kddddddddk.k.','...kddkkkkddk...',
    '...kddk..kddk...','...kssk..kssk...','...kkkk..kkkk...','................'
  ],
  h_vex: [
    '.....kkkkkk.....','....kppppppk....','...kpvvvvvvpk...','...kpkkkkkkpk...',
    '...kpkykkykpk...','....kppppppk....','...krrrrrrrrk...','..kdkppppppkdk..',
    '.kdkppuuuuupkdk.','.k.kppuuuuppk.k.','...kppppppppk...','...kddkkkkddk...',
    '...kddk..kddk...','...kppk..kppk...','...kkkk..kkkk...','................'
  ],
  h_lyra: [
    '......kkkk......','.....kaaaak.....','....kyaaaayk....','...kzzaaaazzk...',
    '..kyyyyyyyyyyk..','....kcccccck....','....kckcckck....','...kkzzzzzzkk...',
    '..kzzyaaaayzzk..','..kzzaeeeaazzk..','..kzzzzzzzzzzk..','...kzzzzzzzzk...',
    '...kzzkkkkzzk...','...kbbk..kbbk...','...kkkk..kkkk...','................'
  ],
  w_sword: [
    '...........kkkk.','..........kwwyok','.........kwyoffk','........kwyofmrk',
    '.......kwyofmrk.','......kwyofmrk..','.....kwyofmrk...','..kkk.wyofmrk...',
    '.kcyokwofmrk....','..kkcokfmrk.....','....kbnork......','...kbnkock......',
    '..kbnk.kock.....','.kork...kk......','.kkk............','................'
  ],
  w_daggers: [
    '.kk..........kk.','kwwk........kwwk','ksvuk......kuvsk','.ksvuk....kuvsk.',
    '..ksvuk..kuvsk..','...ksvukkuvsk...','....ksvuuvsk....','.....ksvvsk.....',
    '....ksvukvsk....','...ksvuk.kuvk...','..kkyok...koykk.','.kcyok.....koyck',
    '..kkbnk...knbkk.','..kbnk.....knbk.','..kkk.......kkk.','................'
  ],
  w_gun: [
    '................','................','................','...kkkkkkkkkk...',
    '..ksswwwwsssek..','.ksggyyyyggaaek.','.ksgdeeeedgzzek.','.kddddddddddddk.',
    '..kbbbbkddkdk...','..kbnnbkkk......','.kbnnbk.........','.kbnk...........',
    '.kkk............','................','................','................'
  ],
  w_spear: [
    '............kkk.','...........kwrok','..........kwrmrk','.........kwrrmk.',
    '........kwrrmk..','.......koyyk....','......kbnork....','.....kbnk.k.....',
    '....kbnk........','...kbnk.........','..kbnk..........','.kbnk...........',
    'kbnk............','kyk.............','kk..............','................'
  ],
  s_spin: [
    'kkkkkkkkkkkkkkkk','kddddddddddddddk','kdddddwwwwdddddk','kdddeeeeeeeeeddk',
    'kddeeeaaadddeedk','kddeedddddaaeedk','kddeedkwwkdddedk','kdddedwyywdddedk',
    'kdddedwyywdddedk','kddeedkwwkdeeddk','kdeeaadddddeeddk','kddeaaadddeeeddk',
    'kdddeeeeeeeedddk','kddddwwwwddddddk','kddddddddddddddk','kkkkkkkkkkkkkkkk'
  ],
  s_bolt: [
    'kkkkkkkkkkkkkkkk','kppppppppppppppk','kpppppppyyyppppk','kppppppywyyppppk',
    'kpppppywwypppppk','kppppywwyppppppk','kpppywwwyyyyyppk','kpppwwwwwwwwyppk',
    'kpppppppywwwyppk','kpppppppywwypppk','kppppppywwyppppk','kpppppywwypppppk',
    'kppppyywyppppppk','kppppyyppppppppk','kppppppppppppppk','kkkkkkkkkkkkkkkk'
  ],
  s_fire: [
    'kkkkkkkkkkkkkkkk','kbbbbbbbbbbbbbbk','kbbbbbrmmrbbbbbk','kbbbbrfffrrbbbbk',
    'kbbbrffooffrbbbk','kbbrfooyyoofmbbk','kbmfoywwwyofrmbk','kbrfoywwyyofrmbk',
    'kbrfoyyyooofmmbk','kbbrfooooffrmbbk','kbbmrfffffrmbbbk','kbbbmmrrrmmbbbbk',
    'kbbbbbmmmmbbbbbk','kbbbbbbbbbbbbbbk','kbbbbbbbbbbbbbbk','kkkkkkkkkkkkkkkk'
  ],
  s_heal: [
    'kkkkkkkkkkkkkkkk','kttttttttttttttk','kttttthhhhtttttk','ktttthwwwwhttttk',
    'ktttthwhhwhttttk','ktthhhwhhwhttttk','kthwwwhhhwhhhtkk','kthwhhhhhhhhwhtk',
    'kthwhhhhhhhhwhtk','kthwwwhhhwhwwhtk','ktthhhwhhwhhhtkk','ktttthwhhwhttttk',
    'ktttthwwwwhttttk','kttttthhhhtttttk','kttttttttttttttk','kkkkkkkkkkkkkkkk'
  ],
  m_slime: [
    '................','................','.....kkkkkk.....','...kkhhhhhhkk...',
    '..khwwhhhhhhhk..','.khwhhhhhhhhhjk.','.khhhhhhhhhhhjk.','.khhkhhkkhhkhjk.',
    '.khhkyhkkhykhjk.','.khhkhhkkhhkhjk.','.kjjhhhhhhhhjjk.','.ktjjjjjjjjjjtk.',
    '..kttttttttttk..','...kkkkkkkkkk...','................','................'
  ],
  m_skel: [
    '.....kkkkkk.....','....kcccccck....','...kcwccccck....','...kckkcckkck...',
    '...kcrkcckrck...','....kcccccck....','.....kckckk.....','..kkkddddddkkk..',
    '.ksdkcccccckdsk.','.kdk.kckckk.kdk.','..k..kcccck..kwk','.....kckckk..ksk',
    '....kck..kck.kok','....kck..kck.kbk','....kkk..kkk..k.','................'
  ],
  m_boss: [
    '.....kk..........kk.....','....kcok........kock....','....kfork......krofk....','.....kffkkkkkkkkffk.....',
    '.....kmrrrrrrrrrrmk.....','....kmrrrrmmmmrrrrmk....','....kmrkyykmmkyykrmk....','....kmrkywkmmkwykrmk....',
    '.....kmrrkmmmmkrrmk.....','...kkkmrrmkcckmrrmkkk...','..kddkmrrrrrrrrrrmkddk..','.kdsgkmrmkffffkmrmkgsdk.',
    '.kdgkmmrmkfyufkmrmmkgdk.','.kdk.kmrrkffffkrrmk.kdk.','..k..kmrrrrrrrrrrmk..k..','.....kmmkkkkkkkkmmk.....',
    '.....kddk......kddk.....','.....kddk......kddk.....','....kdddk......kdddk....','....kkkk........kkkk....',
    '........................','........................','........................','........................'
  ]
};

const SPRITES = {};
const DATA_URLS = {};
Object.entries(MATRICES).forEach(([key, mat]) => {
  const size = mat.length;
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const cx = c.getContext('2d');
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < mat[y].length; x++) {
      const ch = mat[y][x];
      if (ch !== '.' && PAL[ch]) { cx.fillStyle = PAL[ch]; cx.fillRect(x, y, 1, 1); }
    }
  }
  SPRITES[key] = c;
  DATA_URLS[key] = c.toDataURL();
});

export { SPRITES, DATA_URLS };
