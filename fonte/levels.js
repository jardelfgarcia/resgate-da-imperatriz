/* ===== FASES =====
 Cada fase é uma lista de blocos lado a lado; cada bloco traz as linhas de cima para baixo.
 . vazio   , vazio com luz   * moeda no ar   R corda   J piso com ponta de corda
 _ piso   t piso com luz   p pilar   # parede   < > parede que atira flechas
 ^ espinhos   ~ piso solto   b lâminas   w pêndulo   f labareda   i estalactite que cai   = gelo
 x barreira quebrável   o vaso quebrável   $ moeda   q kunais   h poção   H pergaminho (vida máxima)
 1..4 placas dos portões A..D (C e D se fecham sozinhos)   6 7 alavancas dos portões F G   Z portão do chefe
 5 placa da saída   E saída   S início   k santuário   K katana   N personagem   Y imperatriz
 r ronin   n ninja   a arqueiro   l lanceiro   g guarda samurai   T V O X chefes */
const LEVELS=[
{name:'As masmorras',place:'Subsolo do castelo',theme:'masmorra',sword:false,
 intro:'O xogum traidor tomou o castelo e prendeu a imperatriz no alto da torre. Desarmado e jogado nas masmorras, você é a última esperança dela.',
 hints:{'1,2':'← → para correr','4,2':'Pare sob a beirada e aperte ↑ para subir','10,1':'Corra e aperte ↑ para saltar o vão','17,1':'Espinhos: salte por cima ou ande devagar com Shift','22,1':'A placa no chão abre o portão','24,1':'Piso solto! Não pare em cima','27,1':'↓ na beirada desce com segurança','2,5':'Sua katana! Uma placa ao lado abre o portão','6,5':'Espaço golpeia: quebre os vasos para achar moedas','23,5':'Em luta: ↑ defende, Espaço ataca, ↓ rola para trás do inimigo','31,5':'A saída abriu. Aperte ↑ diante da porta'},
 npcs:{'23,3':{who:'velho',name:'Carcereiro arrependido',say:['Eles levaram a imperatriz para a torre mais alta. São dez lugares até lá.','Sua katana está logo abaixo, no fim do corredor. Leve também estas moedas.'],gift:'moedas',n:5}},
 seg:[[
 '#..,....,......,....,........,....##',
 '#.,..$__t$__..__t_^$__1A_~~_......##',
 '#S__t_######__###########$_#$__t_.##',
 '################....$__N____t_$^__##',
 '#..,....,........__t__##..........##',
 '#2K_t_o_p__o___t_^_t_B$_k___r_t5E_##']]},

{name:'A caverna dos cristais',place:'Sob a montanha',theme:'caverna',sword:true,
 intro:'O túnel de fuga desce para uma caverna esquecida. A água lá embaixo é funda e gelada, e as pedras do teto não são firmes.',
 hints:{'5,1':'As estalactites caem quando você passa. Não pare embaixo','12,1':'Salte e segure a corda. ↑ e ↓ sobem e descem, seta + ↑ salta','12,3':'Há algo atrás da barreira: quebre com um golpe','28,3':'Espere a plataforma chegar perto e salte'},
 npcs:{'8,3':{who:'aldeao',tied:true,name:'Mineiro preso',say:['Achei que ninguém viria! Os homens do xogum me deixaram aqui.','Guarde estas kunais. Aperte C para lançar: servem bem contra arqueiros.'],gift:'kunai',n:4}},
 movers:[{r:3,a:31,b:35}],
 seg:[[
 '#.....,........,......,.......,.........,......#',
 '#S_t_o_i_$_i__..R.......................R.$_t5E#',
 '##############..R...,......,......,.....R.######',
 '####$$_tN_x_____J__k_i_$i__r__.......$a_J_######',
 '##############################.......###########']]},

{name:'O bambuzal',place:'Encosta leste',theme:'bambu',sword:true,
 intro:'A luz da manhã corta a névoa. Entre os bambus há armadilhas de caça, e nem todos os caçadores procuram animais.',
 hints:{'1,2':'Arqueiros: abaixe com ↓, corte a flecha com Espaço ou defenda com ↑','14,2':'A cerca cede com um golpe'},
 npcs:{'65,2':{who:'monge',name:'Monge andarilho',say:['A aldeia adiante está em chamas. Há gente presa por lá.','O capitão Goro bate forte. Quando o aviso for vermelho, não defenda: role.'],gift:'pocao',n:1}},
 seg:[[
 '......,....',
 '...........',
 'S_t_o_^_$__',
 '###########'],[
 '.........',
 '.....,...',
 '..__x__n_',
 '..#######'],[
 '..,......',
 '....___a_',
 '_$__#####',
 '#########'],[
 '..*.*....',
 '~~~~_$k__',
 '....#####',
 '....#####'],[
 '......_H_..',
 '_w___w____.',
 '#########__',
 '###########'],[
 '....,.....',
 '...........'.slice(1),
 '_t_..__a_o',
 '###..#####'],[
 '............',
 '....,.......',
 '_x_n__N__5E_',
 '############']]},

{name:'A aldeia em chamas',place:'Vale do rio',theme:'aldeia',sword:true,
 intro:'Goro, o Incendiário, pôs fogo na aldeia para que ninguém ajudasse você. Ainda há moradores presos entre as casas.',
 hints:{'6,2':'As labaredas têm ritmo: espere apagar e corra','12,2':'Dá para ir pelo telhado ou quebrar a porta'},
 npcs:{'4,2':{who:'crianca',name:'Menina da aldeia',say:['Moço samurai! Meu avô ficou preso dentro de casa!','E tem mais gente depois da ponte. Por favor!'],gift:'moedas',n:2},
  '15,2':{who:'velho',tied:true,name:'Avô da menina',say:['Minha neta está bem? Os deuses o abençoem.','Tome, é tudo o que consegui salvar do fogo.'],gift:'moedas',n:8},
  '39,2':{who:'aldeao',tied:true,name:'Ferreiro da aldeia',say:['Goro está logo ali, na praça. Ele ri enquanto tudo queima.','Beba isto antes de enfrentar aquele monstro.'],gift:'pocao',n:2}},
 seg:[[
 '..........',
 '......,...',
 'S_t_N_o_f_',
 '##########'],[
 '....$.....',
 '...__r_$_.',
 '_f_x_N$_f_',
 '##########'],[
 '..,.......',
 '..........',
 '_l__f_f_k_',
 '##########'],[
 '.*.*......',
 '~~~~_t_...',
 '....###$_N',
 '....######'],[
 '..............',
 '..,........,..',
 '_kt________T__',
 '##############'],[
 '......',
 '......',
 '_t_E_#',
 '######']]},

{name:'O passo nevado',place:'Montanha do vento',theme:'neve',sword:true,
 intro:'O único caminho até o castelo cruza a montanha. O gelo não segura os pés, e os arqueiros do xogum vigiam as encostas.',
 hints:{'4,5':'No gelo você escorrega: freie antes da beirada'},
 npcs:{'36,2':{who:'monge',name:'Eremita da montanha',say:['Poucos chegam tão alto com vida. Você tem o passo de um mestre.','Medite: este pergaminho vai fortalecer seu espírito.'],gift:'vida',n:1}},
 seg:[[
 '..........',
 '..........',
 '..........',
 '..........',
 '......,...',
 'S_t__=_i==',
 '##########'],[
 '..........',
 '..........',
 '..........',
 '......,...',
 '.....__$_a',
 '..___#####',
 '..########'],[
 '..........',
 '..........',
 '.......,..',
 '.....__k__',
 '__==n#####',
 '##########',
 '##########'],[
 '..........',
 '..........',
 '......N$_q',
 '==..__####',
 '##..######',
 '##..######',
 '##..######'],[
 '.....R.__o$_',
 '.....R.#####',
 'l__i_J_#####',
 '############',
 '############',
 '############',
 '############'],[
 '==i=..k_w_n__5E_#',
 '####..###########',
 '####..###########',
 '####..###########',
 '####..###########',
 '####..###########',
 '####..###########']]},

{name:'O templo do outono',place:'Mil degraus',theme:'templo',sword:true,
 intro:'Os monges foram expulsos do templo. No pátio, entre as folhas vermelhas, um guerreiro com máscara de tengu espera um adversário digno.',
 hints:{'14,4':'Há uma alavanca lá em cima. Suba e aperte ↑ perto dela','25,4':'A parede atira flechas: abaixe, corte ou role'},
 npcs:{'4,4':{who:'monge',name:'Abade do templo',say:['O portão do pátio só abre pela alavanca da varanda.','O tengu nunca ataca duas vezes do mesmo jeito. Olhe a cor do aviso.'],gift:'moedas',n:4}},
 seg:[[
 '............',
 '............',
 '............',
 '......,.....',
 'S_t_N__o_^__',
 '############'],[
 '............',
 '............',
 '...6_$_o....',
 '..,.....__t_',
 '__$__r____F_',
 '############'],[
 '............',
 '............',
 '............',
 '....,.......',
 '_k_l___^__o_',
 '############'],[
 '............',
 '............',
 '....._H_....',
 '_a__x__$....',
 '<#######_$k_',
 '############'],[
 '...............',
 '...............',
 '...............',
 '...,.......,...',
 '_t_________V___',
 '###############'],[
 '......',
 '......',
 '......',
 '......',
 '_t_E_#',
 '######']]},

{name:'As muralhas ao luar',place:'Castelo do xogum',theme:'muralha',sword:true,
 intro:'Enfim, o castelo. Uma corda esquecida pelos pedreiros leva ao alto da muralha. Embaixo há só o fosso.',
 hints:{'11,4':'Suba pela corda e salte para a direita','29,2':'Placa de tempo: o portão de cima se fecha logo. Suba e corra!'},
 npcs:{'45,0':{who:'criada',name:'Criada do palácio',say:['A imperatriz ainda resiste. Ela sabe que você está vindo.','Cuidado com a forja no subsolo. O ferreiro não é humano.'],gift:'kunai',n:3}},
 movers:[{r:0,a:35,b:40}],
 seg:[[
 '..........',
 '..........',
 '......,...',
 '..........',
 'S_t_..o_l_',
 '####..####'],[
 '..........',
 '..........',
 '..R.__b_a_',
 '..R.######',
 '__J_######',
 '##########'],[
 '..__q__n____',
 '___C____$...',
 '_~~_k_b__3_#',
 '#..#########',
 '#..#########',
 '#..#########'],[
 '__........___N_',
 '##........#####',
 '##........#####',
 '##........#####',
 '##........#####',
 '##........#####'],[
 '_l_k__......',
 '######_$o_..',
 '##########__',
 '############',
 '############',
 '############'],[
 '....,.......',
 '............',
 '_g_w_b__5E_#',
 '############',
 '############',
 '############']]},

{name:'A forja do oni',place:'Subsolo do palácio',theme:'forja',sword:true,
 intro:'As espadas do xogum nascem aqui, entre rios de metal derretido. O ferreiro é um oni acorrentado que já esqueceu o próprio nome.',
 hints:{'9,4':'Dois saltos, duas plataformas. Não tenha pressa'},
 npcs:{'61,4':{who:'aldeao',tied:true,name:'Aprendiz do ferreiro',say:['O oni levanta a clava e o chão treme. Role quando o aviso ficar vermelho.','Afiei a sua lâmina enquanto falava. Vá!'],gift:'lamina',n:1}},
 movers:[{r:4,a:11,b:14},{r:4,a:19,b:22,ph:.5}],
 seg:[[
 '..........',
 '..........',
 '..........',
 '......,...',
 'S_t_f_f_$_',
 '##########'],[
 '..............',
 '..............',
 '..............',
 '..*..*..*..*..',
 '......__......',
 '......##......'],[
 '............',
 '............',
 '............',
 '..,......,..',
 '_b_b_k__g_o_',
 '############'],[
 '............',
 '............',
 '..R.__f_f_x_',
 '..R.########',
 '__J_########',
 '############'],[
 '..........',
 '....,.....',
 '_a_~~~_$..',
 '###...##_.',
 '###...###_',
 '###...####'],[
 '................',
 '................',
 '................',
 '...,........,...',
 '__kN__f__f___O__',
 '################'],[
 '......',
 '......',
 '......',
 '......',
 '_t_E_#',
 '######']]},

{name:'O palácio dourado',place:'Salões internos',theme:'palacio',sword:true,
 intro:'Atrás das portas de papel, a guarda de elite espera. Alguns portões se fecham sozinhos, e as paredes têm ouvidos e flechas.',
 hints:{'20,5':'Esta placa abre um portão por pouco tempo. Suba e corra!','4,4':'Suba sempre: a torre fica no alto','30,2':'A alavanca fica na galeria de cima'},
 npcs:{'13,5':{who:'criada',name:'Dama da imperatriz',say:['Ela deixou isto para você: disse que o dono da katana saberia usar.','O xogum está na torre. Hoje a lua vai ficar vermelha.'],gift:'vida',n:1}},
 seg:[[
 '#######################',
 '#..,....,......,....,..',
 '#..._~~^_g__..b_._kb_n_',
 '#H_t...................',
 '#...k__l______C___p__..',
 '#S_tx__g_p_o_N^__b_t__3'],[
 '#########################',
 '....,..____6_$..,...,...#',
 '_x_l$_____w_F_k_g__a_5E_#',
 '#########################',
 '#########################',
 '#########################']]},

{name:'A torre do xogum',place:'Último andar',theme:'torre',sword:true,
 intro:'A lua ficou vermelha e a tempestade cerca a torre. No último andar, o xogum guarda a imperatriz com a própria espada. Suba.',
 hints:{'21,10':'O último desafio. Boa sorte, samurai','19,6':'Portão de tempo: suba e corra para a esquerda','20,2':'O xogum. Defenda, role e contra-ataque!'},
 npcs:{},
 seg:[[
 '#......................#',
 '#...,......,......,....#',
 '#Y_Z____t______X__t_k..#',
 '#..__b__b~~_^_p_k___h__#',
 '#__t_...k_g__..._D___..#',
 '#....................__#',
 '#..._b__w_t...__n__4_..#',
 '#..H__^__g_____~__o__..#',
 '#.R.t~~_^_n___b__f__k__#',
 '#.R.......,.......,....#',
 '#_J__f_f_o_l__w__x_kt_S#',
 '########################']]}
];
for(const L of LEVELS)L.map=L.seg[0].map((_,r)=>L.seg.map(s=>s[r]).join(''));
