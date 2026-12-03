package kz.smartstudent.service;

import kz.smartstudent.domain.*;
import kz.smartstudent.repository.*;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;
import kz.smartstudent.web.dto.GameHubDtos.*;
import kz.smartstudent.web.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GameHubArenaService {
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int DAILY_KUDOS_LIMIT = 2;
    private static final int WEEKLY_BOSS_HP = 2000;

    private record BugHunterTask(
        String code, String language, String titleRu, String titleKk,
        List<String> lines, int buggyLine, String reasonRu, String reasonKk
    ) {}

    private record TrueFalseTask(
        String code, String subject, String statementRu, String statementKk,
        boolean answer, String reasonRu, String reasonKk
    ) {}

    private record CodeBlocksTask(
        String code, String language, String promptRu, String promptKk,
        List<String> orderedBlocks, String reasonRu, String reasonKk
    ) {}

    private record WordleEntry(String word, String hintRu, String hintKk) {}

    private static final List<BugHunterTask> BUG_HUNTER_BANK = List.of(
        new BugHunterTask(
            "BUG_PY_SUM", "Python",
            "Найдите строку с логической ошибкой в цикле суммы",
            "Қосынды цикліндегі логикалық қатесі бар жолды табыңыз",
            List.of(
                "def sum_even(nums):",
                "    total = 0",
                "    for n in nums:",
                "        if n % 2 == 1:",
                "            total += n",
                "    return total"
            ),
            4,
            "Строка 4 проверяет n % 2 == 1 (нечётные), вместо n % 2 == 0 для чётных.",
            "4-жолда жұп сандар орнына (n % 2 == 0) тақ сандар (n % 2 == 1) тексеріледі."
        ),
        new BugHunterTask(
            "BUG_SQL_NULL", "SQL",
            "Найдите ошибку фильтрации NULL в SQL-запросе",
            "SQL сұранысындағы NULL сүзгілеу қатесін табыңыз",
            List.of(
                "SELECT full_name, email",
                "FROM users",
                "WHERE active = TRUE",
                "  AND deleted_at = NULL",
                "ORDER BY full_name;"
            ),
            4,
            "В SQL нельзя сравнивать с NULL через '=' — нужно писать IS NULL.",
            "SQL-де NULL-мен '=' арқылы салыстыруға болмайды — IS NULL жазу керек."
        ),
        new BugHunterTask(
            "BUG_JAVA_STR", "Java",
            "Найдите ошибку сравнения строк в Java",
            "Java тілінде жолдарды салыстыру қатесін табыңыз",
            List.of(
                "public boolean isTeacher(String role) {",
                "    if (role == null) return false;",
                "    String norm = role.trim().toUpperCase();",
                "    return norm == \"TEACHER\";",
                "}"
            ),
            4,
            "В строке 4 строки сравниваются через == вместо .equals(\"TEACHER\").",
            "4-жолда жолдар .equals(\"TEACHER\") орнына == арқылы салыстырылған."
        ),
        new BugHunterTask(
            "BUG_PY_MUT", "Python",
            "Найдите опасный изменяемый аргумент по умолчанию",
            "Қауіпті өзгермелі әдепкі аргументті табыңыз",
            List.of(
                "def add_tag(tag, bucket=[]):",
                "    clean = tag.strip().lower()",
                "    if clean:",
                "        bucket.append(clean)",
                "    return bucket"
            ),
            1,
            "Список [] в сигнатуре создаётся один раз и делится между всеми вызовами функции.",
            "Сигнатурадағы [] тізімі тек бір рет құрылады және барлық шақыруларға ортақ болады."
        ),
        new BugHunterTask(
            "BUG_JS_ASYNC", "JavaScript",
            "Найдите строку, где потерян await перед JSON-разбором",
            "JSON оқу алдында await ұмытылған жолды табыңыз",
            List.of(
                "async function loadGrades() {",
                "  const res = await fetch('/api/grades');",
                "  if (!res.ok) throw new Error('HTTP');",
                "  const data = res.json();",
                "  return data.items;",
                "}"
            ),
            4,
            "res.json() возвращает Promise — без await data.items будет undefined.",
            "res.json() Promise қайтарады — await-сіз data.items undefined болады."
        ),
        new BugHunterTask(
            "BUG_BIN_MID", "Algorithms",
            "Найдите баг с переполнением или бесконечным шагом в бинарном поиске",
            "Бинарлы іздеудегі қате жолды табыңыз",
            List.of(
                "int binarySearch(int[] arr, int target) {",
                "    int l = 0, r = arr.length - 1;",
                "    while (l <= r) {",
                "        int mid = l + (r - l) / 2;",
                "        if (arr[mid] == target) return mid;",
                "        if (arr[mid] < target) l = mid;",
                "        else r = mid - 1;",
                "    }",
                "    return -1;",
                "}"
            ),
            6,
            "При arr[mid] < target нужно двигать l = mid + 1, иначе при l == mid цикл зациклится.",
            "arr[mid] < target кезінде l = mid + 1 болуы тиіс, әйтпесе цикл шексіз қайталанады."
        )
    );

    private static final List<TrueFalseTask> TRUE_FALSE_BANK = List.of(
        new TrueFalseTask("TF_1", "CS201 · Python",
            "Кортеж (tuple) в Python можно изменить на месте через присваивание индекса.",
            "Python-да кортежді (tuple) индекс арқылы сол жерде өзгертуге болады.",
            false, "Неверно: tuple — неизменяемая структура данных.", "Қате: tuple өзгермейтін (immutable) деректер құрылымы."),
        new TrueFalseTask("TF_2", "DB204 · SQL",
            "Оператор HAVING фильтрует группы уже после выполнения GROUP BY.",
            "HAVING операторы топтарды GROUP BY орындалғаннан кейін сүзгілейді.",
            true, "Верно: WHERE фильтрует строки, а HAVING — сгруппированные агрегаты.", "Дұрыс: WHERE жолдарды, ал HAVING топталған агрегаттарды сүзеді."),
        new TrueFalseTask("TF_3", "ALGO · Complexity",
            "Поиск элемента в отсортированном массиве методом бинарного поиска занимает O(log n).",
            "Сұрыпталған массивте бинарлы іздеу O(log n) уақыт алады.",
            true, "Верно: на каждом шаге область поиска делится пополам.", "Дұрыс: әр қадамда іздеу аймағы екіге бөлінеді."),
        new TrueFalseTask("TF_4", "WEB · HTTP",
            "HTTP-статус 403 означает «Успешно создано», а 201 — «Доступ запрещён».",
            "HTTP 403 статусы «Сәтті құрылды», ал 201 — «Қол жеткізуге тыйым салынған» дегенді білдіреді.",
            false, "Наоборот: 201 = Created, 403 = Forbidden.", "Керісінше: 201 = Created, 403 = Forbidden."),
        new TrueFalseTask("TF_5", "DB204 · Indexes",
            "B-Tree индекс ускоряет SELECT, но может немного замедлить частые INSERT/UPDATE.",
            "B-Tree индексі SELECT-ті жылдамдатады, бірақ жиі INSERT/UPDATE-ті баяулатуы мүмкін.",
            true, "Верно: индекс нужно перестраивать при записи.", "Дұрыс: жазу кезінде индексті де жаңарту қажет."),
        new TrueFalseTask("TF_6", "SEC · Passwords",
            "Хеш-функция BCrypt обратима: зная хеш, сервер расшифровывает исходный пароль.",
            "BCrypt хэш-функциясы қайтымды: хэш арқылы бастапқы құпиясөзді кері шифрлауға болады.",
            false, "Неверно: криптографический хеш пароля односторонен.", "Қате: құпиясөз хэші біржақты функция."),
        new TrueFalseTask("TF_7", "NET · TCP/UDP",
            "Протокол TCP гарантирует доставку пакетов и сохраняет их порядок.",
            "TCP протоколы пакеттердің жеткізілуіне кепілдік береді және ретін сақтайды.",
            true, "Верно: TCP использует подтверждения (ACK) и нумерацию сегментов.", "Дұрыс: TCP растау (ACK) және реттік нөмірлеуді қолданады."),
        new TrueFalseTask("TF_8", "GIT · Workflow",
            "Команда git reset --hard не затрагивает несохранённые изменения в рабочем каталоге.",
            "git reset --hard командасы жұмыс бумасындағы сақталмаған өзгерістерге тимейді.",
            false, "Неверно: --hard сбрасывает индекс и рабочую директорию безвозвратно.", "Қате: --hard индексті де, жұмыс бумасын да тазартады.")
    );

    private static final List<CodeBlocksTask> CODE_BLOCKS_BANK = List.of(
        new CodeBlocksTask(
            "BLK_SQL_GPA", "SQL",
            "Соберите SQL-запрос: топ-5 активных студентов по убыванию балла",
            "SQL сұранысын жинаңыз: балы бойынша үздік 5 белсенді студент",
            List.of(
                "SELECT full_name, avg_score",
                "FROM student_ratings",
                "WHERE active = TRUE",
                "ORDER BY avg_score DESC",
                "LIMIT 5;"
            ),
            "Правильный порядок SQL: SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT.",
            "Дұрыс SQL реті: SELECT -> FROM -> WHERE -> ORDER BY -> LIMIT."
        ),
        new CodeBlocksTask(
            "BLK_PY_DEDUP", "Python",
            "Соберите функцию удаления дубликатов с сохранением порядка",
            "Ретін сақтай отырып қайталануларды жоятын функцияны жинаңыз",
            List.of(
                "def unique_keep_order(items):",
                "    seen, out = set(), []",
                "    for x in items:",
                "        if x not in seen:",
                "            seen.add(x); out.append(x)",
                "    return out"
            ),
            "Сначала инициализируем set и список, затем в цикле проверяем seen.",
            "Алдымен set пен тізімді ашамыз, сосын циклда seen тексереміз."
        ),
        new CodeBlocksTask(
            "BLK_SQL_JOIN", "SQL",
            "Соберите JOIN для подсчёта сдач по каждому заданию",
            "Әр тапсырма бойынша тапсырулар санын есептейтін JOIN жинаңыз",
            List.of(
                "SELECT a.title, COUNT(s.id)",
                "FROM assignments a",
                "LEFT JOIN submissions s ON s.assignment_id = a.id",
                "GROUP BY a.id, a.title",
                "HAVING COUNT(s.id) >= 1;"
            ),
            "LEFT JOIN соединяет таблицы до GROUP BY и финального фильтра HAVING.",
            "LEFT JOIN кестелерді GROUP BY және HAVING алдында байланыстырады."
        ),
        new CodeBlocksTask(
            "BLK_JWT_FLOW", "Architecture",
            "Соберите правильный цикл защиты POST-запроса в Spring",
            "Spring-дегі POST сұранысын қорғаудың дұрыс ретін жинаңыз",
            List.of(
                "1. Клиент запрашивает CSRF-токен GET /api/auth/csrf",
                "2. Браузер отправляет POST с Cookie + X-XSRF-TOKEN",
                "3. SecurityFilterChain проверяет роль TEACHER/STUDENT",
                "4. Controller валидирует DTO через @Valid",
                "5. Service выполняет транзакцию @Transactional в PostgreSQL"
            ),
            "Слой безопасности всегда идёт до контроллера и сервисной транзакции.",
            "Қауіпсіздік сүзгісі контроллер мен транзакция алдында орындалады."
        )
    );

    private static final List<WordleEntry> WORDLE_BANK = List.of(
        new WordleEntry("INDEX", "Структура в БД, ускоряющая поиск по столбцу (5 букв, англ.)", "Дерекқорда іздеуді жылдамдататын құрылым (5 әріп, ағылш.)"),
        new WordleEntry("QUERY", "Запрос к базе данных или API (5 букв, англ.)", "Дерекқорға немесе API-ға сұраныс (5 әріп, ағылш.)"),
        new WordleEntry("STACK", "Структура данных LIFO: последним вошёл — первым вышел (5 букв)", "LIFO деректер құрылымы: соңғы кірген — бірінші шығады (5 әріп)"),
        new WordleEntry("QUEUE", "Структура данных FIFO: очередь элементов (5 букв)", "FIFO деректер құрылымы: кезек (5 әріп)"),
        new WordleEntry("TOKEN", "Цифровой ключ аутентификации или CSRF-защиты (5 букв)", "Аутентификация немесе CSRF-қорғау кілті (5 әріп)"),
        new WordleEntry("ARRAY", "Непрерывная индексированная коллекция элементов (5 букв)", "Индекстелген элементтер жиыны (5 әріп)"),
        new WordleEntry("CLASS", "Шаблон объекта в ООП (5 букв, англ.)", "ООП-тағы объект үлгісі (5 әріп, ағылш.)"),
        new WordleEntry("MERGE", "Операция слияния веток в Git или отсортированных массивов (5 букв)", "Git тармақтарын немесе массивтерді біріктіру (5 әріп)"),
        new WordleEntry("PROXY", "Промежуточный сервер для маршрутизации и кеширования (5 букв)", "Бағыттау мен кэштеуге арналған аралық сервер (5 әріп)"),
        new WordleEntry("GRAPH", "Структура из вершин и рёбер (5 букв, англ.)", "Төбелер мен қырлардан тұратын құрылым (5 әріп)"),
        new WordleEntry("TUPLE", "Неизменяемый кортеж в Python (5 букв, англ.)", "Python-дағы өзгермейтін кортеж (5 әріп)"),
        new WordleEntry("DEBUG", "Процесс поиска и исправления ошибок в коде (5 букв)", "Кодтағы қателерді іздеу және түзету процесі (5 әріп)")
    );

    private final GameHubProfileRepository profileRepo;
    private final UserRepository userRepo;
    private final StudentProfileRepository studentProfileRepo;
    private final AcademicGroupRepository groupRepo;
    private final SubjectRepository subjectRepo;
    private final QuizQuestionRepository quizRepo;
    private final CourseOfferingRepository offeringRepo;
    private final DuelChallengeRepository duelRepo;
    private final LiveQuizSessionRepository liveSessionRepo;
    private final LiveQuizResponseRepository liveRespRepo;
    private final ActivityEventRepository activityEventRepo;
    private final DailyWordleResultRepository wordleRepo;
    private final KudosTransferRepository kudosRepo;
    private final StudentAlertRepository alertRepo;

    public GameHubArenaService(GameHubProfileRepository profileRepo,
                               UserRepository userRepo,
                               StudentProfileRepository studentProfileRepo,
                               AcademicGroupRepository groupRepo,
                               SubjectRepository subjectRepo,
                               QuizQuestionRepository quizRepo,
                               CourseOfferingRepository offeringRepo,
                               DuelChallengeRepository duelRepo,
                               LiveQuizSessionRepository liveSessionRepo,
                               LiveQuizResponseRepository liveRespRepo,
                               ActivityEventRepository activityEventRepo,
                               DailyWordleResultRepository wordleRepo,
                               KudosTransferRepository kudosRepo,
                               StudentAlertRepository alertRepo) {
        this.profileRepo = profileRepo;
        this.userRepo = userRepo;
        this.studentProfileRepo = studentProfileRepo;
        this.groupRepo = groupRepo;
        this.subjectRepo = subjectRepo;
        this.quizRepo = quizRepo;
        this.offeringRepo = offeringRepo;
        this.duelRepo = duelRepo;
        this.liveSessionRepo = liveSessionRepo;
        this.liveRespRepo = liveRespRepo;
        this.activityEventRepo = activityEventRepo;
        this.wordleRepo = wordleRepo;
        this.kudosRepo = kudosRepo;
        this.alertRepo = alertRepo;
    }

    // ==================== 1. ASYNC 1v1 DUELS ====================

    @Transactional(readOnly = true)
    public List<PeerStudentDto> listPeers(Long currentUserId) {
        return studentProfileRepo.findAllWithGroupAndUser().stream()
            .filter(sp -> sp.getUser().isActive() && !sp.getUserId().equals(currentUserId))
            .map(sp -> new PeerStudentDto(sp.getUserId(), sp.getUser().getFullName(), sp.getGroup().getCode()))
            .sorted(Comparator.comparing(PeerStudentDto::fullName))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<DuelSummaryDto> getMyDuels(Long userId) {
        return duelRepo.findForUser(userId).stream()
            .map(d -> toDuelDto(d, userId))
            .toList();
    }

    @Transactional
    public DuelPlayDto createDuel(Long challengerId, CreateDuelRequest req) {
        if (req.opponentId().equals(challengerId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Нельзя вызвать самого себя на дуэль");
        }
        User challenger = userRepo.findById(challengerId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Игрок не найден"));
        User opponent = userRepo.findById(req.opponentId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Соперник не найден"));
        if (!opponent.isActive() || opponent.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Можно вызывать только активных студентов");
        }

        Subject subject = req.subjectId() != null
            ? subjectRepo.findById(req.subjectId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Дисциплина не найдена"))
            : null;

        List<QuizQuestion> pool = new ArrayList<>(quizRepo.findDetailedBySubjectId(req.subjectId()));
        if (pool.isEmpty()) {
            pool = new ArrayList<>(quizRepo.findDetailedBySubjectId(null));
        }
        if (pool.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Банк вопросов пока пуст");
        }
        Collections.shuffle(pool);
        List<QuizQuestion> picked = pool.stream().limit(5).toList();
        String qIds = picked.stream().map(q -> String.valueOf(q.getId())).collect(Collectors.joining(","));

        if (req.stakeCrowns() > 0) {
            GameHubProfile p = getOrCreateProfile(challengerId);
            if (p.getCrowns() < req.stakeCrowns()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон для ставки (" + req.stakeCrowns() + " кр)");
            }
            p.spendCrowns(req.stakeCrowns());
            profileRepo.save(p);
        }

        DuelChallenge duel = duelRepo.save(new DuelChallenge(challenger, opponent, subject, req.stakeCrowns(), qIds));
        duel = duelRepo.findDetailedById(duel.getId()).orElse(duel);
        return new DuelPlayDto(toDuelDto(duel, challengerId), picked.stream().map(this::toStudentQuestion).toList());
    }

    @Transactional(readOnly = true)
    public DuelPlayDto getDuelToPlay(Long userId, Long duelId) {
        DuelChallenge d = duelRepo.findDetailedById(duelId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Дуэль не найдена"));
        boolean isCh = d.getChallenger().getId().equals(userId);
        boolean isOp = d.getOpponent().getId().equals(userId);
        if (!isCh && !isOp) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Это не ваша дуэль");
        }
        if ((isCh && !"WAITING_CHALLENGER".equals(d.getStatus())) || (isOp && !"WAITING_OPPONENT".equals(d.getStatus()))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Сейчас нельзя начать ход в этой дуэли");
        }
        if (isOp && d.getStakeCrowns() > 0) {
            GameHubProfile opProfile = getOrCreateProfile(userId);
            if (opProfile.getCrowns() < d.getStakeCrowns()) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Нужно " + d.getStakeCrowns() + " кр для принятия ставки дуэли");
            }
        }
        List<QuizQuestion> questions = loadOrderedQuestions(d.getQuestionIds());
        return new DuelPlayDto(toDuelDto(d, userId), questions.stream().map(this::toStudentQuestion).toList());
    }

    @Transactional
    public DuelSubmitResponse submitDuel(Long userId, Long duelId, SubmitDuelRequest req) {
        DuelChallenge d = duelRepo.findDetailedById(duelId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Дуэль не найдена"));
        boolean isCh = d.getChallenger().getId().equals(userId);
        boolean isOp = d.getOpponent().getId().equals(userId);
        if (!isCh && !isOp) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Это не ваша дуэль");
        }

        List<QuizQuestion> expectedQuestions = loadOrderedQuestions(d.getQuestionIds());
        Map<Long, QuizQuestion> qMap = expectedQuestions.stream().collect(Collectors.toMap(QuizQuestion::getId, q -> q));
        int correct = 0;
        List<QuizQuestionResultDto> results = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        for (QuizAnswerItem ans : req.answers()) {
            if (!seen.add(ans.questionId())) continue;
            QuizQuestion q = qMap.get(ans.questionId());
            if (q == null) continue;
            boolean ok = ans.selectedIndex() == q.getCorrectIndex();
            if (ok) correct++;
            results.add(new QuizQuestionResultDto(q.getId(), ans.selectedIndex(), q.getCorrectIndex(), ok, q.getExplanation()));
        }
        if (results.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Ответы дуэли не найдены");
        }

        GameHubProfile myProfile = getOrCreateProfile(userId);
        int xpAwarded;
        int crownsDelta = 0;

        if (isCh) {
            if (!"WAITING_CHALLENGER".equals(d.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Вы уже сыграли свою партию в этой дуэли");
            }
            d.setChallengerCorrect(correct);
            d.setChallengerTimeMs(req.durationMs());
            d.setStatus("WAITING_OPPONENT");
            xpAwarded = 10 + correct * 8;
            myProfile.addReward(xpAwarded, 0);
            profileRepo.save(myProfile);
            duelRepo.save(d);

            String stakeNote = d.getStakeCrowns() > 0 ? (", ставка: " + d.getStakeCrowns() + " кр") : "";
            alertRepo.save(new StudentAlert(
                d.getOpponent(),
                d.getChallenger(),
                "⚔️ Вызов на дуэль 1v1",
                d.getChallenger().getFullName() + " бросил(а) вам вызов! Откройте вкладку «1v1 Дуэли» в Game Hub" + stakeNote + "."
            ));
        } else {
            if (!"WAITING_OPPONENT".equals(d.getStatus())) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Эта дуэль не ожидает ваш ответ");
            }
            int stake = d.getStakeCrowns();
            if (stake > 0) {
                if (myProfile.getCrowns() < stake) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон для принятия ставки (" + stake + " кр)");
                }
                myProfile.spendCrowns(stake);
                crownsDelta -= stake;
            }

            d.setOpponentCorrect(correct);
            d.setOpponentTimeMs(req.durationMs());
            d.setStatus("COMPLETED");
            d.setCompletedAt(Instant.now());

            int chCorrect = d.getChallengerCorrect() != null ? d.getChallengerCorrect() : 0;
            long chTime = d.getChallengerTimeMs() != null ? d.getChallengerTimeMs() : Long.MAX_VALUE;
            long opTime = req.durationMs();

            GameHubProfile chProfile = getOrCreateProfile(d.getChallenger().getId());
            int pot = stake * 2;
            int chCmp = Integer.compare(chCorrect, correct);
            if (chCmp == 0) chCmp = Long.compare(opTime, chTime); // smaller time wins!

            if (chCmp > 0) {
                d.setWinner(d.getChallenger());
                chProfile.addReward(35, pot + 6);
                xpAwarded = 12 + correct * 6;
                myProfile.addReward(xpAwarded, 0);
                notifyDuelFinished(d.getChallenger(), d.getOpponent(), d.getChallenger(), d, pot + 6);
            } else if (chCmp < 0) {
                d.setWinner(d.getOpponent());
                chProfile.addReward(12 + chCorrect * 6, 0);
                xpAwarded = 35;
                myProfile.addReward(xpAwarded, pot + 6);
                crownsDelta += pot + 6;
                notifyDuelFinished(d.getChallenger(), d.getOpponent(), d.getOpponent(), d, pot + 6);
            } else {
                // Exact tie on both score and time: refund both
                d.setWinner(null);
                chProfile.addReward(20, stake);
                xpAwarded = 20;
                myProfile.addReward(xpAwarded, stake);
                crownsDelta += stake;
            }
            profileRepo.save(chProfile);
            profileRepo.save(myProfile);
            duelRepo.save(d);

            User winner = d.getWinner();
            if (winner != null) {
                User loser = winner.getId().equals(d.getChallenger().getId()) ? d.getOpponent() : d.getChallenger();
                recordEvent(
                    winner, "DUEL",
                    "⚔️ " + winner.getFullName() + " победил(а) " + loser.getFullName() + " в дуэли (" + chCorrect + ":" + correct + ")",
                    "⚔️ " + winner.getFullName() + " жекпе-жекте " + loser.getFullName() + " жеңді (" + chCorrect + ":" + correct + ")",
                    25
                );
            }
        }

        return new DuelSubmitResponse(
            toDuelDto(d, userId), correct, expectedQuestions.size(), xpAwarded, crownsDelta, results, toProfileDto(myProfile)
        );
    }

    @Transactional
    public List<DuelSummaryDto> cancelDuel(Long userId, Long duelId) {
        DuelChallenge d = duelRepo.findDetailedById(duelId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Дуэль не найдена"));
        if (!d.getChallenger().getId().equals(userId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Только инициатор может отменить дуэль");
        }
        if ("COMPLETED".equals(d.getStatus()) || "CANCELLED".equals(d.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Дуэль уже завершена или отменена");
        }
        d.setStatus("CANCELLED");
        d.setCompletedAt(Instant.now());
        if (d.getStakeCrowns() > 0) {
            GameHubProfile p = getOrCreateProfile(userId);
            p.addReward(0, d.getStakeCrowns());
            profileRepo.save(p);
        }
        duelRepo.save(d);
        return getMyDuels(userId);
    }

    // ==================== 2. TEACHER-LED LIVE QUIZ (KAHOOT PIN) ====================

    @Transactional
    public TeacherLiveQuizStateDto startLiveQuiz(Long teacherId, Long courseOfferingId) {
        CourseOffering co = offeringRepo.findDetailedById(courseOfferingId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Курс не найден"));
        if (!co.getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Курс не принадлежит данному преподавателю");
        }

        List<QuizQuestion> pool = new ArrayList<>(quizRepo.findDetailedBySubjectId(co.getSubject().getId()));
        if (pool.isEmpty()) {
            pool = new ArrayList<>(quizRepo.findDetailedBySubjectId(null));
        }
        if (pool.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Добавьте хотя бы 1 вопрос в банк тестов перед запуском лайв-квиза");
        }
        Collections.shuffle(pool);
        List<QuizQuestion> picked = pool.stream().limit(5).toList();
        String qIds = picked.stream().map(q -> String.valueOf(q.getId())).collect(Collectors.joining(","));
        String pin = String.format("%06d", RANDOM.nextInt(1_000_000));

        User teacher = userRepo.getReferenceById(teacherId);
        LiveQuizSession session = liveSessionRepo.save(
            new LiveQuizSession(teacher, co, pin, qIds, Instant.now().plus(2, ChronoUnit.HOURS))
        );
        session = liveSessionRepo.findDetailedById(session.getId()).orElse(session);
        return buildTeacherLiveState(session);
    }

    @Transactional(readOnly = true)
    public Optional<TeacherLiveQuizStateDto> getActiveTeacherLiveQuiz(Long teacherId) {
        return liveSessionRepo.findActiveByTeacher(teacherId, Instant.now()).stream()
            .findFirst()
            .map(this::buildTeacherLiveState);
    }

    @Transactional(readOnly = true)
    public TeacherLiveQuizStateDto getTeacherLiveQuiz(Long teacherId, Long sessionId) {
        LiveQuizSession s = requireTeacherLiveSession(teacherId, sessionId);
        return buildTeacherLiveState(s);
    }

    @Transactional
    public TeacherLiveQuizStateDto advanceTeacherLiveQuiz(Long teacherId, Long sessionId) {
        LiveQuizSession s = requireTeacherLiveSession(teacherId, sessionId);
        if (!"ACTIVE".equals(s.getStatus())) {
            return buildTeacherLiveState(s);
        }
        List<Long> qIds = parseIds(s.getQuestionIds());
        if (s.getCurrentIndex() + 1 < qIds.size()) {
            s.setCurrentIndex(s.getCurrentIndex() + 1);
            liveSessionRepo.save(s);
            return buildTeacherLiveState(s);
        }
        return finishTeacherLiveQuiz(teacherId, sessionId);
    }

    @Transactional
    public TeacherLiveQuizStateDto finishTeacherLiveQuiz(Long teacherId, Long sessionId) {
        LiveQuizSession s = requireTeacherLiveSession(teacherId, sessionId);
        if (!"FINISHED".equals(s.getStatus())) {
            s.setStatus("FINISHED");
            liveSessionRepo.save(s);

            List<LiveQuizParticipantDto> board = buildLiveLeaderboard(s, null);
            for (LiveQuizParticipantDto p : board) {
                GameHubProfile prof = getOrCreateProfile(p.studentId());
                int xp = p.rank() == 1 ? 60 : (p.rank() == 2 ? 45 : (p.rank() == 3 ? 30 : 15));
                int crowns = p.rank() == 1 ? 25 : (p.rank() == 2 ? 15 : (p.rank() == 3 ? 10 : 5));
                prof.addReward(xp, crowns);
                profileRepo.save(prof);
                if (p.rank() == 1) {
                    recordEvent(
                        prof.getUser(), "LIVE_QUIZ",
                        "⚡ " + p.fullName() + " занял(а) #1 место в лайв-квизе по " + s.getCourseOffering().getSubject().getCode() + "!",
                        "⚡ " + p.fullName() + " " + s.getCourseOffering().getSubject().getCode() + " лайв-квизінде #1 орын алды!",
                        30
                    );
                }
            }
        }
        return buildTeacherLiveState(s);
    }

    @Transactional(readOnly = true)
    public StudentLiveQuizStateDto joinLiveQuiz(Long studentId, String pinCode) {
        String cleanPin = pinCode == null ? "" : pinCode.trim();
        LiveQuizSession s = liveSessionRepo.findRecentByPin(cleanPin, Instant.now()).stream()
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Лайв-квиз с PIN " + cleanPin + " не найден или истёк"));

        List<QuizQuestion> questions = loadOrderedQuestions(s.getQuestionIds());
        QuizQuestion currentQ = ("ACTIVE".equals(s.getStatus()) && s.getCurrentIndex() < questions.size())
            ? questions.get(s.getCurrentIndex())
            : null;
        boolean alreadyAnswered = currentQ != null
            && liveRespRepo.existsBySessionIdAndStudentIdAndQuestionId(s.getId(), studentId, currentQ.getId());

        List<LiveQuizParticipantDto> board = buildLiveLeaderboard(s, currentQ != null ? currentQ.getId() : null);
        int myPoints = board.stream().filter(p -> p.studentId().equals(studentId)).mapToInt(LiveQuizParticipantDto::totalPoints).findFirst().orElse(0);

        return new StudentLiveQuizStateDto(
            s.getId(),
            s.getCourseOffering().getSubject().getName(),
            s.getCourseOffering().getGroup().getCode(),
            s.getPinCode(),
            s.getStatus(),
            s.getCurrentIndex(),
            questions.size(),
            currentQ != null ? toStudentQuestion(currentQ) : null,
            alreadyAnswered,
            myPoints,
            board
        );
    }

    @Transactional
    public LiveQuizAnswerResponse answerLiveQuiz(Long studentId, Long sessionId, LiveQuizAnswerRequest req) {
        LiveQuizSession s = liveSessionRepo.findDetailedById(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Сессия лайв-квиза не найдена"));
        if (!"ACTIVE".equals(s.getStatus()) || s.getExpiresAt().isBefore(Instant.now())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Лайв-квиз уже завершён");
        }
        List<Long> qIds = parseIds(s.getQuestionIds());
        if (s.getCurrentIndex() >= qIds.size() || !qIds.get(s.getCurrentIndex()).equals(req.questionId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Преподаватель уже переключил вопрос");
        }
        if (liveRespRepo.existsBySessionIdAndStudentIdAndQuestionId(sessionId, studentId, req.questionId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Вы уже ответили на этот вопрос");
        }

        QuizQuestion q = quizRepo.findById(req.questionId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Вопрос не найден"));
        boolean ok = req.selectedIndex() == q.getCorrectIndex();
        int pts = ok ? (int) Math.max(500, 1000 - Math.min(20000L, req.responseTimeMs()) / 40L) : 0;

        User student = userRepo.getReferenceById(studentId);
        liveRespRepo.save(new LiveQuizResponse(s, student, q.getId(), req.selectedIndex(), ok, req.responseTimeMs(), pts));
        return new LiveQuizAnswerResponse(ok, q.getCorrectIndex(), pts, q.getExplanation());
    }

    // ==================== 3. MINI-GAMES: BUG HUNTER, TRUE/FALSE, CODE BLOCKS ====================

    public List<BugHunterQuestionDto> getBugHunterTasks() {
        List<BugHunterTask> copy = new ArrayList<>(BUG_HUNTER_BANK);
        Collections.shuffle(copy);
        return copy.stream().limit(3)
            .map(t -> new BugHunterQuestionDto(t.code(), t.language(), t.titleRu(), t.titleKk(), t.lines()))
            .toList();
    }

    @Transactional
    public MiniGameResultDto submitBugHunter(Long userId, BugHunterSubmitRequest req) {
        Map<String, BugHunterTask> byCode = BUG_HUNTER_BANK.stream().collect(Collectors.toMap(BugHunterTask::code, t -> t));
        int correct = 0;
        List<String> fbRu = new ArrayList<>();
        List<String> fbKk = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (BugAnswerItem ans : req.answers()) {
            if (!seen.add(ans.code())) continue;
            BugHunterTask t = byCode.get(ans.code());
            if (t == null) continue;
            boolean ok = ans.selectedLine() == t.buggyLine();
            if (ok) correct++;
            fbRu.add((ok ? "✅ " : "❌ ") + t.titleRu() + ": " + t.reasonRu());
            fbKk.add((ok ? "✅ " : "❌ ") + t.titleKk() + ": " + t.reasonKk());
        }
        int total = fbRu.size();
        if (total == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "Не найдены задания Bug Hunter");
        int xp = 10 + correct * 18 + (correct == total && total >= 3 ? 12 : 0);
        int crowns = 3 + correct * 6 + (correct == total && total >= 3 ? 5 : 0);
        int damage = 5 + correct * 10;

        GameHubProfile p = getOrCreateProfile(userId);
        p.addReward(xp, crowns);
        profileRepo.save(p);
        recordEvent(p.getUser(), "BUG_HUNTER",
            "🐛 " + p.getUser().getFullName() + " обезвредил(а) " + correct + "/" + total + " багов в коде",
            "🐛 " + p.getUser().getFullName() + " кодтағы " + correct + "/" + total + " қатені тапты",
            damage);
        return new MiniGameResultDto(correct, total, xp, crowns, damage, fbRu, fbKk, toProfileDto(p));
    }

    public List<TrueFalseQuestionDto> getTrueFalseTasks() {
        List<TrueFalseTask> copy = new ArrayList<>(TRUE_FALSE_BANK);
        Collections.shuffle(copy);
        return copy.stream().limit(5)
            .map(t -> new TrueFalseQuestionDto(t.code(), t.subject(), t.statementRu(), t.statementKk()))
            .toList();
    }

    @Transactional
    public MiniGameResultDto submitTrueFalse(Long userId, TrueFalseSubmitRequest req) {
        Map<String, TrueFalseTask> byCode = TRUE_FALSE_BANK.stream().collect(Collectors.toMap(TrueFalseTask::code, t -> t));
        int correct = 0;
        List<String> fbRu = new ArrayList<>();
        List<String> fbKk = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (TfAnswerItem ans : req.answers()) {
            if (!seen.add(ans.code())) continue;
            TrueFalseTask t = byCode.get(ans.code());
            if (t == null) continue;
            boolean ok = ans.answer() == t.answer();
            if (ok) correct++;
            fbRu.add((ok ? "✅ " : "❌ ") + t.reasonRu());
            fbKk.add((ok ? "✅ " : "❌ ") + t.reasonKk());
        }
        int total = fbRu.size();
        if (total == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "Не найдены ответы Блиц-правда");
        int xp = 8 + correct * 10 + (correct == total && total >= 4 ? 12 : 0);
        int crowns = 2 + correct * 3 + (correct == total && total >= 4 ? 5 : 0);
        int damage = 5 + correct * 6;

        GameHubProfile p = getOrCreateProfile(userId);
        p.addReward(xp, crowns);
        profileRepo.save(p);
        recordEvent(p.getUser(), "SWIPE_BLITZ",
            "⚡ " + p.getUser().getFullName() + " прошёл(а) Верю/Не верю: " + correct + "/" + total,
            "⚡ " + p.getUser().getFullName() + " Сенемін/Сенбеймін ойынында: " + correct + "/" + total,
            damage);
        return new MiniGameResultDto(correct, total, xp, crowns, damage, fbRu, fbKk, toProfileDto(p));
    }

    public List<CodeBlocksQuestionDto> getCodeBlocksTasks() {
        List<CodeBlocksTask> copy = new ArrayList<>(CODE_BLOCKS_BANK);
        Collections.shuffle(copy);
        return copy.stream().limit(3).map(t -> {
            List<String> shuffled = new ArrayList<>(t.orderedBlocks());
            Collections.shuffle(shuffled);
            if (shuffled.equals(t.orderedBlocks()) && shuffled.size() >= 2) {
                Collections.swap(shuffled, 0, shuffled.size() - 1);
            }
            return new CodeBlocksQuestionDto(t.code(), t.language(), t.promptRu(), t.promptKk(), shuffled);
        }).toList();
    }

    @Transactional
    public MiniGameResultDto submitCodeBlocks(Long userId, CodeBlocksSubmitRequest req) {
        Map<String, CodeBlocksTask> byCode = CODE_BLOCKS_BANK.stream().collect(Collectors.toMap(CodeBlocksTask::code, t -> t));
        int correct = 0;
        List<String> fbRu = new ArrayList<>();
        List<String> fbKk = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (BlockAnswerItem ans : req.answers()) {
            if (!seen.add(ans.code())) continue;
            CodeBlocksTask t = byCode.get(ans.code());
            if (t == null) continue;
            boolean ok = t.orderedBlocks().equals(ans.orderedBlocks());
            if (ok) correct++;
            fbRu.add((ok ? "✅ " : "❌ ") + t.promptRu() + " — " + t.reasonRu());
            fbKk.add((ok ? "✅ " : "❌ ") + t.promptKk() + " — " + t.reasonKk());
        }
        int total = fbRu.size();
        if (total == 0) throw new ApiException(HttpStatus.BAD_REQUEST, "Не найдены задания конструктора");
        int xp = 10 + correct * 20 + (correct == total && total >= 3 ? 15 : 0);
        int crowns = 3 + correct * 7 + (correct == total && total >= 3 ? 6 : 0);
        int damage = 5 + correct * 12;

        GameHubProfile p = getOrCreateProfile(userId);
        p.addReward(xp, crowns);
        profileRepo.save(p);
        recordEvent(p.getUser(), "CODE_BLOCKS",
            "🧩 " + p.getUser().getFullName() + " собрал(а) " + correct + "/" + total + " SQL/Алгоритмов",
            "🧩 " + p.getUser().getFullName() + " " + correct + "/" + total + " SQL/Алгоритм жинады",
            damage);
        return new MiniGameResultDto(correct, total, xp, crowns, damage, fbRu, fbKk, toProfileDto(p));
    }

    // ==================== 4. DAILY WORDLE («ТЕРМИН ДНЯ») ====================

    @Transactional(readOnly = true)
    public WordleStatusDto getWordleStatus(Long userId) {
        LocalDate today = LocalDate.now();
        WordleEntry entry = todayWordleEntry(today);
        Optional<DailyWordleResult> mine = wordleRepo.findByUserIdAndPuzzleDate(userId, today);
        Map<Long, String> groupByUser = studentProfileRepo.findAllWithGroupAndUser().stream()
            .collect(Collectors.toMap(StudentProfile::getUserId, sp -> sp.getGroup().getCode(), (a, b) -> a));

        List<WordleDayEntryDto> leaders = wordleRepo.findByPuzzleDateOrderByAttemptsUsedAsc(today).stream()
            .limit(10)
            .map(r -> new WordleDayEntryDto(
                r.getUser().getFullName(),
                groupByUser.getOrDefault(r.getUser().getId(), "—"),
                r.getAttemptsUsed(),
                r.isSolved()
            ))
            .toList();

        return new WordleStatusDto(
            entry.word().length(),
            entry.hintRu(),
            entry.hintKk(),
            mine.isPresent(),
            mine.map(DailyWordleResult::isSolved).orElse(false),
            mine.map(DailyWordleResult::getAttemptsUsed).orElse(null),
            leaders
        );
    }

    @Transactional
    public WordleGuessResponse checkWordleGuess(Long userId, WordleGuessRequest req) {
        LocalDate today = LocalDate.now();
        if (wordleRepo.findByUserIdAndPuzzleDate(userId, today).isPresent()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Вы уже сыграли «Термин дня» сегодня");
        }
        WordleEntry entry = todayWordleEntry(today);
        String target = entry.word();
        String guess = req.guess().trim().toUpperCase(Locale.ROOT);
        if (guess.length() != target.length() || !guess.chars().allMatch(c -> c >= 'A' && c <= 'Z')) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Введите ровно " + target.length() + " латинских букв");
        }

        List<String> states = evaluateWordle(target, guess);
        boolean solved = guess.equals(target);
        boolean gameOver = solved || req.attemptNumber() >= 6;
        int xp = 0;
        int crowns = 0;
        GameHubProfile profile = getOrCreateProfile(userId);

        if (gameOver) {
            wordleRepo.save(new DailyWordleResult(profile.getUser(), today, req.attemptNumber(), solved));
            if (solved) {
                xp = Math.max(25, 70 - req.attemptNumber() * 8);
                crowns = Math.max(10, 28 - req.attemptNumber() * 3);
                profile.addReward(xp, crowns);
                profileRepo.save(profile);
                recordEvent(profile.getUser(), "WORDLE",
                    "🔤 " + profile.getUser().getFullName() + " отгадал(а) «Термин дня» с " + req.attemptNumber() + "-й попытки!",
                    "🔤 " + profile.getUser().getFullName() + " «Күн терминін» " + req.attemptNumber() + "-талпыныста тапты!",
                    20);
            } else {
                xp = 10;
                profile.addReward(xp, 0);
                profileRepo.save(profile);
            }
        }

        return new WordleGuessResponse(true, solved, gameOver, states, gameOver ? target : null, xp, crowns, toProfileDto(profile));
    }

    // ==================== 5. HINT 50/50, KUDOS & WEEKLY RAID ====================

    @Transactional
    public Hint5050Response useHint5050(Long userId, Long questionId) {
        GameHubProfile p = getOrCreateProfile(userId);
        if (p.getHintCharges() <= 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Заряды «50/50» закончились — купите в Магазине за 30 кр");
        }
        QuizQuestion q = quizRepo.findById(questionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Вопрос не найден"));
        List<Integer> wrong = new ArrayList<>();
        for (int i = 0; i < 4; i++) {
            if (i != q.getCorrectIndex()) wrong.add(i);
        }
        Collections.shuffle(wrong);
        List<Integer> eliminated = wrong.subList(0, 2).stream().sorted().toList();
        p.setHintCharges(p.getHintCharges() - 1);
        profileRepo.save(p);
        return new Hint5050Response(eliminated, p.getHintCharges());
    }

    @Transactional
    public SendKudosResponse sendKudos(Long senderId, SendKudosRequest req) {
        if (senderId.equals(req.recipientId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Нельзя отправить «Спасибо» самому себе");
        }
        LocalDate today = LocalDate.now();
        long sentToday = kudosRepo.countBySenderIdAndTransferDate(senderId, today);
        if (sentToday >= DAILY_KUDOS_LIMIT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Дневной лимит благодарностей (2 в день) исчерпан");
        }
        GameHubProfile senderProf = getOrCreateProfile(senderId);
        if (senderProf.getCrowns() < req.amount()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон (" + req.amount() + " кр)");
        }
        User recipient = userRepo.findById(req.recipientId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Получатель не найден"));
        if (!recipient.isActive() || recipient.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Получатель должен быть активным студентом");
        }

        String cleanNote = (req.note() == null || req.note().isBlank()) ? null : req.note().trim();
        senderProf.spendCrowns(req.amount());
        senderProf.addReward(10, 0);
        profileRepo.save(senderProf);

        GameHubProfile recipientProf = getOrCreateProfile(recipient.getId());
        recipientProf.addReward(15, req.amount());
        profileRepo.save(recipientProf);

        kudosRepo.save(new KudosTransfer(senderProf.getUser(), recipient, req.amount(), cleanNote, today));
        alertRepo.save(new StudentAlert(
            recipient,
            senderProf.getUser(),
            "💚 Спасибо от одногруппника",
            senderProf.getUser().getFullName() + " перевёл(а) вам +" + req.amount() + " кр"
                + (cleanNote != null ? ": «" + cleanNote + "»" : " за взаимопомощь!")
        ));
        recordEvent(senderProf.getUser(), "KUDOS",
            "💚 " + senderProf.getUser().getFullName() + " поблагодарил(а) " + recipient.getFullName() + " (+" + req.amount() + " кр)",
            "💚 " + senderProf.getUser().getFullName() + " " + recipient.getFullName() + " студентіне алғыс білдірді (+" + req.amount() + " кр)",
            10);

        int remaining = Math.max(0, DAILY_KUDOS_LIMIT - (int) sentToday - 1);
        return new SendKudosResponse(
            req.amount(), remaining,
            "Отправлено +" + req.amount() + " кр студенту " + recipient.getFullName() + " (+10 XP вам!)",
            toProfileDto(senderProf)
        );
    }

    @Transactional(readOnly = true)
    public WeeklyRaidSummaryDto getWeeklyRaidSummary() {
        Instant mondayStart = LocalDate.now()
            .with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY))
            .atStartOfDay(ZoneId.systemDefault())
            .toInstant();
        List<ActivityEvent> weekEvents = activityEventRepo.findSince(mondayStart);

        Map<String, Integer> dmgByGroup = new LinkedHashMap<>();
        for (AcademicGroup g : groupRepo.findAll()) {
            dmgByGroup.put(g.getCode(), 0);
        }
        int totalDamage = 0;
        for (ActivityEvent ev : weekEvents) {
            totalDamage += ev.getDamagePoints();
            if (ev.getGroupCode() != null && !ev.getGroupCode().isBlank()) {
                dmgByGroup.merge(ev.getGroupCode(), ev.getDamagePoints(), Integer::sum);
            }
        }

        List<Map.Entry<String, Integer>> sortedGroups = dmgByGroup.entrySet().stream()
            .sorted((a, b) -> Integer.compare(b.getValue(), a.getValue()))
            .toList();
        List<RaidGroupProgressDto> groups = new ArrayList<>();
        for (int i = 0; i < sortedGroups.size(); i++) {
            Map.Entry<String, Integer> e = sortedGroups.get(i);
            groups.add(new RaidGroupProgressDto(i + 1, e.getKey(), resolveLeague(e.getValue()), e.getValue()));
        }

        List<ActivityEventDto> recent = activityEventRepo.findTop20ByOrderByCreatedAtDesc().stream()
            .map(ev -> new ActivityEventDto(
                ev.getId(), ev.getGroupCode(), ev.getEventType(),
                ev.getMessageRu(), ev.getMessageKk(), ev.getDamagePoints(), ev.getCreatedAt()
            ))
            .toList();

        return new WeeklyRaidSummaryDto(
            totalDamage, WEEKLY_BOSS_HP,
            "Босс недели: Финальный Рубеж",
            "Апта боссы: Қорытынды Меже",
            groups,
            recent
        );
    }

    // ==================== HELPERS ====================

    private void recordEvent(User actor, String eventType, String msgRu, String msgKk, int damagePoints) {
        String grp = actor == null ? null : studentProfileRepo.findWithGroupByUserId(actor.getId())
            .map(sp -> sp.getGroup().getCode())
            .orElse(null);
        activityEventRepo.save(new ActivityEvent(actor, grp, eventType, msgRu, msgKk, damagePoints));
    }

    private void notifyDuelFinished(User challenger, User opponent, User winner, DuelChallenge d, int prizeCrowns) {
        User loser = winner.getId().equals(challenger.getId()) ? opponent : challenger;
        alertRepo.save(new StudentAlert(
            challenger, opponent,
            "⚔️ Дуэль 1v1 завершена",
            "Победитель: " + winner.getFullName() + " (" + d.getChallengerCorrect() + ":" + d.getOpponentCorrect() + "). "
                + (winner.getId().equals(challenger.getId()) ? "Ваш приз: +" + prizeCrowns + " кр!" : "В следующий раз получится — реванш?")
        ));
        if (!loser.getId().equals(challenger.getId())) {
            // Opponent just submitted and sees the instant DuelSubmitResponse; winner (challenger) already got the alert above.
        }
    }

    private TeacherLiveQuizStateDto buildTeacherLiveState(LiveQuizSession s) {
        List<QuizQuestion> questions = loadOrderedQuestions(s.getQuestionIds());
        QuizQuestion currentQ = ("ACTIVE".equals(s.getStatus()) && s.getCurrentIndex() < questions.size())
            ? questions.get(s.getCurrentIndex())
            : null;
        List<LiveQuizParticipantDto> board = buildLiveLeaderboard(s, currentQ != null ? currentQ.getId() : null);
        int answeredCurrent = (int) board.stream().filter(LiveQuizParticipantDto::answeredCurrent).count();
        return new TeacherLiveQuizStateDto(
            s.getId(),
            s.getCourseOffering().getId(),
            s.getCourseOffering().getSubject().getName(),
            s.getCourseOffering().getGroup().getCode(),
            s.getPinCode(),
            s.getStatus(),
            s.getCurrentIndex(),
            questions.size(),
            currentQ != null ? toStudentQuestion(currentQ) : null,
            answeredCurrent,
            board
        );
    }

    private List<LiveQuizParticipantDto> buildLiveLeaderboard(LiveQuizSession s, Long currentQuestionId) {
        List<LiveQuizResponse> resps = liveRespRepo.findDetailedBySessionId(s.getId());
        record Agg(Long id, String name, int pts, int correct, boolean answeredCur) {}
        Map<Long, Agg> byStudent = new LinkedHashMap<>();
        for (LiveQuizResponse r : resps) {
            Long sid = r.getStudent().getId();
            Agg prev = byStudent.getOrDefault(sid, new Agg(sid, r.getStudent().getFullName(), 0, 0, false));
            boolean cur = prev.answeredCur() || (currentQuestionId != null && r.getQuestionId().equals(currentQuestionId));
            byStudent.put(sid, new Agg(sid, prev.name(), prev.pts() + r.getPointsAwarded(), prev.correct() + (r.isCorrect() ? 1 : 0), cur));
        }
        List<Agg> sorted = byStudent.values().stream()
            .sorted((a, b) -> {
                int c = Integer.compare(b.pts(), a.pts());
                return c != 0 ? c : Integer.compare(b.correct(), a.correct());
            })
            .toList();
        List<LiveQuizParticipantDto> out = new ArrayList<>();
        for (int i = 0; i < sorted.size(); i++) {
            Agg a = sorted.get(i);
            out.add(new LiveQuizParticipantDto(i + 1, a.id(), a.name(), a.pts(), a.correct(), a.answeredCur()));
        }
        return out;
    }

    private LiveQuizSession requireTeacherLiveSession(Long teacherId, Long sessionId) {
        LiveQuizSession s = liveSessionRepo.findDetailedById(sessionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Лайв-квиз не найден"));
        if (!s.getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Сессия не принадлежит данному преподавателю");
        }
        return s;
    }

    private List<QuizQuestion> loadOrderedQuestions(String idsCsv) {
        List<Long> ids = parseIds(idsCsv);
        Map<Long, QuizQuestion> map = quizRepo.findAllById(ids).stream()
            .collect(Collectors.toMap(QuizQuestion::getId, q -> q));
        List<QuizQuestion> ordered = new ArrayList<>();
        for (Long id : ids) {
            QuizQuestion q = map.get(id);
            if (q != null) ordered.add(q);
        }
        return ordered;
    }

    private List<Long> parseIds(String csv) {
        if (csv == null || csv.isBlank()) return List.of();
        return Arrays.stream(csv.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .map(Long::parseLong)
            .toList();
    }

    private WordleEntry todayWordleEntry(LocalDate date) {
        int idx = Math.floorMod(date.toEpochDay(), WORDLE_BANK.size());
        return WORDLE_BANK.get(idx);
    }

    private List<String> evaluateWordle(String target, String guess) {
        int len = target.length();
        String[] result = new String[len];
        boolean[] usedTarget = new boolean[len];
        for (int i = 0; i < len; i++) {
            if (guess.charAt(i) == target.charAt(i)) {
                result[i] = "CORRECT";
                usedTarget[i] = true;
            }
        }
        for (int i = 0; i < len; i++) {
            if (result[i] != null) continue;
            char ch = guess.charAt(i);
            boolean found = false;
            for (int j = 0; j < len; j++) {
                if (!usedTarget[j] && target.charAt(j) == ch) {
                    usedTarget[j] = true;
                    found = true;
                    break;
                }
            }
            result[i] = found ? "PRESENT" : "ABSENT";
        }
        return Arrays.asList(result);
    }

    private String resolveLeague(int weeklyDamage) {
        if (weeklyDamage >= 400) return "Бриллиант";
        if (weeklyDamage >= 200) return "Золото";
        if (weeklyDamage >= 80) return "Серебро";
        return "Бронза";
    }

    private DuelSummaryDto toDuelDto(DuelChallenge d, Long viewerId) {
        boolean isCh = d.getChallenger().getId().equals(viewerId);
        boolean isOp = d.getOpponent().getId().equals(viewerId);
        boolean myTurn = (isCh && "WAITING_CHALLENGER".equals(d.getStatus()))
            || (isOp && "WAITING_OPPONENT".equals(d.getStatus()));
        boolean canCancel = isCh && !"COMPLETED".equals(d.getStatus()) && !"CANCELLED".equals(d.getStatus());
        return new DuelSummaryDto(
            d.getId(),
            d.getChallenger().getId(),
            d.getChallenger().getFullName(),
            d.getOpponent().getId(),
            d.getOpponent().getFullName(),
            d.getSubject() != null ? d.getSubject().getName() : "Все предметы",
            d.getStakeCrowns(),
            d.getStatus(),
            d.getChallengerCorrect(),
            d.getChallengerTimeMs(),
            d.getOpponentCorrect(),
            d.getOpponentTimeMs(),
            d.getWinner() != null ? d.getWinner().getId() : null,
            d.getWinner() != null ? d.getWinner().getFullName() : null,
            myTurn,
            canCancel,
            d.getCreatedAt(),
            d.getCompletedAt()
        );
    }

    private QuizQuestionStudentDto toStudentQuestion(QuizQuestion q) {
        return new QuizQuestionStudentDto(
            q.getId(),
            q.getSubject().getId(),
            q.getSubject().getCode(),
            q.getSubject().getName(),
            q.getQuestionText(),
            List.of(q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD())
        );
    }

    private GameHubProfile getOrCreateProfile(Long userId) {
        return profileRepo.findById(userId).orElseGet(() -> {
            User u = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
            return profileRepo.save(new GameHubProfile(u, 0, 1, 100, 1));
        });
    }

    private GameHubProfileDto toProfileDto(GameHubProfile g) {
        return new GameHubProfileDto(
            g.getXp(),
            g.getLevel(),
            g.getCrowns(),
            g.getStreakDays(),
            g.getActiveTitle(),
            g.isHasGoldFrame(),
            LocalDate.now().equals(g.getLastStreakClaimDate()),
            g.getStreakFreezeCount(),
            g.getHintCharges()
        );
    }
}
