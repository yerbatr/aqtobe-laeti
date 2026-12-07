import type { LocationId } from './locations'
import type { Localized } from './translations'

/**
 * Visitor-facing text for each location. Wording is deliberately interpretive:
 * the model is an illustrative reconstruction, not a record of specific finds.
 */
export interface LocationContent {
  /** Name in every UI language; panels always show the Kazakh and Russian names too. */
  name: Localized
  category: Localized
  description: Localized
  features: Localized<string[]>
  materials: Localized<string[]>
  details: Record<string, Localized>
  tourCaption: Localized
}

const CAT = {
  public: { kk: 'Қоғамдық ғимарат', ru: 'Общественная постройка', en: 'Public building' },
  craft: { kk: 'Қолөнер шеберханасы', ru: 'Ремесленная мастерская', en: 'Craft workshop' },
  home: { kk: 'Тұрғын орын', ru: 'Жилище', en: 'Dwelling' },
  landscape: { kk: 'Табиғи орта', ru: 'Природная среда', en: 'Landscape' },
}

export const LOCATION_CONTENT: Record<LocationId, LocationContent> = {
  bathhouse: {
    name: { kk: 'Монша', ru: 'Баня', en: 'Bathhouse' },
    category: CAT.public,
    description: {
      kk: 'Монша — осы қайта жаңғыртудың басты нысаны. Жылы бөлмелерді екі аласа кірпіш күмбез жабады, күмбездегі шағын дөңгелек тесіктер буды шығарып, ішке жарық түсіреді. Биік мұржа оттықтың түтінін сыртқа шығарады. Келушілер доғалы есік арқылы кіріп, кіреберіс бөлмеден жуыну бөлмелеріне және ашық хауызға өткен. Мұндағы жоспар — көркемдік түсіндірме.',
      ru: 'Баня — главный объект этой реконструкции. Тёплые помещения перекрыты двумя невысокими кирпичными куполами; небольшие круглые отверстия выпускают пар и пропускают свет. Высокая труба отводит дым от топки. Посетители входили через арочный портал, проходили вестибюль и попадали в помывочные помещения и к открытому бассейну. Планировка показана как художественная интерпретация.',
      en: 'The bathhouse is the centrepiece of this reconstruction. Two low brick domes cover the warm rooms, and small round openings let steam out and daylight in. A tall chimney carries smoke away from the furnace. Visitors entered through an arched portal, passed a vestibule and reached the bathing rooms and a small open-air basin. The layout shown is an artistic interpretation.',
    },
    features: {
      kk: ['Бу шығатын тесіктері бар қатар тұрған екі күмбез', 'Оттықтың үстіндегі кірпіш мұржа', 'Доғалы кіреберіс қақпа', 'Кесіп көрсетілген күмбезді жуыну бөлмесі', 'Алдыңғы аулада ашық хауыз'],
      ru: ['Два соседних купола с отверстиями для пара', 'Кирпичная труба над топкой', 'Арочный входной портал', 'Сводчатое помывочное помещение в разрезе', 'Открытый бассейн в переднем дворе'],
      en: ['Two adjacent domes with steam vents', 'Brick chimney above the furnace', 'Arched entrance portal', 'Vaulted bathing room shown in cutaway', 'Open basin in the front court'],
    },
    materials: {
      kk: ['Күйдірілген кірпіш', 'Әк-балшық ерітіндісі', 'Саз сылақ', 'Ағаш (орындықтар)', 'Қыш ыдыстар'],
      ru: ['Обожжённый кирпич', 'Известково-глиняный раствор', 'Глиняная штукатурка', 'Дерево (скамьи)', 'Керамические сосуды'],
      en: ['Fired brick', 'Lime and clay mortar', 'Clay plaster', 'Timber (benches)', 'Ceramic vessels'],
    },
    details: {
      domes: { kk: 'Күмбездер', ru: 'Купола', en: 'Domes' },
      vents: { kk: 'Бу тесіктері', ru: 'Отверстия для пара', en: 'Steam vents' },
      chimney: { kk: 'Мұржа', ru: 'Дымовая труба', en: 'Chimney' },
      portal: { kk: 'Доғалы кіреберіс', ru: 'Арочный вход', en: 'Arched entrance' },
      cutaway: { kk: 'Жуыну бөлмесі', ru: 'Помывочный зал', en: 'Bathing room' },
      pool: { kk: 'Хауыз', ru: 'Бассейн', en: 'Pool' },
    },
    tourCaption: {
      kk: 'Саяхатты қаланың ең әсерлі ғимараты — екі күмбезді моншадан бастаймыз.',
      ru: 'Начнём с самого впечатляющего здания города — бани с двумя куполами.',
      en: 'We begin with the most striking building in town — the twin-domed bathhouse.',
    },
  },
  blacksmith: {
    name: { kk: 'Темір ұстаханасы', ru: 'Кузнечная мастерская', en: 'Blacksmith workshop' },
    category: CAT.craft,
    description: {
      kk: 'Ағаш шатырдың астындағы алды ашық ұстахана. Балшық пен тастан қаланған ошақта көмір қызып жатыр, оған көрікпен ауа үрленеді; қасында ауыр томарға бекітілген төс тұр. Мұнда ұсталар еңбек құралдарын, бекіткіштерді және тұрмыстық темір бұйымдарды соғып, жөндей алған. Іші көрінуі үшін шеберхананың алды ашық көрсетілген; заттардың орналасуы — болжамды.',
      ru: 'Кузница с открытым фасадом под деревянной кровлей. В горне из глины и камня тлеют угли, раздуваемые мехами; рядом на тяжёлом пне стоит наковальня. Здесь кузнецы могли ковать и чинить инструменты, крепёж и бытовые железные изделия. Фасад показан открытым, чтобы было видно рабочее пространство; расстановка предметов условна.',
      en: 'An open-fronted smithy under a timber roof. Coals glow in a clay-and-stone forge fed by bellows, and an anvil stands on a heavy stump beside it. Here smiths could forge and repair tools, fittings and everyday iron objects. The front is shown open so you can see the working space; the arrangement of objects is interpretive.',
    },
    features: {
      kk: ['Балшық пен тастан қаланған ошақ', 'Ағаш томарға орнатылған төс', 'Ошақ жанындағы көрік', 'Қысқаштар мен балғалар ілінген сөре', 'Ағаш шатырлы ашық алдыңғы жақ'],
      ru: ['Горн из глины и камня', 'Наковальня на деревянном пне', 'Кузнечные меха у очага', 'Стойка с клещами и молотами', 'Открытый фасад под деревянной кровлей'],
      en: ['Clay-and-stone forge', 'Anvil mounted on a timber stump', 'Bellows beside the hearth', 'Rack of tongs and hammers', 'Open front under a timber roof'],
    },
    materials: {
      kk: ['Шикі кірпіш', 'Тас', 'Балшық', 'Ағаш', 'Темір'],
      ru: ['Сырцовый кирпич', 'Камень', 'Глина', 'Дерево', 'Железо'],
      en: ['Mud brick', 'Stone', 'Clay', 'Timber', 'Iron'],
    },
    details: {
      forge: { kk: 'Ошақ', ru: 'Горн', en: 'Forge' },
      anvil: { kk: 'Төс', ru: 'Наковальня', en: 'Anvil' },
      tools: { kk: 'Құралдар', ru: 'Инструменты', en: 'Tools' },
    },
    tourCaption: {
      kk: 'Негізгі көшенің бойында қолөнершілер орналасқан. Алдымен — ұстахана.',
      ru: 'Вдоль главной улицы расположены ремесленники. Сначала — кузница.',
      en: 'Craftspeople line the main street. First, the smithy.',
    },
  },
  jewelry: {
    name: { kk: 'Зергер шеберханасы', ru: 'Ювелирная мастерская', en: 'Jewellery workshop' },
    category: CAT.craft,
    description: {
      kk: 'Көлеңкелі айваны бар шағын шикі кірпіш шеберхана, мұнда зергер аласа үстел басында жұмыс істейді. Табақшаларда жүзіктер, алқалар мен шағын тостағандар жатыр, ал өрнекті тақташалар көрмеге қойылған. Нәзік жұмысқа жақсы күн жарығы қажет болғандықтан, үстел ашық алдыңғы жақтағы мата шатырдың астына қойылған. Көрсетілген бұйымдар нақты олжалардың көшірмесі емес, жалпы мысалдар.',
      ru: 'Небольшая сырцовая мастерская с затенённым навесом, где ювелир работает за низким столом. На подносах лежат кольца, подвески и маленькие чаши, рядом выставлены гравированные пластины. Тонкая работа с металлом требует хорошего дневного света, поэтому стол стоит под тканевым навесом у открытого фасада. Показанные изделия — обобщённые примеры, а не копии конкретных находок.',
      en: 'A small mud-brick workshop with a shaded porch where a jeweller works at a low table. Trays hold rings, pendants and small bowls, and engraved plates are laid out on display. Fine metalwork needs good daylight, so the bench sits under a cloth awning at the open front. The objects shown are generic examples, not copies of particular finds.',
    },
    features: {
      kk: ['Мата шатыры бар көлеңкелі айван', 'Дайын бұйымдар салынған табақшалы жұмыс үстелі', 'Ашық сауда терезесіндегі сөре', 'Арқалыққа ілінген алқалар', 'Құнды заттарға арналған шағын сандық'],
      ru: ['Затенённый навес из ткани', 'Верстак с подносами готовых изделий', 'Полка в открытом торговом окне', 'Подвески на балке навеса', 'Небольшой сундук для ценностей'],
      en: ['Shaded porch with a cloth awning', 'Workbench with trays of finished pieces', 'Display shelf in the open stall window', 'Pendants hanging from the awning beam', 'Small chest for valuables'],
    },
    materials: {
      kk: ['Шикі кірпіш', 'Саз сылақ', 'Ағаш', 'Тоқыма мата', 'Мыс қорытпасы мен күміс (шартты)'],
      ru: ['Сырцовый кирпич', 'Глиняная штукатурка', 'Дерево', 'Тканый текстиль', 'Медный сплав и серебро (условно)'],
      en: ['Mud brick', 'Clay plaster', 'Timber', 'Woven textile', 'Copper alloy and silver (illustrative)'],
    },
    details: {
      bench: { kk: 'Жұмыс үстелі', ru: 'Верстак', en: 'Workbench' },
      awning: { kk: 'Мата шатыр', ru: 'Навес', en: 'Awning' },
    },
    tourCaption: {
      kk: 'Көршілес зергер шеберханасында металдан нәзік әшекейлер жасалады.',
      ru: 'По соседству ювелир создаёт тонкие украшения из металла.',
      en: 'Next door, a jeweller turns metal into fine ornaments.',
    },
  },
  pottery: {
    name: { kk: 'Қыш шеберханасы', ru: 'Гончарная мастерская', en: 'Pottery workshop' },
    category: CAT.craft,
    description: {
      kk: 'Қамыс шатырдың астында қыш шебері ыдыстарды дөңгелекте жасап, сөрелерде кептіріп, күмбез тәрізді саз пеште күйдіреді. Шеберхана мен оның алдындағы алаң түрлі көлемдегі құмыралар, тостағандар мен үлкен қоймалық ыдыстарға толы. Қыш жасау ортағасырлық қалалардың ең кең тараған кәсіптерінің бірі болған, ал ыдыс сынықтары қоныстарды қазғанда жиі кездесетін олжаларға жатады.',
      ru: 'Под тростниковой кровлей гончар формует сосуды на круге, сушит их на полках и обжигает в купольной глиняной печи. Кувшины, чаши и крупные сосуды для хранения разных размеров заполняют мастерскую и двор перед ней. Гончарство было одним из самых распространённых ремёсел средневековых городов, а фрагменты посуды относятся к самым частым находкам на поселениях.',
      en: 'Under a reed-thatched roof the potter shapes vessels on a wheel, dries them on shelves and fires them in a domed clay kiln. Jars, bowls and large storage vessels of many sizes fill the workshop and the yard in front. Pottery was among the most widespread crafts of medieval towns, and pottery fragments are among the most frequent finds at settlement sites.',
    },
    features: {
      kk: ['Күйдіру камерасы бар күмбезді саз пеш', 'Қыш дөңгелегі мен жұмыс үстелі', 'Ыдыстар кептірілетін сөрелер', 'Ағаш тіректердегі қамыс шатыр', 'Алаңдағы үлкен қоймалық құмыралар'],
      ru: ['Купольная печь с камерой обжига', 'Гончарный круг и рабочий стол', 'Полки для сушки сосудов', 'Тростниковая кровля на деревянных столбах', 'Крупные сосуды для хранения во дворе'],
      en: ['Domed clay kiln with a firing chamber', "Potter's wheel and work table", 'Drying shelves full of vessels', 'Reed thatch roof on timber posts', 'Large storage jars in the yard'],
    },
    materials: {
      kk: ['Шикі кірпіш', 'Күйдірілген саз', 'Ағаш', 'Қамыс'],
      ru: ['Сырцовый кирпич', 'Обожжённая глина', 'Дерево', 'Тростник'],
      en: ['Mud brick', 'Fired clay', 'Timber', 'Reed thatch'],
    },
    details: {
      kiln: { kk: 'Күйдіру пеші', ru: 'Обжиговая печь', en: 'Kiln' },
      wheel: { kk: 'Қыш дөңгелегі', ru: 'Гончарный круг', en: "Potter's wheel" },
      shelves: { kk: 'Сөрелер', ru: 'Полки', en: 'Shelves' },
    },
    tourCaption: {
      kk: 'Батыс шетте қыш шеберханасы тұр — мұнда күнделікті ыдыс-аяқ жасалады.',
      ru: 'На западной окраине — гончарная мастерская, где делают повседневную посуду.',
      en: 'On the western edge stands the pottery, maker of everyday vessels.',
    },
  },
  residence: {
    name: { kk: 'Тұрғын үй', ru: 'Жилой дом', en: 'Dwelling house' },
    category: CAT.home,
    description: {
      kk: 'Шикі кірпіштен салынып, саз сылақпен әрленген шағын отбасылық үй. Қалың қабырғалар жазда бөлмелерді салқын ұстап, қыста жылуды сақтайды. Ағаш арқалықтар, қамыс және тығыздалған балшықтан жасалған жалпақ төбе ыстық күндері жұмыс істеуге не ұйықтауға арналған орын бола алған. Шағын терезелер, ауыр тақтай есік және көлеңкелі айван көшеге қараған қасбетті толықтырады.',
      ru: 'Компактный семейный дом из сырцового кирпича, покрытый глиняной штукатуркой. Толстые стены сохраняют прохладу летом и тепло зимой, а плоская кровля из деревянных балок, тростника и утрамбованной глины в жаркую погоду могла служить местом для работы и сна. Небольшие окна, тяжёлая дощатая дверь и затенённый навес дополняют уличный фасад.',
      en: 'A compact family house built of mud brick and finished with clay plaster. Thick walls keep rooms cool in summer and hold warmth in winter, while the flat roof of timber beams, reeds and packed clay could serve as a place to work or sleep in hot weather. Small windows, a heavy plank door and a shaded porch complete the street front.',
    },
    features: {
      kk: ['Саз сылақты қалың шикі кірпіш қабырғалар', 'Шығыңқы ағаш арқалықтардағы жалпақ төбе', 'Ауыр тақтай есік пен шағын торлы терезелер', 'Орындығы бар көлеңкелі айван', 'Төбеге шығатын баспалдақ'],
      ru: ['Толстые сырцовые стены с глиняной штукатуркой', 'Плоская кровля на выступающих деревянных балках', 'Тяжёлая дощатая дверь и маленькие решётчатые окна', 'Затенённый навес со скамьёй', 'Лестница на крышу'],
      en: ['Thick mud-brick walls with clay plaster', 'Flat roof on protruding timber beams', 'Heavy plank door and small lattice windows', 'Shaded porch with a bench', 'Ladder to the roof'],
    },
    materials: {
      kk: ['Шикі кірпіш', 'Саз сылақ', 'Ағаш', 'Қамыс', 'Тоқыма'],
      ru: ['Сырцовый кирпич', 'Глиняная штукатурка', 'Дерево', 'Тростник', 'Текстиль'],
      en: ['Mud brick', 'Clay plaster', 'Timber', 'Reeds', 'Textile'],
    },
    details: {
      door: { kk: 'Есік', ru: 'Дверь', en: 'Door' },
      roof: { kk: 'Жалпақ төбе', ru: 'Плоская кровля', en: 'Flat roof' },
    },
    tourCaption: {
      kk: 'Оңтүстік көшеде қала тұрғындарының үйлері орналасқан.',
      ru: 'На южной улице стоят дома горожан.',
      en: "The southern street is lined with townspeople's homes.",
    },
  },
  courtyard: {
    name: { kk: 'Қоршалған аула', ru: 'Огороженный двор', en: 'Enclosed courtyard' },
    category: CAT.home,
    description: {
      kk: 'Биік шикі кірпіш қабырғамен қоршалған, кең қос қақпа арқылы кірілетін отбасылық аула. Ішіндегі шағын үй, көлеңкелі шатыр, ағаш, нан пеші мен қатар тізілген қоймалық құмыралар күнделікті тіршіліктің көп бөлігі ашық аулада өткенін көрсетеді. Мұндай қабырғалар отбасына оңашалық беріп, желден және шаңнан қорғаған.',
      ru: 'Усадьба, окружённая высокой сырцовой стеной, с входом через широкие двустворчатые ворота. Небольшой дом, теневой навес, дерево, хлебная печь и ряды сосудов для хранения показывают, что многое в повседневной жизни происходило во дворе под открытым небом. Такие стены давали семье уединение и защиту от ветра и пыли.',
      en: 'A household compound behind a high mud-brick wall, entered through a broad double gate. A small house, a shade canopy, a tree, a bread oven and rows of storage jars show how much of daily life happened in the open courtyard. Walls like these gave families privacy and shelter from wind and dust.',
    },
    features: {
      kk: ['Шикі кірпіштен соғылған биік қоршау', 'Кең ағаш қос қақпа', 'Жұмыс пен демалыс орнының үстіндегі көлеңкелі шатыр', 'Көлеңке беретін ағаш пен бұталар', 'Қоймалық құмыралар, орындық және тандыр'],
      ru: ['Высокая ограда из сырцового кирпича', 'Широкие двустворчатые деревянные ворота', 'Теневой навес над местом работы и отдыха', 'Дерево и кустарники, дающие тень', 'Сосуды для хранения, скамья и тандыр'],
      en: ['High perimeter wall of mud brick', 'Wide double timber gate', 'Shade canopy over a work and rest area', 'Tree and shrubs for shade', 'Storage jars, bench and clay oven'],
    },
    materials: {
      kk: ['Шикі кірпіш', 'Саз сылақ', 'Ағаш', 'Қамыс төсеніш', 'Қыш бұйымдар'],
      ru: ['Сырцовый кирпич', 'Глиняная штукатурка', 'Дерево', 'Тростниковые циновки', 'Керамика'],
      en: ['Mud brick', 'Clay plaster', 'Timber', 'Reed matting', 'Ceramics'],
    },
    details: {
      gate: { kk: 'Қақпа', ru: 'Ворота', en: 'Gate' },
      canopy: { kk: 'Шатыр', ru: 'Навес', en: 'Canopy' },
      oven: { kk: 'Тандыр', ru: 'Тандыр', en: 'Clay oven' },
    },
    tourCaption: {
      kk: 'Биік қабырғаның арғы жағында — отбасының жеке ауласы.',
      ru: 'За высокой стеной — частный двор семьи.',
      en: "Behind the high wall lies a family's private courtyard.",
    },
  },
  river: {
    name: { kk: 'Жайық өзені', ru: 'Река Жайык (Урал)', en: 'Zhaiyq (Ural) River' },
    category: CAT.landscape,
    description: {
      kk: 'Қаланың шетімен орыс тілінде Урал деп аталатын Жайық өзені ағады. Өзен үйлерді, шеберханалар мен моншаны сумен қамтамасыз етіп, сапар мен сауда жолы қызметін атқара алған. Қамыс қопалары, бұталар мен құмды жағалау қайықтар байланатын шағын ағаш айлақты қоршап тұр.',
      ru: 'Вдоль края поселения течёт Жайык — по-русски Урал. Река могла снабжать водой дома, мастерские и баню и служить путём для поездок и торговли. Заросли тростника, кустарник и песчаные берега обрамляют небольшую деревянную пристань, у которой могли швартоваться лодки.',
      en: 'The Zhaiyq — the Ural in Russian — flows along the edge of the settlement. The river could supply water to houses, workshops and the bathhouse and serve as a route for travel and trade. Reed beds, scrub and sandy banks frame a small timber landing where boats could tie up.',
    },
    features: {
      kk: ['Баяу ағатын көкшіл-жасыл арна', 'Тасты әрі қамысты құмды жағалау', 'Шағын қайығы бар ағаш айлақ', 'Қала мен кәсіпшілікке арналған су көзі'],
      ru: ['Спокойное сине-зелёное русло', 'Песчаные берега с камнями и тростником', 'Деревянная пристань с небольшой лодкой', 'Источник воды для города и ремёсел'],
      en: ['Slow, blue-green river channel', 'Sandy banks with stones and reeds', 'Timber landing with a small boat', 'Water source for the town and its crafts'],
    },
    materials: {
      kk: ['Су', 'Құм мен лай', 'Өзен тастары', 'Қамыс', 'Ағаш (айлақ)'],
      ru: ['Вода', 'Песок и ил', 'Речные камни', 'Тростник', 'Дерево (пристань)'],
      en: ['Water', 'Sand and silt', 'River stones', 'Reeds', 'Timber (landing)'],
    },
    details: {
      landing: { kk: 'Айлақ', ru: 'Пристань', en: 'Landing' },
      reeds: { kk: 'Қамыс', ru: 'Тростник', en: 'Reeds' },
    },
    tourCaption: {
      kk: 'Саяхатты қалаға өмір сыйлаған Жайық өзенінің жағасында аяқтаймыз.',
      ru: 'Завершаем экскурсию на берегу Жайыка — реки, дававшей городу жизнь.',
      en: 'We end on the banks of the Zhaiyq, the river that sustained the town.',
    },
  },
}
