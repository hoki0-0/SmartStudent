// ==================== SMARTSTUDENT MAIN APP SCRIPT ====================
(function () {
  const Store = window.SmartStore;
  const esc = Store.escapeHtml;

  // ==================== I18N (ҚАЗ / РУС) ====================
  const I18N = {
    kk: {
      introSub: 'Оқуға көбірек уақыт. Сенің күнің. Сенің кампусың.',
      enterBtn: 'Кіру',
      musicPlaceholder: 'Ән, альбом немесе орындаушы...',
      musicHint: 'Іздеу үшін ән атауын жазыңыз',
      defaultTrack: 'Фондық әуен',
      defaultArtist: 'SmartStudent Ambient',
      defaultAlbum: 'Кампус фоны · Web Audio',
      navFreeLib: 'Тегін кітапхана',
      navAcadCal: 'Академиялық күнтізбе',
      navCabinet: 'Жеке кабинет',
      heroKicker: 'Кампус өміріне арналған бір кеңістік',
      heroTitle: 'Оқуға көбірек уақыт.<br />Қалғаны — осында.',
      heroSub: 'Сабақ кестесі, тапсырмалар, тегін кітапхана, студенттік жеңілдіктер және Game Hub — барлығы бір жүйеде. SmartStudent студент пен оқытушыны тікелей байланыстырады.',
      openLibBtn: 'Кітапхананы ашу',
      viewDemoBtn: 'Демоны көру',
      metricBooks: 'Тегін оқулық',
      metricDiscounts: 'Студенттік жеңілдік',
      metricSync: 'Журнал және Game Hub',
      bannerTitle: 'Сенің күнің. Сенің кампусың.',
      bannerSub: 'SmartStudent · Астана · 2026–2027',
      welcomeTitle: 'Қош келдіңіз!',
      welcomeSub: 'Жалғастыру үшін жеке аккаунтыңызбен жүйеге кіріңіз.',
      roleStudent: 'Студент',
      roleTeacher: 'Оқытушы',
      emailLabel: 'Институт поштасы',
      passLabel: 'Құпиясөз',
      passPlaceholder: 'Құпиясөзді енгізіңіз',
      feat1Title: 'Бәрі ретімен',
      feat1Desc: 'Кесте, бағалар, қатысу және мерзімдер бір панельде жинақталған.',
      feat2Title: 'Тікелей байланыс',
      feat2Desc: 'Тапсырма жіберу, оқытушымен кеңесу және хабарландырулар бірден синхрондалады.',
      feat3Title: 'Оқу және мотивация',
      feat3Desc: 'Пәндік материалдар кітапханасы, флеш-карталар және оқу тренажёры.',
      footerLeft: '© 2026 SmartStudent',
      footerRight: 'Бірыңғай цифрлық кампус платформасы',
      instName: 'SmartStudent',
      instCity: 'Астана · 2026–2027',
      idCampusSub: 'SmartStudent · Астана',
      navGroupLabel: 'СТУДЕНТ КЕҢІСТІГІ',
      secDashboard: 'Басты бет',
      secJournal: 'Күнделік және журнал',
      secTasks: 'Тапсырмалар',
      secFlashcards: 'Флеш-карталар',
      studentIdBtn: 'Студ. билет',
      notifTitle: 'Хабарламалар',
      notifReadAll: 'Барлығын оқу',
      fcTitle: 'Емтиханға дайындық · 3D Флеш-карталар',
      fcSub: 'Жауапты көру үшін картаны басыңыз. Толық жинақ үшін +60 XP беріледі.',
      fcQuestionTag: 'Сұрақ · Аудару үшін басыңыз',
      fcAnswerTag: 'Жауап',
      fcRepeatBtn: 'Қайталау',
      fcKnowBtn: 'Білемін!',
      cmdPlaceholder: 'Бөлім, материал, оқытушы немесе әрекет іздеу...',
      idModalTitle: 'Электронды студенттік билет',
      idHint: 'Кампусқа және оқу корпусына кіру үшін электронды QR-билетті көрсетіңіз.',
      secLibrary: 'Кітапхана',
      secTeachers: 'Оқытушылар',
      supportTitle: 'Сұрағыңыз бар ма?',
      supportSub: 'Оқытушылармен кеңес бөлімі арқылы хабарласыңыз.',
      changePwBtn: 'Құпиясөзді ауыстыру',
      pwModalTitle: 'Құпиясөзді ауыстыру',
      pwCurLabel: 'Қазіргі құпиясөз',
      pwNewLabel: 'Жаңа құпиясөз (кемінде 6 таңба)',
      pwSaveBtn: 'Сақтау',
      logoutBtn: 'Аккаунттан шығу',
      goJournalBtn: 'Күнделікке өту',
      statLessons: 'Бүгінгі сабақтар',
      statLessonsVal: '3 сабақ',
      statLessonsSub: '09:00–14:20 · Барлығы кампуста',
      statTasks: 'Белсенді тапсырмалар',
      statScholar: 'Осы айдағы стипендия',
      statScholarSub: 'Төлем күні: 25 қараша 2026',
      todaySchedule: 'Бүгінгі күнделік',
      fullSchedule: 'Толық кесте →',
      subProg: 'Бағдарламалау негіздері',
      subMath: 'Жоғары математика',
      subEng: 'Академиялық ағылшын тілі',
      subSql: 'Дерекқорлар (SQL)',
      subWeb: 'Веб-технологиялар',
      subPe: 'Дене шынықтыру',
      nowTag: 'Қазір',
      upcomingDeadlines: 'Алдағы мерзімдер',
      allLink: 'Барлығы →',
      pomoTitle: 'Фокус-таймер (Pomodoro)',
      pomoStudy: 'Оқу 25 мин',
      pomoBreak: 'Үзіліс 5 мин',
      pomoStart: 'Бастау',
      pomoPause: 'Пауза',
      pomoReset: 'Қалпына келтіру',
      notesTitle: 'Жеке чек-лист (Жылдам жазбалар)',
      notePlaceholder: 'Жаңа іс қосу...',
      addBtn: 'Қосу',
      campusNews: 'Кампус жаңалықтары және хабарландырулар',
      fallSemester: 'Күзгі семестр',
      weekProgress: '10 / 15 апта',
      sessionDate: 'Қысқы сессия: 21 желтоқсаннан басталады.',
      tabGrades: 'Бағалар журналы',
      tabWeek: 'Апталық кесте',
      tabTranscript: 'Транскрипт · GPA',
      colSubject: 'Пән атауы',
      colTeacher: 'Оқытушы',
      colAtt: 'Қатысу',
      colScore: 'Аралық балл',
      colStatus: 'Мәртебе',
      examCalcTitle: 'Емтихан және стипендия калькуляторы (60% РК + 40% Емтихан)',
      calcRkLabel: 'Ағымдағы рейтинг (РК, 0–100)',
      calcTargetLabel: 'Мақсатты қорытынды балл',
      dayMon: 'Дүйсенбі',
      dayTue: 'Сейсенбі',
      dayWed: 'Сәрсенбі',
      dayThu: 'Бейсенбі',
      dayFri: 'Жұма',
      daySat: 'Сенбі',
      myTasksTitle: 'Менің тапсырмаларым',
      myTasksSub: 'Файлды тіркеп «Жіберу» батырмасын басыңыз — жұмыс оқытушы кабинетіне бірден түседі.',
      filterAll: 'Барлығы',
      filterOpen: 'Орындау керек',
      filterSent: 'Тексерілуде',
      filterGraded: 'Бағаланды',
      filterReturned: 'Қайта өңдеуге',
      allSubjectsOpt: 'Барлық пәндер',
      scopeAllOpt: 'Барлық түрлері',
      scopeGroupOpt: 'Топтық тапсырмалар',
      scopePersonalOpt: 'Жеке маған',
      taskSearchPh: 'Тапсырма немесе пән бойынша іздеу...',
      taskNotePh: 'Шешімге пікір немесе сілтеме (міндетті емес)...',
      personalBadge: 'Жеке сізге',
      groupBadge: 'Топтық',
      resubmitBtn: 'Қайта жіберу',
      syncDataBtn: 'Деректерді жаңарту',
      navFreeLib: 'Оқу материалдары кітапханасы',
      libSub: 'Оқытушылар жүктеген конспектілер, зертханалық нұсқаулықтар және файлдар',
      bookSearchPlaceholder: 'Материал немесе пән іздеу...',
      readDownload: 'Жүктеу',
      acadCalTitle: 'Академиялық күнтізбе · 2026–2027',
      cal1: '2-аралық бақылау апталығы',
      cal2: 'Қысқы емтихан сессиясының басталуы',
      cal3: 'Қысқы демалыс басталады',
      storeSub: 'Кампус мерчі мен оқу құралдары · Кампустан алу — тегін',
      addToCart: 'Себетке',
      cartTitle: 'Себет',
      cartEmpty: 'Себет әзірге бос.',
      cartTotalLabel: 'Жалпы сома:',
      pickupNote: 'Алып кету: Бас ғимарат, 1-қабат · Тегін',
      checkoutBtn: 'Тапсырыс беру',
      walletSub: 'Ыңғайлы қызметтер мен студенттік жеңілдіктерді бір жерден жоспарлаңыз.',
      wtabDiscounts: 'Студенттік жеңілдіктер',
      wtabCinema: 'Кино билеттері',
      wtabTrain: 'Пойыз билеттері',
      wtabFlight: 'Әуе билеттері',
      wtabNav: 'Қала навигаторы',
      discCinemaTitle: 'Киноға бірге барайық',
      discTrainTitle: 'Жолға жеңіл шығыңыз',
      discFlightTitle: 'Арманыңызға ұшыңыз',
      studentIdReq: 'Студенттік куәлік арқылы.',
      pickTicketBtn: 'Билеттерді таңдау',
      screenLabel: 'ЭКРАН',
      orderSummary: 'Тапсырыс үлгісі',
      ticketCost: 'Билет құны:',
      studentDisc: 'Студент жеңілдігі (−20%):',
      toPay: 'Төлем:',
      bookBtn: 'Брондау',
      tripSummary: 'Сапар үлгісі',
      studentTariff: 'Студент тарифі:',
      issueBtn: 'Рәсімдеу',
      routeTitle: 'Бағыт',
      teachersSub: 'Кеңес уақытына жазылу, кабинет нөмірлері және тікелей байланыс.',
      teacherSearchPlaceholder: 'Оқытушы немесе пән іздеу...',
      boardStatusLabel: 'КАМПУС ПАНЕЛІ · LIVE SYNC',
      bentoWalletLabel: 'Үлгерім · GPA',
      crownsUnit: 'крон',
      bentoStreakLabel: 'Үздіксіз стрик',
      bentoDuelTitle: 'Оқу тренажёры',
      bentoDuelSub: 'Пәндік тесттер · Дедлайн жеңілдігі',
      bentoDuelBtn: 'Ашу →',
      xpCardTitle: 'Тәжірибе шкаласы (XP) және жетістіктер',
      xpNextRank: 'Келесі деңгейге прогресс',
      ach1Title: 'Қарызсыз спринт',
      ach2Title: 'Python шебері',
      ach3Title: '12 күн серия',
      nextClassNow: 'Қазір сабақ жүріп жатыр',
      nextClassSoon: 'Келесі сабақ',
      nextClassTomorrow: 'Келесі сабақ · Ертең',
      timerLeftEnd: 'Аяқталуына дейін',
      timerLeftStart: 'Басталуына дейін',
      themeDefault: 'Графит · Изумруд',
      themeElectric: 'Графит · Электрик',
      themeAmber: 'Графит · Янтарь',
      themeLight: 'Ашық қабаттар',
      portalBgUpload: 'Порталдың өз фоны',
      portalBgReset: 'Фонды қалпына келтіру',
      checkInPinBtn: 'Белгілену (QR / PIN)',
      pinModalTitle: 'Сабаққа қатысуды белгілеу',
      scanQrBtn: '📷 Камерамен QR сканерлеу',
      scanQrPhotoBtn: '🖼 QR фотосы',
      stopCamBtn: 'Тоқтату',
      pinInputLabel: '4 таңбалы PIN-код',
      pinSubmitBtn: 'Растау · +20 XP',
      resetDemoBtn: 'Демо деректерді жаңарту',
      scholarOk: 'Стипендия сақталды · 52 372 ₸',
      scholarRisk: 'Стипендия қаупі (<70 балл)',
      scrollUseOwned: '+24с шиыршықты қолдану',
      scrollBuyUse: '+24с дедлайн (100 кр)',
      scrollPending: '+24с қаралуда',
      scrollApproved: '+24с ұзартылды',
      modalSlotLabel: 'Кеңес уақыты',
      modalMsgLabel: 'Сұрағыңыз',
      modalMsgPlaceholder: 'Қай тақырып немесе тапсырма бойынша сұрағыңыз бар?',
      sendReqBtn: 'Өтінім жіберу',
      chipNurbi: 'Нұрби · Студент',
      chipAidana: 'Айдана · Студент',
      chipTeacher: 'Данияр ағай · Оқытушы',
      book1Title: 'Python бағдарламалау негіздері',
      book1Meta: 'Д. Әбілов · 2025 · 240 бет · PDF',
      book2Title: 'Жоғары математика есептер жинағы',
      book2Meta: 'А. Омарова · 2024 · 312 бет · PDF',
      book3Title: 'SQL және дерекқорлар архитектурасы',
      book3Meta: 'Е. Сейітов · 2026 · 198 бет · PDF',
      book4Meta: 'М. Қасым · 2025 · 164 бет · PDF',
      prodBottle: 'Термобөтелке 500 мл',
      prodNote: 'Қалың дәптер A5',
      prodPens: 'Маркер + қалам (4 дана)',
      navPointA: 'Бас оқу ғимараты (Сарыарқа, 12)',
      navStep1: 'Кампус → аялдама · 4 мин',
      navStep2: '«Институт» · № 10 автобус',
      navStep3: '«Кітапхана»',
      navStep4: '«Орталық саябақ» · 12 мин',
      navMapA: 'Институт',
      navMapPark: 'Орталық саябақ',
      // Dynamic strings
      greetMorning: 'Қайырлы таң',
      greetDay: 'Қайырлы күн',
      greetEvening: 'Қайырлы кеш',
      greetNight: 'Қайырлы түн',
      statusOnline: 'Онлайн',
      statusClass: 'Сабақта',
      statusOffice: 'Кеңес уақыты',
      bookConsult: 'Кеңеске жазылу',
      writeEmail: 'Хат жазу',
      submitBtn: 'Жіберу',
      checkingTag: 'Тексерілуде',
      openTag: 'Ашық',
      noTasks: 'Бұл санатта тапсырма жоқ.',
      tasksCountSuffix: 'тапсырма',
      tasksSubFmt: (o, s) => `Орындау керек: ${o} · Тексерілуде: ${s}`,
      walletGreetFmt: (n) => `${n}, студенттік мүмкіндіктеріңіз осында`,
      journalMetaFmt: (name, group) => `${name} · ${group} · Орташа балл: 91,8 · Қатысу: 98%`,
      calcNeedFmt: (need) => need <= 0
        ? 'Сіз мақсатқа жеттіңіз! Емтиханнан кемі <strong>50 балл</strong> жеткілікті.'
        : need > 100
          ? `Бұл мақсатқа жету үшін <strong>${need}</strong> балл керек (100-ден жоғары).`
          : `Емтиханнан кемінде <strong>${need} / 100</strong> жинау қажет.`,
    },
    ru: {
      introSub: 'Больше времени на учёбу. Твой день. Твой кампус.',
      enterBtn: 'Войти',
      musicPlaceholder: 'Трек, альбом или исполнитель...',
      musicHint: 'Введите название трека для поиска',
      defaultTrack: 'Фоновая музыка',
      defaultArtist: 'SmartStudent Ambient',
      defaultAlbum: 'Фон кампуса · Web Audio',
      navFreeLib: 'Бесплатная библиотека',
      navAcadCal: 'Академический календарь',
      navCabinet: 'Личный кабинет',
      heroKicker: 'Единое пространство кампусной жизни',
      heroTitle: 'Больше времени на учёбу.<br />Остальное — здесь.',
      heroSub: 'Расписание, задания, бесплатная библиотека, студенческие скидки и Game Hub — всё в одной системе. SmartStudent напрямую связывает студентов и преподавателей.',
      openLibBtn: 'Открыть библиотеку',
      viewDemoBtn: 'Смотреть демо',
      metricBooks: 'Бесплатных книг',
      metricDiscounts: 'Скидки студентам',
      metricSync: 'Журнал и Game Hub',
      bannerTitle: 'Твой день. Твой кампус.',
      bannerSub: 'SmartStudent · Астана · 2026–2027',
      welcomeTitle: 'Добро пожаловать!',
      welcomeSub: 'Войдите в свой аккаунт студента или преподавателя.',
      roleStudent: 'Студент',
      roleTeacher: 'Преподаватель',
      emailLabel: 'Почта института',
      passLabel: 'Пароль',
      passPlaceholder: 'Введите пароль',
      feat1Title: 'Всё по порядку',
      feat1Desc: 'Расписание, оценки, посещаемость и дедлайны собраны на одной панели.',
      feat2Title: 'Прямая связь',
      feat2Desc: 'Сдача работ, запись на консультации и объявления синхронизируются мгновенно.',
      feat3Title: 'Учёба и мотивация',
      feat3Desc: 'Библиотека учебных материалов, 3D флеш-карточки и предметные тренажёры.',
      footerLeft: '© 2026 SmartStudent',
      footerRight: 'Единая цифровая платформа кампуса',
      instName: 'SmartStudent',
      instCity: 'Астана · 2026–2027',
      idCampusSub: 'SmartStudent · Астана',
      navGroupLabel: 'КАБИНЕТ СТУДЕНТА',
      secDashboard: 'Главная',
      secJournal: 'Дневник и журнал',
      secTasks: 'Задания',
      secFlashcards: 'Флеш-карточки',
      studentIdBtn: 'Студ. билет',
      notifTitle: 'Уведомления',
      notifReadAll: 'Прочитать все',
      fcTitle: 'Подготовка к сессии · 3D Флеш-карточки',
      fcSub: 'Нажмите на карточку, чтобы перевернуть. За пройденную колоду: +60 XP в Game Hub.',
      fcQuestionTag: 'Вопрос · Нажмите, чтобы перевернуть',
      fcAnswerTag: 'Ответ',
      fcRepeatBtn: 'Повторить позже',
      fcKnowBtn: 'Знаю!',
      cmdPlaceholder: 'Поиск раздела, материала, преподавателя или действия...',
      idModalTitle: 'Электронный студенческий билет',
      idHint: 'Покажите QR-билет на входе в учебный корпус.',
      secLibrary: 'Библиотека',
      secTeachers: 'Преподаватели',
      supportTitle: 'Есть вопрос?',
      supportSub: 'Свяжитесь с преподавателем через раздел консультаций.',
      changePwBtn: 'Сменить пароль',
      pwModalTitle: 'Смена пароля',
      pwCurLabel: 'Текущий пароль',
      pwNewLabel: 'Новый пароль (минимум 6 символов)',
      pwSaveBtn: 'Сохранить',
      logoutBtn: 'Выйти из аккаунта',
      goJournalBtn: 'Открыть дневник',
      statLessons: 'Пары сегодня',
      statLessonsVal: '3 пары',
      statLessonsSub: '09:00–14:20 · Все в кампусе',
      statTasks: 'Активные задания',
      statScholar: 'Стипендия в этом месяце',
      statScholarSub: 'Дата выплаты: 25 ноября 2026',
      todaySchedule: 'Расписание на сегодня',
      fullSchedule: 'Полное расписание →',
      subProg: 'Основы программирования',
      subMath: 'Высшая математика',
      subEng: 'Академический английский',
      subSql: 'Базы данных (SQL)',
      subWeb: 'Веб-технологии',
      subPe: 'Физическая культура',
      nowTag: 'Сейчас',
      upcomingDeadlines: 'Ближайшие дедлайны',
      allLink: 'Все →',
      pomoTitle: 'Фокус-таймер (Pomodoro)',
      pomoStudy: 'Учёба 25 мин',
      pomoBreak: 'Перерыв 5 мин',
      pomoStart: 'Старт',
      pomoPause: 'Пауза',
      pomoReset: 'Сброс',
      notesTitle: 'Личный чек-лист (Быстрые заметки)',
      notePlaceholder: 'Добавить задачу...',
      addBtn: 'Добавить',
      campusNews: 'Новости кампуса и объявления',
      fallSemester: 'Осенний семестр',
      weekProgress: '10 / 15 недель',
      sessionDate: 'Зимняя сессия начинается 21 декабря.',
      tabGrades: 'Журнал оценок',
      tabWeek: 'Недельное расписание',
      tabTranscript: 'Транскрипт · GPA',
      colSubject: 'Предмет',
      colTeacher: 'Преподаватель',
      colAtt: 'Посещаемость',
      colScore: 'Рейтинг',
      colStatus: 'Статус',
      examCalcTitle: 'Калькулятор экзамена и стипендии (60% РК + 40% Экзамен)',
      calcRkLabel: 'Текущий рейтинг (РК, 0–100)',
      calcTargetLabel: 'Желаемая итоговая оценка',
      dayMon: 'Понедельник',
      dayTue: 'Вторник',
      dayWed: 'Среда',
      dayThu: 'Четверг',
      dayFri: 'Пятница',
      daySat: 'Суббота',
      myTasksTitle: 'Мои задания',
      myTasksSub: 'Прикрепите файл или комментарий и нажмите «Отправить» — работа сразу появится у преподавателя.',
      filterAll: 'Все',
      filterOpen: 'Нужно сдать',
      filterSent: 'На проверке',
      filterGraded: 'Оценено',
      filterReturned: 'На доработку',
      allSubjectsOpt: 'Все дисциплины',
      scopeAllOpt: 'Все задания',
      scopeGroupOpt: 'Групповые',
      scopePersonalOpt: 'Личные мне',
      taskSearchPh: 'Поиск по названию, предмету или описанию...',
      taskNotePh: 'Комментарий к решению или ссылка (необязательно)...',
      personalBadge: 'Индивидуально вам',
      groupBadge: 'Для группы',
      resubmitBtn: 'Отправить повторно',
      syncDataBtn: 'Синхронизировать данные',
      navFreeLib: 'Библиотека учебных материалов',
      libSub: 'Конспекты, методички и файлы, загруженные вашими преподавателями',
      bookSearchPlaceholder: 'Поиск материала или предмета...',
      readDownload: 'Скачать файл',
      acadCalTitle: 'Академический календарь · 2026–2027',
      cal1: 'Неделя 2-го рубежного контроля',
      cal2: 'Начало зимней экзаменационной сессии',
      cal3: 'Начало зимних каникул',
      storeSub: 'Мерч кампуса и учебные принадлежности · Самовывоз бесплатно',
      addToCart: 'В корзину',
      cartTitle: 'Корзина',
      cartEmpty: 'Корзина пока пуста.',
      cartTotalLabel: 'Итого:',
      pickupNote: 'Самовывоз: Главный корпус, 1 этаж · Бесплатно',
      checkoutBtn: 'Оформить заказ',
      walletSub: 'Удобные сервисы и студенческие скидки в одном месте.',
      wtabDiscounts: 'Студенческие скидки',
      wtabCinema: 'Кинобилеты',
      wtabTrain: 'Ж/Д билеты',
      wtabFlight: 'Авиабилеты',
      wtabNav: 'Навигатор города',
      discCinemaTitle: 'Сходим в кино',
      discTrainTitle: 'Поездки со скидкой',
      discFlightTitle: 'Летите к мечте',
      studentIdReq: 'По студенческому билету.',
      pickTicketBtn: 'Выбрать билеты',
      screenLabel: 'ЭКРАН',
      orderSummary: 'Детали заказа',
      ticketCost: 'Стоимость билета:',
      studentDisc: 'Скидка студента (−20%):',
      toPay: 'К оплате:',
      bookBtn: 'Забронировать',
      tripSummary: 'Детали поездки',
      studentTariff: 'Студенческий тариф:',
      issueBtn: 'Оформить',
      routeTitle: 'Маршрут',
      teachersSub: 'Запись на консультацию (Office Hours), кабинеты и контакты.',
      teacherSearchPlaceholder: 'Поиск преподавателя или предмета...',
      boardStatusLabel: 'ПАНЕЛЬ КАМПУСА · LIVE SYNC',
      bentoWalletLabel: 'Успеваемость · GPA',
      crownsUnit: 'крон',
      bentoStreakLabel: 'Стрик подряд',
      bentoDuelTitle: 'Учебный тренажёр',
      bentoDuelSub: 'Тесты по предметам · Продление срока',
      bentoDuelBtn: 'Открыть →',
      xpCardTitle: 'Шкала опыта (XP) и достижения',
      xpNextRank: 'Прогресс до следующего уровня',
      ach1Title: 'Спринт без долгов',
      ach2Title: 'Алгоритмист Python',
      ach3Title: 'Серия 12 дней',
      nextClassNow: 'Сейчас идёт пара',
      nextClassSoon: 'Ближайшая пара',
      nextClassTomorrow: 'Ближайшая пара · Завтра',
      timerLeftEnd: 'До конца пары',
      timerLeftStart: 'До начала пары',
      themeDefault: 'Графит · Изумруд',
      themeElectric: 'Графит · Электрик',
      themeAmber: 'Графит · Янтарь',
      themeLight: 'Светлые слои',
      portalBgUpload: 'Свой фон портала',
      portalBgReset: 'Сбросить фон',
      checkInPinBtn: 'Отметиться (QR / PIN)',
      pinModalTitle: 'Отметка на занятии по QR / PIN',
      scanQrBtn: '📷 Сканировать QR камерой',
      scanQrPhotoBtn: '🖼 Фото QR',
      stopCamBtn: 'Стоп',
      pinInputLabel: '4-значный PIN-код',
      pinSubmitBtn: 'Подтвердить · +20 XP',
      resetDemoBtn: 'Сбросить демо-данные',
      scholarOk: 'Стипендия сохранена · 52 372 ₸',
      scholarRisk: 'Риск потери стипендии (<70)',
      scrollUseOwned: 'Применить Свиток (+24ч)',
      scrollBuyUse: '+24ч к дедлайну (100 кр)',
      scrollPending: '+24ч на рассмотрении',
      scrollApproved: '+24ч одобрено',
      modalSlotLabel: 'Время консультации',
      modalMsgLabel: 'Ваш вопрос',
      modalMsgPlaceholder: 'По какой теме или заданию у вас вопрос?',
      sendReqBtn: 'Отправить заявку',
      chipNurbi: 'Нұрби · Студент',
      chipAidana: 'Айдана · Студент',
      chipTeacher: 'Данияр · Преподаватель',
      book1Title: 'Основы программирования на Python',
      book1Meta: 'Д. Абилов · 2025 · 240 стр. · PDF',
      book2Title: 'Сборник задач по высшей математике',
      book2Meta: 'А. Омарова · 2024 · 312 стр. · PDF',
      book3Title: 'SQL и архитектура баз данных',
      book3Meta: 'Е. Сеитов · 2026 · 198 стр. · PDF',
      book4Meta: 'М. Касым · 2025 · 164 стр. · PDF',
      prodBottle: 'Термобутылка 500 мл',
      prodNote: 'Толстый блокнот A5',
      prodPens: 'Набор ручек и маркеров (4 шт.)',
      navPointA: 'Главный учебный корпус (Сарыарка, 12)',
      navStep1: 'Кампус → остановка · 4 мин',
      navStep2: '«Институт» · автобус № 10',
      navStep3: '«Библиотека»',
      navStep4: '«Центральный парк» · 12 мин',
      navMapA: 'Институт',
      navMapPark: 'Центральный парк',
      // Dynamic strings
      greetMorning: 'Доброе утро',
      greetDay: 'Добрый день',
      greetEvening: 'Добрый вечер',
      greetNight: 'Доброй ночи',
      statusOnline: 'Онлайн',
      statusClass: 'На паре',
      statusOffice: 'Консультация',
      bookConsult: 'Записаться',
      writeEmail: 'Написать',
      submitBtn: 'Отправить',
      checkingTag: 'На проверке',
      openTag: 'Открыто',
      noTasks: 'В этой категории заданий нет.',
      tasksCountSuffix: 'заданий',
      tasksSubFmt: (o, s) => `Нужно сдать: ${o} · На проверке: ${s}`,
      walletGreetFmt: (n) => `${n}, ваши студенческие скидки и сервисы`,
      journalMetaFmt: (name, group) => `${name} · ${group} · Средний балл: 91,8 · Посещаемость: 98%`,
      calcNeedFmt: (need) => need <= 0
        ? 'Цель уже достигнута! На экзамене достаточно набрать минимум <strong>50 баллов</strong>.'
        : need > 100
          ? `Для этой цели нужно <strong>${need}</strong> баллов (выше максимума 100).`
          : `На экзамене нужно набрать минимум <strong>${need} / 100</strong>.`,
    },
  };

  let currentLang = Store.getLang();
  const t = (key) => I18N[currentLang][key] || I18N.kk[key] || key;

  const welcomeView = document.getElementById('welcome-view');
  const appView = document.getElementById('app-view');
  const sidebar = document.getElementById('sidebar');
  const menuToggle = document.getElementById('menu-toggle');
  const breadcrumbCurrent = document.getElementById('breadcrumb-current');
  const navItems = document.querySelectorAll('.sidebar-nav .nav-item');
  const sections = document.querySelectorAll('.page-section');

  const sectionTitleKeys = {
    dashboard: 'secDashboard',
    journal: 'secJournal',
    tasks: 'secTasks',
    flashcards: 'secFlashcards',
    library: 'secLibrary',
    teachers: 'secTeachers',
  };

  let activeSectionId = 'dashboard';

  // ==================== TOAST & FLOATING REWARD FX ====================
  let toastTimer = null;
  function showToast(message) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  function spawnFloatingReward(text, anchorEl) {
    const badge = document.createElement('div');
    badge.className = 'float-reward';
    badge.textContent = text;
    const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight * 0.4, width: 0 };
    badge.style.left = `${rect.left + rect.width / 2}px`;
    badge.style.top = `${rect.top}px`;
    document.body.appendChild(badge);
    setTimeout(() => badge.remove(), 1300);
  }

  // ==================== LIVE CLOCK, GREETING & NEXT-CLASS COUNTDOWN ====================
  function formatHHMMSS(totalSec) {
    const safe = Math.max(0, Math.floor(totalSec));
    const hh = String(Math.floor(safe / 3600)).padStart(2, '0');
    const mm = String(Math.floor((safe % 3600) / 60)).padStart(2, '0');
    const ss = String(safe % 60).padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  function updateClockAndGreeting() {
    const now = new Date();
    const h = now.getHours();
    const clockEl = document.getElementById('live-clock');
    const welcomeClockEl = document.getElementById('welcome-live-clock');
    const dateEl = document.getElementById('live-date');
    const dashDateEl = document.getElementById('dash-date');
    const dashGreetEl = document.getElementById('dash-greeting');

    const locale = currentLang === 'ru' ? 'ru-RU' : 'kk-KZ';
    const timeStr = now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    if (clockEl) clockEl.textContent = timeStr;
    if (welcomeClockEl) welcomeClockEl.textContent = timeStr;
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
    }
    if (dashDateEl) {
      const fullDate = now.toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      const cap = fullDate.charAt(0).toUpperCase() + fullDate.slice(1);
      dashDateEl.textContent = `${cap} · ${now.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}`;
    }

    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const firstName = user.name.trim().split(/\s+/)[0] || user.name;
    let greetKey = 'greetDay';
    if (h >= 5 && h < 12) greetKey = 'greetMorning';
    else if (h >= 12 && h < 18) greetKey = 'greetDay';
    else if (h >= 18 && h < 23) greetKey = 'greetEvening';
    else greetKey = 'greetNight';

    if (dashGreetEl) {
      dashGreetEl.textContent = `${t(greetKey)}, ${firstName}!`;
    }

    // Живой трекер текущей / следующей пары + крупный таймер ЧЧ:ММ:СС (из БД сервера или дефолт)
    const secNow = h * 3600 + now.getMinutes() * 60 + now.getSeconds();
    const mins = Math.floor(secNow / 60);
    const todayDow = now.getDay() === 0 ? 7 : now.getDay();
    const serverSch = Store.getServerSchedule();
    const todayServerSlots = Array.isArray(serverSch)
      ? serverSch
          .filter((s) => s.dayOfWeek === todayDow)
          .map((s) => {
            const [sh, sm] = String(s.startTime || '09:00').split(':').map(Number);
            const [eh, em] = String(s.endTime || '10:20').split(':').map(Number);
            const tLabel = `${String(s.startTime).slice(0, 5)}–${String(s.endTime).slice(0, 5)}`;
            return {
              start: (sh || 9) * 60 + (sm || 0),
              end: (eh || 10) * 60 + (em || 20),
              timeLabel: tLabel,
              room: s.room || 'B-304',
              kk: `${s.subjectName} (${s.room})`,
              ru: `${s.subjectName} (${s.room})`,
              titleKk: s.subjectName,
              titleRu: s.subjectName,
              teacherKk: `${s.teacherName} · ${s.lessonType}`,
              teacherRu: `${s.teacherName} · ${s.lessonType}`,
            };
          })
          .sort((a, b) => a.start - b.start)
      : [];

    const slots = todayServerSlots.length ? todayServerSlots : [
      {
        start: 9 * 60,
        end: 10 * 60 + 20,
        timeLabel: '09:00–10:20',
        room: 'В-304',
        kk: 'Python (B-304)',
        ru: 'Python (B-304)',
        titleKk: 'Бағдарламалау негіздері',
        titleRu: 'Основы программирования',
        teacherKk: 'Данияр Әбілов · Практика',
        teacherRu: 'Данияр Абилов · Практика',
      },
      {
        start: 10 * 60 + 40,
        end: 12 * 60,
        timeLabel: '10:40–12:00',
        room: 'А-212',
        kk: 'Математика (A-212)',
        ru: 'Математика (A-212)',
        titleKk: 'Жоғары математика',
        titleRu: 'Высшая математика',
        teacherKk: 'Айсұлу Омарова · Лекция',
        teacherRu: 'Айсулу Омарова · Лекция',
      },
      {
        start: 13 * 60,
        end: 14 * 60 + 20,
        timeLabel: '13:00–14:20',
        room: 'С-108',
        kk: 'Ағылшын (C-108)',
        ru: 'Английский (C-108)',
        titleKk: 'Академиялық ағылшын тілі',
        titleRu: 'Академический английский',
        teacherKk: 'Меруерт Қасым · Семинар',
        teacherRu: 'Меруерт Касым · Семинар',
      },
    ];

    const cur = slots.find((s) => mins >= s.start && mins < s.end);
    const next = slots.find((s) => mins < s.start);

    const tickerEl = document.getElementById('class-ticker-text');
    if (tickerEl) {
      if (cur) {
        const left = cur.end - mins;
        tickerEl.textContent = currentLang === 'ru'
          ? `Сейчас: ${cur.ru} · ${left} мин`
          : `Қазір: ${cur.kk} · ${left} мин`;
      } else if (next) {
        const wait = next.start - mins;
        tickerEl.textContent = currentLang === 'ru'
          ? `Далее: ${next.ru} через ${wait} мин`
          : `Келесі: ${next.kk} (${wait} мин)`;
      } else {
        tickerEl.textContent = currentLang === 'ru' ? 'Пары на сегодня завершены' : 'Бүгінгі сабақтар аяқталды';
      }
    }

    const badgeEl = document.getElementById('next-class-badge');
    const roomEl = document.getElementById('next-class-room');
    const titleEl = document.getElementById('next-class-title');
    const teacherEl = document.getElementById('next-class-teacher');
    const timerLabelEl = document.getElementById('next-class-timer-label');
    const timerValEl = document.getElementById('next-class-timer');

    if (timerValEl) {
      const targetSlot = cur || next || slots[0];
      let remainSec = 0;
      if (cur) {
        remainSec = cur.end * 60 - secNow;
        if (badgeEl) {
          badgeEl.textContent = t('nextClassNow');
          badgeEl.className = 'status-tag status-green';
        }
        if (timerLabelEl) timerLabelEl.textContent = t('timerLeftEnd');
      } else if (next) {
        remainSec = next.start * 60 - secNow;
        if (badgeEl) {
          badgeEl.textContent = t('nextClassSoon');
          badgeEl.className = remainSec <= 1800 ? 'status-tag status-amber' : 'status-tag status-green';
        }
        if (timerLabelEl) timerLabelEl.textContent = t('timerLeftStart');
      } else {
        remainSec = (24 * 3600 - secNow) + slots[0].start * 60;
        if (badgeEl) {
          badgeEl.textContent = t('nextClassTomorrow');
          badgeEl.className = 'status-tag';
        }
        if (timerLabelEl) timerLabelEl.textContent = t('timerLeftStart');
      }

      if (roomEl) roomEl.textContent = `${targetSlot.room} · ${targetSlot.timeLabel}`;
      if (titleEl) titleEl.textContent = currentLang === 'ru' ? targetSlot.titleRu : targetSlot.titleKk;
      if (teacherEl) teacherEl.textContent = currentLang === 'ru' ? targetSlot.teacherRu : targetSlot.teacherKk;
      timerValEl.textContent = formatHHMMSS(remainSec);
    }
  }

  // ==================== APPLY LANGUAGE ====================
  function applyLanguage(lang) {
    currentLang = lang === 'ru' ? 'ru' : 'kk';
    Store.setLang(currentLang);
    document.documentElement.lang = currentLang;

    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.lang === currentLang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      const val = t(key);
      if (key === 'heroTitle') el.innerHTML = val;
      else el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    breadcrumbCurrent.textContent = t(sectionTitleKeys[activeSectionId] || 'secDashboard');
    syncProfileUI();
    applyPortalCustomBackground();
    updateClockAndGreeting();
    renderDashboardDynamic();
    renderStudentGrades();
    renderTasks();
    renderNotes();
    renderFlashcard();
    renderNotifications();
    renderLibrary(document.getElementById('book-search')?.value || '');
    renderTeachers(document.getElementById('teacher-search')?.value || '');
    updateExamCalc();
    updatePomoButtonLabel();
  }

  document.querySelectorAll('.lang-btn').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.lang));
  });

  // ==================== NAVIGATION ====================
  function switchSection(sectionId, fromPopState = false) {
    const prev = activeSectionId;
    activeSectionId = sectionTitleKeys[sectionId] ? sectionId : 'dashboard';
    navItems.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.section === activeSectionId);
    });
    sections.forEach((sec) => {
      sec.classList.toggle('active', sec.id === `section-${activeSectionId}`);
    });
    breadcrumbCurrent.textContent = t(sectionTitleKeys[activeSectionId]);
    localStorage.setItem('smartstudent_active_section', activeSectionId);
    sidebar.classList.remove('open');
    if (['dashboard', 'journal', 'tasks'].includes(activeSectionId) && Store.getCurrentUser()?.serverBacked) {
      void Store.syncStudentFromServer();
    }
    if (!fromPopState && prev !== activeSectionId && !appView.classList.contains('hidden')) {
      window.history.pushState({ ssSection: activeSectionId }, '');
    }
  }

  function openCabinet(sectionId = 'dashboard') {
    welcomeView.classList.add('hidden');
    appView.classList.remove('hidden');
    syncProfileUI();
    applyPortalCustomBackground();
    updateClockAndGreeting();
    renderDashboardDynamic();
    renderStudentGrades();
    renderTasks();
    renderNotes();
    renderLibrary(document.getElementById('book-search')?.value || '');
    renderTeachers(document.getElementById('teacher-search')?.value || '');
    renderNotifications();
    switchSection(sectionId);
    if (pendingAttPin) {
      const p = pendingAttPin;
      pendingAttPin = null;
      void submitAttendancePinCode(p);
    }
  }

  async function closeCabinet() {
    await Store.apiLogout();
    appView.classList.add('hidden');
    welcomeView.classList.remove('hidden');
    sidebar.classList.remove('open');
    showToast(currentLang === 'ru' ? 'Вы вышли из аккаунта' : 'Аккаунттан шықтыңыз');
  }

  navItems.forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.section));
  });

  document.querySelectorAll('[data-go]').forEach((btn) => {
    btn.addEventListener('click', () => switchSection(btn.dataset.go));
  });

  document.querySelectorAll('[data-demo-section]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!Store.getCurrentUser()) Store.setCurrentUser(Store.ACCOUNTS[0]);
      openCabinet(btn.dataset.demoSection);
    });
  });

  document.getElementById('open-cabinet-top')?.addEventListener('click', () => {
    if (!Store.getCurrentUser()) Store.setCurrentUser(Store.ACCOUNTS[0]);
    openCabinet('dashboard');
  });

  document.getElementById('open-student-demo-hero')?.addEventListener('click', () => {
    Store.setCurrentUser(Store.ACCOUNTS[0]);
    openCabinet('dashboard');
  });

  document.getElementById('logout-btn').addEventListener('click', closeCabinet);
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar.classList.toggle('open');
  });
  document.querySelector('.app-main')?.addEventListener('click', () => {
    if (sidebar.classList.contains('open')) sidebar.classList.remove('open');
  });

  // Компактное сворачивание плеера (на мобильном свёрнут по умолчанию)
  const playerExpandBtn = document.getElementById('player-expand-btn');
  const playerCollapseBtn = document.getElementById('player-collapse-btn');
  if (window.innerWidth <= 960) {
    document.getElementById('music-player')?.classList.add('collapsed');
  }
  playerExpandBtn?.addEventListener('click', () => {
    document.getElementById('music-player')?.classList.remove('collapsed');
  });
  playerCollapseBtn?.addEventListener('click', () => {
    document.getElementById('music-player')?.classList.add('collapsed');
  });

  const gameHubBtn = document.getElementById('gamehub-placeholder');
  if (gameHubBtn) {
    gameHubBtn.addEventListener('click', () => {
      window.location.href = 'gamehub.html';
    });
  }

  // ==================== LOGIN, REGISTRATION & PROFILE SYNC ====================
  const loginForm = document.getElementById('login-form');
  const emailInput = document.getElementById('login-email');
  const passInput = document.getElementById('login-password');
  const loginError = document.getElementById('login-error');

  async function handleLogin() {
    loginError.textContent = '';
    const email = (emailInput.value || '').trim().toLowerCase();
    const pass = (passInput.value || '').trim();

    if (!email || !pass) {
      loginError.textContent = currentLang === 'ru' ? 'Введите почту и пароль.' : 'Пошта мен құпиясөзді енгізіңіз.';
      return;
    }

    const submitBtn = document.getElementById('real-login-btn');
    if (submitBtn) submitBtn.disabled = true;
    try {
      const res = await Store.apiLogin(email, pass);
      if (!res.ok) {
        loginError.textContent = res.message || (currentLang === 'ru'
          ? 'Неверная почта или пароль.'
          : 'Пошта немесе құпиясөз қате.');
        return;
      }

      const user = res.user;
      sessionStorage.setItem('smartstudent_entered', 'true');
      if (user.role === 'teacher') {
        window.location.href = 'teacher.html';
      } else {
        if (user.serverBacked) {
          await Store.syncStudentFromServer();
        }
        openCabinet('dashboard');
        showToast(currentLang === 'ru' ? `Добро пожаловать, ${user.name}!` : `Қош келдіңіз, ${user.name}!`);
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  }

  loginForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    handleLogin();
  });

  function syncProfileUI() {
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const firstName = user.name.trim().split(/\s+/)[0] || user.name;
    const initials = Store.getInitials(user.name);

    const userNameEl = document.getElementById('user-name');
    const userGroupEl = document.getElementById('user-group');
    const avatarEl = document.getElementById('user-avatar');
    const journalMetaEl = document.getElementById('journal-meta');

    if (userNameEl) {
      const badgeTitle = user.activeTitle ? ` · ${user.activeTitle}` : '';
      userNameEl.textContent = `${user.name}${badgeTitle}`;
    }
    if (userGroupEl) userGroupEl.textContent = `${user.group} · ${user.course || '2-курс'}`;
    if (journalMetaEl) journalMetaEl.textContent = I18N[currentLang].journalMetaFmt(user.name, user.group);

    if (avatarEl) {
      const gh = Store.getGameHubState(user.email);
      const hasGold = Boolean(user.hasGoldFrame || gh.hasGoldFrame);
      avatarEl.style.border = hasGold ? '2px solid #F59E0B' : '';
      avatarEl.style.boxShadow = hasGold ? '0 0 0 3px rgba(245,158,11,0.22)' : '';
      const savedAva = localStorage.getItem(Store.getAvatarKey(user.email));
      if (savedAva) {
        avatarEl.style.backgroundImage = `url(${savedAva})`;
        avatarEl.textContent = '';
      } else {
        avatarEl.style.backgroundImage = '';
        avatarEl.textContent = initials;
      }
    }
  }

  // ==================== DASHBOARD, SCHEDULE, TRANSCRIPT & TASKS ====================
  let currentTaskFilter = 'all';
  let taskSubjectVal = '';
  let taskScopeVal = 'ALL';
  let taskSearchVal = '';
  const pendingTaskFiles = new Map();
  const pendingTaskNotes = new Map();

  function getTaskSemanticStatusClass(item) {
    if (item.returned || item.myStatus === 'RETURNED') return 'status-coral';
    if (item.graded || item.myStatus === 'GRADED') return 'status-green';
    if (item.status === 'sent' || item.myStatus === 'SUBMITTED') return 'status-green';
    const raw = `${item.daysLeft || ''} ${item.daysLeftRu || ''}`.toLowerCase();
    if (raw.includes('просроч') || raw.includes('өтті') || raw.includes('0 ')) return 'status-coral';
    const match = raw.match(/(\d+)/);
    if (match && Number(match[1]) <= 4) return 'status-amber';
    return '';
  }

  function renderDashboardDynamic() {
    const tasks = Store.getTasks();
    const openTasks = tasks.filter((tItem) => tItem.status === 'open');
    const sentTasks = tasks.filter((tItem) => tItem.status === 'sent');

    const badge = document.getElementById('tasks-nav-badge');
    const countEl = document.getElementById('dash-tasks-count');
    const subEl = document.getElementById('dash-tasks-sub');

    if (badge) badge.textContent = String(openTasks.length);
    if (countEl) countEl.textContent = `${openTasks.length} ${t('tasksCountSuffix')}`;
    if (subEl) subEl.textContent = I18N[currentLang].tasksSubFmt(openTasks.length, sentTasks.length);

    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const gh = Store.getGameHubState(user.email);
    const gpaEl = document.getElementById('dash-gpa-val');
    const crownsEl = document.getElementById('dash-crowns-val');
    const streakEl = document.getElementById('dash-streak-val');
    const lvlEl = document.getElementById('dash-xp-lvl');
    const xpReadoutEl = document.getElementById('dash-xp-readout');
    const xpSegWrap = document.getElementById('dash-xp-segments');

    if (gpaEl) gpaEl.textContent = Number(user.gpa || 3.85).toFixed(2);
    if (crownsEl) crownsEl.textContent = String(gh.gold ?? 100);
    if (streakEl) {
      const streakDays = Number(localStorage.getItem('smartstudent_streak_days') || '1');
      streakEl.textContent = currentLang === 'ru' ? `${streakDays} дн.` : `${streakDays} күн`;
    }
    if (lvlEl) lvlEl.textContent = `LVL ${gh.lvl || 7}`;
    if (xpReadoutEl) xpReadoutEl.textContent = `${(gh.xp || 0).toLocaleString('ru-RU')} / 1 000 XP`;
    if (xpSegWrap) {
      const filledCount = Math.min(10, Math.max(1, Math.round(((gh.xp || 0) / 1000) * 10)));
      xpSegWrap.querySelectorAll('.xp-seg').forEach((seg, idx) => {
        seg.classList.toggle('filled', idx < filledCount);
      });
    }

    // Dynamic Today Schedule on Dashboard
    const todayWrap = document.getElementById('dash-today-schedule');
    if (todayWrap) {
      const serverSch = Store.getServerSchedule();
      if (Array.isArray(serverSch) && serverSch.length > 0) {
        const now = new Date();
        const nowMins = now.getHours() * 60 + now.getMinutes();
        const todayDow = now.getDay() === 0 ? 1 : now.getDay();
        let daySlots = serverSch.filter((s) => s.dayOfWeek === todayDow);
        if (!daySlots.length) {
          const minDow = Math.min(...serverSch.map((s) => s.dayOfWeek));
          daySlots = serverSch.filter((s) => s.dayOfWeek === minDow);
        }
        daySlots.sort((a, b) => String(a.startTime).localeCompare(String(b.startTime)));
        todayWrap.innerHTML = daySlots.slice(0, 4).map((s) => {
          const [sh, sm] = String(s.startTime || '09:00').split(':').map(Number);
          const [eh, em] = String(s.endTime || '10:20').split(':').map(Number);
          const isNow = s.dayOfWeek === (now.getDay() === 0 ? 7 : now.getDay())
            && nowMins >= (sh * 60 + sm) && nowMins < (eh * 60 + em);
          return `
            <div class="schedule-item ${isNow ? 'current' : ''}">
              <div class="schedule-time">${esc(String(s.startTime).slice(0, 5))}–${esc(String(s.endTime).slice(0, 5))}</div>
              <div class="schedule-info">
                <strong>${esc(s.subjectName)}</strong>
                <span>${esc(s.room)} · ${esc(s.teacherName)} · ${esc(s.lessonType)}</span>
              </div>
              ${isNow ? `<span class="status-tag status-blue">${esc(t('nowTag'))}</span>` : ''}
            </div>
          `;
        }).join('');
      }
    }

    const deadlinesEl = document.getElementById('dash-deadlines');
    if (deadlinesEl) {
      const sortedForDash = [...tasks].sort((a, b) => (a.status === 'open' ? -1 : 1) - (b.status === 'open' ? -1 : 1));
      deadlinesEl.innerHTML = sortedForDash.slice(0, 4).map((item) => {
        const subTxt = (currentLang === 'ru' && item.subjectRu) ? item.subjectRu : item.subject;
        const titleTxt = (currentLang === 'ru' && item.titleRu) ? item.titleRu : item.title;
        const dueTxt = (currentLang === 'ru' && item.dueRu) ? item.dueRu : item.due;
        const daysTxt = (currentLang === 'ru' && item.daysLeftRu) ? item.daysLeftRu : (item.daysLeft || t('openTag'));
        const semCls = getTaskSemanticStatusClass(item);
        const statusTxt = item.graded
          ? `${currentLang === 'ru' ? 'Оценено' : 'Бағаланды'}: ${item.score}`
          : (item.status === 'sent' ? t('checkingTag') : daysTxt);
        return `
          <div class="deadline-item">
            <div>
              <div class="task-badges-row">
                <span class="subject-tag">${esc(subTxt)}</span>
                ${item.personal ? `<span class="personal-task-tag">${esc(t('personalBadge'))}</span>` : ''}
              </div>
              <strong>${esc(titleTxt)}</strong>
              <span class="muted small">${esc(dueTxt)}</span>
            </div>
            <span class="status-tag ${semCls}">${esc(statusTxt)}</span>
          </div>
        `;
      }).join('');
    }

    const newsEl = document.getElementById('dash-news-list');
    if (newsEl) {
      const announcements = Store.getAnnouncements();
      newsEl.innerHTML = announcements.length
        ? announcements.slice(0, 4).map((n) => {
            const titleTxt = (currentLang === 'ru' && n.titleRu) ? n.titleRu : n.title;
            const bodyTxt = (currentLang === 'ru' && n.bodyRu) ? n.bodyRu : n.body;
            return `
              <div class="news-item">
                <div class="news-item-head">
                  <strong>${esc(titleTxt)}</strong>
                  <span class="muted small">${esc(n.date || '')}</span>
                </div>
                <p class="muted small">${esc(bodyTxt)}</p>
              </div>
            `;
          }).join('')
        : `<p class="muted small">${currentLang === 'ru' ? 'Объявлений пока нет.' : 'Хабарландырулар әзірге жоқ.'}</p>`;
    }
  }

  function gradePillInfo(score) {
    if (score >= 90) return { label: `A (4.0)`, cls: 'status-green' };
    if (score >= 85) return { label: `A− (3.67)`, cls: 'status-green' };
    if (score >= 75) return { label: `B+ (3.33)`, cls: 'status-blue' };
    if (score >= 70) return { label: `B (3.0)`, cls: 'status-blue' };
    if (score >= 60) return { label: `C (2.0)`, cls: 'status-amber' };
    return { label: `F (0.0)`, cls: 'status-coral' };
  }

  function renderWeeklySchedule() {
    const grid = document.getElementById('student-week-grid');
    if (!grid) return;
    const parityFilter = document.getElementById('student-week-parity')?.value || 'ALL';
    const serverSch = Store.getServerSchedule();

    const dayKeys = [
      { dow: 1, key: 'dayMon' },
      { dow: 2, key: 'dayTue' },
      { dow: 3, key: 'dayWed' },
      { dow: 4, key: 'dayThu' },
      { dow: 5, key: 'dayFri' },
      { dow: 6, key: 'daySat' },
    ];

    const fallbackSlots = [
      { dayOfWeek: 1, startTime: '09:00', endTime: '10:20', subjectName: t('subProg'), room: 'B-304', teacherName: 'Данияр Әбілов', lessonType: 'Практика', weekParity: 'ALL' },
      { dayOfWeek: 1, startTime: '10:40', endTime: '12:00', subjectName: t('subMath'), room: 'A-212', teacherName: 'Айсұлу Омарова', lessonType: 'Лекция', weekParity: 'ALL' },
      { dayOfWeek: 2, startTime: '09:00', endTime: '10:20', subjectName: t('subSql'), room: 'B-205', teacherName: 'Ерлан Сейітов', lessonType: 'Лабораторная', weekParity: 'ALL' },
      { dayOfWeek: 3, startTime: '10:40', endTime: '12:00', subjectName: t('subEng'), room: 'C-108', teacherName: 'Меруерт Қасым', lessonType: 'Семинар', weekParity: 'ALL' },
    ];

    const rawSlots = (Array.isArray(serverSch) && serverSch.length > 0) ? serverSch : fallbackSlots;
    const slots = rawSlots.filter((s) => {
      if (parityFilter === 'ALL') return true;
      const wp = (s.weekType || s.weekParity || 'ALL').toUpperCase();
      return wp === 'ALL' || wp === parityFilter;
    });

    const renderedDays = dayKeys
      .map((d) => ({
        title: t(d.key),
        items: slots
          .filter((s) => Number(s.dayOfWeek) === d.dow)
          .sort((a, b) => String(a.startTime).localeCompare(String(b.startTime))),
      }))
      .filter((d) => d.items.length > 0);

    if (!renderedDays.length) {
      grid.innerHTML = `<div class="card"><p class="muted small">${currentLang === 'ru' ? 'На выбранной неделе пар нет.' : 'Таңдалған аптада сабақ жоқ.'}</p></div>`;
      return;
    }

    grid.innerHTML = renderedDays.map((day) => `
      <article class="card">
        <h3 class="day-title">${esc(day.title)}</h3>
        ${day.items.map((item) => `
          <div class="mini-lesson">
            <span>${esc(String(item.startTime).slice(0, 5))}–${esc(String(item.endTime).slice(0, 5))}</span>
            <strong>${esc(item.subjectName)}</strong>
            <small>${esc(item.room)} · ${esc(item.teacherName)} · ${esc(item.lessonType)}</small>
          </div>
        `).join('')}
      </article>
    `).join('');
  }

  document.getElementById('student-week-parity')?.addEventListener('change', renderWeeklySchedule);

  function renderTranscript() {
    const box = document.getElementById('student-transcript-box');
    if (!box) return;
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const trData = Store.getServerTranscript();

    if (trData && Array.isArray(trData.semesters) && trData.semesters.length) {
      box.innerHTML = `
        <div class="transcript-kpis">
          <div class="card" style="padding:14px 16px;">
            <span class="muted small">${currentLang === 'ru' ? 'Кумулятивный GPA' : 'Жалпы GPA'}</span>
            <strong class="mono-num" style="display:block; font-size:1.5rem; margin-top:4px; color:var(--accent);">${Number(trData.cumulativeGpa || 0).toFixed(2)}</strong>
          </div>
          <div class="card" style="padding:14px 16px;">
            <span class="muted small">${currentLang === 'ru' ? 'Освоено кредитов (ECTS)' : 'Меңгерілген кредиттер (ECTS)'}</span>
            <strong class="mono-num" style="display:block; font-size:1.5rem; margin-top:4px;">${esc(trData.totalCredits || 0)}</strong>
          </div>
          <div class="card" style="padding:14px 16px;">
            <span class="muted small">${currentLang === 'ru' ? 'Номер студ. билета' : 'Студенттік билет №'}</span>
            <strong class="mono-num" style="display:block; font-size:1.15rem; margin-top:6px;">${esc(trData.cardNumber || user.cardNumber || 'ST-2026-0148')}</strong>
          </div>
        </div>
        ${trData.semesters.map((sem) => `
          <article class="card table-wrap" style="margin-bottom:14px;">
            <div class="card-head">
              <h3>${esc(sem.semesterLabel)}</h3>
              <span class="status-tag status-green mono-num">GPA ${Number(sem.semesterGpa || 0).toFixed(2)}</span>
            </div>
            <table class="data-table">
              <thead>
                <tr>
                  <th>${currentLang === 'ru' ? 'Код' : 'Код'}</th>
                  <th>${esc(t('colSubject'))}</th>
                  <th>ECTS</th>
                  <th>${esc(t('colScore'))}</th>
                  <th>GPA</th>
                </tr>
              </thead>
              <tbody>
                ${(sem.courses || []).map((c) => `
                  <tr>
                    <td class="mono-num">${esc(c.subjectCode)}</td>
                    <td><strong>${esc(c.subjectName)}</strong></td>
                    <td>${esc(c.credits)}</td>
                    <td><strong>${Math.round(Number(c.finalScore || 0))} / 100</strong></td>
                    <td><span class="status-tag status-green mono-num">${esc(c.letterGrade)} (${Number(c.gpaPoints || 0).toFixed(2)})</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </article>
        `).join('')}
      `;
      return;
    }

    box.innerHTML = `
      <div class="card">
        <p class="muted small">${currentLang === 'ru'
          ? `Студент: ${user.name} (${user.group}) · Билет: ${user.cardNumber || 'ST-2026-0148'} · GPA синхронизируется с сервером.`
          : `Студент: ${user.name} (${user.group}) · Билет: ${user.cardNumber || 'ST-2026-0148'} · GPA сервермен синхрондалады.`}</p>
      </div>
    `;
  }

  function renderStudentGrades() {
    const tbody = document.getElementById('student-grades-body');
    if (!tbody) return;
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const serverJournal = Store.getServerJournal();

    let subjects;
    if (user.serverBacked && Array.isArray(serverJournal) && serverJournal.length > 0) {
      subjects = serverJournal.map((r) => ({
        title: r.subjectName,
        teacher: r.teacherName,
        att: r.attendance?.attendancePercent ?? 100,
        score: Math.round(Number(r.finalScore || 0)),
      }));
    } else {
      const pyRow = Store.getStudentJournalRow(user.email, user.name);
      const pyAtt = pyRow.att === 'p' ? 100 : pyRow.att === 'l' ? 94 : 82;
      subjects = [
        { title: t('subProg'), teacher: 'Данияр Әбілов', att: pyAtt, score: pyRow.avg },
        { title: t('subMath'), teacher: 'Айсұлу Омарова', att: 94, score: 88 },
        { title: t('subEng'), teacher: 'Меруерт Қасым', att: 96, score: 91 },
        { title: t('subSql'), teacher: 'Ерлан Сейітов', att: 98, score: 93 },
        { title: t('subWeb'), teacher: 'Алина Нұрлан', att: 95, score: 85 },
      ];
    }

    tbody.innerHTML = subjects.map((sub) => {
      const g = gradePillInfo(sub.score);
      return `
        <tr>
          <td><strong>${esc(sub.title)}</strong></td>
          <td>${esc(sub.teacher)}</td>
          <td>${sub.att}%</td>
          <td><strong>${sub.score} / 100</strong></td>
          <td><span class="status-tag ${g.cls}">${g.label}</span></td>
        </tr>
      `;
    }).join('');

    const totalAvg = subjects.length
      ? (subjects.reduce((s, x) => s + x.score, 0) / subjects.length).toFixed(1).replace('.', ',')
      : '0,0';
    const totalAtt = subjects.length
      ? Math.round(subjects.reduce((s, x) => s + x.att, 0) / subjects.length)
      : 100;
    const hasRisk = subjects.some((x) => x.score < 70 || x.att < 85);

    const journalMetaEl = document.getElementById('journal-meta');
    if (journalMetaEl) {
      journalMetaEl.textContent = currentLang === 'ru'
        ? `${user.name} · ${user.group} · Средний балл: ${totalAvg} · Посещаемость: ${totalAtt}%`
        : `${user.name} · ${user.group} · Орташа балл: ${totalAvg} · Қатысу: ${totalAtt}%`;
    }

    const schPill = document.getElementById('scholarship-pill');
    if (schPill) {
      schPill.textContent = hasRisk ? t('scholarRisk') : t('scholarOk');
      schPill.className = `status-tag ${hasRisk ? 'status-coral' : 'status-green'}`;
    }

    renderWeeklySchedule();
    renderTranscript();
  }

  function populateTaskSubjectOptions(tasks) {
    const sel = document.getElementById('student-task-subject');
    if (!sel) return;
    const uniqueSubjects = Array.from(new Set(
      tasks.map((item) => (currentLang === 'ru' && item.subjectRu) ? item.subjectRu : item.subject).filter(Boolean)
    ));
    const prev = taskSubjectVal;
    sel.innerHTML = `<option value="">${esc(t('allSubjectsOpt'))}</option>` +
      uniqueSubjects.map((s) => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
    if (uniqueSubjects.includes(prev)) sel.value = prev;
    else taskSubjectVal = '';
  }

  function renderTasks() {
    const listEl = document.getElementById('tasks-list');
    if (!listEl) return;

    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const gh = Store.getGameHubState(user.email);
    const ownsScroll = Array.isArray(gh.boughtItems) && gh.boughtItems.some((it) => String(it).toLowerCase().includes('свиток') || String(it).toLowerCase().includes('шиыршық'));
    const allScrolls = Store.getScrolls();
    const allSubs = Store.getSubmissions();

    const tasks = Store.getTasks();
    populateTaskSubjectOptions(tasks);

    const filtered = tasks.filter((item) => {
      const subTxt = (currentLang === 'ru' && item.subjectRu) ? item.subjectRu : item.subject;
      const titleTxt = (currentLang === 'ru' && item.titleRu) ? item.titleRu : item.title;
      const isGraded = Boolean(item.graded || item.myStatus === 'GRADED');
      const isReturned = Boolean(item.returned || item.myStatus === 'RETURNED');
      const isPendingCheck = !isGraded && !isReturned && (item.status === 'sent' || item.myStatus === 'SUBMITTED');
      const isOpenToSubmit = !isGraded && !isPendingCheck;

      if (currentTaskFilter === 'open' && !isOpenToSubmit) return false;
      if (currentTaskFilter === 'sent' && !isPendingCheck) return false;
      if (currentTaskFilter === 'graded' && !isGraded) return false;
      if (currentTaskFilter === 'returned' && !isReturned) return false;

      if (taskSubjectVal && subTxt !== taskSubjectVal) return false;
      if (taskScopeVal === 'GROUP' && item.personal) return false;
      if (taskScopeVal === 'PERSONAL' && !item.personal) return false;

      if (taskSearchVal) {
        const hay = `${titleTxt || ''} ${subTxt || ''} ${item.description || ''} ${item.teacherName || ''}`.toLowerCase();
        if (!hay.includes(taskSearchVal)) return false;
      }
      return true;
    });

    if (!filtered.length) {
      listEl.innerHTML = `<div class="card"><p class="muted small">${esc(t('noTasks'))}</p></div>`;
      return;
    }

    listEl.innerHTML = filtered.map((item) => {
      const subTxt = (currentLang === 'ru' && item.subjectRu) ? item.subjectRu : item.subject;
      const titleTxt = (currentLang === 'ru' && item.titleRu) ? item.titleRu : item.title;
      const dueTxt = (currentLang === 'ru' && item.dueRu) ? item.dueRu : item.due;
      const daysTxt = (currentLang === 'ru' && item.daysLeftRu) ? item.daysLeftRu : (item.daysLeft || t('openTag'));

      const matchedSub = allSubs.find((s) =>
        (s.email === user.email || s.student === user.name) &&
        (s.taskId === item.id || s.task.includes(item.title))
      );

      const matchedScroll = allScrolls.find((sc) =>
        (sc.email === user.email || sc.student === user.name) &&
        (sc.taskId === item.id || sc.assignmentId === item.id || sc.task.includes(item.title))
      );

      const isGraded = Boolean(item.graded) || Boolean(matchedSub && matchedSub.graded);
      const isReturned = Boolean(item.returned || item.myStatus === 'RETURNED');
      const isPendingCheck = !isGraded && !isReturned && (item.status === 'sent' || item.myStatus === 'SUBMITTED');
      const canUpload = !isGraded && !isPendingCheck;

      const finalScoreVal = item.score !== null && item.score !== undefined ? item.score : matchedSub?.score;
      const finalCommentVal = item.comment || matchedSub?.comment || '';
      const extStatus = (item.extensionStatus || matchedScroll?.status || '').toUpperCase();

      let badgeHtml = '';
      if (isGraded) {
        badgeHtml = `<span class="status-tag status-green">${currentLang === 'ru' ? 'Оценено' : 'Бағаланды'}: ${esc(finalScoreVal)} / ${esc(item.maxScore || 100)}</span>`;
      } else if (isReturned) {
        badgeHtml = `<span class="status-tag status-coral">${esc(t('filterReturned'))}</span>`;
      } else if (extStatus === 'APPROVED') {
        badgeHtml = `<span class="status-tag status-green">${esc(t('scrollApproved'))}</span>`;
      } else {
        badgeHtml = `<span class="status-tag ${getTaskSemanticStatusClass(item)}">${isPendingCheck ? t('checkingTag') : esc(daysTxt)}</span>`;
      }

      const teacherFiles = Array.isArray(item.teacherFiles) ? item.teacherFiles : [];
      const teacherAttachmentsHtml = teacherFiles.length
        ? `<div class="attachment-block">
            <span class="attachment-block-label">${currentLang === 'ru' ? `Материалы от преподавателя (${teacherFiles.length})` : `Оқытушы тіркеген файлдар (${teacherFiles.length})`}:</span>
            <div class="attachment-pills">
              ${teacherFiles.map((tf) => {
                const sz = Store.formatFileSize(tf.sizeBytes);
                return `<a class="attachment-pill" href="${esc(tf.url)}" target="_blank" rel="noopener">⬇ ${esc(tf.fileName)}${sz ? ` <small>${esc(sz)}</small>` : ''}</a>`;
              }).join('')}
            </div>
          </div>`
        : '';

      const submittedFiles = Array.isArray(item.submittedFiles) && item.submittedFiles.length
        ? item.submittedFiles
        : ((item.hasFile && item.submissionId)
            ? [{ id: 0, fileName: item.fileName || 'file', sizeBytes: 0, url: Store.buildApiUrl(`/api/submissions/${item.submissionId}/file`) }]
            : []);

      const fileDownloadHtml = submittedFiles.length
        ? `<div class="attachment-block">
            <span class="attachment-block-label">${currentLang === 'ru' ? `Ваши отправленные файлы (${submittedFiles.length})` : `Жіберілген файлдарыңыз (${submittedFiles.length})`}:</span>
            <div class="attachment-pills">
              ${submittedFiles.map((sf) => {
                const sz = Store.formatFileSize(sf.sizeBytes);
                return `<a class="attachment-pill" href="${esc(sf.url)}" target="_blank" rel="noopener">⬇ ${esc(sf.fileName)}${sz ? ` <small>${esc(sz)}</small>` : ''}</a>`;
              }).join('')}
            </div>
          </div>`
        : '';

      const queuedFiles = pendingTaskFiles.get(item.id) || [];
      const savedDraftNote = pendingTaskNotes.get(item.id) || '';
      const attachBtnLabel = queuedFiles.length > 0
        ? (currentLang === 'ru' ? `+ Добавить ещё файл (${queuedFiles.length})` : `+ Тағы файл қосу (${queuedFiles.length})`)
        : (currentLang === 'ru' ? '+ Прикрепить файлы' : '+ Файл тіркеу');

      const queuedChipsHtml = queuedFiles.length
        ? `<div class="queued-files-row">
            ${queuedFiles.map((qf, idx) => {
              const sz = Store.formatFileSize(qf.size);
              return `<span class="queued-file-chip">
                <span>${esc(qf.name)}</span>
                ${sz ? `<small>${esc(sz)}</small>` : ''}
                <button type="button" class="queued-file-remove" data-rm-task="${item.id}" data-rm-idx="${idx}" title="${currentLang === 'ru' ? 'Убрать файл' : 'Өшіру'}">✕</button>
              </span>`;
            }).join('')}
          </div>`
        : '';

      let teacherFeedbackHtml = '';
      if (isGraded && finalCommentVal) {
        teacherFeedbackHtml = `<div style="margin-top:10px; padding:9px 12px; border-radius:8px; background:var(--success-soft); border:1px solid var(--success-border); font-size:0.82rem; color:var(--success-text);">
            <strong>${currentLang === 'ru' ? 'Комментарий преподавателя' : 'Оқытушы пікірі'}:</strong> ${esc(finalCommentVal)}
          </div>`;
      } else if (isReturned) {
        teacherFeedbackHtml = `<div style="margin-top:10px; padding:9px 12px; border-radius:8px; background:var(--danger-soft); border:1px solid var(--danger-border); font-size:0.82rem; color:var(--danger-text);">
            <strong>${currentLang === 'ru' ? 'Замечание на доработку' : 'Қайта өңдеу ескертуі'}:</strong> ${esc(finalCommentVal || (currentLang === 'ru' ? 'Исправьте работу и загрузите новую версию.' : 'Жұмысты түзетіп қайта жіберіңіз.'))}
          </div>`;
      }

      let scrollControlHtml = '';
      if (canUpload) {
        if (extStatus === 'PENDING') {
          scrollControlHtml = `<span class="status-tag status-amber">${esc(t('scrollPending'))}</span>`;
        } else if (!extStatus) {
          scrollControlHtml = `<button class="btn btn-outline btn-sm req-scroll-btn" data-scroll-task-id="${item.id}" type="button">${esc(ownsScroll ? t('scrollUseOwned') : t('scrollBuyUse'))}</button>`;
        }
      }

      const ghStateForPrio = Store.getGameHubState((Store.getCurrentUser() || {}).email);
      const canAffordPriority = (ghStateForPrio?.gold || 0) >= 80;
      const priorityCheckHtml = (canUpload && Store.getCurrentUser()?.serverBacked)
        ? `<label style="display:inline-flex; align-items:center; gap:6px; font-size:0.78rem; color:var(--text-secondary); cursor:pointer; padding:4px 9px; border:1px solid var(--border); border-radius:8px; background:var(--surface-2);">
            <input type="checkbox" class="priority-review-cb" data-prio-task-id="${item.id}" ${canAffordPriority ? '' : 'disabled'} />
            <span>⚡ ${currentLang === 'ru' ? 'Приоритет (80 кр)' : 'Басымдық (80 кр)'}</span>
          </label>`
        : '';

      const scopeTagHtml = item.personal
        ? `<span class="personal-task-tag">${esc(t('personalBadge'))}</span>`
        : `<span class="group-task-tag">${esc(t('groupBadge'))}</span>`;
      const prioritySentTag = item.priorityReview
        ? `<span class="status-tag status-amber">⚡ ${currentLang === 'ru' ? 'Приоритет' : 'Басымдық'}</span>`
        : '';

      return `
        <article class="card task-card" data-id="${item.id}" data-status="${esc(item.status)}">
          <div class="task-top">
            <div>
              <div class="task-badges-row">
                <span class="subject-tag">${esc(subTxt)}</span>
                ${scopeTagHtml}
                ${prioritySentTag}
                ${item.teacherName ? `<span class="muted small">· ${esc(item.teacherName)}</span>` : ''}
              </div>
              <h3>${esc(titleTxt)}</h3>
              <p class="muted small">
                ${isPendingCheck
                  ? `${currentLang === 'ru' ? 'Отправлено · Ответ' : 'Жіберілді · Жауап'}: ${esc(item.fileName || item.studentNote || 'Отправлено')}`
                  : `${currentLang === 'ru' ? 'Срок' : 'Мерзімі'}: ${esc(dueTxt)} · ${esc(item.format || 'PDF / PY / DOCX')} · max ${esc(item.maxScore || 100)}`}
              </p>
            </div>
            ${badgeHtml}
          </div>
          ${item.description ? `<div class="task-desc-box">${esc(item.description)}</div>` : ''}
          ${teacherAttachmentsHtml}
          ${fileDownloadHtml}
          ${teacherFeedbackHtml}
          ${canUpload
            ? `<div class="task-upload">
                <input type="text" class="task-note-input" data-note-task-id="${item.id}" value="${esc(savedDraftNote)}" placeholder="${esc(t('taskNotePh'))}" />
                ${queuedChipsHtml}
                <div class="task-upload-row">
                  <div>
                    <input type="file" class="file-input-hidden" data-file-task-id="${item.id}" multiple />
                    <button class="btn btn-outline btn-sm attach-files-btn" data-attach-task-id="${item.id}" type="button">${esc(attachBtnLabel)}</button>
                  </div>
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    ${priorityCheckHtml}
                    ${scrollControlHtml}
                    <button class="btn btn-primary btn-sm submit-task-btn" data-task-id="${item.id}" type="button">${esc(isReturned ? t('resubmitBtn') : t('submitBtn'))}</button>
                  </div>
                </div>
              </div>`
            : ''}
        </article>
      `;
    }).join('');

    listEl.querySelectorAll('.task-note-input').forEach((inp) => {
      inp.addEventListener('input', () => {
        pendingTaskNotes.set(Number(inp.dataset.noteTaskId), inp.value);
      });
    });

    listEl.querySelectorAll('.attach-files-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const taskId = btn.dataset.attachTaskId;
        const hiddenInput = listEl.querySelector(`.file-input-hidden[data-file-task-id="${taskId}"]`);
        if (hiddenInput) hiddenInput.click();
      });
    });

    listEl.querySelectorAll('.file-input-hidden').forEach((inp) => {
      inp.addEventListener('change', () => {
        const taskId = Number(inp.dataset.fileTaskId);
        const picked = Array.from(inp.files || []);
        if (!picked.length) return;

        const currentQueue = pendingTaskFiles.get(taskId) || [];
        for (const f of picked) {
          if (currentQueue.length >= 10) {
            showToast(currentLang === 'ru' ? 'Максимум 10 файлов к одному заданию' : 'Бір тапсырмаға ең көбі 10 файл');
            break;
          }
          const exists = currentQueue.some((ex) => ex.name === f.name && ex.size === f.size && ex.lastModified === f.lastModified);
          if (!exists) currentQueue.push(f);
        }
        pendingTaskFiles.set(taskId, currentQueue);
        inp.value = '';
        renderTasks();
      });
    });

    listEl.querySelectorAll('.queued-file-remove').forEach((rmBtn) => {
      rmBtn.addEventListener('click', () => {
        const taskId = Number(rmBtn.dataset.rmTask);
        const idx = Number(rmBtn.dataset.rmIdx);
        const currentQueue = pendingTaskFiles.get(taskId) || [];
        currentQueue.splice(idx, 1);
        if (currentQueue.length) pendingTaskFiles.set(taskId, currentQueue);
        else pendingTaskFiles.delete(taskId);
        renderTasks();
      });
    });

    listEl.querySelectorAll('.req-scroll-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const taskId = Number(btn.dataset.scrollTaskId);
        const allTasks = Store.getTasks();
        const task = allTasks.find((x) => x.id === taskId);
        if (!task) return;

        const curUser = Store.getCurrentUser() || Store.ACCOUNTS[0];
        const curGh = Store.getGameHubState(curUser.email);
        const invIdx = Array.isArray(curGh.boughtItems)
          ? curGh.boughtItems.findIndex((it) => String(it).toLowerCase().includes('свиток') || String(it).toLowerCase().includes('шиыршық'))
          : -1;

        if (invIdx < 0 && (curGh.gold || 0) < 100) {
          showToast(currentLang === 'ru' ? 'Нужно 100 крон для запроса продления (+24ч)' : 'Уақыт шиыршығы үшін 100 крон қажет');
          return;
        }

        if (curUser.serverBacked) {
          btn.disabled = true;
          const srv = await Store.requestExtensionOnServer(taskId, 'Запрос студента через личный кабинет (+24ч)');
          btn.disabled = false;
          if (!srv.ok) {
            showToast(srv.message || 'Не удалось отправить запрос');
            return;
          }
          if (invIdx >= 0) {
            curGh.boughtItems.splice(invIdx, 1);
            Store.saveGameHubState(curGh, curUser.email);
          }
        } else {
          if (invIdx >= 0) curGh.boughtItems.splice(invIdx, 1);
          else curGh.gold -= 100;
          Store.saveGameHubState(curGh, curUser.email);

          const scrolls = Store.getScrolls();
          scrolls.unshift({
            id: Date.now(),
            taskId: task.id,
            student: curUser.name,
            email: curUser.email,
            task: `${task.subject}: ${task.title} (+24с)`,
            status: 'pending',
          });
          Store.saveScrolls(scrolls);
        }

        renderDashboardDynamic();
        renderTasks();
        showToast(currentLang === 'ru'
          ? 'Заявка на +24ч отправлена преподавателю!'
          : 'Дедлайнды +24 сағатқа ұзарту сұранысы оқытушыға жіберілді!');
      });
    });

    listEl.querySelectorAll('.submit-task-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const taskId = Number(btn.dataset.taskId);
        const card = btn.closest('.task-card');
        const noteInput = card.querySelector('.task-note-input');
        const selectedFiles = pendingTaskFiles.get(taskId) || [];
        const noteText = (noteInput?.value || '').trim();

        if (!selectedFiles.length && !noteText) {
          showToast(currentLang === 'ru'
            ? 'Прикрепите хотя бы один файл или напишите комментарий к решению'
            : 'Кемінде бір файл тіркеңіз немесе шешімге пікір жазыңыз');
          return;
        }

        const joinedNames = selectedFiles.length
          ? selectedFiles.map((f) => f.name).join(', ')
          : 'Комментарий';

        const allTasks = Store.getTasks();
        const task = allTasks.find((x) => x.id === taskId);
        if (!task) return;

        const curUser = Store.getCurrentUser() || Store.ACCOUNTS[0];
        const priorityChecked = Boolean(card.querySelector('.priority-review-cb')?.checked);
        if (curUser.serverBacked) {
          btn.disabled = true;
          const res = await Store.submitTaskToServer(taskId, selectedFiles, noteText, priorityChecked);
          btn.disabled = false;
          if (!res.ok) {
            showToast(res.message || (currentLang === 'ru' ? 'Ошибка отправки работы' : 'Жұмыс жіберу қатесі'));
            return;
          }
          pendingTaskFiles.delete(taskId);
          pendingTaskNotes.delete(taskId);
          spawnFloatingReward('+40 XP · +5 крон', btn);
          renderDashboardDynamic();
          renderTasks();
          showToast(currentLang === 'ru'
            ? `«${task.title}» отправлено (${selectedFiles.length} файл.)!`
            : `«${task.title}» жіберілді (${selectedFiles.length} файл)!`);
          return;
        }

        pendingTaskFiles.delete(taskId);
        pendingTaskNotes.delete(taskId);
        task.status = 'sent';
        task.returned = false;
        task.fileName = joinedNames;
        task.studentNote = noteText;
        Store.saveTasks(allTasks);

        const subs = Store.getSubmissions();
        subs.unshift({
          id: Date.now(),
          taskId: task.id,
          student: curUser.name,
          email: curUser.email,
          group: curUser.group,
          task: `${task.subject}: ${task.title}`,
          code: noteText
            ? `${noteText}\n[Файлы: ${joinedNames}]`
            : `# Файлы: ${joinedNames}\n# Студент: ${curUser.name} (${curUser.group})`,
          graded: false,
          returned: false,
          score: '',
          comment: '',
        });
        Store.saveSubmissions(subs);
        Store.awardStudentGameHub(curUser.email, 40, 5);
        spawnFloatingReward('+40 XP · +5 крон', btn);

        renderDashboardDynamic();
        renderTasks();
        showToast(currentLang === 'ru' ? `«${task.title}» отправлено! +40 XP и +5 крон` : `«${task.title}» жіберілді! +40 XP және +5 крон`);
      });
    });
  }

  document.querySelectorAll('#task-filters .subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#task-filters .subtab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      currentTaskFilter = btn.dataset.tfilter;
      renderTasks();
    });
  });

  document.getElementById('student-task-subject')?.addEventListener('change', (e) => {
    taskSubjectVal = e.target.value;
    renderTasks();
  });
  document.getElementById('student-task-scope')?.addEventListener('change', (e) => {
    taskScopeVal = e.target.value;
    renderTasks();
  });
  document.getElementById('student-task-search')?.addEventListener('input', (e) => {
    taskSearchVal = e.target.value.trim().toLowerCase();
    renderTasks();
  });

  // ==================== POMODORO FOCUS TIMER ====================
  let pomoMode = 'study'; // 'study' | 'break'
  let pomoSec = 25 * 60;
  let pomoInterval = null;
  let pomoSessions = Number(localStorage.getItem('smartstudent_pomo_sessions') || '0');

  const pomoDisplay = document.getElementById('pomo-display');
  const pomoStartBtn = document.getElementById('pomo-start-btn');
  const pomoResetBtn = document.getElementById('pomo-reset-btn');
  const pomoSessionsEl = document.getElementById('pomo-sessions');
  const pomoStudyBtn = document.getElementById('pomo-mode-study');
  const pomoBreakBtn = document.getElementById('pomo-mode-break');

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function updatePomoButtonLabel() {
    if (pomoStartBtn) pomoStartBtn.textContent = pomoInterval ? t('pomoPause') : t('pomoStart');
    if (pomoSessionsEl) {
      pomoSessionsEl.textContent = `${pomoSessions} ${currentLang === 'ru' ? 'сесс.' : 'сессия'} · +25 XP`;
    }
  }

  function setPomoMode(mode) {
    clearInterval(pomoInterval);
    pomoInterval = null;
    pomoMode = mode;
    pomoSec = mode === 'study' ? 25 * 60 : 5 * 60;
    pomoDisplay.textContent = formatMMSS(pomoSec);
    pomoStudyBtn.classList.toggle('active', mode === 'study');
    pomoBreakBtn.classList.toggle('active', mode === 'break');
    updatePomoButtonLabel();
  }

  pomoStudyBtn.addEventListener('click', () => setPomoMode('study'));
  pomoBreakBtn.addEventListener('click', () => setPomoMode('break'));
  pomoResetBtn.addEventListener('click', () => setPomoMode(pomoMode));

  pomoStartBtn.addEventListener('click', () => {
    if (pomoInterval) {
      clearInterval(pomoInterval);
      pomoInterval = null;
      updatePomoButtonLabel();
      return;
    }
    pomoInterval = setInterval(() => {
      if (pomoSec > 0) {
        pomoSec--;
        pomoDisplay.textContent = formatMMSS(pomoSec);
      } else {
        clearInterval(pomoInterval);
        pomoInterval = null;
        if (pomoMode === 'study') {
          pomoSessions++;
          localStorage.setItem('smartstudent_pomo_sessions', String(pomoSessions));
          const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
          if (user.serverBacked) {
            void Store.recordStudySessionServer('POMODORO_FOCUS', 25).then((r) => {
              renderDashboardDynamic();
              spawnFloatingReward(`+${r?.xpAwarded || 25} XP`, pomoDisplay);
              showToast(currentLang === 'ru'
                ? `Фокус-сессия сохранена! +${r?.xpAwarded || 25} XP, +${r?.crownsAwarded || 10} крон`
                : `Фокус-сессия сақталды! +${r?.xpAwarded || 25} XP`);
            }).catch(() => {});
          } else {
            Store.awardStudentGameHub(user.email, 35, 0);
            renderDashboardDynamic();
            spawnFloatingReward('+35 XP', pomoDisplay);
            showToast(currentLang === 'ru' ? 'Фокус-сессия завершена! +35 XP' : 'Фокус-сессия аяқталды! +35 XP');
          }
        } else {
          showToast(currentLang === 'ru' ? 'Перерыв окончен — можно возвращаться к учёбе!' : 'Үзіліс аяқталды — оқуға оралуға болады!');
        }
        setPomoMode(pomoMode === 'study' ? 'break' : 'study');
      }
    }, 1000);
    updatePomoButtonLabel();
  });

  // ==================== QUICK NOTES (TO-DO) ====================
  function renderNotes() {
    const listEl = document.getElementById('notes-list');
    const countEl = document.getElementById('notes-count');
    if (!listEl) return;

    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const notes = Store.getNotes(user.email);
    const doneCount = notes.filter((n) => n.done).length;
    if (countEl) countEl.textContent = `${doneCount}/${notes.length}`;

    if (!notes.length) {
      listEl.innerHTML = `<p class="muted small">${currentLang === 'ru' ? 'Заметок пока нет.' : 'Жазбалар әзірге жоқ.'}</p>`;
      return;
    }

    listEl.innerHTML = notes.map((n) => `
      <div class="note-item ${n.done ? 'done' : ''}">
        <label>
          <input type="checkbox" data-note-toggle="${n.id}" ${n.done ? 'checked' : ''} />
          <span>${esc((currentLang === 'ru' && n.textRu) ? n.textRu : n.text)}</span>
        </label>
        <button class="cart-remove" data-note-del="${n.id}" type="button" title="Delete">✕</button>
      </div>
    `).join('');

    listEl.querySelectorAll('[data-note-toggle]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const id = Number(cb.dataset.noteToggle);
        const item = notes.find((x) => x.id === id);
        if (item) item.done = cb.checked;
        Store.saveNotes(notes, user.email);
        renderNotes();
      });
    });

    listEl.querySelectorAll('[data-note-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.noteDel);
        const next = notes.filter((x) => x.id !== id);
        Store.saveNotes(next, user.email);
        renderNotes();
      });
    });
  }

  document.getElementById('note-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = document.getElementById('note-input');
    const text = input.value.trim();
    if (!text) return;
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const notes = Store.getNotes(user.email);
    notes.unshift({ id: Date.now(), text, done: false });
    Store.saveNotes(notes, user.email);
    input.value = '';
    renderNotes();
  });

  // ==================== EXAM & SCHOLARSHIP CALCULATOR ====================
  const calcRk = document.getElementById('calc-rk');
  const calcTarget = document.getElementById('calc-target');
  const calcResult = document.getElementById('calc-result');

  function updateExamCalc() {
    if (!calcRk || !calcTarget || !calcResult) return;
    const rk = Math.max(0, Math.min(100, Number(calcRk.value) || 0));
    const target = Number(calcTarget.value) || 90;
    const need = Math.ceil((target - rk * 0.6) / 0.4);
    calcResult.innerHTML = I18N[currentLang].calcNeedFmt(need);
  }

  if (calcRk) calcRk.addEventListener('input', updateExamCalc);
  if (calcTarget) calcTarget.addEventListener('change', updateExamCalc);

  // ==================== JOURNAL SUBTABS ====================
  document.querySelectorAll('#journal-tabs .subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#journal-tabs .subtab').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.jtab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`jtab-${btn.dataset.jtab}`).classList.add('active');
    });
  });

  // ==================== COURSE MATERIALS LIBRARY ====================
  function renderLibrary(query = '') {
    const grid = document.getElementById('books-grid');
    if (!grid) return;
    const q = query.trim().toLowerCase();
    const user = Store.getCurrentUser();
    const serverMaterials = Store.getServerMaterials();

    const list = (user?.serverBacked && Array.isArray(serverMaterials))
      ? serverMaterials
      : [];

    const filtered = list.filter((m) =>
      !q
      || String(m.title || '').toLowerCase().includes(q)
      || String(m.subjectName || '').toLowerCase().includes(q)
      || String(m.authorName || '').toLowerCase().includes(q)
      || String(m.fileName || '').toLowerCase().includes(q)
    );

    if (!filtered.length) {
      grid.innerHTML = `
        <article class="card" style="grid-column: 1 / -1;">
          <p class="muted small">${user?.serverBacked
            ? (currentLang === 'ru' ? 'Материалы по вашему запросу пока не загружены.' : 'Сұранысыңыз бойынша материалдар әзірге жоқ.')
            : (currentLang === 'ru' ? 'Подключитесь к серверу, чтобы скачать методички и конспекты преподавателей.' : 'Оқытушылар жүктеген материалдарды көру үшін серверге қосылыңыз.')}</p>
        </article>`;
      return;
    }

    grid.innerHTML = filtered.map((m) => `
      <article class="card book-card">
        <span class="subject-tag">${esc(m.subjectCode || 'COURSE')} · ${esc(m.groupCode || '')}</span>
        <h3>${esc(m.title)}</h3>
        <p class="muted small">${esc(m.description || '')}</p>
        <p class="muted small">${esc(m.authorName || '')} · ${esc(m.fileName || '')} (${esc(Store.formatFileSize(m.sizeBytes || 0))})</p>
        <a class="btn btn-outline btn-full" href="${esc(m.url)}" target="_blank" rel="noopener">${esc(t('readDownload'))}</a>
      </article>
    `).join('');
  }

  document.getElementById('book-search')?.addEventListener('input', (e) => renderLibrary(e.target.value));

  // ==================== TEACHERS DIRECTORY (SERVER-BACKED) ====================
  const OFFLINE_TEACHERS_FALLBACK = [
    { id: 4, fullName: 'Данияр Әбілов', email: 'teacher@arqa.edu.kz', subjects: ['Основы программирования (Python)', 'Базы данных (SQL)'], groups: ['2ПО-225', 'IT-24-2'] },
    { id: 5, fullName: 'Айсұлу Омарова', email: 'omarova@arqa.edu.kz', subjects: ['Высшая математика'], groups: ['2ПО-225'] },
  ];

  const thModal = document.getElementById('th-modal');
  const thModalTitle = document.getElementById('th-modal-title');
  const thModalSub = document.getElementById('th-modal-sub');
  let activeTeacherId = null;
  let activeTeacherName = '';

  function getActiveTeachersList() {
    const srv = Store.getServerTeachers();
    if (Array.isArray(srv) && srv.length) return srv;
    return OFFLINE_TEACHERS_FALLBACK;
  }

  function renderTeachers(query = '') {
    const grid = document.getElementById('teachers-grid');
    if (!grid) return;
    const q = query.trim().toLowerCase();
    const list = getActiveTeachersList().filter((item) => {
      const subStr = (item.subjects || []).join(', ');
      const grpStr = (item.groups || []).join(', ');
      return !q
        || String(item.fullName || '').toLowerCase().includes(q)
        || subStr.toLowerCase().includes(q)
        || grpStr.toLowerCase().includes(q);
    });

    if (!list.length) {
      grid.innerHTML = `<article class="card"><p class="muted small">${currentLang === 'ru' ? 'Преподаватели не найдены.' : 'Оқытушылар табылмады.'}</p></article>`;
      return;
    }

    grid.innerHTML = list.map((item) => {
      const subText = (item.subjects && item.subjects.length)
        ? item.subjects.join(' · ')
        : (currentLang === 'ru' ? 'Кафедра ИТ' : 'IT кафедрасы');
      const grpText = (item.groups && item.groups.length)
        ? item.groups.join(', ')
        : '—';
      return `
        <article class="card th-card">
          <div class="th-head">
            <div class="th-avatar">${esc(Store.getInitials(item.fullName))}</div>
            <div class="th-meta">
              <strong>${esc(item.fullName)}</strong>
              <span>${esc(subText)}</span>
            </div>
          </div>
          <span class="th-status office">${esc(t('statusOffice'))}</span>
          <div class="th-details">
            <div><strong>${currentLang === 'ru' ? 'Группы' : 'Топтар'}:</strong> ${esc(grpText)}</div>
            <div><strong>Email:</strong> ${esc(item.email)}</div>
          </div>
          <div class="th-actions">
            <button class="btn btn-primary btn-sm th-book-btn" data-tid="${esc(item.id)}" data-tname="${esc(item.fullName)}" data-tsub="${esc(subText)}" type="button">${esc(t('bookConsult'))}</button>
            <a class="btn btn-outline btn-sm" href="mailto:${esc(item.email)}">${esc(t('writeEmail'))}</a>
          </div>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.th-book-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTeacherId = Number(btn.dataset.tid) || null;
        activeTeacherName = btn.dataset.tname;
        thModalTitle.textContent = `${activeTeacherName} — ${t('bookConsult')}`;
        thModalSub.textContent = btn.dataset.tsub;
        thModal.classList.remove('hidden');
      });
    });
  }

  document.getElementById('teacher-search')?.addEventListener('input', (e) => renderTeachers(e.target.value));
  document.getElementById('th-modal-close')?.addEventListener('click', () => thModal.classList.add('hidden'));
  thModal?.addEventListener('click', (e) => { if (e.target === thModal) thModal.classList.add('hidden'); });
  document.getElementById('th-booking-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const slot = document.getElementById('th-slot-select').value;
    const msg = document.getElementById('th-message-input').value;
    const res = await Store.bookConsultationOnServer(activeTeacherId || activeTeacherName, slot, msg);
    if (!res.ok) {
      showToast(res.message || 'Не удалось отправить заявку');
      return;
    }
    document.getElementById('th-message-input').value = '';
    thModal.classList.add('hidden');
    showToast(`${activeTeacherName}: ${currentLang === 'ru' ? 'заявка отправлена' : 'өтінім жіберілді'} (${slot})`);
  });

  // ==================== INTRO & UPGRADED MUSIC PLAYER ====================
  const introOverlay = document.getElementById('intro-overlay');
  const introContent = document.querySelector('.intro-content');
  const introSubtitle = document.querySelector('.intro-subtitle');
  const introActions = document.querySelector('.intro-actions');
  const enterBtn = document.getElementById('enter-btn');

  const musicPlayer = document.getElementById('music-player');
  const soundToggleBtn = document.getElementById('sound-toggle');
  const seekBackBtn = document.getElementById('seek-back');
  const seekFwdBtn = document.getElementById('seek-fwd');
  const openSearchBtn = document.getElementById('open-search-btn');
  const searchPopup = document.getElementById('music-search-popup');
  const searchInput = document.getElementById('music-search-input');
  const searchBtn = document.getElementById('music-search-btn');
  const resultsBox = document.getElementById('music-results');
  const trackCoverEl = document.getElementById('track-cover');
  const trackNameEl = document.getElementById('track-name');
  const trackArtistEl = document.getElementById('track-artist');
  const trackAlbumEl = document.getElementById('track-album');
  const audioProgress = document.getElementById('audio-progress');
  const audioCurEl = document.getElementById('audio-cur');
  const audioDurEl = document.getElementById('audio-dur');
  const volumeSlider = document.getElementById('volume-slider');
  const bgAudio = document.getElementById('bg-audio');

  let audioCtx = null;
  let masterGain = null;
  let isAmbientPlaying = false;
  let hasSelectedTrack = false;

  const savedVol = localStorage.getItem('smartstudent_volume');
  if (savedVol !== null) volumeSlider.value = savedVol;
  bgAudio.volume = Number(volumeSlider.value);

  function fmtTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  const ICON_PLAY = '<svg class="icon" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
  const ICON_PAUSE = '<svg class="icon" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>';
  const ICON_NOTE = '<svg class="icon icon-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';

  function setPlayBtnState(playing) {
    soundToggleBtn.innerHTML = playing ? ICON_PAUSE : ICON_PLAY;
  }

  function playAmbient(autoFadeOut = false) {
    if (isAmbientPlaying) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    masterGain.gain.exponentialRampToValueAtTime(0.08, audioCtx.currentTime + 0.8);
    masterGain.connect(audioCtx.destination);

    [130.81, 196.0, 246.94, 329.63].forEach((f, idx) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      gain.gain.value = 0.22;
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(audioCtx.currentTime + idx * 0.12);
    });

    isAmbientPlaying = true;
    if (!hasSelectedTrack) setPlayBtnState(true);
    if (autoFadeOut) setTimeout(() => stopAmbient(), 2500);
  }

  function stopAmbient() {
    if (!isAmbientPlaying || !audioCtx) return;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(masterGain.gain.value, 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    setTimeout(() => {
      if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
      }
      isAmbientPlaying = false;
      if (!hasSelectedTrack) setPlayBtnState(false);
    }, 1280);
  }

  enterBtn.addEventListener('click', () => {
    sessionStorage.setItem('smartstudent_entered', 'true');
    introActions.style.opacity = '0';
    introActions.style.pointerEvents = 'none';
    introSubtitle.textContent = currentLang === 'ru' ? 'Открываем SmartStudent...' : 'SmartStudent кеңістігі ашылуда...';
    introContent.style.transition = 'transform 1.1s ease, opacity 1.1s ease';
    introContent.style.transform = 'scale(1.06)';
    playAmbient(true);

    setTimeout(() => {
      introContent.style.opacity = '0';
      introOverlay.classList.add('hide');
      const introVideo = document.getElementById('intro-video');
      if (introVideo) introVideo.pause();
      musicPlayer.classList.remove('hidden');
    }, 1100);
  });

  if (sessionStorage.getItem('smartstudent_entered') === 'true') {
    introOverlay.classList.add('hide');
    const introVideo = document.getElementById('intro-video');
    if (introVideo) introVideo.pause();
    musicPlayer.classList.remove('hidden');
  }

  openSearchBtn.addEventListener('click', () => {
    searchPopup.classList.toggle('hidden');
    if (!searchPopup.classList.contains('hidden')) searchInput.focus();
  });

  // Прогресс и перемотка ±5 сек
  bgAudio.addEventListener('loadedmetadata', () => {
    audioDurEl.textContent = fmtTime(bgAudio.duration);
    audioProgress.max = bgAudio.duration || 100;
  });

  bgAudio.addEventListener('timeupdate', () => {
    audioCurEl.textContent = fmtTime(bgAudio.currentTime);
    if (Number.isFinite(bgAudio.duration) && bgAudio.duration > 0) {
      audioProgress.max = bgAudio.duration;
      audioProgress.value = bgAudio.currentTime;
    }
  });

  audioProgress.addEventListener('input', () => {
    if (hasSelectedTrack && Number.isFinite(bgAudio.duration)) {
      bgAudio.currentTime = Number(audioProgress.value);
    }
  });

  seekBackBtn.addEventListener('click', () => {
    if (!hasSelectedTrack) {
      showToast(currentLang === 'ru' ? 'Сначала выберите трек через поиск' : 'Алдымен іздеу арқылы ән таңдаңыз');
      return;
    }
    bgAudio.currentTime = Math.max(0, bgAudio.currentTime - 5);
  });

  seekFwdBtn.addEventListener('click', () => {
    if (!hasSelectedTrack) {
      showToast(currentLang === 'ru' ? 'Сначала выберите трек через поиск' : 'Алдымен іздеу арқылы ән таңдаңыз');
      return;
    }
    const maxT = Number.isFinite(bgAudio.duration) ? bgAudio.duration : bgAudio.currentTime + 5;
    bgAudio.currentTime = Math.min(maxT, bgAudio.currentTime + 5);
  });

  function searchMusic() {
    const query = searchInput.value.trim();
    if (!query) return;
    resultsBox.innerHTML = `<p class="muted small">${currentLang === 'ru' ? 'Поиск...' : 'Ізделуде...'}</p>`;

    const callbackName = 'itunesCallback_' + Date.now();
    const script = document.createElement('script');

    const cleanup = () => {
      delete window[callbackName];
      if (script.parentNode) script.parentNode.removeChild(script);
    };

    window[callbackName] = (data) => {
      cleanup();
      if (!data.results || !data.results.length) {
        resultsBox.innerHTML = `<p class="muted small">${currentLang === 'ru' ? 'Ничего не найдено.' : 'Ештеңе табылмады.'}</p>`;
        return;
      }
      resultsBox.innerHTML = '';
      data.results.forEach((track) => {
        if (!track.previewUrl) return;
        const year = track.releaseDate ? track.releaseDate.slice(0, 4) : '';
        const albumText = track.collectionName || (currentLang === 'ru' ? 'Сингл' : 'Сингл');
        const genreText = [track.primaryGenreName, year].filter(Boolean).join(' · ');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'music-item';
        btn.innerHTML = `
          <img src="${esc(track.artworkUrl100 || track.artworkUrl60)}" alt="" />
          <div class="music-item-text">
            <strong>${esc(track.trackName)}</strong>
            <span>${esc(track.artistName)}</span>
            <small>${esc(albumText)}${genreText ? ` · ${esc(genreText)}` : ''}</small>
          </div>
        `;
        btn.addEventListener('click', () => {
          stopAmbient();
          hasSelectedTrack = true;
          bgAudio.src = track.previewUrl;
          bgAudio.volume = Number(volumeSlider.value);
          bgAudio.play();

          const coverUrl = track.artworkUrl100 || track.artworkUrl60;
          trackCoverEl.innerHTML = coverUrl ? `<img src="${esc(coverUrl)}" alt="" />` : ICON_NOTE;
          trackNameEl.textContent = track.trackName;
          trackArtistEl.textContent = track.artistName;
          trackAlbumEl.textContent = `${albumText}${genreText ? ` · ${genreText}` : ''}`;

          setPlayBtnState(true);
          searchPopup.classList.add('hidden');
        });
        resultsBox.appendChild(btn);
      });
    };

    script.onerror = () => {
      cleanup();
      resultsBox.innerHTML = `<p class="muted small">${currentLang === 'ru' ? 'Ошибка: проверьте интернет.' : 'Қате: интернетті тексеріңіз.'}</p>`;
    };

    script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=6&callback=${callbackName}`;
    document.body.appendChild(script);
  }

  searchBtn.addEventListener('click', searchMusic);
  searchInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') searchMusic(); });

  soundToggleBtn.addEventListener('click', () => {
    if (hasSelectedTrack) {
      if (bgAudio.paused) {
        bgAudio.play();
        setPlayBtnState(true);
      } else {
        bgAudio.pause();
        setPlayBtnState(false);
      }
    } else if (isAmbientPlaying) {
      stopAmbient();
    } else {
      playAmbient(false);
    }
  });

  volumeSlider.addEventListener('input', (e) => {
    const vol = Number(e.target.value);
    bgAudio.volume = vol;
    localStorage.setItem('smartstudent_volume', String(vol));
    if (masterGain && audioCtx) {
      masterGain.gain.setTargetAtTime(Math.max(vol * 0.2, 0.0001), audioCtx.currentTime, 0.05);
    }
  });

  // ==================== THEME SWITCHER & CURSOR SPOTLIGHT ====================
  const THEME_KEY_V2 = 'smartstudent_theme_v2';
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeMenu = document.getElementById('theme-menu');

  const portalBgUploadBtn = document.getElementById('portal-bg-upload-btn');
  const portalBgResetBtn = document.getElementById('portal-bg-reset-btn');
  const portalBgFileInput = document.getElementById('portal-bg-file');

  function applyPortalCustomBackground() {
    const email = Store.getCurrentUser()?.email || 'guest';
    const savedBg = localStorage.getItem(Store.getPortalBgKey(email))
      || localStorage.getItem(Store.getPortalBgKey('guest'));
    const isLight = document.documentElement.getAttribute('data-theme') === 'light';
    if (savedBg) {
      const scrim = isLight
        ? 'linear-gradient(rgba(243,244,246,0.72), rgba(243,244,246,0.82))'
        : 'linear-gradient(rgba(15,17,21,0.70), rgba(15,17,21,0.82))';
      document.body.style.backgroundImage = `${scrim}, url("${savedBg}")`;
      document.body.classList.add('has-custom-bg');
      portalBgResetBtn?.classList.remove('hidden');
    } else {
      document.body.style.backgroundImage = '';
      document.body.classList.remove('has-custom-bg');
      portalBgResetBtn?.classList.add('hidden');
    }
  }

  function applyTheme(theme) {
    const valid = ['default', 'electric', 'amber', 'light'].includes(theme) ? theme : 'default';
    if (valid === 'default') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', valid);
    themeMenu.querySelectorAll('.theme-opt[data-theme]').forEach((b) => {
      b.classList.toggle('active', b.dataset.theme === valid);
    });
    applyPortalCustomBackground();
  }

  applyTheme(localStorage.getItem(THEME_KEY_V2) || 'default');

  themeToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    themeMenu.classList.toggle('hidden');
  });

  document.addEventListener('click', () => themeMenu.classList.add('hidden'));

  themeMenu.querySelectorAll('.theme-opt[data-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const theme = btn.dataset.theme;
      applyTheme(theme);
      localStorage.setItem(THEME_KEY_V2, theme);
      themeMenu.classList.add('hidden');
    });
  });

  portalBgUploadBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    portalBgFileInput?.click();
  });

  portalBgFileInput?.addEventListener('change', async () => {
    const file = portalBgFileInput.files?.[0];
    portalBgFileInput.value = '';
    if (!file) return;
    try {
      const dataUrl = await Store.compressImageFile(file, 1440, 0.8);
      const email = Store.getCurrentUser()?.email || 'guest';
      localStorage.setItem(Store.getPortalBgKey(email), dataUrl);
      applyPortalCustomBackground();
      themeMenu.classList.add('hidden');
      showToast(currentLang === 'ru' ? 'Фон SmartStudent обновлён!' : 'SmartStudent фоны жаңартылды!');
    } catch (err) {
      showToast(err.message || (currentLang === 'ru' ? 'Не удалось сохранить фон (попробуйте файл поменьше)' : 'Фон сақталмады'));
    }
  });

  portalBgResetBtn?.addEventListener('click', (e) => {
    e.stopPropagation();
    const email = Store.getCurrentUser()?.email || 'guest';
    localStorage.removeItem(Store.getPortalBgKey(email));
    localStorage.removeItem(Store.getPortalBgKey('guest'));
    applyPortalCustomBackground();
    themeMenu.classList.add('hidden');
    showToast(currentLang === 'ru' ? 'Фон SmartStudent сброшен' : 'SmartStudent фоны қалпына келтірілді');
  });

  // Spotlight effect following cursor on layered cards
  document.addEventListener('pointermove', (e) => {
    const targetCard = e.target.closest?.('.card, .login-card, .feature-card, .bento-card');
    if (!targetCard) return;
    const rect = targetCard.getBoundingClientRect();
    targetCard.style.setProperty('--spot-x', `${e.clientX - rect.left}px`);
    targetCard.style.setProperty('--spot-y', `${e.clientY - rect.top}px`);
  });

  // ==================== 3D DIGITAL STUDENT ID, NOTIFICATIONS, CTRL+K & FLASHCARDS ====================
  // 1. Digital Student ID (3D Tilt)
  const idModal = document.getElementById('id-modal');
  const idCard = document.getElementById('student-id-card');
  const idSheen = document.getElementById('id-sheen');

  function openStudentId() {
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    document.getElementById('id-full-name').textContent = user.name;
    document.getElementById('id-group-line').textContent = `${user.group} · ${user.course || '2-курс'}`;
    const cardNumEl = document.getElementById('id-card-number');
    if (cardNumEl) cardNumEl.textContent = user.cardNumber || 'ST-2026-0148';
    const photoEl = document.getElementById('id-photo');
    const savedAva = localStorage.getItem(Store.getAvatarKey(user.email));
    if (savedAva) {
      photoEl.style.backgroundImage = `url(${savedAva})`;
      photoEl.textContent = '';
    } else {
      photoEl.style.backgroundImage = '';
      photoEl.textContent = Store.getInitials(user.name);
    }
    idModal.classList.remove('hidden');
  }

  document.getElementById('id-open-btn').addEventListener('click', openStudentId);
  document.getElementById('id-modal-close').addEventListener('click', () => idModal.classList.add('hidden'));
  idModal.addEventListener('click', (e) => { if (e.target === idModal) idModal.classList.add('hidden'); });

  idCard.addEventListener('mousemove', (e) => {
    const r = idCard.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const rotY = (x - 0.5) * 18;
    const rotX = (0.5 - y) * 16;
    idCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    idSheen.style.setProperty('--sx', `${x * 100}%`);
    idSheen.style.setProperty('--sy', `${y * 100}%`);
  });
  idCard.addEventListener('mouseleave', () => {
    idCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
  });

  // 2. Notification Center
  const notifBtn = document.getElementById('notif-btn');
  const notifMenu = document.getElementById('notif-menu');
  const notifBadge = document.getElementById('notif-badge');
  let notifCleared = false;

  function renderNotifications() {
    const listEl = document.getElementById('notif-list');
    if (!listEl) return;
    const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
    const items = [];

    const serverAlerts = user.serverBacked ? Store.getServerAlerts() : [];
    serverAlerts.forEach((al) => items.push({
      title: al.title,
      body: `${al.senderName ? al.senderName + ': ' : ''}${al.body}`,
      urgent: !al.read,
      unread: !al.read,
    }));

    const localAlerts = !user.serverBacked ? Store.getStudentAlerts(user.email, user.name) : [];
    localAlerts.forEach((al) => items.push({
      title: (currentLang === 'ru' && al.titleRu) ? al.titleRu : al.title,
      body: (currentLang === 'ru' && al.bodyRu) ? al.bodyRu : al.body,
      urgent: true,
      unread: true,
    }));

    const personalTasks = Store.getTasks().filter((tk) => tk.personal && !tk.graded && tk.status === 'open').slice(0, 2);
    personalTasks.forEach((pt) => items.push({
      title: currentLang === 'ru' ? 'Назначено индивидуальное задание' : 'Жеке тапсырма берілді',
      body: `${pt.subject}: ${pt.title}`,
      urgent: true,
      unread: true,
    }));

    const returnedTasks = Store.getTasks().filter((tk) => tk.returned || tk.myStatus === 'RETURNED').slice(0, 2);
    returnedTasks.forEach((rt) => items.push({
      title: currentLang === 'ru' ? 'Работа возвращена на доработку' : 'Жұмыс қайта өңдеуге жіберілді',
      body: `${rt.subject}: ${rt.title}`,
      urgent: true,
      unread: true,
    }));

    const anns = Store.getAnnouncements().slice(0, 2);
    anns.forEach((a) => items.push({
      title: (currentLang === 'ru' && a.titleRu) ? a.titleRu : a.title,
      body: (currentLang === 'ru' && a.bodyRu) ? a.bodyRu : a.body,
    }));
    const graded = Store.getSubmissions().filter((s) => s.graded && (s.email === user.email || s.student === user.name)).slice(0, 2);
    graded.forEach((g) => items.push({
      title: currentLang === 'ru' ? `Работа оценена: ${g.score} баллов` : `Жұмыс бағаланды: ${g.score} балл`,
      body: `${g.task} · ${g.comment || ''}`,
    }));
    const approvedScrolls = Store.getScrolls().filter((s) => s.status === 'approved' && (s.email === user.email || s.student === user.name)).slice(0, 1);
    approvedScrolls.forEach((s) => items.push({
      title: currentLang === 'ru' ? 'Свиток Времени одобрен (+24ч)' : 'Уақыт шиыршығы мақұлданды (+24с)',
      body: s.task,
    }));

    const badgeCount = items.filter((it) => it.unread || it.urgent).length || items.length;
    if (notifCleared || !badgeCount) {
      notifBadge.classList.add('hidden');
    } else {
      notifBadge.classList.remove('hidden');
      notifBadge.textContent = String(badgeCount);
    }

    listEl.innerHTML = items.length
      ? items.map((it) => `<div class="notif-item" style="${it.urgent ? 'border-color:var(--danger-border); background:var(--danger-soft);' : ''}"><strong>${esc(it.title)}</strong><span class="muted">${esc(it.body)}</span></div>`).join('')
      : `<p class="muted small">${currentLang === 'ru' ? 'Новых уведомлений нет.' : 'Жаңа хабарламалар жоқ.'}</p>`;
  }

  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    renderNotifications();
    notifMenu.classList.toggle('hidden');
  });
  document.getElementById('notif-clear-btn').addEventListener('click', async () => {
    notifCleared = true;
    notifBadge.classList.add('hidden');
    await Store.markAlertsReadServer();
    renderNotifications();
    showToast(currentLang === 'ru' ? 'Все уведомления прочитаны' : 'Барлық хабарлама оқылды');
  });
  document.addEventListener('click', () => notifMenu.classList.add('hidden'));

  // 3. Command Palette (Ctrl + K)
  const cmdOverlay = document.getElementById('cmd-overlay');
  const cmdInput = document.getElementById('cmd-input');
  const cmdResults = document.getElementById('cmd-results');

  function getCmdCommands() {
    const ru = currentLang === 'ru';
    return [
      { label: t('secDashboard'), cat: ru ? 'Раздел' : 'Бөлім', run: () => switchSection('dashboard') },
      { label: t('secJournal'), cat: ru ? 'Раздел' : 'Бөлім', run: () => switchSection('journal') },
      { label: t('secTasks'), cat: ru ? 'Раздел' : 'Бөлім', run: () => switchSection('tasks') },
      { label: t('secFlashcards'), cat: ru ? 'Учёба' : 'Оқу', run: () => switchSection('flashcards') },
      { label: t('secLibrary'), cat: ru ? 'Раздел' : 'Бөлім', run: () => switchSection('library') },
      { label: t('secTeachers'), cat: ru ? 'Раздел' : 'Бөлім', run: () => switchSection('teachers') },
      { label: ru ? 'Game Hub (Тренажёры, Тесты, Привилегии)' : 'Game Hub (Тренажёр, Тесттер, Рейтинг)', cat: 'Game Hub', run: () => { window.location.href = 'gamehub.html'; } },
      { label: ru ? 'Отметиться на занятии по PIN-коду' : 'Сабақта PIN-кодпен белгілену', cat: 'PIN', run: openPinCheckIn },
      { label: ru ? 'Открыть электронный студ. билет (ID)' : 'Электронды студенттік билетті ашу', cat: 'ID', run: openStudentId },
      { label: ru ? 'Переключить язык (ҚАЗ / РУС)' : 'Тілді ауыстыру (ҚАЗ / РУС)', cat: 'Lang', run: () => applyLanguage(currentLang === 'ru' ? 'kk' : 'ru') },
      { label: ru ? 'Синхронизировать данные с сервером' : 'Сервермен синхрондау', cat: 'Sync', run: handleDemoReset },
      ...getActiveTeachersList().map((th) => ({ label: th.fullName, cat: ru ? 'Преподаватель' : 'Оқытушы', run: () => switchSection('teachers') })),
    ];
  }

  function renderCmdResults(q = '') {
    const query = q.trim().toLowerCase();
    const list = getCmdCommands().filter((c) => !query || c.label.toLowerCase().includes(query) || c.cat.toLowerCase().includes(query));
    cmdResults.innerHTML = list.slice(0, 8).map((c, i) => `
      <button class="cmd-item ${i === 0 ? 'selected' : ''}" data-cidx="${i}" type="button">
        <span>${esc(c.label)}</span>
        <small>${esc(c.cat)}</small>
      </button>
    `).join('');
    cmdResults.querySelectorAll('.cmd-item').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        cmdOverlay.classList.add('hidden');
        list[idx].run();
      });
    });
  }

  function openCmd() {
    cmdOverlay.classList.remove('hidden');
    cmdInput.value = '';
    renderCmdResults('');
    setTimeout(() => cmdInput.focus(), 20);
  }

  document.getElementById('cmd-open-btn').addEventListener('click', openCmd);
  cmdInput.addEventListener('input', (e) => renderCmdResults(e.target.value));
  cmdOverlay.addEventListener('click', (e) => { if (e.target === cmdOverlay) cmdOverlay.classList.add('hidden'); });
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openCmd();
    } else if (e.key === 'Escape') {
      cmdOverlay.classList.add('hidden');
      idModal.classList.add('hidden');
    } else if (e.key === 'Enter' && !cmdOverlay.classList.contains('hidden')) {
      const first = cmdResults.querySelector('.cmd-item');
      if (first) first.click();
    }
  });

  // 4. Bilingual 3D Flashcards for Exam Prep (ҚАЗ + РУС)
  const FC_DECKS = {
    python: [
      {
        q: 'Чем отличается list от tuple в Python?',
        a: 'list — изменяемый ([1, 2]), tuple — неизменяемый ((1, 2)) и работает быстрее.',
        qKk: 'Python тіліндегі list пен tuple айырмашылығы неде?',
        aKk: 'list — өзгермелі ([1, 2]), ал tuple — өзгермейтін ((1, 2)) және жылдамырақ жұмыс істейді.',
      },
      {
        q: 'Что делает оператор // в Python?',
        a: 'Целочисленное деление без остатка (например, 10 // 3 == 3).',
        qKk: 'Python-дағы // операторы не істейді?',
        aKk: 'Қалдықсыз бүтін санға бөлуді орындайды (мысалы, 10 // 3 == 3).',
      },
      {
        q: 'Что такое List Comprehension?',
        a: 'Компактный способ создать список: [x*x for x in range(5)].',
        qKk: 'List Comprehension дегеніміз не?',
        aKk: 'Тізімді бір жолмен ықшам құру тәсілі: [x*x for x in range(5)].',
      },
      {
        q: 'Что вернёт dict.get("key", 0), если ключа нет?',
        a: 'Вернёт значение по умолчанию (0) без ошибки KeyError.',
        qKk: 'Кілт жоқ болса, dict.get("key", 0) не қайтарады?',
        aKk: 'KeyError қатесінсіз әдепкі мәнді (0) қайтарады.',
      },
      {
        q: 'Для чего нужен декоратор @staticmethod?',
        a: 'Определяет метод класса, который не требует self или cls.',
        qKk: '@staticmethod декораторы не үшін қажет?',
        aKk: 'self немесе cls параметрін қажет етпейтін класс әдісін анықтайды.',
      },
    ],
    sql: [
      {
        q: 'В чём разница между WHERE и HAVING?',
        a: 'WHERE фильтрует строки до группировки, HAVING — группы после GROUP BY.',
        qKk: 'WHERE мен HAVING арасындағы айырмашылық қандай?',
        aKk: 'WHERE топтауға дейін жолдарды сүзеді, HAVING — GROUP BY-дан кейін топтарды сүзеді.',
      },
      {
        q: 'Что делает INNER JOIN?',
        a: 'Возвращает только те строки, у которых есть совпадения в обеих таблицах.',
        qKk: 'INNER JOIN не істейді?',
        aKk: 'Екі кестеде де сәйкестігі бар жолдарды ғана қайтарады.',
      },
      {
        q: 'Зачем нужен PRIMARY KEY?',
        a: 'Уникально идентифицирует каждую запись в таблице и запрещает NULL.',
        qKk: 'PRIMARY KEY не үшін қажет?',
        aKk: 'Кестедегі әрбір жазбаны бірегей анықтайды және NULL мәніне тыйым салады.',
      },
      {
        q: 'Как убрать дубликаты в SELECT?',
        a: 'Использовать ключевое слово SELECT DISTINCT.',
        qKk: 'SELECT сұранысында қайталанатын жолдарды қалай алып тастайды?',
        aKk: 'SELECT DISTINCT кілт сөзін қолдану арқылы.',
      },
      {
        q: 'Что делает команда ORDER BY score DESC?',
        a: 'Сортирует результаты по убыванию значения score.',
        qKk: 'ORDER BY score DESC командасы не істейді?',
        aKk: 'Нәтижелерді score мәнінің кему ретімен сұрыптайды.',
      },
    ],
    math: [
      {
        q: 'Производная от xⁿ равна:',
        a: 'n · xⁿ⁻¹',
        qKk: 'xⁿ функциясының туындысы неге тең?',
        aKk: 'n · xⁿ⁻¹',
      },
      {
        q: 'Чему равен предел lim(x→0) sin(x)/x?',
        a: '1 (первый замечательный предел).',
        qKk: 'lim(x→0) sin(x)/x шегі неге тең?',
        aKk: '1 (бірінші тамаша шек).',
      },
      {
        q: 'Определитель единичной матрицы равен:',
        a: '1.',
        qKk: 'Бірлік матрицаның анықтауышы неге тең?',
        aKk: '1-ге тең.',
      },
      {
        q: 'Интеграл от 1/x dx равен:',
        a: 'ln|x| + C.',
        qKk: '1/x dx интегралы неге тең?',
        aKk: 'ln|x| + C.',
      },
      {
        q: 'Сумма вероятностей всех элементарных исходов:',
        a: 'Всегда равна 1.',
        qKk: 'Барлық қарапайым оқиғалар ықтималдықтарының қосындысы:',
        aKk: 'Әрқашан 1-ге тең.',
      },
    ],
    eng: [
      {
        q: 'What does "Scalability" mean in IT?',
        a: 'Масштабируемость — способность системы выдерживать рост нагрузки.',
        qKk: 'IT саласындағы "Scalability" сөзі нені білдіреді?',
        aKk: 'Масштабталу — жүйенің жүктеме өсуіне төтеп беру қабілеті.',
      },
      {
        q: 'Difference between "Affect" and "Effect":',
        a: 'Affect — глагол (влиять), Effect — существительное (результат/эффект).',
        qKk: '"Affect" пен "Effect" айырмашылығы:',
        aKk: 'Affect — етістік (әсер ету), Effect — зат есім (нәтиже/әсер).',
      },
      {
        q: 'What is "Deployment"?',
        a: 'Развёртывание (публикация) приложения на сервере.',
        qKk: '"Deployment" дегеніміз не?',
        aKk: 'Қосымшаны серверге орналастыру (іске қосу).',
      },
      {
        q: 'Translate "Prerequisite":',
        a: 'Необходимое предварительное условие / пререквизит.',
        qKk: '"Prerequisite" сөзінің аудармасы:',
        aKk: 'Алдын ала қажетті шарт / пререквизит.',
      },
      {
        q: 'Meaning of "Maintainable code":',
        a: 'Поддерживаемый код, который легко читать и развивать.',
        qKk: '"Maintainable code" тіркесінің мағынасы:',
        aKk: 'Оқуға және ары қарай дамытуға жеңіл, қолдауға ыңғайлы код.',
      },
    ],
  };

  let fcDeck = 'python', fcIdx = 0, fcKnown = 0;
  const fcCard = document.getElementById('fc-card');

  function renderFlashcard() {
    const cards = FC_DECKS[fcDeck];
    const item = cards[fcIdx % cards.length];
    fcCard.classList.remove('flipped');
    document.getElementById('fc-front-text').textContent = (currentLang === 'kk' && item.qKk) ? item.qKk : item.q;
    document.getElementById('fc-back-text').textContent = (currentLang === 'kk' && item.aKk) ? item.aKk : item.a;
    document.getElementById('fc-progress-txt').textContent = `${fcIdx + 1} / ${cards.length}`;
    document.getElementById('fc-known-txt').textContent = `${currentLang === 'ru' ? 'Изучено' : 'Меңгерілді'}: ${fcKnown}`;
    document.getElementById('fc-progress-fill').style.width = `${((fcIdx + 1) / cards.length) * 100}%`;
  }

  fcCard.addEventListener('click', () => fcCard.classList.toggle('flipped'));

  document.querySelectorAll('#fc-decks .subtab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#fc-decks .subtab').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      fcDeck = btn.dataset.deck;
      fcIdx = 0;
      fcKnown = 0;
      renderFlashcard();
    });
  });

  function advanceFlashcard(knewIt, btnEl) {
    const cards = FC_DECKS[fcDeck];
    if (knewIt) fcKnown++;
    fcIdx++;
    if (fcIdx >= cards.length) {
      const user = Store.getCurrentUser() || Store.ACCOUNTS[0];
      if (user.serverBacked) {
        void Store.recordStudySessionServer('MEMORY_MATRIX', fcKnown * 10 || 10).then((r) => {
          renderDashboardDynamic();
          spawnFloatingReward(`+${r?.xpAwarded || 25} XP`, btnEl);
          showToast(currentLang === 'ru'
            ? `Колода «${fcDeck.toUpperCase()}» пройдена! +${r?.xpAwarded || 25} XP, +${r?.crownsAwarded || 8} крон`
            : `«${fcDeck.toUpperCase()}» жинағы аяқталды! +${r?.xpAwarded || 25} XP`);
        }).catch(() => {});
      } else {
        Store.awardStudentGameHub(user.email, 60, 0);
        renderDashboardDynamic();
        spawnFloatingReward('+60 XP', btnEl);
        showToast(currentLang === 'ru'
          ? `Колода «${fcDeck.toUpperCase()}» пройдена! +60 XP`
          : `«${fcDeck.toUpperCase()}» жинағы аяқталды! +60 XP`);
      }
      fcIdx = 0;
      fcKnown = 0;
    }
    renderFlashcard();
  }

  document.getElementById('fc-know-btn').addEventListener('click', (e) => advanceFlashcard(true, e.target));
  document.getElementById('fc-repeat-btn').addEventListener('click', (e) => advanceFlashcard(false, e.target));

  // 5. Live QR & PIN Attendance Check-in
  const attPinModal = document.getElementById('att-pin-modal');
  const attPinInput = document.getElementById('att-pin-input');
  const attPinError = document.getElementById('att-pin-error');
  const attPinHint = document.getElementById('att-pin-hint');
  const attQrBox = document.getElementById('att-qr-scanner');
  const attQrVideo = document.getElementById('att-qr-video');
  const attQrCanvas = document.getElementById('att-qr-canvas');
  const attQrStatus = document.getElementById('att-qr-status');
  const attQrFileInput = document.getElementById('att-qr-file');

  let attQrStream = null;
  let attQrScanTimer = null;
  let attQrDetector = null;
  let attSubmitting = false;
  let pendingAttPin = null;

  function extractAttendancePin(rawText) {
    const str = String(rawText || '').trim();
    if (!str) return null;
    const urlMatch = str.match(/[?&]att=(\d{4})\b/i) || str.match(/SMARTSTUDENT:ATT:(\d{4})\b/i);
    if (urlMatch) return urlMatch[1];
    if (/^\d{4}$/.test(str)) return str;
    const any4 = str.match(/\b(\d{4})\b/);
    return any4 ? any4[1] : null;
  }

  function stopQrCameraScanner() {
    if (attQrScanTimer) {
      clearInterval(attQrScanTimer);
      attQrScanTimer = null;
    }
    if (attQrStream) {
      attQrStream.getTracks().forEach((tr) => { try { tr.stop(); } catch {} });
      attQrStream = null;
    }
    if (attQrVideo) attQrVideo.srcObject = null;
    if (attQrBox) attQrBox.classList.add('hidden');
  }

  async function submitAttendancePinCode(rawPin) {
    const clean = String(rawPin || '').trim();
    if (!/^\d{4}$/.test(clean) || attSubmitting) return false;
    attSubmitting = true;
    attPinError.textContent = '';
    try {
      const res = await Store.submitAttendancePinServer(clean);
      if (!res.ok) {
        const errMsg = res.message || (res.reason === 'already_marked'
          ? (currentLang === 'ru' ? 'Вы уже отметились на этой паре.' : 'Сіз бұл сабақта белгіленіп қойдыңыз.')
          : (currentLang === 'ru' ? 'Неверный или истёкший PIN-код.' : 'PIN-код қате немесе мерзімі өткен.'));
        attPinError.textContent = errMsg;
        if (!attPinModal || attPinModal.classList.contains('hidden')) {
          showToast(errMsg);
        }
        return false;
      }
      stopQrCameraScanner();
      attPinModal.classList.add('hidden');
      renderDashboardDynamic();
      renderStudentGrades();
      const xpGained = res.data?.xpAwarded ?? 20;
      if (xpGained > 0) {
        spawnFloatingReward(`+${xpGained} XP`, document.getElementById('open-att-pin-btn'));
      }
      showToast(res.data?.message || (currentLang === 'ru' ? 'Посещение отмечено! +20 XP' : 'Қатысу белгіленді! +20 XP'));
      return true;
    } finally {
      attSubmitting = false;
    }
  }

  function decodeQrFromCanvas(ctx, width, height) {
    if (typeof window.jsQR !== 'function') return null;
    const imgData = ctx.getImageData(0, 0, width, height);
    const code = window.jsQR(imgData.data, width, height, { inversionAttempts: 'attemptBoth' });
    return code ? code.data : null;
  }

  async function startQrCameraScanner() {
    if (!attQrBox || !attQrVideo || !attQrCanvas) return;
    stopQrCameraScanner();
    attPinError.textContent = '';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      attPinError.textContent = currentLang === 'ru'
        ? 'Камера недоступна в этом браузере. Используйте «🖼 Фото QR» или введите PIN вручную.'
        : 'Бұл браузерде камера қолжетімсіз. «🖼 QR фотосы» немесе қолмен PIN енгізіңіз.';
      return;
    }

    attQrBox.classList.remove('hidden');
    if (attQrStatus) {
      attQrStatus.textContent = currentLang === 'ru'
        ? 'Запрос доступа к камере...'
        : 'Камераға рұқсат сұралуда...';
    }

    try {
      attQrStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      attQrVideo.srcObject = attQrStream;
      await attQrVideo.play();
      if (attQrStatus) {
        attQrStatus.textContent = currentLang === 'ru'
          ? 'Наведите камеру на QR преподавателя...'
          : 'Камераны оқытушының QR-кодына бағыттаңыз...';
      }

      if ('BarcodeDetector' in window && !attQrDetector) {
        try {
          attQrDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
        } catch { attQrDetector = null; }
      }

      const ctx = attQrCanvas.getContext('2d', { willReadFrequently: true });
      let busy = false;
      attQrScanTimer = setInterval(async () => {
        if (busy || !attQrVideo || attQrVideo.readyState < 2) return;
        busy = true;
        try {
          let decodedText = null;
          if (attQrDetector) {
            try {
              const found = await attQrDetector.detect(attQrVideo);
              if (found && found.length) decodedText = found[0].rawValue;
            } catch {}
          }
          if (!decodedText && attQrVideo.videoWidth > 0 && attQrVideo.videoHeight > 0) {
            const w = Math.min(640, attQrVideo.videoWidth);
            const h = Math.round((attQrVideo.videoHeight / attQrVideo.videoWidth) * w);
            attQrCanvas.width = w;
            attQrCanvas.height = h;
            ctx.drawImage(attQrVideo, 0, 0, w, h);
            decodedText = decodeQrFromCanvas(ctx, w, h);
          }

          if (decodedText) {
            const pin = extractAttendancePin(decodedText);
            if (pin) {
              stopQrCameraScanner();
              if (attPinInput) attPinInput.value = pin;
              await submitAttendancePinCode(pin);
            }
          }
        } finally {
          busy = false;
        }
      }, 180);
    } catch {
      stopQrCameraScanner();
      attPinError.textContent = currentLang === 'ru'
        ? 'Нет доступа к камере. Нажмите «🖼 Фото QR» или введите 4 цифры PIN ниже.'
        : 'Камераға рұқсат жоқ. «🖼 QR фотосы» басыңыз немесе PIN-кодты қолмен жазыңыз.';
    }
  }

  function closePinCheckInModal() {
    stopQrCameraScanner();
    if (attPinModal) attPinModal.classList.add('hidden');
  }

  function openPinCheckIn() {
    if (!attPinModal) return;
    stopQrCameraScanner();
    const sess = Store.getAttendanceSession();
    attPinError.textContent = '';
    attPinInput.value = '';
    if (sess) {
      attPinHint.textContent = currentLang === 'ru'
        ? `Активна перекличка группы ${sess.group}! Сканируйте QR преподавателя или введите 4-значный PIN.`
        : `${sess.group} тобында перекличка жүріп жатыр! QR-ды сканерлеңіз немесе 4 таңбалы PIN-кодты енгізіңіз.`;
    } else {
      attPinHint.textContent = currentLang === 'ru'
        ? 'Отсканируйте QR-код с экрана преподавателя или введите 4-значный PIN.'
        : 'Оқытушы экранындағы QR-кодты сканерлеңіз немесе 4 таңбалы PIN-кодты енгізіңіз.';
    }
    attPinModal.classList.remove('hidden');
  }

  document.getElementById('open-att-pin-btn')?.addEventListener('click', openPinCheckIn);
  document.getElementById('att-pin-close')?.addEventListener('click', closePinCheckInModal);
  attPinModal?.addEventListener('click', (e) => { if (e.target === attPinModal) closePinCheckInModal(); });
  document.getElementById('att-scan-open-btn')?.addEventListener('click', startQrCameraScanner);
  document.getElementById('att-scan-stop-btn')?.addEventListener('click', stopQrCameraScanner);
  document.getElementById('att-qr-photo-btn')?.addEventListener('click', () => attQrFileInput?.click());

  attQrFileInput?.addEventListener('change', async () => {
    const file = attQrFileInput.files?.[0];
    attQrFileInput.value = '';
    if (!file || !attQrCanvas) return;
    attPinError.textContent = '';
    try {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = async () => {
        URL.revokeObjectURL(url);
        const maxSide = 1024;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        attQrCanvas.width = w;
        attQrCanvas.height = h;
        const ctx = attQrCanvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, w, h);
        const decodedText = decodeQrFromCanvas(ctx, w, h);
        const pin = extractAttendancePin(decodedText);
        if (pin) {
          if (attPinInput) attPinInput.value = pin;
          await submitAttendancePinCode(pin);
        } else {
          attPinError.textContent = currentLang === 'ru'
            ? 'QR-код на фото не распознан. Подойдите ближе или введите PIN вручную.'
            : 'Фотодағы QR-код танылмады. Жақынырақ түсіріңіз немесе PIN енгізіңіз.';
        }
      };
      img.onerror = () => URL.revokeObjectURL(url);
      img.src = url;
    } catch {
      attPinError.textContent = currentLang === 'ru' ? 'Не удалось обработать фото QR.' : 'QR фотосын өңдеу мүмкін болмады.';
    }
  });

  document.getElementById('att-pin-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    await submitAttendancePinCode(attPinInput.value);
  });

  // Password change modal
  const pwModal = document.getElementById('pw-modal');
  const pwError = document.getElementById('pw-error');
  document.getElementById('open-pw-btn')?.addEventListener('click', () => {
    if (!pwModal) return;
    pwError.textContent = '';
    document.getElementById('pw-cur').value = '';
    document.getElementById('pw-new').value = '';
    pwModal.classList.remove('hidden');
  });
  document.getElementById('pw-close')?.addEventListener('click', () => pwModal?.classList.add('hidden'));
  pwModal?.addEventListener('click', (e) => { if (e.target === pwModal) pwModal.classList.add('hidden'); });
  document.getElementById('pw-form')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    pwError.textContent = '';
    const cur = document.getElementById('pw-cur').value;
    const nw = document.getElementById('pw-new').value;
    const res = await Store.apiChangePassword(cur, nw);
    if (!res.ok) {
      pwError.textContent = res.message || 'Ошибка смены пароля';
      return;
    }
    pwModal?.classList.add('hidden');
    showToast(currentLang === 'ru' ? 'Пароль успешно обновлён!' : 'Құпиясөз сәтті жаңартылды!');
  });

  async function handleDemoReset() {
    notifCleared = false;
    const cur = Store.getCurrentUser();
    if (cur && cur.serverBacked) {
      await Store.syncStudentFromServer();
    } else {
      Store.resetDemoState();
    }
    syncProfileUI();
    renderDashboardDynamic();
    renderStudentGrades();
    renderTasks();
    renderNotes();
    renderLibrary(document.getElementById('book-search')?.value || '');
    renderTeachers(document.getElementById('teacher-search')?.value || '');
    renderNotifications();
    showToast(currentLang === 'ru' ? 'Данные успешно синхронизированы с сервером!' : 'Деректер сервермен сәтті синхрондалды!');
  }

  document.getElementById('reset-demo-btn')?.addEventListener('click', handleDemoReset);

  // Offline Image Fallback (protects store cards if tournament Wi-Fi drops)
  const FALLBACK_SVG = 'data:image/svg+xml;utf8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="260" viewBox="0 0 400 260"><rect width="400" height="260" fill="#1C2029"/><rect x="170" y="100" width="60" height="60" rx="12" fill="#161920" stroke="#2D3545" stroke-width="2"/><text x="200" y="137" text-anchor="middle" fill="#10B981" font-family="monospace" font-size="22" font-weight="bold">SS</text></svg>'
  );
  document.querySelectorAll('img').forEach((img) => {
    img.addEventListener('error', function onImgErr() {
      this.removeEventListener('error', onImgErr);
      this.src = FALLBACK_SVG;
    });
  });

  // Live Cross-Tab & Server Sync
  window.addEventListener('storage', () => {
    notifCleared = false;
    renderDashboardDynamic();
    renderStudentGrades();
    renderTasks();
    renderNotifications();
  });

  window.addEventListener('smartstudent:synced', () => {
    syncProfileUI();
    applyPortalCustomBackground();
    updateClockAndGreeting();
    renderDashboardDynamic();
    renderStudentGrades();
    renderTasks();
    renderLibrary(document.getElementById('book-search')?.value || '');
    renderTeachers(document.getElementById('teacher-search')?.value || '');
    renderNotifications();
  });

  if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.Capacitor) {
    navigator.serviceWorker.register('service-worker.js').catch(() => {});
  }

  // Настройка адреса облачного / Wi-Fi сервера (особенно удобно в Android APK)
  const srvDetails = document.getElementById('server-cfg-details');
  const srvInput = document.getElementById('server-url-input');
  const srvSaveBtn = document.getElementById('server-url-save');
  const srvBadge = document.getElementById('server-cfg-badge');
  function refreshServerBadge() {
    if (!srvBadge) return;
    const base = Store.getApiBase();
    if (base) {
      srvBadge.textContent = '· ONLINE';
      if (srvInput) srvInput.value = base;
    } else {
      srvBadge.textContent = Store.IS_CAPACITOR ? '· OFFLINE' : '';
    }
  }
  refreshServerBadge();
  srvSaveBtn?.addEventListener('click', () => {
    const saved = Store.setApiBase(srvInput?.value || '');
    Store.setCurrentUser(null);
    refreshServerBadge();
    showToast(saved
      ? (currentLang === 'ru' ? `Сервер подключён: ${saved}. Теперь нажмите Войти!` : `Сервер қосылды: ${saved}. Енді Кіру басыңыз!`)
      : (currentLang === 'ru' ? 'Включён автономный режим (оффлайн)' : 'Автономды режим қосылды'));
  });

  // Автоматическая подгрузка новых заданий и оценок с сервера каждые 20 сек
  setInterval(() => {
    if (!document.hidden && !appView.classList.contains('hidden') && Store.getCurrentUser()?.serverBacked) {
      void Store.syncStudentFromServer();
    }
  }, 20000);

  // Плавная поддержка системной кнопки/жеста «Назад» на Android
  window.history.replaceState({ ssRoot: true }, '');
  window.addEventListener('popstate', () => {
    const openModals = [idModal, thModal, cmdOverlay, attPinModal, pwModal].filter((m) => m && !m.classList.contains('hidden'));
    if (openModals.length) {
      openModals.forEach((m) => m.classList.add('hidden'));
      window.history.pushState({ ssModalClosed: true }, '');
      return;
    }
    if (sidebar.classList.contains('open')) {
      sidebar.classList.remove('open');
      window.history.pushState({ ssDrawerClosed: true }, '');
      return;
    }
    if (!appView.classList.contains('hidden') && activeSectionId !== 'dashboard') {
      switchSection('dashboard', true);
    }
  });

  // ==================== INIT ====================
  applyLanguage(currentLang);
  renderNotes();
  renderNotifications();
  renderFlashcard();
  setInterval(updateClockAndGreeting, 1000);

  (async function bootstrapSession() {
    const serverUser = await Store.checkServerSession();
    const activeUser = serverUser || Store.getCurrentUser();
    if (activeUser && activeUser.role === 'student' && (activeUser.serverBacked || sessionStorage.getItem('smartstudent_entered') === 'true')) {
      sessionStorage.setItem('smartstudent_entered', 'true');
      const introEl = document.getElementById('intro-overlay');
      if (introEl) introEl.classList.add('hide');
      document.getElementById('music-player')?.classList.remove('hidden');
      if (activeUser.serverBacked) {
        await Store.syncStudentFromServer();
      }
      const savedSection = localStorage.getItem('smartstudent_active_section') || 'dashboard';
      openCabinet(savedSection);
    }
    try {
      const params = new URLSearchParams(window.location.search);
      const attParam = extractAttendancePin(params.get('att'));
      if (attParam) {
        if (activeUser && activeUser.role === 'student' && !appView.classList.contains('hidden')) {
          await submitAttendancePinCode(attParam);
        } else {
          pendingAttPin = attParam;
          showToast(currentLang === 'ru'
            ? `QR-код распознан (PIN ${attParam}). Войдите для отметки!`
            : `QR танылды (PIN ${attParam}). Белгілену үшін кіріңіз!`);
        }
        params.delete('att');
        const nextUrl = window.location.pathname + (params.toString() ? `?${params.toString()}` : '') + window.location.hash;
        window.history.replaceState({}, '', nextUrl);
      }
    } catch {}
  })();
})();
