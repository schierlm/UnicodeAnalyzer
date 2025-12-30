"use strict";

let CharacterCategories = {
	Lu:	"Letter, Uppercase",
	Ll:	"Letter, Lowercase",
	Lt:	"Letter, Titlecase",
	Mn:	"Mark, Non-Spacing",
	Mc:	"Mark, Spacing Combining",
	Me:	"Mark, Enclosing",
	Nd:	"Number, Decimal Digit",
	Nl:	"Number, Letter",
	No:	"Number, Other",
	Zs:	"Separator, Space",
	Zl:	"Separator, Line",
	Zp:	"Separator, Paragraph",
	Cc:	"Other, Control",
	Cf:	"Other, Format",
	Cs:	"Other, Surrogate",
	Co:	"Other, Private Use",
	Lm:	"Letter, Modifier",
	Lo:	"Letter, Other",
	Pc:	"Punctuation, Connector",
	Pd:	"Punctuation, Dash",
	Ps:	"Punctuation, Open",
	Pe:	"Punctuation, Close",
	Pi:	"Punctuation, Initial quote",
	Pf:	"Punctuation, Final quote",
	Po:	"Punctuation, Other",
	Sm:	"Symbol, Math",
	Sc:	"Symbol, Currency",
	Sk:	"Symbol, Modifier",
	So:	"Symbol, Other",
}

let RangeNames = ['CJK UNIFIED IDEOGRAPH-', 'CJK COMPATIBILITY IDEOGRAPH-','EGYPTIAN HIEROGLYPH-','TANGUT IDEOGRAPH-',
                  'KHITAN SMALL SCRIPT CHARACTER-','NUSHU CHARACTER-',
				  '<Non Private Use High Surrogate>', '<Private Use High Surrogate>', '<Low Surrogate>', '<Private Use>'];

let FourCornerMarkers = [..."⼇⼇⼇⼇⼀⼀⼀⼀⼁⼁⼁⼁丶丶丶丶十十十十⼲⼲⼲⼲囗囗囗囗⌜⌝⌞⌟⼋⼋⼋⼋⼩⼩⼩⼩"];

let ScriptRegexMap = {};
let CharacterCategoryRegexMap = {};
let TitleCaseMap = {};
let MirrorMap = {};
let CombiningClassMap = {};
let NumericPropertyMap = {};
let BidiCategoryMap = {};
let UnicodeNames = [];
let UnicodeAliases = {};
let UnicodeNamedSequences = {}
let UnihanData = {};
let RangeInfo = [];

(function() {

	for(let line of [ "Common",
	 "Adlam", "Ahom", "Anatolian_Hieroglyphs", "Arabic", "Armenian", "Avestan", "Balinese", "Bamum", "Bassa_Vah", "Batak", "Bengali", "Bhaiksuki", "Bopomofo",
	 "Brahmi", "Braille", "Buginese", "Buhid", "Canadian_Aboriginal", "Carian", "Caucasian_Albanian", "Chakma", "Cham", "Cherokee", "Chorasmian", "Coptic",
	 "Cuneiform", "Cypriot", "Cypro_Minoan", "Cyrillic", "Deseret", "Devanagari", "Dives_Akuru", "Dogra", "Duployan", "Egyptian_Hieroglyphs", "Elbasan", "Elymaic",
	 "Ethiopic", "Georgian", "Glagolitic", "Gothic", "Grantha", "Greek", "Gujarati", "Gunjala_Gondi", "Gurmukhi", "Han", "Hangul", "Hanifi_Rohingya", "Hanunoo",
	 "Hatran", "Hebrew", "Hiragana", "Imperial_Aramaic", "Inherited", "Inscriptional_Pahlavi", "Inscriptional_Parthian", "Javanese", "Kaithi", "Kannada",
	 "Katakana", "Kawi", "Kayah_Li", "Kharoshthi", "Khitan_Small_Script", "Khmer", "Khojki", "Khudawadi", "Lao", "Latin", "Lepcha", "Limbu", "Linear_A",
	 "Linear_B", "Lisu", "Lycian", "Lydian", "Mahajani", "Makasar", "Malayalam", "Mandaic", "Manichaean", "Marchen", "Masaram_Gondi", "Medefaidrin",
	 "Meetei_Mayek", "Mende_Kikakui", "Meroitic_Cursive", "Meroitic_Hieroglyphs", "Miao", "Modi", "Mongolian", "Mro", "Multani", "Myanmar", "Nabataean",
	 "Nag_Mundari", "Nandinagari", "New_Tai_Lue", "Newa", "Nko", "Nushu", "Nyiakeng_Puachue_Hmong", "Ogham", "Ol_Chiki", "Old_Hungarian", "Old_Italic",
	 "Old_North_Arabian", "Old_Permic", "Old_Persian", "Old_Sogdian", "Old_South_Arabian", "Old_Turkic", "Old_Uyghur", "Oriya", "Osage", "Osmanya",
	 "Pahawh_Hmong", "Palmyrene", "Pau_Cin_Hau", "Phags_Pa", "Phoenician", "Psalter_Pahlavi", "Rejang", "Runic", "Samaritan", "Saurashtra", "Sharada",
	 "Shavian", "Siddham", "SignWriting", "Sinhala", "Sogdian", "Sora_Sompeng", "Soyombo", "Sundanese", "Syloti_Nagri", "Syriac", "Tagalog", "Tagbanwa",
	 "Tai_Le", "Tai_Tham", "Tai_Viet", "Takri", "Tamil", "Tangsa", "Tangut", "Telugu", "Thaana", "Thai", "Tibetan", "Tifinagh", "Tirhuta", "Toto", "Ugaritic",
	 "Vai", "Vithkuqi", "Wancho", "Warang_Citi", "Yezidi", "Yi", "Zanabazar_Square",
	 "Unknown"]) {
		ScriptRegexMap[line] = new RegExp("\\p{sc="+line+"}", "u");
	}

	for(let line of ["Beria_Erfe", "Garay", "Gurung_Khema", "Kirat_Rai", "Ol_Onal", "Sunuwar", "Tai_Yo", "Todhri", "Tolong_Siki", "Tulu_Tigalari"]) {
		let re;
		try {
			re = new RegExp("\\p{sc="+line+"}", "u");
		} catch (e) {
			continue;
		}
		ScriptRegexMap[line] = re;
	}

	for(let cc in CharacterCategories) {
		CharacterCategoryRegexMap[cc] = new RegExp("\\p{"+cc+"}", "u");
	}

	let titleCaseSpecials = "Ǆ,ǅ,Ǉ,ǈ,Ǌ,ǋ,Ǳ,ǲ,ʼN,ʼN,ἈΙ,ᾈ,ἉΙ,ᾉ,ἊΙ,ᾊ,ἋΙ,ᾋ,ἌΙ,ᾌ,ἍΙ,ᾍ,ἎΙ,ᾎ,ἏΙ,ᾏ,ἨΙ,ᾘ,ἩΙ,ᾙ,ἪΙ,ᾚ,ἫΙ,ᾛ,ἬΙ,ᾜ,ἭΙ,ᾝ,ἮΙ,ᾞ,ἯΙ,ᾟ,ὨΙ,ᾨ,ὩΙ,ᾩ,ὪΙ,ᾪ,ὫΙ,ᾫ,ὬΙ,ᾬ,ὭΙ,ᾭ,ὮΙ,ᾮ,ὯΙ,ᾯ,ᾺΙ,Ὰͅ,ΑΙ,ᾼ,ΆΙ,Άͅ,Α͂Ι,ᾼ͂,ῊΙ,Ὴͅ,ΗΙ,ῌ,ΉΙ,Ήͅ,Η͂Ι,ῌ͂,ῺΙ,Ὼͅ,ΩΙ,ῼ,ΏΙ,Ώͅ,Ω͂Ι,ῼ͂";
	let tcs = titleCaseSpecials.split(",");

	for(let i=0; i<tcs.length; i+=2) {
		TitleCaseMap[tcs[i]] = tcs[i+1];
	}

	let mirrorPairs= "()<>[]{}«»༺༻༼༽᚛᚜‹›⁅⁆⁽⁾₍₎∈∋∉∌∊∍∕⧵∟⯾∠⦣∡⦛∢⦠∤⫮∼∽≃⋍≅≌≒≓≔≕≤≥≦≧≨≩≪≫≮≯≰≱≲≳≴≵≶≷≸≹≺≻≼≽≾≿⊀⊁⊂⊃⊄⊅⊆⊇⊈⊉⊊⊋⊏⊐⊑⊒⊘⦸⊢⊣⊦⫞⊨⫤⊩⫣⊫⫥⊰⊱⊲⊳⊴⊵⊶⊷⊸⟜⋉⋊⋋⋌⋐⋑⋖⋗⋘⋙⋚⋛⋜⋝⋞⋟⋠⋡⋢⋣⋤⋥⋦⋧⋨⋩⋪⋫⋬⋭⋰⋱⋲⋺⋳⋻⋴⋼⋶⋽⋷⋾⌈⌉⌊⌋〈〉❨❩❪❫❬❭❮❯❰❱❲❳❴❵⟃⟄⟅⟆⟈⟉⟋⟍⟕⟖⟝⟞⟢⟣⟤⟥⟦⟧⟨⟩⟪⟫⟬⟭⟮⟯⦃⦄⦅⦆⦇⦈⦉⦊⦋⦌⦍⦐⦎⦏⦑⦒⦓⦔⦕⦖⦗⦘⦤⦥⦨⦩⦪⦫⦬⦭⦮⦯⧀⧁⧄⧅⧏⧐⧑⧒⧔⧕⧘⧙⧚⧛⧨⧩⧸⧹⧼⧽⨫⨬⨭⨮⨴⨵⨼⨽⩤⩥⩹⩺⩻⩼⩽⩾⩿⪀⪁⪂⪃⪄⪅⪆⪇⪈⪉⪊⪋⪌⪍⪎⪏⪐⪑⪒⪓⪔⪕⪖⪗⪘⪙⪚⪛⪜⪝⪞⪟⪠⪡⪢⪦⪧⪨⪩⪪⪫⪬⪭⪯⪰⪱⪲⪳⪴⪵⪶⪷⪸⪹⪺⪻⪼⪽⪾⪿⫀⫁⫂⫃⫄⫅⫆⫇⫈⫉⫊⫋⫌⫍⫎⫏⫐⫑⫒⫓⫔⫕⫖⫬⫭⫷⫸⫹⫺⸂⸃⸄⸅⸉⸊⸌⸍⸜⸝⸠⸡⸢⸣⸤⸥⸦⸧⸨⸩⹕⹖⹗⹘⹙⹚⹛⹜〈〉《》「」『』【】〔〕〖〗〘〙〚〛﹙﹚﹛﹜﹝﹞﹤﹥（）＜＞［］｛｝｟｠｢｣";
	let mp = [...mirrorPairs];
	for(let i=0; i < mp.length; i+= 2) {
		MirrorMap[mp[i]] = mp[i+1];
		MirrorMap[mp[i+1]] = mp[i];
	}

	let combiningClasses = "̴̵̶̷̸᳔᳢᳣᳤᳥᳦᳧᳨⃒⃓⃘⃙⃚⃥⃦⃪⃫𐨹𖫰𖫱𖫲𖫳𖫴𛲞𝅧𝅨𝅩=1,𖿰𖿱=6,़়਼઼଼఼಼့᬴᯦᰷꦳𑂺𑅳𑇊𑈶𑋩𑌻𑌼𑑆𑓃𑗀𑚷𑠺𑥃𑵂𞥊=7,゙゚=8,्্੍્୍்్್഻഼്්ฺ຺྄္်᜔᜕᜴្᩠᭄᮪᮫᯲᯳⵿꠆꠬꣄꥓꧀꫶꯭𐨿𑁆𑁰𑁿𑂹𑄳𑄴𑇀𑈵𑋪𑍍𑑂𑓂𑖿𑘿𑚶𑜫𑠹𑤽𑤾𑧠𑨴𑩇𑪙𑰿𑵄𑵅𑶗𑽁𑽂=9,ְ=10,ֱ=11,ֲ=12,ֳ=13,ִ=14,ֵ=15,ֶ=16,ַ=17,ָׇ=18,ֹֺ=19,ֻ=20,ּ=21,ֽ=22,ֿ=23,ׁ=24,ׂ=25,ﬞ=26,ًࣰ=27,ٌࣱ=28,ٍࣲ=29,ؘَ=30,ؙُ=31,ؚِ=32,ّ=33,ْ=34,ٰ=35,ܑ=36,ౕ=84,ౖ=91,ุู=103,่้๊๋=107,ຸູ=118,່້໊໋=122,ཱ=129,ིེཻོཽྀ=130,ུ=132,̡̢̧̨᷐=202,᷎=214,̛༹𝅥𝅦𝅮𝅯𝅰𝅱𝅲=216,᷺〪=218,̖̗̘̙̜̝̞̟̠̣̤̥̦̩̪̫̬̭̮̯̰̱̲̳̹̺̻̼͇͈͉͍͎͓͔͕͖͙͚֑֖֛֢֣֤֥֦֧֪ׅٕٖٜٟۣ۪ۭܱܴܷܸܹܻܼܾ݂݄݆݈߲߽࡙࡚࡛࢙࢚࢛࣏࣐࣑࣒࣓ࣣࣦࣩ࣭࣮࣯ࣶࣹࣺ॒༘༙༵༷࿆ႍ᤻ᨘ᩿᪵᪶᪷᪸᪹᪺᪽ᪿᫀ᫃᫄᫊᭬᳕᳖᳗᳘᳙᳜᳝᳞᳟᳭᷂᷊᷏᷹᷽᷿⃨⃬⃭⃮⃯꤫꤬꤭ꪴ︧︨︩︪︫︬︭𐇽𐋠𐨍𐨺𐫦𐻽𐻾𐻿𐽆𐽇𐽋𐽍𐽎𐽏𐽐𐾃𐾅𝅻𝅼𝅽𝅾𝅿𝆀𝆁𝆂𝆊𝆋𞓮𞣐𞣑𞣒𞣓𞣔𞣕𞣖=220,֚֭᤹〭=222,〮〯=224,𝅭=226,֮ᢩ᷷᷸〫=228,̀́̂̃̄̅̆̇̈̉̊̋̌̍̎̏̐̑̒̓̔̽̾̿̀́͂̓̈́͆͊͋͌͐͑͒͗͛ͣͤͥͦͧͨͩͪͫͬͭͮͯ҃҄҅҆҇֒֓֔֕֗֘֙֜֝֞֟֠֡֨֩֫֬֯ׄؐؑؒؓؔؕؖؗٓٔٗ٘ٙٚٛٝٞۖۗۘۙۚۛۜ۟۠ۡۢۤۧۨ۫۬ܰܲܳܵܶܺܽܿ݀݁݃݅݇݉݊߫߬߭߮߯߰߱߳ࠖࠗ࠘࠙ࠛࠜࠝࠞࠟࠠࠡࠢࠣࠥࠦࠧࠩࠪࠫࠬ࠭࢘࢜࢝࢞࢟࣊࣋࣌࣍࣎ࣔࣕࣖࣗࣘࣙࣚࣛࣜࣝࣞࣟ࣠࣡ࣤࣥࣧࣨ࣪࣫࣬ࣳࣴࣵࣷࣸࣻࣼࣽࣾࣿ॑॓॔৾ྂྃ྆྇፝፞፟៝᤺ᨗ᩵᩶᩷᩸᩹᩺᩻᩼᪰᪱᪲᪳᪴᪻᪼᫁᫂᫅᫆᫇᫈᫉᫋ᫌᫍᫎ᭫᭭᭮᭯᭰᭱᭲᭳᳐᳑᳒᳚᳛᳠᳴᳸᳹᷀᷁᷃᷄᷅᷆᷇᷈᷉᷋᷌᷑᷒ᷓᷔᷕᷖᷗᷘᷙᷚᷛᷜᷝᷞᷟᷠᷡᷢᷣᷤᷥᷦᷧᷨᷩᷪᷫᷬᷭᷮᷯᷰᷱᷲᷳᷴ᷵᷻᷾⃐⃑⃔⃕⃖⃗⃛⃜⃡⃧⃩⃰⳯⳰⳱ⷠⷡⷢⷣⷤⷥⷦⷧⷨⷩⷪⷫⷬⷭⷮⷯⷰⷱⷲⷳⷴⷵⷶⷷⷸⷹⷺⷻⷼⷽⷾⷿ꙯ꙴꙵꙶꙷꙸꙹꙺꙻ꙼꙽ꚞꚟ꛰꛱꣠꣡꣢꣣꣤꣥꣦꣧꣨꣩꣪꣫꣬꣭꣮꣯꣰꣱ꪰꪲꪳꪷꪸꪾ꪿꫁︠︡︢︣︤︥︦︮︯𐍶𐍷𐍸𐍹𐍺𐨏𐨸𐫥𐴤𐴥𐴦𐴧𐺫𐺬𐽈𐽉𐽊𐽌𐾂𐾄𑄀𑄁𑄂𑍦𑍧𑍨𑍩𑍪𑍫𑍬𑍰𑍱𑍲𑍳𑍴𑑞𖬰𖬱𖬲𖬳𖬴𖬵𖬶𝆅𝆆𝆇𝆈𝆉𝆪𝆫𝆬𝆭𝉂𝉃𝉄𞀀𞀁𞀂𞀃𞀄𞀅𞀆𞀈𞀉𞀊𞀋𞀌𞀍𞀎𞀏𞀐𞀑𞀒𞀓𞀔𞀕𞀖𞀗𞀘𞀛𞀜𞀝𞀞𞀟𞀠𞀡𞀣𞀤𞀦𞀧𞀨𞀩𞀪𞂏𞄰𞄱𞄲𞄳𞄴𞄵𞄶𞊮𞋬𞋭𞋮𞋯𞓯𞥄𞥅𞥆𞥇𞥈𞥉=230,̕̚͘᷶〬𞓬𞓭=232,͜͟͢᷼=233,͝͞͠͡᷍=234,ͅ=240".split(",");
	for(let cc of combiningClasses) {
		let pair = cc.split("=");
		let val = parseInt(pair[1]);
		for(let ch of pair[0]) {
			CombiningClassMap[ch] = val;
		}
	}

	let decimalDigits = "0٠۰߀०০੦૦୦௦౦೦൦෦๐໐༠၀႐០᠐᥆᧐᪀᪐᭐᮰᱀᱐꘠꣐꤀꧐꧰꩐꯰０𐒠𐴰𑁦𑃰𑄶𑇐𑋰𑑐𑓐𑙐𑛀𑜰𑣠𑥐𑱐𑵐𑶠𑽐𖩠𖫀𖭐𝟎𝟘𝟢𝟬𝟶𞅀𞋰𞓰𞥐🯰,1١۱߁१১੧૧୧௧౧೧൧෧๑໑༡၁႑១᠑᥇᧑᪁᪑᭑᮱᱁᱑꘡꣑꤁꧑꧱꩑꯱１𐒡𐴱𑁧𑃱𑄷𑇑𑋱𑑑𑓑𑙑𑛁𑜱𑣡𑥑𑱑𑵑𑶡𑽑𖩡𖫁𖭑𝟏𝟙𝟣𝟭𝟷𞅁𞋱𞓱𞥑🯱,2٢۲߂२২੨૨୨௨౨೨൨෨๒໒༢၂႒២᠒᥈᧒᪂᪒᭒᮲᱂᱒꘢꣒꤂꧒꧲꩒꯲２𐒢𐴲𑁨𑃲𑄸𑇒𑋲𑑒𑓒𑙒𑛂𑜲𑣢𑥒𑱒𑵒𑶢𑽒𖩢𖫂𖭒𝟐𝟚𝟤𝟮𝟸𞅂𞋲𞓲𞥒🯲,3٣۳߃३৩੩૩୩௩౩೩൩෩๓໓༣၃႓៣᠓᥉᧓᪃᪓᭓᮳᱃᱓꘣꣓꤃꧓꧳꩓꯳３𐒣𐴳𑁩𑃳𑄹𑇓𑋳𑑓𑓓𑙓𑛃𑜳𑣣𑥓𑱓𑵓𑶣𑽓𖩣𖫃𖭓𝟑𝟛𝟥𝟯𝟹𞅃𞋳𞓳𞥓🯳,4٤۴߄४৪੪૪୪௪౪೪൪෪๔໔༤၄႔៤᠔᥊᧔᪄᪔᭔᮴᱄᱔꘤꣔꤄꧔꧴꩔꯴４𐒤𐴴𑁪𑃴𑄺𑇔𑋴𑑔𑓔𑙔𑛄𑜴𑣤𑥔𑱔𑵔𑶤𑽔𖩤𖫄𖭔𝟒𝟜𝟦𝟰𝟺𞅄𞋴𞓴𞥔🯴,5٥۵߅५৫੫૫୫௫౫೫൫෫๕໕༥၅႕៥᠕᥋᧕᪅᪕᭕᮵᱅᱕꘥꣕꤅꧕꧵꩕꯵５𐒥𐴵𑁫𑃵𑄻𑇕𑋵𑑕𑓕𑙕𑛅𑜵𑣥𑥕𑱕𑵕𑶥𑽕𖩥𖫅𖭕𝟓𝟝𝟧𝟱𝟻𞅅𞋵𞓵𞥕🯵,6٦۶߆६৬੬૬୬௬౬೬൬෬๖໖༦၆႖៦᠖᥌᧖᪆᪖᭖᮶᱆᱖꘦꣖꤆꧖꧶꩖꯶６𐒦𐴶𑁬𑃶𑄼𑇖𑋶𑑖𑓖𑙖𑛆𑜶𑣦𑥖𑱖𑵖𑶦𑽖𖩦𖫆𖭖𝟔𝟞𝟨𝟲𝟼𞅆𞋶𞓶𞥖🯶,7٧۷߇७৭੭૭୭௭౭೭൭෭๗໗༧၇႗៧᠗᥍᧗᪇᪗᭗᮷᱇᱗꘧꣗꤇꧗꧷꩗꯷７𐒧𐴷𑁭𑃷𑄽𑇗𑋷𑑗𑓗𑙗𑛇𑜷𑣧𑥗𑱗𑵗𑶧𑽗𖩧𖫇𖭗𝟕𝟟𝟩𝟳𝟽𞅇𞋷𞓷𞥗🯷,8٨۸߈८৮੮૮୮௮౮೮൮෮๘໘༨၈႘៨᠘᥎᧘᪈᪘᭘᮸᱈᱘꘨꣘꤈꧘꧸꩘꯸８𐒨𐴸𑁮𑃸𑄾𑇘𑋸𑑘𑓘𑙘𑛈𑜸𑣨𑥘𑱘𑵘𑶨𑽘𖩨𖫈𖭘𝟖𝟠𝟪𝟴𝟾𞅈𞋸𞓸𞥘🯸,9٩۹߉९৯੯૯୯௯౯೯൯෯๙໙༩၉႙៩᠙᥏᧙᪉᪙᭙᮹᱉᱙꘩꣙꤉꧙꧹꩙꯹９𐒩𐴹𑁯𑃹𑄿𑇙𑋹𑑙𑓙𑙙𑛉𑜹𑣩𑥙𑱙𑵙𑶩𑽙𖩩𖫉𖭙𝟗𝟡𝟫𝟵𝟿𞅉𞋹𞓹𞥙🯹".split(",");
	let digits = "⁰₀⓪⓿🄀🄁,¹፩᧚₁①⑴⒈⓵❶➀➊𐩀𐹠𑁒🄂,²፪₂②⑵⒉⓶❷➁➋𐩁𐹡𑁓🄃,³፫₃③⑶⒊⓷❸➂➌𐩂𐹢𑁔🄄,፬⁴₄④⑷⒋⓸❹➃➍𐩃𐹣𑁕🄅,፭⁵₅⑤⑸⒌⓹❺➄➎𐹤𑁖🄆,፮⁶₆⑥⑹⒍⓺❻➅➏𐹥𑁗🄇,፯⁷₇⑦⑺⒎⓻❼➆➐𐹦𑁘🄈,፰⁸₈⑧⑻⒏⓼❽➇➑𐹧𑁙🄉,፱⁹₉⑨⑼⒐⓽❾➈➒𐹨𑁚🄊".split(",");
	for(let i =0; i<10; i++) {
		for(let ch of decimalDigits[i]) {
			NumericPropertyMap[ch] = "De=" + i;
		}
		for(let ch of digits[i]) {
			NumericPropertyMap[ch] = "Di=" + i;
		}
	}
	let numbers = "౸៰↉〇ꛯ零𐆊𖺀𝋀𝋠🄋🄌=0,౹౼៱⅟Ⅰⅰ〡㆒㈠㊀ꛦ𐄇𐅂𐅘𐅙𐅚𐋡𐌠𐏑𐡘𐡹𐢧𐣻𐤖𐧀𐩽𐪝𐫫𐭘𐭸𐮩𐳺𐼝𐽑𐿅𑇡𑱚𒐕𒐞𒐬𒐴𒑏𒑘𖺁𖺔𝋁𝋡𝍠𝍲𝍷𞣇𞱱𞲣𞲱𞴁=1,౺౽៲Ⅱⅱ〢㆓㈡㊁ꛧ兩𐄈𐅛𐅜𐅝𐅞𐋢𐏒𐡙𐡺𐢨𐤚𐧁𐭙𐭹𐮪𐼞𐿆𑇢𑱛𒐀𒐖𒐟𒐣𒐭𒐵𒑊𒑐𒑖𒑙𖺂𖺕𝋂𝋢𝍡𝍳𞣈𞱲𞲤𞲲𞴂𞴯=2,౻౾៳Ⅲⅲ〣㆔㈢㊂ꛨ參𐄉𐋣𐡚𐡻𐢩𐤛𐧂𐭚𐭺𐮫𐼟𐿇𑇣𑱜𒐁𒐈𒐗𒐠𒐤𒐥𒐮𒐯𒐶𒐷𒐺𒐻𒑋𒑑𒑗𖺃𖺖𝋃𝋣𝍢𝍴𞣉𞱳𞲥𞴃𞴰=3,៴Ⅳⅳ〤㆕㈣㊃ꛩ𐄊𐋤𐡼𐢪𐢫𐧃𐭛𐭻𐮬𐼠𐿈𑇤𑱝𒐂𒐉𒐏𒐘𒐡𒐦𒐰𒐸𒐼𒐽𒐾𒐿𒑌𒑒𒑓𒑩𖺄𝋄𝋤𝍣𝍵𞣊𞱴𞲦𞴄𞴱=4,៵Ⅴⅴ〥㈤㊄ꛪ𐄋𐅃𐅈𐅏𐅟𐅳𐋥𐌡𐡽𐢬𐣼𐧄𐫬𐳻𐼡𑇥𑱞𒐃𒐊𒐐𒐙𒐢𒐧𒐱𒐹𒑍𒑔𒑕𒑪𖺅𝋅𝋥𝍤𝍶𝍸𞣋𞱵𞲧𞴅𞴲=5,៶Ⅵⅵↅ〦㈥㊅ꛫ六陸𐄌𐋦𐧅𑇦𑱟𒐄𒐋𒐑𒐚𒐨𒑀𒑎𒑫𖺆𝋆𝋦𝍥𞣌𞱶𞲨𞴆𞴳=6,៷Ⅶⅶ〧㈦㊆ꛬ𐄍𐋧𐧆𑇧𑱠𒐅𒐌𒐒𒐛𒐩𒑁𒑂𒑃𒑬𖺇𝋇𝋧𝍦𞣍𞱷𞲩𞴇𞴴=7,៸Ⅷⅷ〨㈧㊇ꛭ𐄎𐋨𐧇𑇨𑱡𒐆𒐍𒐓𒐜𒐪𒑄𒑅𒑭𖺈𝋈𝋨𝍧𞣎𞱸𞲪𞴈𞴵=8,៹Ⅸⅸ〩㈨㊈ꛮ𐄏𐋩𐧈𑇩𑱢𒐇𒐎𒐔𒐝𒐫𒑆𒑇𒑈𒑉𒑮𖺉𝋉𝋩𝍨𞣏𞱹𞲫𞴉𞴶廾=9,௰൰፲Ⅹⅹ⑩⑽⒑⓾❿➉➓〸㈩㉈㊉拾什𐄐𐅉𐅐𐅗𐅠𐅡𐅢𐅣𐅤𐋪𐌢𐏓𐡛𐡾𐢭𐣽𐤗𐧉𐩄𐪞𐫭𐭜𐭼𐮭𐳼𐹩𐼢𐽒𐿉𑁛𑇪𑜺𑣪𑱣𖭛𖺊𝋊𝋪𝍩𞱺𞴊𞴷=10,Ⅺⅺ⑪⑾⒒⓫𖺋𝋋𝋫=11,Ⅻⅻ⑫⑿⒓⓬𖺌𝋌𝋬=12,⑬⒀⒔⓭𖺍𝋍𝋭=13,⑭⒁⒕⓮𖺎𝋎𝋮=14,⑮⒂⒖⓯𖺏𝋏𝋯=15,৹⑯⒃⒗⓰𖺐𝋐𝋰=16,ᛮ⑰⒄⒘⓱𖺑𝋑𝋱=17,ᛯ⑱⒅⒙⓲𖺒𝋒𝋲=18,ᛰ⑲⒆⒚⓳𖺓𝋓𝋳=19,፳⑳⒇⒛⓴〹㉉𐄑𐋫𐏔𐡜𐡿𐢮𐣾𐤘𐧊𐩅𐪟𐫮𐭝𐭽𐮮𐹪𐼣𐽓𐿊𑁜𑇫𑜻𑣫𑱤𝍪𞱻𞴋=20,㉑=21,㉒=22,㉓=23,㉔=24,㉕=25,㉖=26,㉗=27,㉘=28,㉙=29,፴〺㉊㉚𐄒𐅥𐋬𐧋𐹫𐼤𑁝𑇬𑣬𑱥𝍫𞱼𞴌=30,㉛=31,㉜=32,㉝=33,㉞=34,㉟=35,㊱=36,㊲=37,㊳=38,㊴=39,፵㉋㊵𐄓𐋭𐧌𐹬𑁞𑇭𑣭𑱦𒑧𝍬𞱽𞴍=40,㊶=41,㊷=42,㊸=43,㊹=44,㊺=45,㊻=46,㊼=47,㊽=48,㊾=49,፶Ⅼⅼↆ㉌㊿𐄔𐅄𐅊𐅑𐅦𐅧𐅨𐅩𐅴𐋮𐌣𐧍𐩾𐳽𐹭𑁟𑇮𑣮𑱧𒑨𝍭𞱾𞴎=50,፷㉍𐄕𐋯𐧎𐹮𑁠𑇯𑣯𑱨𝍮𞱿𞴏=60,፸㉎𐄖𐋰𐧏𐹯𑁡𑇰𑣰𑱩𝍯𞲀𞴐=70,፹㉏𐄗𐋱𐹰𑁢𑇱𑣱𑱪𝍰𞲁𞴑=80,፺𐄘𐋲𐍁𐹱𑁣𑇲𑣲𑱫𝍱𞲂𞴒=90,௱൱፻Ⅽⅽ𐄙𐅋𐅒𐅪𐋳𐏕𐡝𐢯𐣿𐤙𐧒𐩆𐫯𐭞𐭾𐮯𐳾𐹲𐼥𐽔𐿋𑁤𑇳𑱬𖭜𞲃𞴓=100,𐄚𐋴𐧓𐹳𞲄𞴔=200,𐄛𐅫𐋵𐧔𐹴𞲅𞴕=300,𐄜𐋶𐧕𐹵𞲆𞴖𞴸=400,Ⅾⅾ𐄝𐅅𐅌𐅓𐅬𐅭𐅮𐅯𐅰𐋷𐧖𐹶𞲇𞴗=500,𐄞𐋸𐧗𐹷𞲈𞴘𞴹=600,𐄟𐋹𐧘𐹸𞲉𞴙=700,𐄠𐋺𐧙𐹹𞲊𞴚=800,𐄡𐋻𐍊𐧚𐹺𞲋𞴛=900,௲൲Ⅿⅿↀ𐄢𐅍𐅔𐅱𐡞𐧛𐩇𐭟𐭿𐳿𑁥𑇴𞲌𞴜=1000,𐄣𐧜𞲍𞴝𞴺=2000,𐄤𐧝𞲎𞴞=3000,𐄥𐧞𞲏𞴟=4000,ↁ𐄦𐅆𐅎𐅲𐧟𞲐𞴠=5000,𐄧𐧠𞲑𞴡=6000,𐄨𐧡𞲒𞴢=7000,𐄩𐧢𞲓𞴣=8000,𐄪𐧣𞲔𞴤=9000,፼ↂ𐄫𐅕𐡟𐧤𖭝𞲕𞲳𞴥𞴻=10000,𐄬𐧥𞲖𞴦=20000,𐄭𐧦𞲗𞴧=30000,𐄮𐧧𞲘𞴨=40000,ↇ𐄯𐅇𐅖𐧨𞲙𞴩=50000,𐄰𐧩𞲚𞴪=60000,𐄱𐧪𞲛𞴫=70000,𐄲𐧫𞲜𞴬=80000,𐄳𐧬𞲝𞴭=90000,ↈ𐧭𞲞𞲠𞲴=100000,𐧮𞲟=200000,𒐲=216000,𐧯=300000,𐧰=400000,𒐳=432000,𐧱=500000,𐧲=600000,𐧳=700000,𐧴=800000,𐧵=900000,𖭞=1000000,𞲡=10000000,𞲢=20000000,𖭟=100000000,¼৷୲൳꠰𐅀𐆋𐹼𑿐𒑠𒑢𒑣𞲭=1/4,½୳൴༪⳽꠱𐅁𐅵𐅶𐦽𐩈𐹻𐼦𑿑𑿒𒑤𞲮𞴼=1/2,¾৸୴൵꠲𐅸𑿓𞲯=3/4,৴୵൶꠳𑿉𑿊=1/16,৵୶൷⅛꠴𑿌𒑟=1/8,৶୷൸꠵𑿎=3/16,൘𑿁=1/160,൙𑿄=1/40,൚𑿆=3/80,൛𑿈=1/20,൜⅒𑿋=1/10,൝𑿍=3/20,൞⅕𑿏=1/5,༫=3/2,༬=5/2,༭=7/2,༮=9/2,༯=11/2,༰=13/2,༱=15/2,༲=17/2,༳=-1/2,⅐=1/7,⅑=1/9,⅓𐹽𒑚𒑝𒑥=1/3,⅔𐅷𐹾𒑛𒑞𒑦=2/3,⅖=2/5,⅗=3/5,⅘=4/5,⅙𒑡𞴽=1/6,⅚𒑜=5/6,⅜=3/8,⅝=5/8,⅞=7/8,𐦼=11/12,𐧶=1/12,𐧷=2/12,𐧸=3/12,𐧹=4/12,𐧺=5/12,𐧻=6/12,𐧼=7/12,𐧽=8/12,𐧾=9/12,𐧿=10/12,𑿀𑿔=1/320,𑿂=1/80,𑿃=1/64,𑿅=1/32,𑿇=3/64,𖭠=10000000000,𖭡=1000000000000".split(",");
	for(let nn of numbers) {
		let pair = nn.split("=");
		for(let ch of pair[0]) {
			NumericPropertyMap[ch] = "Nu="+pair[1];
		}
	}
	let bidispecial = "LRE=202a,RLE=202b,PDF=202c,LRO=202d,RLO=202e,LRI=2066,RLI=2067,FSI=2068,PDI=2069,BN=0,B=0a,B=0d,CS=2c".split(","); // as hex to avoid LTR-exploiting ourselves
	for(let bs of bidispecial) {
		let pair = bs.split("=");
		BidiCategoryMap[String.fromCodePoint(parseInt(pair[1],16))] = pair[0];
	}

	let bididata =  "BN=\x01\b\x0E\x1B\x7F\x84\x86\x9F­­᠎᠎​‍⁠⁤⁪⁯﻿﻿\u{1bca0}\u{1bca3}\u{1d173}\u{1d17a}\u{e0001}\u{e0001}\u{e0020}\u{e007f},B=\x1C\x1E\x85\x85\u2029\u2029,S=\t\t\v\v\x1F\x1F,WS=\f\f  \u{1680}\u{1680}\u{2000}\u{200a}\u{2028}\u{2028}\u{205f}\u{205f}\u{3000}\u{3000},ON=!\"&*;@[`{~¡¡¦©«¬®¯´´¶¸»¿××÷÷ʹʺ˂ˏ˒˟˥˭˯˿ʹ͵;;΄΅··϶϶֊֊֍֎؆؇؎؏۞۞۩۩߶߹௳௸௺௺౸౾༺༽᎐᎙᐀᐀᚛᚜៰៹᠀᠊᥀᥀᥄᥅᧞᧿᾽᾽᾿῁῍῏῝῟῭`´῾‐‧‵⁃⁅⁞⁼⁾₌₎℀℁℃℆℈℉℔℔№℘℞℣℥℥℧℧℩℩℺℻⅀⅄⅊⅍⅐⅟↉↋←∑∔⌵⍻⎔⎖␦⑀⑊①⒇⓪⚫⚭⟿⤀⭳⭶⮕⮗⯿⳥⳪⳹⳿⸀⹝⺀⺙⺛⻳⼀⿕⿰⿻、〄〈〠〰〰〶〷〽〿゛゜゠゠・・㇀㇣㈝㈞㉐㉟㉼㉾㊱㊿㋌㋏㍷㍺㏞㏟㏿㏿䷀䷿꒐꓆꘍꘏꙳꙳꙾ꙿ꜀꜡ꞈꞈ꠨꠫꡴꡷꭪꭫﴾﵏﷏﷏﷽﷿︐︙︰﹏﹑﹑﹔﹔﹖﹞﹠﹡﹤﹦﹨﹨﹫﹫！＂＆＊；＠［｀｛･￢￤￨￮￹�𐄁𐄁𐅀𐆌𐆐𐆜𐆠𐆠𐤟𐤟𐬹𐬿𑁒𑁥𑙠𑙬𑿕𑿜𑿡𑿱𖿢𖿢𝇩𝇪𝈀𝉁𝉅𝉅𝌀𝍖𝛛𝛛𝜕𝜕𝝏𝝏𝞉𝞉𝟃𝟃𞻰𞻱🀀🀫🀰🂓🂠🂮🂱🂿🃁🃏🃑🃵🄋🄏🄯🄯🅪🅯🆭🆭🉠🉥🌀🛗🛜🛬🛰🛼🜀🝶🝻🟙🟠🟫🟰🟰🠀🠋🠐🡇🡐🡙🡠🢇🢐🢭🢰🢱🤀🩓🩠🩭🩰🩼🪀🪈🪐🪽🪿🫅🫎🫛🫠🫨🫰🫸🬀🮒🮔🯊,ET=#%¢¥°±֏֏؉؊٪٪৲৳৻৻૱૱௹௹฿฿៛៛‰‴₠⃀℮℮∓∓꠸꠹﹟﹟﹩﹪＃％￠￡￥￦𑿝𑿠𞋿𞋿,ES=++--⁺⁻₊₋−−﬩﬩﹢﹣＋＋－－,CS=./::  ،،  ⁄⁄﹐﹐﹒﹒﹕﹕，，．／：：,EN=09²³¹¹۰۹⁰⁰⁴⁹₀₉⒈⒛０９𐋡𐋻𝟎𝟿🄀🄊🯰🯹,NSM=̀ͯ҃҉ׇׇֽֿֿׁׂًؚٰٰܑܑ֑ׅٟ۪ۭׄؐۖۜ۟ۤۧۨܰ݊ަް߽߽࡙࡛ࣣ߫߳ࠖ࠙ࠛࠣࠥࠧࠩ࠭࢘࢟࣊࣡ंऺऺ़़ुै््॑ॗॢॣঁঁ়়ুৄ্্ৢৣ৾৾ਁਂ਼਼ੁੂੇੈੋ੍ੑੑੰੱੵੵઁં઼઼ુૅેૈ્્ૢૣૺ૿ଁଁ଼଼ିିୁୄ୍୍୕ୖୢୣஂஂீீ்்ఀఀఄఄ఼఼ాీెైొ్ౕౖౢౣಁಁ಼಼ೌ್ೢೣഀഁ഻഼ുൄ്്ൢൣඁඁ්්ිුූූััิฺ็๎ັັິຼ່໎ཱ༹༹༘༙༵༵༷༷ཾ྄ྀ྆྇ྍྗྙྼ࿆࿆ိူဲ့္်ွှၘၙၞၠၱၴႂႂႅႆႍႍႝႝ፝፟ᜒ᜔ᜲᜳᝒᝓᝲᝳ឴឵ិួំំ៉៓៝៝᠋᠍᠏᠏ᢅᢆᢩᢩᤠᤢᤧᤨᤲᤲ᤻ᨘ᤹ᨗᨛᨛᩖᩖᩘᩞ᩠᩠ᩢᩢᩥᩬᩳ᩿᩿᩼᪰ᫎᬀᬃ᬴᬴ᬶᬺᬼᬼᭂᭂ᭫᭳ᮀᮁᮢᮥᮨᮩ᮫ᮭ᯦᯦ᯨᯩᯭᯭᯯᯱᰬᰳᰶ᳔᳢᳨᰷゙゚⵿⵿〪᳭᳭᷿〭᳐᳒᳠᳴᳴᳸᳹᷀⃐⃰⳯⳱ⷠⷿ꙯꙲ꙴ꙽ꚞꚟ꛰꛱ꠂꠂ꠆꠆ꠋꠋꠥꠦ꠬꠬꣄ꣅ꣠꣱ꣿꣿꤦ꤭ꥇꥑꦀꦂ꦳꦳ꦶꦹꦼꦽꧥꧥꨩꨮꨱꨲꨵꨶꩃꩃꩌꩌꩼꩼꪴꪰꪰꪲꪷꪸꪾ꪿꫁꫁ꫬꫭ꫶꫶ꯥꯥꯨꯨ꯭꯭ﬞﬞ︀️𐇽𐇽𐋠𐋠︠︯𐍶𐍺𐨁𐨃𐨅𐨆𐨌𐨿𐨿𐨺𐫦𐻽𐻿𐽆𐽐𐾅𐨏𐨸𐫥𐴤𐴧𐺫𐺬𐾂𑀁𑀁𑀸𑁆𑁰𑁰𑁳𑁴𑁿𑂁𑂳𑂶𑂺𑂹𑃂𑃂𑄀𑄂𑄧𑄫𑄭𑅳𑅳𑄴𑆀𑆁𑆶𑆾𑇉𑇌𑇏𑇏𑈯𑈱𑈴𑈴𑈶𑈷𑈾𑈾𑉁𑉁𑋟𑋟𑋣𑋪𑌀𑌁𑌻𑌼𑍀𑍀𑍦𑍬𑍰𑍴𑐸𑐿𑑂𑑄𑑆𑑆𑑞𑑞𑒳𑒸𑒺𑒺𑒿𑓀𑓃𑓂𑖲𑖵𑖼𑖽𑗀𑖿𑗜𑗝𑘳𑘺𑘽𑘽𑘿𑙀𑚫𑚫𑚭𑚭𑚰𑚵𑚷𑚷𑜝𑜟𑜢𑜥𑜧𑜫𑠯𑠷𑠺𑠹𑤻𑤼𑥃𑥃𑤾𑤾𑧔𑧗𑧚𑧛𑧠𑧠𑨁𑨆𑨉𑨊𑨳𑨸𑨻𑨾𑩇𑩇𑩑𑩖𑩙𑩛𑪊𑪖𑪘𑪙𑰰𑰶𑰸𑰽𑲒𑲧𑲪𑲰𑲲𑲳𑲵𑲶𑴱𑴶𑴺𑴺𑴼𑴽𑴿𑵅𑵇𑵇𑶐𑶑𑶕𑶕𑶗𑶗𑻳𑻴𑼀𑼁𑼶𑼺𑽀𑽀𑽂𑽂𓑀𓑀𓑇𓑕𖫰𖫴𖬰𖬶𖽏𖽏𖾏𖾒𖿤𖿤𛲝𛲞𜼀𜼭𜼰𜽆𝅧𝅩𝅻𝆂𝆋𝆅𝆪𝆭𝉂𝉄𝨀𝨶𝨻𝩬𝩵𝩵𝪄𝪄𝪛𝪟𝪡𝪯𞥊𞣐𞣖𞀀𞀆𞀈𞀘𞀛𞀡𞀣𞀤𞀦𞀪𞂏𞂏𞄰𞄶𞊮𞊮𞋬𞋯𞓯𞥄𞓬󠄀󠇯,R=־־׀׀׃׃׆׆אתׯ״߀ߪߴߵߺߺ߾ࠕࠚࠚࠤࠤࠨࠨ࠰࠾ࡀࡘ࡞࡞‏‏יִיִײַﬨשׁזּטּלּמּמּנּסּףּפּצּﭏ𐠀𐠅𐠈𐠈𐠊𐠵𐠷𐠸𐠼𐠼𐠿𐡕𐡗𐢞𐢧𐢯𐣠𐣲𐣴𐣵𐣻𐤛𐤠𐤹𐤿𐤿𐦀𐦷𐦼𐧏𐧒𐨀𐨐𐨓𐨕𐨗𐨙𐨵𐩀𐩈𐩐𐩘𐩠𐪟𐫀𐫤𐫫𐫶𐬀𐬵𐭀𐭕𐭘𐭲𐭸𐮑𐮙𐮜𐮩𐮯𐰀𐱈𐲀𐲲𐳀𐳲𐳺𐳿𐺀𐺩𐺭𐺭𐺰𐺱𐼀𐼧𐽰𐾁𐾆𐾉𐾰𐿋𐿠𐿶𞠀𞣄𞣇𞣏𞤀𞥃𞥋𞥋𞥐𞥙𞥞𞥟,AN=؀؅٠٩٫٬۝۝࢐࢑࣢࣢𐴰𐴹𐹠𐹾,AL=؈؈؋؋؍؍؛ي٭ٯٱەۥۦۮۯۺ܍܏ܐܒܯݍޥޱޱࡠࡪࡰࢎࢠࣉﭐ﯂ﯓﴽﵐﶏﶒﷇﷰ﷼ﹰﹴﹶﻼ𐴀𐴣𐼰𐽅𐽑𐽙𞱱𞲴𞴁𞴽𞸀𞸃𞸅𞸟𞸡𞸢𞸤𞸤𞸧𞸧𞸩𞸲𞸴𞸷𞸹𞸹𞸻𞸻𞹂𞹂𞹇𞹇𞹉𞹉𞹋𞹋𞹍𞹏𞹑𞹒𞹔𞹔𞹗𞹗𞹙𞹙𞹛𞹛𞹝𞹝𞹟𞹟𞹡𞹢𞹤𞹤𞹧𞹪𞹬𞹲𞹴𞹷𞹹𞹼𞹾𞹾𞺀𞺉𞺋𞺛𞺡𞺣𞺥𞺩𞺫𞺻".split(",");
	for(let bd of bididata) {
		let pair = bd.split("=");
		let ranges = [...pair[1]];
		for(let i=0; i<ranges.length; i+=2) {
			for(let cp = ranges[i].codePointAt(0); cp <= ranges[i+1].codePointAt(0); cp++) {
				BidiCategoryMap[String.fromCodePoint(cp)] = pair[0];
			}
		}
	}

	RangeInfo[0x03] = [0x3400, 0x4DBF, 0];
	RangeInfo[0x04] = [0x3400, 0x4DBF, 0, 0x4E00, 0x9FFF, 0];
	RangeInfo[0x05] = RangeInfo[0x06] = RangeInfo[0x07] = RangeInfo[0x08] = RangeInfo[0x09] = [0x4E00, 0x9FFF, 0];
	RangeInfo[0x0D] = [0xD800, 0xDB7F, 6, 0xDB80, 0xDBFF, 7, 0xDC00, 0xDFFF, 8];
	RangeInfo[0x0E] = [0xE000, 0xF8FF, 9]
	RangeInfo[0x0F] = [0xE000, 0xF8FF, 9, 0xF900, 0xFA6D, 1, 0xFA70, 0xFAD9, 1];
	RangeInfo[0x13] = RangeInfo[0x14] = [0x13460, 0x143FA, 2];
	RangeInfo[0x17] = [0x17000, 0x187FF, 3];
	RangeInfo[0x18] = [0x17000, 0x187FF, 3, 0x18D00, 0x18D1E, 3, 0x18B00, 0x18CD5, 4];
	RangeInfo[0x1B] = [0x1B170, 0x1B2FB, 5]
	RangeInfo[0x2F] = [0x2F800, 0x2FA1D, 1]
	RangeInfo[0x20] = RangeInfo[0x21] = RangeInfo[0x22] = RangeInfo[0x23] = RangeInfo[0x24] = [0x20000, 0x2A6DF, 0];
	RangeInfo[0x25] = RangeInfo[0x26] = RangeInfo[0x27] = RangeInfo[0x28] = RangeInfo[0x29] = RangeInfo[0x20];
	RangeInfo[0x2A] = [0x20000, 0x2A6DF, 0,0x2A700, 0x2B73F, 0];
	RangeInfo[0x2B] = [0x2A700, 0x2B73F, 0, 0x2B740, 0x2B81D, 0, 0x2B820, 0x2CEAD, 0];
	RangeInfo[0x2C] = [0x2B820, 0x2CEAD, 0, 0x2CEB0, 0x2EBE0, 0];
	RangeInfo[0x2D] = [0x2CEB0, 0x2EBE0, 0];
	RangeInfo[0x2E] = [0x2CEB0, 0x2EBE0, 0, 0x2EBF0, 0x2EE5D, 0];
	RangeInfo[0x30] = [0x30000, 0x3134A, 0];
	RangeInfo[0x31] = [0x30000, 0x3134A, 0, 0x31350, 0x323AF, 0];
	RangeInfo[0x32] = [0x31350, 0x323AF, 0, 0x323B0, 0x33479, 0];
	RangeInfo[0x33] = [0x323B0, 0x33479, 0];
	RangeInfo[0xF0] = RangeInfo[0xF1] = RangeInfo[0xF2] = RangeInfo[0xF3] = RangeInfo[0xF4] = [0xF0000, 0xFFFFD, 9];
	RangeInfo[0xF5] = RangeInfo[0xF6] = RangeInfo[0xF7] = RangeInfo[0xF8] = RangeInfo[0xF9] = RangeInfo[0xF0];
	RangeInfo[0xFA] = RangeInfo[0xFB] = RangeInfo[0xFC] = RangeInfo[0xFD] = RangeInfo[0xFE] = RangeInfo[0xFF] = RangeInfo[0xF0];
	RangeInfo[0x100] = RangeInfo[0x101] = RangeInfo[0x102] = RangeInfo[0x103] = RangeInfo[0x104] = [0x100000, 0x10FFFD, 9];
	RangeInfo[0x105] = RangeInfo[0x106] = RangeInfo[0x107] = RangeInfo[0x108] = RangeInfo[0x109] = RangeInfo[0x100];
	RangeInfo[0x10A] = RangeInfo[0x10B] = RangeInfo[0x10C] = RangeInfo[0x10D] = RangeInfo[0x10E] = RangeInfo[0x10F] = RangeInfo[0x100];
})();

function decodeScript(str) {
	for(let name in ScriptRegexMap) {
		if (ScriptRegexMap[name].test(str)) {
			return name;
		}
	}
	return "Unknown";
}

function decodeCharacterCategory(str) {
	for (let cc in CharacterCategoryRegexMap) {
		if (CharacterCategoryRegexMap[cc].test(str))
			return cc;
	}
	return "";
}

function isMirrored(str) {
	return /\p{Bidi_M}/u.test(str);
}

function getMirror(str) {
	return MirrorMap[str] || str;
}

function toTitleCase(str, upperCase) {
	if (str.codePointAt(0) >= 0x10D0 && str.codePointAt(0) <= 0x10FF) {
		return str;
	}
	let lookup = TitleCaseMap[upperCase];
	if (lookup) {
		return lookup;
	}
	let result = upperCase;
	let x = [...result];
	if (x.length > 1) {
		result = toTitleCase('?', x.shift()) + x.join("").toLowerCase();
	}
	return result;
}

function getRadicalInfo(radical) {
	let cp = String.fromCodePoint(0x2F00 + parseInt(radical.replace(/'/g, '')) - 1);
	return "[" + cp + " " + getNormativeName(cp).replace("KANGXI RADICAL ", "") + "]";
}

function getFlags(str) {
	let result = [];
	result.push("gc="+decodeCharacterCategory(str)+"["+decodeScript(str)+"]");
	if (isMirrored(str)) {
		let m = getMirror(str);
		if (m != str) {
			result.push("mirror="+m);
		} else {
			result.push("mirrored");
		}
	}
	if (CombiningClassMap[str] !== undefined) {
		result.push("combiningclass="+CombiningClassMap[str]);
	}
	if (NumericPropertyMap[str] !== undefined) {
		result.push("numeric:"+NumericPropertyMap[str]);
	}
	if (BidiCategoryMap[str] !== undefined) {
		result.push("bidi="+BidiCategoryMap[str]);
	}
	for(let type in UnihanData) {
		let value = UnihanData[type][str];
		if (value !== undefined) {
			for(let part of value.split(" ")) {
				if (type == "IDS") {
					if (part.indexOf("=") != -1) {
						let [flags, realpart] = part.split("=");
						result.push(type +"("+flags+")="+realpart);
					} else {
						result.push(type +"="+part);
					}
				} else if (type == "kRSUnicode") {
					let parts = part.split(".");
					parts[0] = parts[0] + getRadicalInfo(parts[0]);
					result.push(type + "=" + parts.join("."));
				} else if (type != "kDefinition"){
					result.push(type + "=" + part);
				}
			}
		}
	}
	return result;
}

function appendFlags(container, flags) {
	for(let flag of flags) {
		let span = document.createElement('span');
		span.classList.add("flag");
		span.appendChild(document.createTextNode(flag));
		if (flag.startsWith("kFourCornerCode=")) {
			let code = flag.split("=")[1];
			let html="";
			for(let i=0; i<4; i++) {
				if (i == 2) {
					html +="<br/>";
					if (code.length == 6 && code.charAt(4) == '.') {
						html += FourCornerMarkers[4 * code.charAt(5) + 3];
					}
					html +="<br/>";
				}
				html += FourCornerMarkers[4 * code.charAt(i) + i];
			}
			let div = document.createElement('div');
			div.classList.add("flag4Corner");
			div.innerHTML = html;
			span.appendChild(div);
		}
		container.appendChild(span);
	}
}

function getNormativeName(str) {
	let codepoint = str.codePointAt(0);
	let info = RangeInfo[codepoint >>12];
	if (info !== undefined) {
		for(let i = 0 ; i<info.length; i+= 3) {
			if (codepoint >= info[i+0] && codepoint <= info[i+1]) {
				let name = RangeNames[info[i+2]];
				if (name.endsWith("-")) {
					name = name + codepoint.toString(16).toUpperCase();
				}
				return name;
			}
		}
	}
	return UnicodeNames[codepoint] || '';
}

function getDisplayName(str, unihan) {
	let name = getNormativeName(str)
	if (unihan) {
		let kDef = UnihanData['kDefinition'][str];
		if (kDef !== undefined) {
			name += ' | ' + kDef;
		}
	}
	return name;
}

async function loadUniNames() {
	let r = await fetch("./uninames.dat.gz");
	let s = await r.body.pipeThrough(new DecompressionStream("gzip"));
	let txt = await new Response(s).text();
	let last = -1, pos = 0;
	let unames = [];
	while (pos != txt.length) {
		let cp = txt.codePointAt(pos);
		pos += String.fromCodePoint(cp).length;
		if (cp < 32) {
			cp = last + cp + 1;
		} else if (cp > 0xE800 && cp <= 0xEFFF) {
			cp -= 0x1000;
		} else if (cp < 128) {
			throw "Invalid file";
		}
		let startpos = pos;
		while (txt.charCodeAt(pos) >= 32 && txt.charCodeAt(pos) < 128) pos++;
		unames[cp] = txt.substring(startpos, pos);
		last = cp;
	}
	return unames;
}

async function loadUniAliases(filename, sep) {
	let r = await fetch("./"+filename+".dat.gz");
	let s = await r.body.pipeThrough(new DecompressionStream("gzip"));
	let txt = await new Response(s).text();
	let fields = txt.split(sep);
	let cat = "";
	let result = {};
	for(let i=0; i<fields.length; i+=2) {
		let k = fields[i];
		let v = fields[i+1];
		if (k == "") {
			cat = v;
			result[cat] = {};
		} else {
			result[cat][k]=v;
		}
	}
	return result;
}

function computeHangulSyllables() {
	let SBase = 0xAC00, LBase = 0x1100, VBase = 0x1161, TBase = 0x11A7;
	let LCount = 19, VCount = 21, TCount = 28, NCount = VCount * TCount;
	let JAMO_L_TABLE = ["G", "GG", "N", "D", "DD", "R", "M", "B", "BB", "S", "SS", "", "J", "JJ", "C", "K", "T", "P", "H"];
	let JAMO_V_TABLE = ["A", "AE", "YA", "YAE", "EO", "E", "YEO", "YE", "O", "WA", "WAE", "OE", "YO", "U", "WEO", "WE", "WI", "YU", "EU", "YI", "I"];
	let JAMO_T_TABLE = ["", "G", "GG", "GS", "N", "NJ", "NH", "D", "L", "LG", "LM", "LB", "LS", "LT", "LP", "LH", "M", "B", "BS", "S", "SS", "NG", "J", "C", "K", "T", "P", "H"];
	for(let s = SBase; s <= 0xD7A3; s++) {
		let SIndex = s - SBase;
		if (SIndex < 0 || SIndex >= LCount * NCount) {
			throw "Not a Hangul Syllable";
		}
		let LIndex = (SIndex / NCount) | 0;
		let VIndex = ((SIndex % NCount) / TCount) | 0;
		let TIndex = SIndex % TCount;
		UnicodeNames[s] = "HANGUL SYLLABLE " + JAMO_L_TABLE[LIndex] + JAMO_V_TABLE[VIndex] + JAMO_T_TABLE[TIndex];
	}
}

async function loadInit(computeHangul, withAliases) {
	UnicodeNames = await loadUniNames();
	if (computeHangul) {
		computeHangulSyllables();
	}
	if (withAliases) {
		UnicodeAliases = await loadUniAliases("unialiases", ";");
		if (computeHangul) {
			UnicodeNamedSequences = UnicodeAliases['Named Sequence'];
			delete UnicodeAliases['Named Sequence'];
		}
	}
}

async function loadUnihan(fillDefinitions) {
	UnihanData = await loadUniAliases("unihan", "#");
	if (fillDefinitions) {
		for(let type in UnihanData) {
			for(let cp in UnihanData[type]) {
				if (UnihanData["kDefinition"][cp] === undefined) {
					UnihanData["kDefinition"][cp] = "?";
				}
			}
		}
	}
}
