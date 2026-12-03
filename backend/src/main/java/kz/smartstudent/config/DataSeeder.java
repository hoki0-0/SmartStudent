package kz.smartstudent.config;

import kz.smartstudent.domain.*;
import kz.smartstudent.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.List;

/**
 * Seeds realistic academic demo data when app.seed-initial-data=true (enabled in dev, opt-in on first cloud deploy).
 * Safe to restart: checks existing records before inserting and never deletes data.
 */
@Component
@ConditionalOnProperty(name = "app.seed-initial-data", havingValue = "true")
public class DataSeeder implements CommandLineRunner {
    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepo;
    private final AcademicGroupRepository groupRepo;
    private final SemesterRepository semesterRepo;
    private final SubjectRepository subjectRepo;
    private final StudentProfileRepository studentProfileRepo;
    private final CourseOfferingRepository offeringRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final IndividualStudyPlanRepository iupRepo;
    private final ScheduleEntryRepository scheduleRepo;
    private final AssignmentRepository assignmentRepo;
    private final SubmissionRepository submissionRepo;
    private final GradeRecordRepository gradeRepo;
    private final AttendanceRecordRepository attendanceRepo;
    private final AnnouncementRepository announcementRepo;
    private final GameHubProfileRepository gameHubRepo;
    private final CourseMaterialRepository materialRepo;
    private final QuizQuestionRepository quizRepo;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepo,
                      AcademicGroupRepository groupRepo,
                      SemesterRepository semesterRepo,
                      SubjectRepository subjectRepo,
                      StudentProfileRepository studentProfileRepo,
                      CourseOfferingRepository offeringRepo,
                      EnrollmentRepository enrollmentRepo,
                      IndividualStudyPlanRepository iupRepo,
                      ScheduleEntryRepository scheduleRepo,
                      AssignmentRepository assignmentRepo,
                      SubmissionRepository submissionRepo,
                      GradeRecordRepository gradeRepo,
                      AttendanceRecordRepository attendanceRepo,
                      AnnouncementRepository announcementRepo,
                      GameHubProfileRepository gameHubRepo,
                      CourseMaterialRepository materialRepo,
                      QuizQuestionRepository quizRepo,
                      PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.groupRepo = groupRepo;
        this.semesterRepo = semesterRepo;
        this.subjectRepo = subjectRepo;
        this.studentProfileRepo = studentProfileRepo;
        this.offeringRepo = offeringRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.iupRepo = iupRepo;
        this.scheduleRepo = scheduleRepo;
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.gradeRepo = gradeRepo;
        this.attendanceRepo = attendanceRepo;
        this.announcementRepo = announcementRepo;
        this.gameHubRepo = gameHubRepo;
        this.materialRepo = materialRepo;
        this.quizRepo = quizRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepo.count() > 0) {
            log.info("Dev database already contains users; skipping base demo seed.");
            seedMaterialsAndQuizQuestionsIfEmpty();
            return;
        }

        log.info("Seeding dev database with academic demo dataset...");

        // Users (BCrypt hashes; demo passwords only in dev profile)
        User nurbi = userRepo.save(new User("nurbi@arqa.edu.kz", passwordEncoder.encode("Student123!"), "Нұрби Шамшиден", Role.STUDENT));
        User aidana = userRepo.save(new User("aidana@arqa.edu.kz", passwordEncoder.encode("Student123!"), "Айдана Сәрсен", Role.STUDENT));
        User alikhan = userRepo.save(new User("alikhan@arqa.edu.kz", passwordEncoder.encode("Student123!"), "Әлихан Болат", Role.STUDENT));
        User teacherDaniyar = userRepo.save(new User("teacher@arqa.edu.kz", passwordEncoder.encode("Teacher123!"), "Данияр Әбілов", Role.TEACHER));
        User teacherAisulu = userRepo.save(new User("omarova@arqa.edu.kz", passwordEncoder.encode("Teacher123!"), "Айсұлу Омарова", Role.TEACHER));

        // Academic Groups
        AcademicGroup g2po = groupRepo.save(new AcademicGroup("2ПО-225", "Программное обеспечение", 2, "Факультет ИТ"));
        AcademicGroup git24 = groupRepo.save(new AcademicGroup("IT-24-2", "Информационные системы", 2, "Факультет ИТ"));

        studentProfileRepo.save(new StudentProfile(nurbi, g2po, "ARQA-2026-0148"));
        studentProfileRepo.save(new StudentProfile(alikhan, g2po, "ARQA-2026-0149"));
        studentProfileRepo.save(new StudentProfile(aidana, git24, "ARQA-2026-0210"));

        // Game Hub profiles
        gameHubRepo.save(new GameHubProfile(nurbi, 680, 7, 120, 12));
        gameHubRepo.save(new GameHubProfile(alikhan, 420, 5, 85, 4));
        gameHubRepo.save(new GameHubProfile(aidana, 810, 8, 190, 15));

        // Semesters
        Semester spring2026 = semesterRepo.save(new Semester("2025-2026-S2", "Весенний семестр 2025–2026", LocalDate.of(2026, 1, 19), LocalDate.of(2026, 5, 30), false));
        Semester fall2026 = semesterRepo.save(new Semester("2026-2027-S1", "Осенний семестр 2026–2027", LocalDate.of(2026, 9, 1), LocalDate.of(2026, 12, 28), true));

        // Subjects
        Subject py = subjectRepo.save(new Subject("CS201", "Основы программирования (Python)", 5, "Кафедра ИТ"));
        Subject sql = subjectRepo.save(new Subject("DB204", "Базы данных (SQL)", 5, "Кафедра ИТ"));
        Subject math = subjectRepo.save(new Subject("MATH202", "Высшая математика", 4, "Кафедра математики"));
        Subject algo = subjectRepo.save(new Subject("CS105", "Алгоритмы и структуры данных", 5, "Кафедра ИТ"));

        // Course offerings
        CourseOffering pyFall = offeringRepo.save(new CourseOffering(py, g2po, fall2026, teacherDaniyar));
        CourseOffering sqlFall = offeringRepo.save(new CourseOffering(sql, g2po, fall2026, teacherDaniyar));
        CourseOffering mathFall = offeringRepo.save(new CourseOffering(math, g2po, fall2026, teacherAisulu));
        CourseOffering pyIt24 = offeringRepo.save(new CourseOffering(py, git24, fall2026, teacherDaniyar));
        CourseOffering algoSpring = offeringRepo.save(new CourseOffering(algo, g2po, spring2026, teacherDaniyar));

        // Enrollments
        Enrollment eNurbiPy = enrollmentRepo.save(new Enrollment(nurbi, pyFall, "ACTIVE"));
        Enrollment eNurbiSql = enrollmentRepo.save(new Enrollment(nurbi, sqlFall, "ACTIVE"));
        Enrollment eNurbiMath = enrollmentRepo.save(new Enrollment(nurbi, mathFall, "ACTIVE"));
        Enrollment eNurbiAlgo = enrollmentRepo.save(new Enrollment(nurbi, algoSpring, "COMPLETED"));

        Enrollment eAlikhanPy = enrollmentRepo.save(new Enrollment(alikhan, pyFall, "ACTIVE"));
        Enrollment eAlikhanSql = enrollmentRepo.save(new Enrollment(alikhan, sqlFall, "ACTIVE"));

        Enrollment eAidanaPy = enrollmentRepo.save(new Enrollment(aidana, pyIt24, "ACTIVE"));

        // Individual Study Plan (ИУП) for Nurbi
        iupRepo.save(new IndividualStudyPlan(nurbi, spring2026, algo, 5, "MANDATORY", "COMPLETED"));
        iupRepo.save(new IndividualStudyPlan(nurbi, fall2026, py, 5, "MANDATORY", "IN_PROGRESS"));
        iupRepo.save(new IndividualStudyPlan(nurbi, fall2026, sql, 5, "MANDATORY", "IN_PROGRESS"));
        iupRepo.save(new IndividualStudyPlan(nurbi, fall2026, math, 4, "ELECTIVE", "IN_PROGRESS"));

        // Grades
        gradeRepo.save(new GradeRecord(eNurbiPy, BigDecimal.valueOf(94), BigDecimal.valueOf(96), null));
        gradeRepo.save(new GradeRecord(eNurbiSql, BigDecimal.valueOf(90), BigDecimal.valueOf(92), null));
        gradeRepo.save(new GradeRecord(eNurbiMath, BigDecimal.valueOf(86), BigDecimal.valueOf(88), null));
        gradeRepo.save(new GradeRecord(eNurbiAlgo, BigDecimal.valueOf(92), BigDecimal.valueOf(94), BigDecimal.valueOf(95)));

        gradeRepo.save(new GradeRecord(eAlikhanPy, BigDecimal.valueOf(64), BigDecimal.valueOf(68), null));
        gradeRepo.save(new GradeRecord(eAlikhanSql, BigDecimal.valueOf(72), BigDecimal.valueOf(70), null));
        gradeRepo.save(new GradeRecord(eAidanaPy, BigDecimal.valueOf(93), BigDecimal.valueOf(95), null));

        // Attendance
        LocalDate baseDate = LocalDate.now().minusDays(14);
        for (int i = 0; i < 5; i++) {
            attendanceRepo.save(new AttendanceRecord(eNurbiPy, baseDate.plusDays(i * 2L), AttendanceStatus.PRESENT, teacherDaniyar));
            attendanceRepo.save(new AttendanceRecord(eAlikhanPy, baseDate.plusDays(i * 2L), i == 2 ? AttendanceStatus.ABSENT : AttendanceStatus.LATE, teacherDaniyar));
        }
        attendanceRepo.save(new AttendanceRecord(eNurbiSql, baseDate.plusDays(1), AttendanceStatus.PRESENT, teacherDaniyar));
        attendanceRepo.save(new AttendanceRecord(eNurbiSql, baseDate.plusDays(4), AttendanceStatus.PRESENT, teacherDaniyar));
        attendanceRepo.save(new AttendanceRecord(eNurbiMath, baseDate.plusDays(2), AttendanceStatus.LATE, teacherAisulu));

        // Schedule entries (with ALL, ODD, EVEN week types)
        scheduleRepo.save(new ScheduleEntry(pyFall, 1, WeekType.ALL, LocalTime.of(9, 0), LocalTime.of(10, 20), "B-304", "Лабораторная"));
        scheduleRepo.save(new ScheduleEntry(mathFall, 1, WeekType.ALL, LocalTime.of(10, 40), LocalTime.of(12, 0), "A-212", "Лекция"));
        scheduleRepo.save(new ScheduleEntry(sqlFall, 2, WeekType.ALL, LocalTime.of(9, 0), LocalTime.of(10, 20), "B-201", "Практика"));
        scheduleRepo.save(new ScheduleEntry(pyFall, 3, WeekType.ODD, LocalTime.of(10, 40), LocalTime.of(12, 0), "B-304", "Лекция (нечётн.)"));
        scheduleRepo.save(new ScheduleEntry(sqlFall, 4, WeekType.EVEN, LocalTime.of(13, 0), LocalTime.of(14, 20), "B-201", "Семинар (чётн.)"));
        scheduleRepo.save(new ScheduleEntry(mathFall, 5, WeekType.ALL, LocalTime.of(10, 40), LocalTime.of(12, 0), "A-212", "Практика"));
        scheduleRepo.save(new ScheduleEntry(pyIt24, 2, WeekType.ALL, LocalTime.of(10, 40), LocalTime.of(12, 0), "B-304", "Практика"));

        // Assignments (NO status field on Assignment — per-student status lives in Submission!)
        Assignment aPyLab4 = assignmentRepo.save(new Assignment(
            pyFall,
            "Лабораторная №4: Списки, словари и генераторы",
            "Реализуйте обработку учебного датасета в Python с использованием list/dict comprehensions и приложите .py или .pdf отчёт.",
            Instant.now().plus(4, ChronoUnit.DAYS),
            100,
            "PY,PDF,ZIP,TXT"
        ));
        assignmentRepo.save(new Assignment(
            sqlFall,
            "Практическая №3: Нормализация и JOIN-запросы",
            "Спроектируйте таблицы в 3НФ и напишите 5 аналитических SELECT-запросов с INNER/LEFT JOIN.",
            Instant.now().plus(6, ChronoUnit.DAYS),
            100,
            "SQL,PDF,TXT,ZIP"
        ));
        assignmentRepo.save(new Assignment(
            mathFall,
            "Расчётная работа: Производные и пределы",
            "Решите 10 задач из методического пособия и прикрепите PDF с решением.",
            Instant.now().plus(2, ChronoUnit.DAYS),
            100,
            "PDF,DOCX"
        ));
        assignmentRepo.save(new Assignment(
            pyIt24,
            "Лабораторная №4 (IT-24-2): Функции и модули",
            "Создайте пакет из 2 модулей Python и напишите unit-тесты.",
            Instant.now().plus(5, ChronoUnit.DAYS),
            100,
            "PY,PDF,ZIP"
        ));

        // Only Alikhan submitted aPyLab4 — Nurbi MUST still see aPyLab4 as NOT_SUBMITTED!
        Submission alikhanSub = new Submission(aPyLab4, alikhan, 1, "Загрузил решение лабы №4", null, null, null, null);
        submissionRepo.save(alikhanSub);

        // Announcements
        announcementRepo.save(new Announcement(pyFall, teacherDaniyar, "Рубежный контроль РК-2 на следующей неделе", "Просьба сдать все лабораторные работы по Python и SQL до пятницы 18:00."));
        announcementRepo.save(new Announcement(null, teacherAisulu, "Консультации перед сессией", "Дополнительные Office Hours по высшей математике проходят по средам в 15:00, каб. A-212."));

        seedMaterialsAndQuizQuestionsIfEmpty();
        log.info("Dev database seeded successfully.");
    }

    private void seedMaterialsAndQuizQuestionsIfEmpty() {
        List<User> teachers = userRepo.findByRoleAndActiveTrueOrderByFullNameAsc(Role.TEACHER);
        if (teachers.isEmpty()) return;
        User defaultTeacher = teachers.stream()
            .filter(t -> "teacher@arqa.edu.kz".equalsIgnoreCase(t.getEmail()))
            .findFirst().orElse(teachers.get(0));
        User mathTeacher = teachers.stream()
            .filter(t -> "omarova@arqa.edu.kz".equalsIgnoreCase(t.getEmail()))
            .findFirst().orElse(defaultTeacher);

        Subject py = subjectRepo.findByCode("CS201").orElse(null);
        Subject sql = subjectRepo.findByCode("DB204").orElse(null);
        Subject math = subjectRepo.findByCode("MATH202").orElse(null);
        Subject algo = subjectRepo.findByCode("CS105").orElse(null);

        if (materialRepo.count() == 0) {
            if (py != null) {
                byte[] pyBytes = """
                    # Python 3 — Шпаргалка для лабораторных работ (CS201)

                    ## 1. Генераторы списков и словарей
                    - `[x * 2 for x in nums if x > 0]`
                    - `{k: len(v) for k, v in groups.items()}`

                    ## 2. Полезные структуры данных
                    - `dict.get(key, default)` — безопасное чтение без `KeyError`
                    - `collections.Counter(items)` — частотный подсчёт
                    - `enumerate(items, start=1)` — индекс + элемент в цикле
                    """.strip().getBytes(StandardCharsets.UTF_8);
                materialRepo.save(new CourseMaterial(
                    null, py, defaultTeacher,
                    "Python: Шпаргалка по спискам, словарям и функциям",
                    "Краткий справочник синтаксиса для быстрой подготовки к лабораторным работам и РК.",
                    "python_cheat_sheet.md", "text/plain; charset=utf-8", pyBytes.length, pyBytes
                ));
            }
            if (sql != null) {
                byte[] sqlBytes = """
                    -- SQL & Нормализация БД (DB204)
                    -- 1НФ: атомарные значения в ячейках.
                    -- 2НФ: нет частичной зависимости от составного ключа.
                    -- 3НФ: нет транзитивной зависимости неключевых полей.

                    SELECT g.code, COUNT(s.user_id) AS students_cnt
                    FROM academic_groups g
                    LEFT JOIN student_profiles s ON s.group_id = g.id
                    GROUP BY g.code
                    HAVING COUNT(s.user_id) > 0;
                    """.strip().getBytes(StandardCharsets.UTF_8);
                materialRepo.save(new CourseMaterial(
                    null, sql, defaultTeacher,
                    "SQL & Нормализация БД (1НФ–3НФ и JOIN)",
                    "Практические примеры LEFT JOIN, GROUP BY/HAVING и критерии 1НФ–3НФ.",
                    "sql_join_3nf_guide.sql", "text/plain; charset=utf-8", sqlBytes.length, sqlBytes
                ));
            }
            if (math != null) {
                byte[] mathBytes = """
                    # Высшая математика — Пределы и производные (MATH202)

                    - Первый замечательный предел: lim (sin x / x) при x -> 0 = 1
                    - Второй замечательный предел: lim (1 + 1/x)^x при x -> inf = e
                    - Производная произведения: (u * v)' = u'v + uv'
                    - Производная сложной функции: (f(g(x)))' = f'(g(x)) * g'(x)
                    """.strip().getBytes(StandardCharsets.UTF_8);
                materialRepo.save(new CourseMaterial(
                    null, math, mathTeacher,
                    "Таблица пределов и правил дифференцирования",
                    "Базовые формулы для расчётной работы и подготовки к экзамену.",
                    "math_derivatives_limits.md", "text/plain; charset=utf-8", mathBytes.length, mathBytes
                ));
            }
        }

        if (quizRepo.count() == 0) {
            if (py != null) {
                quizRepo.save(new QuizQuestion(py, defaultTeacher,
                    "Какая структура данных в Python гарантирует хранение только уникальных элементов и поиск за O(1) в среднем?",
                    "list", "tuple", "set", "deque", 2,
                    "Множество (set) реализовано на хэш-таблице, хранит уникальные хэшируемые элементы и проверяет принадлежность за O(1)."));
                quizRepo.save(new QuizQuestion(py, defaultTeacher,
                    "Что вернёт выражение [x**2 for x in range(4) if x % 2 == 1]?",
                    "[0, 1, 4, 9]", "[1, 9]", "[1, 3]", "[4]", 1,
                    "Нечётные числа из range(4) — это 1 и 3. Их квадраты: 1 и 9."));
                quizRepo.save(new QuizQuestion(py, defaultTeacher,
                    "Какой метод словаря dict позволяет получить значение без исключения KeyError, если ключ отсутствует?",
                    "dict.pop()", "dict.find()", "dict.get(key, default)", "dict.fetch()", 2,
                    "Метод get возвращает значение по умолчанию (или None), если ключ не найден."));
                quizRepo.save(new QuizQuestion(py, defaultTeacher,
                    "Для чего используется ключевое слово yield в функции Python?",
                    "Для немедленного завершения потока", "Для создания генератора с ленивым возвратом значений",
                    "Для объявления константы", "Для перехвата исключений", 1,
                    "yield приостанавливает выполнение функции и возвращает следующее значение генератора."));
            }
            if (sql != null) {
                quizRepo.save(new QuizQuestion(sql, defaultTeacher,
                    "Какое условие отличает Третью нормальную форму (3НФ) от 2НФ?",
                    "Отсутствие повторяющихся столбцов", "Наличие автоинкрементного id",
                    "Отсутствие транзитивных зависимостей неключевых атрибутов от первичного ключа", "Использование только VARCHAR", 2,
                    "В 3НФ каждый неключевой атрибут зависит только от ключа, всего ключа и ничего кроме ключа."));
                quizRepo.save(new QuizQuestion(sql, defaultTeacher,
                    "В чём разница между WHERE и HAVING в SQL?",
                    "WHERE фильтрует строки ДО группировки GROUP BY, HAVING — группы ПОСЛЕ",
                    "HAVING работает быстрее любых индексов",
                    "WHERE нельзя использовать с числами", "Разницы нет", 0,
                    "WHERE отбирает исходные строки, а HAVING фильтрует уже агрегированные группы."));
                quizRepo.save(new QuizQuestion(sql, defaultTeacher,
                    "Какой JOIN вернёт ВСЕ строки левой таблицы и NULL там, где нет совпадения в правой?",
                    "INNER JOIN", "CROSS JOIN", "LEFT OUTER JOIN", "RIGHT JOIN", 2,
                    "LEFT JOIN сохраняет все записи из левой таблицы даже при отсутствии соответствий справа."));
                quizRepo.save(new QuizQuestion(sql, defaultTeacher,
                    "Какая команда DDL создаёт индекс для ускорения выборки по столбцу?",
                    "MAKE INDEX", "CREATE INDEX idx_name ON table(col)", "ALTER KEY", "FAST SELECT", 1,
                    "CREATE INDEX создаёт структуру (обычно B-Tree) для быстрого поиска по указанному столбцу."));
            }
            if (math != null) {
                quizRepo.save(new QuizQuestion(math, mathTeacher,
                    "Чему равен первый замечательный предел lim (sin x / x) при x -> 0?",
                    "0", "1", "e", "Бесконечности", 1,
                    "Первый замечательный предел равен 1."));
                quizRepo.save(new QuizQuestion(math, mathTeacher,
                    "Чему равна производная функции f(x) = ln(x)?",
                    "e^x", "1 / x", "x * ln(x)", "-1 / x^2", 1,
                    "Производная натурального логарифма ln(x) равна 1/x (при x > 0)."));
                quizRepo.save(new QuizQuestion(math, mathTeacher,
                    "Какая формула соответствует производной произведения (u · v)'?",
                    "u' · v'", "u' · v + u · v'", "(u' · v - u · v') / v^2", "u · v' - v · u'", 1,
                    "Производная произведения равна u'v + uv'."));
                quizRepo.save(new QuizQuestion(math, mathTeacher,
                    "Чему равен определитель единичной матрицы размера 3×3?",
                    "0", "3", "1", "9", 2,
                    "Определитель любой единичной матрицы равен 1."));
            }
            if (algo != null) {
                quizRepo.save(new QuizQuestion(algo, defaultTeacher,
                    "Какова временная сложность бинарного поиска в отсортированном массиве из N элементов?",
                    "O(1)", "O(log N)", "O(N)", "O(N log N)", 1,
                    "На каждом шаге область поиска делится пополам, что даёт O(log N)."));
                quizRepo.save(new QuizQuestion(algo, defaultTeacher,
                    "Какой принцип работы использует структура данных Стек (Stack)?",
                    "FIFO (первый пришёл — первый ушёл)", "LIFO (последний пришёл — первый ушёл)",
                    "Случайный выбор", "Приоритетная сортировка", 1,
                    "Стек работает по принципу Last-In, First-Out (LIFO)."));
                quizRepo.save(new QuizQuestion(algo, defaultTeacher,
                    "Какой алгоритм поиска кратчайшего пути в графе с неотрицательными весами является классическим?",
                    "Алгоритм Дейкстры", "Сортировка пузырьком", "DFS", "Алгоритм Кнута–Морриса–Пратта", 0,
                    "Алгоритм Дейкстры находит кратчайшие пути от стартовой вершины при весах >= 0."));
                quizRepo.save(new QuizQuestion(algo, defaultTeacher,
                    "Какая средняя сложность сортировки слиянием (Merge Sort)?",
                    "O(N^2)", "O(N)", "O(N log N)", "O(log N)", 2,
                    "Merge Sort гарантированно делит массив и сливает за O(N log N) даже в худшем случае."));
            }
        }
    }
}
