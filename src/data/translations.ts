export const LANGS = ['kk', 'ru', 'en'] as const
export type Lang = (typeof LANGS)[number]
export type Localized<T = string> = Record<Lang, T>

export const LANG_LABELS: Localized<{ short: string; name: string }> = {
  kk: { short: 'ҚАЗ', name: 'Қазақша' },
  ru: { short: 'РУС', name: 'Русский' },
  en: { short: 'ENG', name: 'English' },
}

export interface UiStrings {
  appTitle: string
  appTagline: string
  period: string
  loadingPreparing: string
  loadingReady: string
  explore: string
  illustrativeBadge: string
  loadingNote: string
  locations: string
  locationsHint: string
  map: string
  openNavigator: string
  closeNavigator: string
  resetView: string
  labels: string
  labelsOn: string
  labelsOff: string
  settings: string
  quality: string
  qualityLow: string
  qualityMedium: string
  qualityHigh: string
  qualityHelp: string
  reducedMotionNote: string
  about: string
  aboutTitle: string
  aboutBody: string[]
  close: string
  backToSettlement: string
  focusCamera: string
  keyFeatures: string
  materials: string
  pointsOfInterest: string
  nameKk: string
  nameRu: string
  tour: string
  startTour: string
  stopTour: string
  next: string
  previous: string
  play: string
  pause: string
  /** `{n}` and `{total}` are replaced. */
  stopOf: string
  tourFinished: string
  hintDesktop: string
  hintTouch: string
  language: string
  webglErrorTitle: string
  webglErrorBody: string
  sceneErrorTitle: string
  sceneErrorBody: string
  retry: string
  markerLabel: string
}

export const UI: Localized<UiStrings> = {
  kk: {
    appTitle: 'Ақтөбе-Лаэти',
    appTagline: 'Жайық бойындағы ортағасырлық қала',
    period: 'XIII–XV ғасырлар',
    loadingPreparing: 'Қала макеті дайындалуда…',
    loadingReady: 'Макет дайын',
    explore: 'Қаланы аралау',
    illustrativeBadge: 'Иллюстрациялық қайта жаңғырту',
    loadingNote:
      'Бұл — ортағасырлық қоныстың цифрлық макеті. Ғимараттардың пішіні мен бөлшектері көркемдік түсіндірме болып табылады және археологиялық тұрғыдан дәл өлшем емес.',
    locations: 'Нысандар',
    locationsHint: 'Зерттеу үшін нысанды таңдаңыз',
    map: 'Қала жоспары',
    openNavigator: 'Нысандар тізімін ашу',
    closeNavigator: 'Нысандар тізімін жабу',
    resetView: 'Бастапқы көрініс',
    labels: 'Атаулар',
    labelsOn: 'Атауларды көрсету',
    labelsOff: 'Атауларды жасыру',
    settings: 'Баптаулар',
    quality: 'Сурет сапасы',
    qualityLow: 'Төмен',
    qualityMedium: 'Орташа',
    qualityHigh: 'Жоғары',
    qualityHelp: 'Төмен сапа көлеңкелер мен анимацияны өшіріп, әлсіз құрылғыларда жылдамырақ жұмыс істейді.',
    reducedMotionNote: 'Жүйеде «қозғалысты азайту» қосулы: камера ауысулары қысқартылды.',
    about: 'Жоба туралы',
    aboutTitle: 'Жоба туралы',
    aboutBody: [
      'Ақтөбе-Лаэти — Жайық (Урал) өзенінің бойындағы ортағасырлық қоныс. Бұл виртуалды макет келушілерге қаланың кеңістігін, қолөнер шеберханаларын, күмбезді моншаны және тұрғын үйлерді бір жерден көруге мүмкіндік береді.',
      'Макет иллюстрациялық сипатта: ғимараттардың өлшемдері, орналасуы және көптеген бөлшектері көркемдік түсіндірме болып табылады және археологиялық деректермен расталмаған. Барлық мәлімет музей мамандарымен тексеріліп, толықтырылуы тиіс.',
      'Барлық 3D пішіндер браузерде процедуралық түрде жасалады; сыртқы ақылы қызметтер қолданылмайды.',
    ],
    close: 'Жабу',
    backToSettlement: 'Қалаға оралу',
    focusCamera: 'Жақынырақ қарау',
    keyFeatures: 'Негізгі ерекшеліктері',
    materials: 'Материалдар',
    pointsOfInterest: 'Бөлшектер',
    nameKk: 'Қаз.',
    nameRu: 'Орыс.',
    tour: 'Саяхат',
    startTour: 'Саяхатты бастау',
    stopTour: 'Саяхатты тоқтату',
    next: 'Келесі',
    previous: 'Алдыңғы',
    play: 'Ойнату',
    pause: 'Кідірту',
    stopOf: '{n} / {total} аялдама',
    tourFinished: 'Саяхат аяқталды',
    hintDesktop: 'Сүйреп айналдырыңыз · Дөңгелекпен жақындатыңыз · Оң батырмамен жылжытыңыз',
    hintTouch: 'Бір саусақпен айналдырыңыз · Екі саусақпен жақындатыңыз',
    language: 'Тіл',
    webglErrorTitle: '3D көрініс қолжетімсіз',
    webglErrorBody: 'Браузеріңіз WebGL қолдамайды немесе ол өшірулі. Басқа браузерді қолданып көріңіз немесе аппараттық үдетуді қосыңыз.',
    sceneErrorTitle: 'Көріністі жүктеу кезінде қате шықты',
    sceneErrorBody: 'Бетті қайта жүктеп көріңіз. Мәселе қайталанса, сапаны «Төмен» деңгейіне қойыңыз.',
    retry: 'Қайта жүктеу',
    markerLabel: 'Нысанды ашу',
  },
  ru: {
    appTitle: 'Актобе-Лаэти',
    appTagline: 'Средневековый город на Жайыке',
    period: 'XIII–XV века',
    loadingPreparing: 'Готовим макет города…',
    loadingReady: 'Макет готов',
    explore: 'Исследовать городище',
    illustrativeBadge: 'Иллюстративная реконструкция',
    loadingNote:
      'Это цифровой макет средневекового поселения. Формы и детали построек — художественная интерпретация, а не археологически точные размеры.',
    locations: 'Объекты',
    locationsHint: 'Выберите объект для изучения',
    map: 'План города',
    openNavigator: 'Открыть список объектов',
    closeNavigator: 'Закрыть список объектов',
    resetView: 'Общий вид',
    labels: 'Подписи',
    labelsOn: 'Показать подписи',
    labelsOff: 'Скрыть подписи',
    settings: 'Настройки',
    quality: 'Качество графики',
    qualityLow: 'Низкое',
    qualityMedium: 'Среднее',
    qualityHigh: 'Высокое',
    qualityHelp: 'Низкое качество отключает тени и анимацию и работает быстрее на слабых устройствах.',
    reducedMotionNote: 'В системе включено «уменьшение движения»: переходы камеры сокращены.',
    about: 'О проекте',
    aboutTitle: 'О проекте',
    aboutBody: [
      'Актобе-Лаэти — средневековое поселение на берегу Жайыка (Урала). Виртуальный макет позволяет увидеть в одном пространстве ремесленные мастерские, купольную баню, жилые дома и дворы.',
      'Макет носит иллюстративный характер: размеры, расположение и многие детали построек — художественная интерпретация, не подтверждённая археологическими данными. Все сведения должны быть проверены и дополнены специалистами музея.',
      'Все 3D-формы создаются процедурно прямо в браузере; платные внешние сервисы не используются.',
    ],
    close: 'Закрыть',
    backToSettlement: 'Вернуться к городу',
    focusCamera: 'Рассмотреть ближе',
    keyFeatures: 'Ключевые особенности',
    materials: 'Материалы',
    pointsOfInterest: 'Детали',
    nameKk: 'Каз.',
    nameRu: 'Рус.',
    tour: 'Экскурсия',
    startTour: 'Начать экскурсию',
    stopTour: 'Завершить экскурсию',
    next: 'Далее',
    previous: 'Назад',
    play: 'Воспроизвести',
    pause: 'Пауза',
    stopOf: 'Остановка {n} из {total}',
    tourFinished: 'Экскурсия завершена',
    hintDesktop: 'Тяните, чтобы вращать · Колесо — масштаб · Правая кнопка — сдвиг',
    hintTouch: 'Один палец — вращение · Два пальца — масштаб',
    language: 'Язык',
    webglErrorTitle: '3D-просмотр недоступен',
    webglErrorBody: 'Ваш браузер не поддерживает WebGL или он отключён. Попробуйте другой браузер или включите аппаратное ускорение.',
    sceneErrorTitle: 'При загрузке сцены произошла ошибка',
    sceneErrorBody: 'Попробуйте перезагрузить страницу. Если ошибка повторится, выберите «Низкое» качество.',
    retry: 'Перезагрузить',
    markerLabel: 'Открыть объект',
  },
  en: {
    appTitle: 'Aktobe-Laeti',
    appTagline: 'A medieval town on the Zhaiyq',
    period: '13th–15th centuries',
    loadingPreparing: 'Preparing the settlement model…',
    loadingReady: 'Model ready',
    explore: 'Explore the settlement',
    illustrativeBadge: 'Illustrative reconstruction',
    loadingNote:
      'This is a digital model of a medieval settlement. Building forms and details are an artistic interpretation, not archaeologically exact measurements.',
    locations: 'Locations',
    locationsHint: 'Choose a place to explore',
    map: 'Town plan',
    openNavigator: 'Open location list',
    closeNavigator: 'Close location list',
    resetView: 'Overview',
    labels: 'Labels',
    labelsOn: 'Show labels',
    labelsOff: 'Hide labels',
    settings: 'Settings',
    quality: 'Graphics quality',
    qualityLow: 'Low',
    qualityMedium: 'Medium',
    qualityHigh: 'High',
    qualityHelp: 'Low quality turns off shadows and animation and runs faster on modest devices.',
    reducedMotionNote: 'Your system asks for reduced motion: camera transitions are shortened.',
    about: 'About',
    aboutTitle: 'About this project',
    aboutBody: [
      'Aktobe-Laeti is a medieval settlement on the banks of the Zhaiyq (Ural) river. This virtual model brings its craft workshops, domed bathhouse, houses and courtyards together in one explorable space.',
      'The model is illustrative: dimensions, layout and many architectural details are an artistic interpretation and are not confirmed by archaeological data. All information should be reviewed and extended by museum specialists.',
      'All 3D forms are generated procedurally in the browser; no paid external services are used.',
    ],
    close: 'Close',
    backToSettlement: 'Back to the settlement',
    focusCamera: 'Take a closer look',
    keyFeatures: 'Key features',
    materials: 'Materials',
    pointsOfInterest: 'Details',
    nameKk: 'Kaz.',
    nameRu: 'Rus.',
    tour: 'Tour',
    startTour: 'Start guided tour',
    stopTour: 'End tour',
    next: 'Next',
    previous: 'Previous',
    play: 'Play',
    pause: 'Pause',
    stopOf: 'Stop {n} of {total}',
    tourFinished: 'Tour complete',
    hintDesktop: 'Drag to orbit · Scroll to zoom · Right-drag to pan',
    hintTouch: 'One finger to orbit · Pinch to zoom',
    language: 'Language',
    webglErrorTitle: '3D view unavailable',
    webglErrorBody: 'Your browser does not support WebGL or it is turned off. Try another browser or enable hardware acceleration.',
    sceneErrorTitle: 'Something went wrong while loading the scene',
    sceneErrorBody: 'Try reloading the page. If it happens again, choose Low quality.',
    retry: 'Reload',
    markerLabel: 'Open location',
  },
}

export function format(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(values[k] ?? ''))
}
