package kz.smartstudent.service;

import kz.smartstudent.domain.*;
import kz.smartstudent.repository.*;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;
import kz.smartstudent.web.dto.GameHubDtos.*;
import kz.smartstudent.web.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GameHubService {
    private static final List<ShopItemDto> CATALOG = List.of(
        new ShopItemDto(
            "TIME_SCROLL_24H",
            "Свиток Времени (+24ч)", "Уақыт шиыршығы (+24с)",
            "Отправить преподавателю заявку на продление дедлайна ДЗ на +24 ч",
            "Оқытушыға үй тапсырмасының мерзімін +24 сағатқа ұзарту сұранысын жіберу",
            100
        ),
        new ShopItemDto(
            "EXTRA_ATTEMPT_PASS",
            "Пропуск доп. попытки", "Қосымша талпыныс өткізуі",
            "Цифровой пропуск на повторную проверку или пересдачу задания",
            "Тапсырманы қайта тексеру немесе қайта тапсыру рұқсаты",
            120
        ),
        new ShopItemDto(
            "TITLE_MASTER",
            "Титул «Мастер курса»", "«Курс шебері» атағы",
            "Официальный академический титул рядом с вашим именем в рейтинге",
            "Рейтинг пен порталдағы есіміңіздің жанындағы оқу атағы",
            120
        ),
        new ShopItemDto(
            "GOLD_FRAME",
            "Золотая рамка профиля", "Профильдің алтын жақтауы",
            "Золотое оформление карточки участника в рейтинге и портале",
            "Рейтинг пен порталдағы қатысушы картасының алтын жиектемесі",
            180
        ),
        new ShopItemDto(
            "STREAK_FREEZE",
            "Заморозка стрика (1×)", "Стрикті сақтау (1×)",
            "Автоматически спасает серию дней, если вы пропустили учебный день",
            "Оқу күнін өткізіп алсаңыз, күндер сериясын автоматты түрде сақтайды",
            60
        ),
        new ShopItemDto(
            "HINT_50_50",
            "Подсказка 50/50 (2×)", "50/50 кеңесі (2×)",
            "+2 заряда подсказки «50/50» для Блиц-теста: убирает 2 неверных варианта",
            "Блиц-тестте 2 қате нұсқаны алып тастайтын +2 «50/50» кеңесі",
            30
        )
    );

    private static final Set<String> VALID_STUDY_MODES = Set.of("TYPING_CODE", "MEMORY_MATRIX", "POMODORO_FOCUS");

    private final GameHubProfileRepository profileRepo;
    private final GameHubPurchaseRepository purchaseRepo;
    private final StudentProfileRepository studentProfileRepo;
    private final GradeRecordRepository gradeRepo;
    private final QuizQuestionRepository quizRepo;
    private final SubjectRepository subjectRepo;
    private final CourseOfferingRepository offeringRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final UserRepository userRepo;
    private final ActivityEventRepository activityEventRepo;

    public GameHubService(GameHubProfileRepository profileRepo,
                          GameHubPurchaseRepository purchaseRepo,
                          StudentProfileRepository studentProfileRepo,
                          GradeRecordRepository gradeRepo,
                          QuizQuestionRepository quizRepo,
                          SubjectRepository subjectRepo,
                          CourseOfferingRepository offeringRepo,
                          EnrollmentRepository enrollmentRepo,
                          UserRepository userRepo,
                          ActivityEventRepository activityEventRepo) {
        this.profileRepo = profileRepo;
        this.purchaseRepo = purchaseRepo;
        this.studentProfileRepo = studentProfileRepo;
        this.gradeRepo = gradeRepo;
        this.quizRepo = quizRepo;
        this.subjectRepo = subjectRepo;
        this.offeringRepo = offeringRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.userRepo = userRepo;
        this.activityEventRepo = activityEventRepo;
    }

    @Transactional
    public GameHubSummaryDto getSummary(Long userId) {
        GameHubProfile me = getOrCreateProfile(userId);
        List<PurchaseDto> purchases = purchaseRepo.findByUserIdOrderByPurchasedAtDesc(userId).stream()
            .map(p -> new PurchaseDto(p.getId(), p.getItemCode(), p.getItemName(), p.getPriceCrowns(), p.getPurchasedAt()))
            .toList();
        List<String> unlockedCodes = purchases.stream().map(PurchaseDto::itemCode).distinct().toList();

        Map<Long, String> userGroupCode = new HashMap<>();
        for (StudentProfile sp : studentProfileRepo.findAllWithGroupAndUser()) {
            userGroupCode.put(sp.getUserId(), sp.getGroup().getCode());
        }

        List<GameHubProfile> top = profileRepo.findLeaderboard();
        List<LeaderboardEntryDto> lb = buildStudentLeaderboard(top, userGroupCode, userId, 15);
        List<GroupBattleEntryDto> groupLb = buildGroupLeaderboard();

        Map<Long, Subject> subjectMap = new LinkedHashMap<>();
        Map<Long, Long> countsBySubject = new LinkedHashMap<>();
        for (QuizQuestion q : quizRepo.findDetailedBySubjectId(null)) {
            Subject s = q.getSubject();
            subjectMap.put(s.getId(), s);
            countsBySubject.merge(s.getId(), 1L, Long::sum);
        }
        List<QuizSubjectOptionDto> subjects = subjectMap.values().stream()
            .sorted(Comparator.comparing(Subject::getCode))
            .map(s -> new QuizSubjectOptionDto(s.getId(), s.getCode(), s.getName(), countsBySubject.getOrDefault(s.getId(), 0L)))
            .toList();

        return new GameHubSummaryDto(toDto(me), CATALOG, purchases, lb, groupLb, subjects, unlockedCodes);
    }

    @Transactional(readOnly = true)
    public List<QuizQuestionStudentDto> getQuizQuestions(Long subjectId, int limit) {
        int safeLimit = Math.max(1, Math.min(15, limit));
        List<QuizQuestion> list = new ArrayList<>(quizRepo.findDetailedBySubjectId(subjectId));
        Collections.shuffle(list);
        return list.stream()
            .limit(safeLimit)
            .map(q -> new QuizQuestionStudentDto(
                q.getId(),
                q.getSubject().getId(),
                q.getSubject().getCode(),
                q.getSubject().getName(),
                q.getQuestionText(),
                List.of(q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD())
            ))
            .toList();
    }

    @Transactional
    public SubmitQuizResponse submitQuiz(Long userId, SubmitQuizRequest req) {
        List<Long> qIds = req.answers().stream().map(QuizAnswerItem::questionId).distinct().toList();
        Map<Long, QuizQuestion> qMap = quizRepo.findAllById(qIds).stream()
            .collect(Collectors.toMap(QuizQuestion::getId, q -> q));
        if (qMap.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Вопросы викторины не найдены");
        }

        int correctCount = 0;
        List<QuizQuestionResultDto> results = new ArrayList<>();
        Set<Long> seen = new HashSet<>();
        for (QuizAnswerItem ans : req.answers()) {
            if (!seen.add(ans.questionId())) continue;
            QuizQuestion q = qMap.get(ans.questionId());
            if (q == null) continue;
            boolean isCorrect = ans.selectedIndex() == q.getCorrectIndex();
            if (isCorrect) correctCount++;
            results.add(new QuizQuestionResultDto(
                q.getId(),
                ans.selectedIndex(),
                q.getCorrectIndex(),
                isCorrect,
                q.getExplanation()
            ));
        }
        int total = results.size();
        if (total == 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Нет корректных ответов для проверки");
        }

        boolean highScoreBonus = total >= 3 && correctCount * 100 >= total * 80;
        int xpAwarded = 10 + correctCount * 15 + (highScoreBonus ? 15 : 0);
        int crownsAwarded = 3 + correctCount * 4 + (highScoreBonus ? 8 : 0);

        GameHubProfile profile = getOrCreateProfile(userId);
        profile.addReward(xpAwarded, crownsAwarded);
        profileRepo.save(profile);
        recordEvent(
            profile.getUser(),
            "QUIZ",
            profile.getUser().getFullName() + " прошёл(а) Блиц-тест (" + correctCount + "/" + total + ")",
            profile.getUser().getFullName() + " Блиц-тест тапсырды (" + correctCount + "/" + total + ")",
            10 + correctCount * 5
        );

        return new SubmitQuizResponse(correctCount, total, xpAwarded, crownsAwarded, results, toDto(profile));
    }

    @Transactional
    public StreakClaimResultDto claimDailyStreak(Long userId) {
        GameHubProfile profile = getOrCreateProfile(userId);
        LocalDate today = LocalDate.now();
        if (today.equals(profile.getLastStreakClaimDate())) {
            return new StreakClaimResultDto(
                false, profile.getStreakDays(), 0, 0,
                "Ежедневный чек-ин уже отмечен сегодня", toDto(profile)
            );
        }

        boolean freezeUsed = false;
        int nextStreak;
        LocalDate last = profile.getLastStreakClaimDate();
        if (last != null && last.equals(today.minusDays(1))) {
            nextStreak = profile.getStreakDays() + 1;
        } else if (last == null) {
            nextStreak = Math.max(1, profile.getStreakDays());
        } else if (profile.getStreakFreezeCount() > 0) {
            profile.setStreakFreezeCount(profile.getStreakFreezeCount() - 1);
            nextStreak = profile.getStreakDays() + 1;
            freezeUsed = true;
        } else {
            nextStreak = 1;
        }
        profile.setStreakDays(nextStreak);
        profile.setLastStreakClaimDate(today);

        int xp = 25 + Math.min(25, nextStreak * 2);
        int crowns = 12 + Math.min(10, nextStreak);
        profile.addReward(xp, crowns);
        profileRepo.save(profile);

        recordEvent(
            profile.getUser(),
            "STREAK",
            profile.getUser().getFullName() + " отметил(а) учебный стрик (" + nextStreak + " дн.)",
            profile.getUser().getFullName() + " оқу стригін белгіледі (" + nextStreak + " күн)",
            10
        );

        String msg = freezeUsed
            ? "Сработала заморозка стрика! Серия сохранена (" + nextStreak + " дн.)"
            : "Ежедневный учебный чек-ин отмечен!";
        return new StreakClaimResultDto(true, nextStreak, xp, crowns, msg, toDto(profile));
    }

    @Transactional
    public StudySessionResponse recordStudySession(Long userId, StudySessionRequest req) {
        String mode = req.mode().trim().toUpperCase(Locale.ROOT);
        if (!VALID_STUDY_MODES.contains(mode)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Неизвестный учебный режим");
        }
        GameHubProfile profile = getOrCreateProfile(userId);
        Instant now = Instant.now();
        if (profile.getLastStudyRewardAt() != null && profile.getLastStudyRewardAt().isAfter(now.minus(10, ChronoUnit.SECONDS))) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Подождите немного перед следующей отправкой учебного результата");
        }

        int boundedScore = Math.max(1, Math.min(100, req.score()));
        int xp = switch (mode) {
            case "TYPING_CODE" -> 15 + Math.min(25, boundedScore / 3);
            case "MEMORY_MATRIX" -> 15 + Math.min(25, boundedScore * 3);
            case "POMODORO_FOCUS" -> 20 + Math.min(25, boundedScore / 2);
            default -> 15;
        };
        int crowns = 5 + Math.min(10, xp / 5);

        profile.setLastStudyRewardAt(now);
        profile.addReward(xp, crowns);
        profileRepo.save(profile);

        recordEvent(
            profile.getUser(),
            "STUDY",
            profile.getUser().getFullName() + " завершил(а) учебный тренажёр (" + mode + ")",
            profile.getUser().getFullName() + " оқу тренажерін аяқтады (" + mode + ")",
            10
        );

        return new StudySessionResponse(xp, crowns, "Результат тренировки сохранён (+" + xp + " XP, +" + crowns + " крон)", toDto(profile));
    }

    @Transactional
    public GameHubSummaryDto buyItem(Long userId, BuyShopItemRequest req) {
        ShopItemDto item = CATALOG.stream()
            .filter(i -> i.code().equals(req.itemCode()))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Привилегия не найдена в каталоге"));

        GameHubProfile profile = getOrCreateProfile(userId);
        if (profile.getCrowns() < item.priceCrowns()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон для обмена");
        }

        profile.spendCrowns(item.priceCrowns());
        if ("GOLD_FRAME".equals(item.code())) {
            profile.setHasGoldFrame(true);
        } else if ("TITLE_MASTER".equals(item.code())) {
            profile.setActiveTitle("Мастер курса");
        } else if ("STREAK_FREEZE".equals(item.code())) {
            profile.setStreakFreezeCount(profile.getStreakFreezeCount() + 1);
        } else if ("HINT_50_50".equals(item.code())) {
            profile.setHintCharges(profile.getHintCharges() + 2);
        }
        profileRepo.save(profile);

        User user = userRepo.getReferenceById(userId);
        purchaseRepo.save(new GameHubPurchase(user, item.code(), item.nameRu(), item.priceCrowns()));

        return getSummary(userId);
    }

    @Transactional
    public GameHubProfileDto customizeProfile(Long userId, CustomizeProfileRequest req) {
        GameHubProfile profile = getOrCreateProfile(userId);
        Set<String> unlocked = purchaseRepo.findByUserIdOrderByPurchasedAtDesc(userId).stream()
            .map(GameHubPurchase::getItemCode)
            .collect(Collectors.toSet());

        if (req.enableGoldFrame() != null) {
            if (req.enableGoldFrame() && !unlocked.contains("GOLD_FRAME")) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Сначала откройте Золотую рамку за кроны");
            }
            profile.setHasGoldFrame(req.enableGoldFrame());
        }
        if (req.activeTitle() != null) {
            String trimmed = req.activeTitle().trim();
            if (trimmed.isEmpty()) {
                profile.setActiveTitle(null);
            } else if ("Мастер курса".equals(trimmed) && unlocked.contains("TITLE_MASTER")) {
                profile.setActiveTitle(trimmed);
            } else {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Выбранный титул ещё не открыт");
            }
        }
        profileRepo.save(profile);
        return toDto(profile);
    }

    // ==================== TEACHER QUIZ BANK & STUDENT ACTIVITY ====================

    @Transactional(readOnly = true)
    public TeacherActivityDto getTeacherActivity(Long teacherId) {
        List<CourseOffering> offerings = offeringRepo.findDetailedByTeacherId(teacherId);
        Set<Long> myStudentIds = new HashSet<>();
        for (CourseOffering co : offerings) {
            enrollmentRepo.findDetailedByCourseOfferingId(co.getId())
                .forEach(e -> myStudentIds.add(e.getStudent().getId()));
        }

        Map<Long, String> userGroupCode = new HashMap<>();
        for (StudentProfile sp : studentProfileRepo.findAllWithGroupAndUser()) {
            userGroupCode.put(sp.getUserId(), sp.getGroup().getCode());
        }

        List<GameHubProfile> filtered = profileRepo.findLeaderboard().stream()
            .filter(g -> myStudentIds.isEmpty() || myStudentIds.contains(g.getUserId()))
            .toList();

        List<LeaderboardEntryDto> students = buildStudentLeaderboard(filtered, userGroupCode, null, 30);
        List<GroupBattleEntryDto> groups = buildGroupLeaderboard();
        List<QuizQuestionTeacherDto> questions = quizRepo.findDetailedBySubjectId(null).stream()
            .map(this::toTeacherQuizDto)
            .toList();

        return new TeacherActivityDto(students, groups, questions);
    }

    @Transactional
    public QuizQuestionTeacherDto createQuizQuestion(Long teacherId, CreateQuizQuestionRequest req) {
        Subject subject = subjectRepo.findById(req.subjectId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Дисциплина не найдена"));
        User author = userRepo.findById(teacherId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Преподаватель не найден"));
        QuizQuestion saved = quizRepo.save(new QuizQuestion(
            subject,
            author,
            req.questionText().trim(),
            req.optionA().trim(),
            req.optionB().trim(),
            req.optionC().trim(),
            req.optionD().trim(),
            req.correctIndex(),
            req.explanation() != null ? req.explanation().trim() : null
        ));
        return toTeacherQuizDto(saved);
    }

    @Transactional
    public void deleteQuizQuestion(Long teacherId, Long questionId) {
        QuizQuestion q = quizRepo.findDetailedById(questionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Вопрос не найден"));
        if (!q.getAuthor().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете удалять только созданные вами вопросы");
        }
        quizRepo.delete(q);
    }

    // ==================== HELPERS ====================

    private List<LeaderboardEntryDto> buildStudentLeaderboard(List<GameHubProfile> profiles,
                                                            Map<Long, String> userGroupCode,
                                                            Long currentUserId,
                                                            int limit) {
        List<LeaderboardEntryDto> lb = new ArrayList<>();
        for (int i = 0; i < Math.min(limit, profiles.size()); i++) {
            GameHubProfile g = profiles.get(i);
            lb.add(new LeaderboardEntryDto(
                i + 1,
                g.getUserId(),
                g.getUser().getFullName(),
                userGroupCode.getOrDefault(g.getUserId(), "—"),
                g.getLevel(),
                g.getXp(),
                g.getCrowns(),
                g.getActiveTitle(),
                g.isHasGoldFrame(),
                currentUserId != null && g.getUserId().equals(currentUserId)
            ));
        }
        return lb;
    }

    private List<GroupBattleEntryDto> buildGroupLeaderboard() {
        List<StudentProfile> profiles = studentProfileRepo.findAllWithGroupAndUser();
        Map<Long, Integer> totalXpByUser = new HashMap<>();
        for (GameHubProfile gh : profileRepo.findAll()) {
            totalXpByUser.put(gh.getUserId(), (Math.max(0, gh.getLevel() - 1) * 1000) + gh.getXp());
        }
        Map<Long, List<Double>> gradesByUser = new HashMap<>();
        for (GradeRecord gr : gradeRepo.findAllWithStudent()) {
            BigDecimal fs = gr.getFinalScore();
            if (fs != null && fs.compareTo(BigDecimal.ZERO) > 0) {
                gradesByUser.computeIfAbsent(gr.getEnrollment().getStudent().getId(), k -> new ArrayList<>())
                    .add(fs.doubleValue());
            }
        }

        record GroupAgg(String code, String name, int studentsCount, int totalXp, List<Double> grades) {}
        Map<String, List<StudentProfile>> byGroup = profiles.stream()
            .collect(Collectors.groupingBy(sp -> sp.getGroup().getCode()));

        List<GroupAgg> aggs = new ArrayList<>();
        for (Map.Entry<String, List<StudentProfile>> entry : byGroup.entrySet()) {
            List<StudentProfile> members = entry.getValue();
            String gName = members.get(0).getGroup().getName();
            int sumXp = 0;
            List<Double> gGrades = new ArrayList<>();
            for (StudentProfile sp : members) {
                sumXp += totalXpByUser.getOrDefault(sp.getUserId(), 0);
                gGrades.addAll(gradesByUser.getOrDefault(sp.getUserId(), List.of()));
            }
            aggs.add(new GroupAgg(entry.getKey(), gName, members.size(), sumXp, gGrades));
        }
        aggs.sort((a, b) -> Integer.compare(b.totalXp(), a.totalXp()));

        List<GroupBattleEntryDto> result = new ArrayList<>();
        for (int i = 0; i < aggs.size(); i++) {
            GroupAgg a = aggs.get(i);
            double avg = a.grades().isEmpty() ? 0.0
                : Math.round(a.grades().stream().mapToDouble(Double::doubleValue).average().orElse(0.0) * 10.0) / 10.0;
            result.add(new GroupBattleEntryDto(i + 1, a.code(), a.name(), a.studentsCount(), a.totalXp(), avg));
        }
        return result;
    }

    private QuizQuestionTeacherDto toTeacherQuizDto(QuizQuestion q) {
        return new QuizQuestionTeacherDto(
            q.getId(),
            q.getSubject().getId(),
            q.getSubject().getCode(),
            q.getSubject().getName(),
            q.getQuestionText(),
            List.of(q.getOptionA(), q.getOptionB(), q.getOptionC(), q.getOptionD()),
            q.getCorrectIndex(),
            q.getExplanation(),
            q.getAuthor().getFullName(),
            q.getCreatedAt()
        );
    }

    private GameHubProfile getOrCreateProfile(Long userId) {
        return profileRepo.findById(userId).orElseGet(() -> {
            User u = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
            return profileRepo.save(new GameHubProfile(u, 0, 1, 100, 1));
        });
    }

    private void recordEvent(User actor, String eventType, String msgRu, String msgKk, int damagePoints) {
        String grp = actor == null ? null : studentProfileRepo.findWithGroupByUserId(actor.getId())
            .map(sp -> sp.getGroup().getCode())
            .orElse(null);
        activityEventRepo.save(new ActivityEvent(actor, grp, eventType, msgRu, msgKk, damagePoints));
    }

    private GameHubProfileDto toDto(GameHubProfile g) {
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
