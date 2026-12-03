package kz.smartstudent.service;

import kz.smartstudent.domain.*;
import kz.smartstudent.repository.*;
import kz.smartstudent.web.dto.AcademicDtos.*;
import kz.smartstudent.web.dto.AuthDtos.ChangePasswordRequest;
import kz.smartstudent.web.dto.AuthDtos.GroupOptionDto;
import kz.smartstudent.web.dto.AuthDtos.RegisterRequest;
import kz.smartstudent.web.dto.AuthDtos.UserInfoDto;
import kz.smartstudent.web.error.ApiException;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AcademicService {
    private static final SecureRandom PIN_RANDOM = new SecureRandom();
    private final UserRepository userRepo;
    private final AcademicGroupRepository groupRepo;
    private final StudentProfileRepository studentProfileRepo;
    private final SemesterRepository semesterRepo;
    private final CourseOfferingRepository offeringRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final IndividualStudyPlanRepository iupRepo;
    private final ScheduleEntryRepository scheduleRepo;
    private final AssignmentRepository assignmentRepo;
    private final AssignmentFileRepository assignmentFileRepo;
    private final SubmissionRepository submissionRepo;
    private final SubmissionFileRepository submissionFileRepo;
    private final ExtensionRequestRepository extensionRepo;
    private final GradeRecordRepository gradeRepo;
    private final AttendanceRecordRepository attendanceRepo;
    private final AttendanceSessionRepository attendanceSessionRepo;
    private final StudentAlertRepository studentAlertRepo;
    private final CourseMaterialRepository courseMaterialRepo;
    private final SubjectRepository subjectRepo;
    private final AnnouncementRepository announcementRepo;
    private final ConsultationRepository consultationRepo;
    private final GameHubProfileRepository gameHubRepo;
    private final ActivityEventRepository activityEventRepo;
    private final FileStorageService fileStorageService;
    private final PasswordEncoder passwordEncoder;

    public AcademicService(UserRepository userRepo,
                           AcademicGroupRepository groupRepo,
                           StudentProfileRepository studentProfileRepo,
                           SemesterRepository semesterRepo,
                           CourseOfferingRepository offeringRepo,
                           EnrollmentRepository enrollmentRepo,
                           IndividualStudyPlanRepository iupRepo,
                           ScheduleEntryRepository scheduleRepo,
                           AssignmentRepository assignmentRepo,
                           AssignmentFileRepository assignmentFileRepo,
                           SubmissionRepository submissionRepo,
                           SubmissionFileRepository submissionFileRepo,
                           ExtensionRequestRepository extensionRepo,
                           GradeRecordRepository gradeRepo,
                           AttendanceRecordRepository attendanceRepo,
                           AttendanceSessionRepository attendanceSessionRepo,
                           StudentAlertRepository studentAlertRepo,
                           CourseMaterialRepository courseMaterialRepo,
                           SubjectRepository subjectRepo,
                           AnnouncementRepository announcementRepo,
                           ConsultationRepository consultationRepo,
                           GameHubProfileRepository gameHubRepo,
                           ActivityEventRepository activityEventRepo,
                           FileStorageService fileStorageService,
                           PasswordEncoder passwordEncoder) {
        this.userRepo = userRepo;
        this.groupRepo = groupRepo;
        this.studentProfileRepo = studentProfileRepo;
        this.semesterRepo = semesterRepo;
        this.offeringRepo = offeringRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.iupRepo = iupRepo;
        this.scheduleRepo = scheduleRepo;
        this.assignmentRepo = assignmentRepo;
        this.assignmentFileRepo = assignmentFileRepo;
        this.submissionRepo = submissionRepo;
        this.submissionFileRepo = submissionFileRepo;
        this.extensionRepo = extensionRepo;
        this.gradeRepo = gradeRepo;
        this.attendanceRepo = attendanceRepo;
        this.attendanceSessionRepo = attendanceSessionRepo;
        this.studentAlertRepo = studentAlertRepo;
        this.courseMaterialRepo = courseMaterialRepo;
        this.subjectRepo = subjectRepo;
        this.announcementRepo = announcementRepo;
        this.consultationRepo = consultationRepo;
        this.gameHubRepo = gameHubRepo;
        this.activityEventRepo = activityEventRepo;
        this.fileStorageService = fileStorageService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<GroupOptionDto> getAvailableGroups() {
        return groupRepo.findAll().stream()
            .sorted(Comparator.comparing(AcademicGroup::getCode))
            .map(g -> new GroupOptionDto(g.getId(), g.getCode(), g.getName(), g.getCourseYear()))
            .toList();
    }

    @Transactional
    public UserInfoDto registerStudent(RegisterRequest req) {
        String cleanEmail = req.email().trim().toLowerCase();
        if (userRepo.findByEmailIgnoreCase(cleanEmail).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "Пользователь с таким email уже зарегистрирован");
        }
        AcademicGroup group = groupRepo.findByCode(req.groupCode().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Указанная учебная группа не найдена"));

        User student = userRepo.save(new User(
            cleanEmail,
            passwordEncoder.encode(req.password()),
            req.fullName().trim(),
            Role.STUDENT
        ));

        String cardNo = String.format("ST-2026-%04d", 1000 + student.getId());
        studentProfileRepo.save(new StudentProfile(student, group, cardNo));
        gameHubRepo.save(new GameHubProfile(student, 0, 1, 100, 1));

        List<CourseOffering> offerings = offeringRepo.findCurrentByGroupId(group.getId());
        for (CourseOffering co : offerings) {
            Enrollment enr = enrollmentRepo.save(new Enrollment(student, co, "ACTIVE"));
            gradeRepo.save(new GradeRecord(enr, BigDecimal.ZERO, BigDecimal.ZERO, null));
            iupRepo.save(new IndividualStudyPlan(
                student,
                co.getSemester(),
                co.getSubject(),
                co.getSubject().getCredits(),
                "MANDATORY",
                "IN_PROGRESS"
            ));
        }

        return getUserInfo(student.getId());
    }

    @Transactional(readOnly = true)
    public UserInfoDto getUserInfo(Long userId) {
        User u = userRepo.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
        StudentProfile sp = u.getRole() == Role.STUDENT
            ? studentProfileRepo.findWithGroupByUserId(userId).orElse(null)
            : null;
        return new UserInfoDto(
            u.getId(),
            u.getEmail(),
            u.getFullName(),
            u.getRole(),
            sp != null ? sp.getGroup().getCode() : null,
            sp != null ? sp.getGroup().getName() : null,
            sp != null ? sp.getGroup().getCourseYear() : null,
            sp != null ? sp.getStudentCardNumber() : null
        );
    }

    @Transactional(readOnly = true)
    public List<SemesterDto> getSemesters() {
        return semesterRepo.findAllByOrderByStartDateDesc().stream()
            .map(s -> new SemesterDto(s.getId(), s.getCode(), s.getName(), s.getStartDate(), s.getEndDate(), s.isCurrent()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<ScheduleEntryDto> getSchedule(Long userId, Role role, Long semesterId, Integer week) {
        Long resolvedSemesterId = resolveSemesterId(semesterId);
        List<WeekType> weekTypes = resolveWeekTypes(week);
        List<ScheduleEntry> entries = role == Role.TEACHER
            ? scheduleRepo.findTeacherSchedule(userId, resolvedSemesterId, weekTypes)
            : scheduleRepo.findStudentSchedule(userId, resolvedSemesterId, weekTypes);
        return entries.stream().map(this::toScheduleDto).toList();
    }

    @Transactional(readOnly = true)
    public List<JournalRowDto> getStudentJournal(Long studentId, Long semesterId) {
        Long resolvedSemesterId = resolveSemesterId(semesterId);
        List<Enrollment> enrollments = enrollmentRepo.findDetailedByStudentIdAndSemester(studentId, resolvedSemesterId);
        if (enrollments.isEmpty()) return List.of();

        List<Long> enrollmentIds = enrollments.stream().map(Enrollment::getId).toList();
        Map<Long, GradeRecord> gradesByEnrollment = gradeRepo.findByEnrollmentIdIn(enrollmentIds).stream()
            .collect(Collectors.toMap(g -> g.getEnrollment().getId(), g -> g));
        Map<Long, List<AttendanceRecord>> attByEnrollment = attendanceRepo.findByEnrollmentIdInOrderByLessonDateDesc(enrollmentIds).stream()
            .collect(Collectors.groupingBy(a -> a.getEnrollment().getId()));

        return enrollments.stream().map(e -> {
            GradeRecord g = gradesByEnrollment.get(e.getId());
            List<AttendanceRecord> atts = attByEnrollment.getOrDefault(e.getId(), List.of());
            CourseOffering co = e.getCourseOffering();
            return new JournalRowDto(
                e.getId(),
                co.getId(),
                co.getSubject().getId(),
                co.getSubject().getCode(),
                co.getSubject().getName(),
                co.getSubject().getCredits(),
                co.getSemester().getCode(),
                co.getSemester().getName(),
                co.getTeacher().getFullName(),
                g != null ? g.getRk1Score() : BigDecimal.ZERO,
                g != null ? g.getRk2Score() : BigDecimal.ZERO,
                g != null ? g.getExamScore() : null,
                g != null ? g.getFinalScore() : BigDecimal.ZERO,
                g != null ? g.getLetterGrade() : "—",
                g != null ? g.getGpaPoints() : BigDecimal.ZERO,
                summarizeAttendance(atts),
                atts.stream().limit(10).map(a -> new AttendanceItemDto(a.getId(), a.getLessonDate(), a.getStatus())).toList()
            );
        }).toList();
    }

    @Transactional(readOnly = true)
    public TranscriptDto getStudentTranscript(Long studentId) {
        UserInfoDto info = getUserInfo(studentId);
        List<Enrollment> allEnrollments = enrollmentRepo.findDetailedByStudentIdAndSemester(studentId, null);
        List<Long> ids = allEnrollments.stream().map(Enrollment::getId).toList();
        Map<Long, GradeRecord> gradeMap = ids.isEmpty() ? Map.of() : gradeRepo.findByEnrollmentIdIn(ids).stream()
            .collect(Collectors.toMap(g -> g.getEnrollment().getId(), g -> g));

        Map<Long, List<Enrollment>> bySem = new LinkedHashMap<>();
        for (Enrollment e : allEnrollments) {
            bySem.computeIfAbsent(e.getCourseOffering().getSemester().getId(), k -> new ArrayList<>()).add(e);
        }

        List<TranscriptSemesterDto> semesterDtos = new ArrayList<>();
        int cumulativeCredits = 0;
        BigDecimal cumulativeWeighted = BigDecimal.ZERO;

        for (List<Enrollment> list : bySem.values()) {
            Semester sem = list.get(0).getCourseOffering().getSemester();
            int semCredits = 0;
            BigDecimal semWeighted = BigDecimal.ZERO;
            List<TranscriptCourseDto> courses = new ArrayList<>();
            for (Enrollment e : list) {
                Subject subj = e.getCourseOffering().getSubject();
                GradeRecord g = gradeMap.get(e.getId());
                BigDecimal gpa = g != null && g.getGpaPoints() != null ? g.getGpaPoints() : BigDecimal.ZERO;
                BigDecimal finalScore = g != null && g.getFinalScore() != null ? g.getFinalScore() : BigDecimal.ZERO;
                String letter = g != null && g.getLetterGrade() != null ? g.getLetterGrade() : "—";
                semCredits += subj.getCredits();
                semWeighted = semWeighted.add(gpa.multiply(BigDecimal.valueOf(subj.getCredits())));
                courses.add(new TranscriptCourseDto(subj.getCode(), subj.getName(), subj.getCredits(), finalScore, letter, gpa, e.getStatus()));
            }
            BigDecimal semGpa = semCredits > 0 ? semWeighted.divide(BigDecimal.valueOf(semCredits), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
            cumulativeCredits += semCredits;
            cumulativeWeighted = cumulativeWeighted.add(semWeighted);
            semesterDtos.add(new TranscriptSemesterDto(sem.getId(), sem.getCode(), sem.getName(), semCredits, semGpa, courses));
        }

        BigDecimal cumGpa = cumulativeCredits > 0
            ? cumulativeWeighted.divide(BigDecimal.valueOf(cumulativeCredits), 2, RoundingMode.HALF_UP)
            : BigDecimal.ZERO;

        return new TranscriptDto(info.fullName(), info.groupCode(), info.studentCardNumber(), cumulativeCredits, cumGpa, semesterDtos);
    }

    @Transactional(readOnly = true)
    public List<StudyPlanItemDto> getStudentStudyPlan(Long studentId, Long semesterId) {
        return iupRepo.findDetailedByStudentIdAndSemester(studentId, semesterId).stream()
            .map(p -> new StudyPlanItemDto(
                p.getId(),
                p.getSemester().getId(),
                p.getSemester().getCode(),
                p.getSemester().getName(),
                p.getSubject().getId(),
                p.getSubject().getCode(),
                p.getSubject().getName(),
                p.getCredits(),
                p.getPlanType(),
                p.getStatus()
            )).toList();
    }

    @Transactional(readOnly = true)
    public List<StudentAssignmentDto> getStudentAssignments(Long studentId, Long subjectId, Long semesterId, String statusFilter) {
        return getStudentAssignments(studentId, subjectId, semesterId, statusFilter, null);
    }

    @Transactional(readOnly = true)
    public List<StudentAssignmentDto> getStudentAssignments(Long studentId, Long subjectId, Long semesterId, String statusFilter, String scopeFilter) {
        List<Assignment> assignments = assignmentRepo.findForStudent(studentId, subjectId, semesterId);
        if (assignments.isEmpty()) return List.of();

        List<Long> assignmentIds = assignments.stream().map(Assignment::getId).toList();
        Map<Long, List<AssignmentFile>> assignmentFilesMap = assignmentFileRepo.findByAssignmentIds(assignmentIds).stream()
            .collect(Collectors.groupingBy(af -> af.getAssignment().getId()));

        Map<Long, Submission> latestSubByAssignment = new HashMap<>();
        for (Submission s : submissionRepo.findByStudentIdAndAssignmentIds(studentId, assignmentIds)) {
            latestSubByAssignment.putIfAbsent(s.getAssignment().getId(), s);
        }

        List<Long> latestSubIds = latestSubByAssignment.values().stream().map(Submission::getId).toList();
        Map<Long, List<SubmissionFile>> submissionFilesMap = latestSubIds.isEmpty()
            ? Map.of()
            : submissionFileRepo.findBySubmissionIds(latestSubIds).stream()
                .collect(Collectors.groupingBy(sf -> sf.getSubmission().getId()));

        Map<Long, String> extByAssignment = new HashMap<>();
        for (ExtensionRequest er : extensionRepo.findDetailedByStudentId(studentId)) {
            extByAssignment.putIfAbsent(er.getAssignment().getId(), er.getStatus());
        }

        Instant now = Instant.now();
        List<StudentAssignmentDto> result = new ArrayList<>();
        for (Assignment a : assignments) {
            boolean isPersonal = a.getTargetStudent() != null;
            if ("PERSONAL".equalsIgnoreCase(scopeFilter) && !isPersonal) continue;
            if ("GROUP".equalsIgnoreCase(scopeFilter) && isPersonal) continue;

            Submission latest = latestSubByAssignment.get(a.getId());
            String extStatus = extByAssignment.get(a.getId());
            Instant effectiveDue = "APPROVED".equals(extStatus) ? a.getDueAt().plus(24, ChronoUnit.HOURS) : a.getDueAt();

            String myStatus;
            if (latest == null) {
                myStatus = effectiveDue.isBefore(now) ? "OVERDUE" : "NOT_SUBMITTED";
            } else {
                myStatus = latest.getStatus().name();
            }

            if (statusFilter != null && !statusFilter.isBlank() && !"ALL".equalsIgnoreCase(statusFilter)) {
                if (!myStatus.equalsIgnoreCase(statusFilter)) continue;
            }

            CourseOffering co = a.getCourseOffering();
            result.add(new StudentAssignmentDto(
                a.getId(),
                co.getId(),
                co.getSubject().getId(),
                co.getSubject().getCode(),
                co.getSubject().getName(),
                co.getGroup().getCode(),
                co.getSemester().getId(),
                co.getSemester().getName(),
                co.getTeacher().getFullName(),
                isPersonal,
                isPersonal ? a.getTargetStudent().getId() : null,
                isPersonal ? a.getTargetStudent().getFullName() : null,
                a.getTitle(),
                a.getDescription(),
                effectiveDue,
                a.getMaxScore(),
                a.getAllowedFormats(),
                toAssignmentFilesDto(a.getId(), assignmentFilesMap.getOrDefault(a.getId(), List.of())),
                myStatus,
                extStatus,
                latest != null ? toSubmissionDto(latest, submissionFilesMap.getOrDefault(latest.getId(), List.of())) : null
            ));
        }
        return result;
    }

    @Transactional
    public SubmissionDto submitAssignment(Long studentId, Long assignmentId, List<MultipartFile> files, String note) {
        return submitAssignment(studentId, assignmentId, files, note, false);
    }

    @Transactional
    public SubmissionDto submitAssignment(Long studentId, Long assignmentId, List<MultipartFile> files, String note, boolean priorityReview) {
        Assignment assignment = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));

        boolean enrolled = enrollmentRepo.existsByStudentIdAndCourseOfferingId(studentId, assignment.getCourseOffering().getId());
        if (!enrolled) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы не записаны на курс этого задания");
        }
        if (assignment.getTargetStudent() != null && !assignment.getTargetStudent().getId().equals(studentId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Это индивидуальное задание назначено другому студенту");
        }

        List<MultipartFile> nonEmptyFiles = files == null ? List.of()
            : files.stream().filter(f -> f != null && !f.isEmpty()).toList();
        if (nonEmptyFiles.size() > 10) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "К одной работе можно прикрепить не более 10 файлов");
        }

        boolean hasFiles = !nonEmptyFiles.isEmpty();
        boolean hasNote = note != null && !note.isBlank();
        if (!hasFiles && !hasNote) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Прикрепите хотя бы один файл или добавьте комментарий к решению");
        }

        User student = userRepo.findById(studentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));

        List<FileStorageService.ValidatedFile> storedList = new ArrayList<>();
        for (MultipartFile f : nonEmptyFiles) {
            storedList.add(fileStorageService.validateAndPrepareFile(f));
        }
        FileStorageService.ValidatedFile firstStored = storedList.isEmpty() ? null : storedList.get(0);

        int nextAttempt = submissionRepo.findMaxAttemptNumber(assignmentId, studentId) + 1;
        String cleanNote = hasNote ? (note.trim().length() > 1000 ? note.trim().substring(0, 1000) : note.trim()) : null;

        if (priorityReview) {
            GameHubProfile gh = gameHubRepo.findById(studentId).orElseGet(() -> gameHubRepo.save(new GameHubProfile(student, 0, 1, 100, 1)));
            if (gh.getCrowns() < 80) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон для приоритетной проверки (нужно 80 кр)");
            }
            gh.spendCrowns(80);
            gameHubRepo.save(gh);
        }

        Submission submission = new Submission(
            assignment,
            student,
            nextAttempt,
            cleanNote,
            firstStored != null ? firstStored.storedFileId() : null,
            firstStored != null ? firstStored.safeDisplayName() : null,
            firstStored != null ? firstStored.detectedMimeType() : null,
            firstStored != null ? firstStored.sizeBytes() : null
        );
        submission.setPriorityReview(priorityReview);
        submission = submissionRepo.save(submission);

        List<SubmissionFile> savedSubFiles = new ArrayList<>();
        for (FileStorageService.ValidatedFile sfi : storedList) {
            savedSubFiles.add(submissionFileRepo.save(new SubmissionFile(
                submission,
                sfi.storedFileId(),
                sfi.safeDisplayName(),
                sfi.detectedMimeType(),
                sfi.sizeBytes(),
                sfi.bytes()
            )));
        }

        if (nextAttempt == 1) {
            gameHubRepo.findById(studentId).ifPresent(gh -> {
                gh.addReward(40, 5);
                gameHubRepo.save(gh);
            });
        }

        String grpCode = assignment.getCourseOffering().getGroup().getCode();
        if (priorityReview) {
            activityEventRepo.save(new ActivityEvent(
                student, grpCode, "PRIORITY_SUBMIT",
                student.getFullName() + " отправил(а) ДЗ с ⚡ приоритетом: " + assignment.getTitle(),
                student.getFullName() + " «" + assignment.getTitle() + "» ТЖ ⚡ басымдықпен жіберді",
                25
            ));
        } else {
            activityEventRepo.save(new ActivityEvent(
                student, grpCode, "SUBMISSION",
                student.getFullName() + " сдал(а) задание «" + assignment.getTitle() + "»",
                student.getFullName() + " «" + assignment.getTitle() + "» тапсырмасын тапсырды",
                15
            ));
        }
        return toSubmissionDto(submission, savedSubFiles);
    }

    @Transactional
    public ExtensionRequestDto requestExtension(Long studentId, Long assignmentId, String reason) {
        Assignment assignment = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));
        if (!enrollmentRepo.existsByStudentIdAndCourseOfferingId(studentId, assignment.getCourseOffering().getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы не записаны на курс этого задания");
        }
        if (assignment.getTargetStudent() != null && !assignment.getTargetStudent().getId().equals(studentId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Задание назначено другому студенту");
        }
        if (extensionRepo.existsByAssignmentIdAndStudentIdAndStatus(assignmentId, studentId, "PENDING")) {
            throw new ApiException(HttpStatus.CONFLICT, "Заявка на продление дедлайна уже отправлена");
        }

        User student = userRepo.findById(studentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Студент не найден"));
        GameHubProfile gh = gameHubRepo.findById(studentId)
            .orElseGet(() -> gameHubRepo.save(new GameHubProfile(student, 0, 1, 100, 1)));
        if (gh.getCrowns() < 100) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Для Свитка Времени (+24ч) требуется 100 крон");
        }
        gh.spendCrowns(100);
        gameHubRepo.save(gh);

        String cleanReason = (reason == null || reason.isBlank()) ? "Запрос на продление дедлайна +24ч" : reason.trim();
        ExtensionRequest saved = extensionRepo.save(new ExtensionRequest(assignment, student, cleanReason));
        return toExtensionDto(saved);
    }

    @Transactional(readOnly = true)
    public List<ExtensionRequestDto> getStudentExtensions(Long studentId) {
        return extensionRepo.findDetailedByStudentId(studentId).stream().map(this::toExtensionDto).toList();
    }

    public record AuthorizedFileDownload(Resource resource, String safeFileName, String mimeType) {}

    @Transactional(readOnly = true)
    public AuthorizedFileDownload downloadSubmissionFile(Long requesterId, Role requesterRole, Long submissionId) {
        return downloadSubmissionFileById(requesterId, requesterRole, submissionId, null);
    }

    @Transactional(readOnly = true)
    public AuthorizedFileDownload downloadSubmissionFileById(Long requesterId, Role requesterRole, Long submissionId, Long fileId) {
        Submission sub = submissionRepo.findDetailedById(submissionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Сдача не найдена"));

        boolean isOwner = sub.getStudent().getId().equals(requesterId);
        boolean isAssignedTeacher = sub.getAssignment().getCourseOffering().getTeacher().getId().equals(requesterId);
        if (!isOwner && !isAssignedTeacher && requesterRole != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к файлу этой сдачи");
        }

        if (fileId != null && fileId > 0) {
            SubmissionFile sf = submissionFileRepo.findByIdAndSubmissionId(fileId, submissionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Файл сдачи не найден"));
            Resource resource = fileStorageService.loadFromDbOrDisk(sf.getFileContent(), sf.getStoredFileId());
            return new AuthorizedFileDownload(resource, sf.getOriginalFileName(), sf.getDetectedMimeType());
        }

        List<SubmissionFile> subFiles = submissionFileRepo.findBySubmissionIds(List.of(submissionId));
        if (!subFiles.isEmpty()) {
            SubmissionFile first = subFiles.get(0);
            Resource resource = fileStorageService.loadFromDbOrDisk(first.getFileContent(), first.getStoredFileId());
            return new AuthorizedFileDownload(resource, first.getOriginalFileName(), first.getDetectedMimeType());
        }

        if (sub.getStoredFileId() == null) {
            throw new ApiException(HttpStatus.NOT_FOUND, "К этой сдаче не прикреплён файл");
        }

        Resource resource = fileStorageService.loadAsResource(sub.getStoredFileId());
        String mime = sub.getDetectedMimeType() != null ? sub.getDetectedMimeType() : "application/octet-stream";
        String name = sub.getOriginalFileName() != null ? sub.getOriginalFileName() : "submission.bin";
        return new AuthorizedFileDownload(resource, name, mime);
    }

    @Transactional(readOnly = true)
    public AuthorizedFileDownload downloadAssignmentFile(Long requesterId, Role requesterRole, Long assignmentId, Long fileId) {
        Assignment a = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));

        boolean isAssignedTeacher = a.getCourseOffering().getTeacher().getId().equals(requesterId);
        if (!isAssignedTeacher && requesterRole != Role.ADMIN) {
            boolean enrolled = enrollmentRepo.existsByStudentIdAndCourseOfferingId(requesterId, a.getCourseOffering().getId());
            if (!enrolled) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к материалам этого курса");
            }
            if (a.getTargetStudent() != null && !a.getTargetStudent().getId().equals(requesterId)) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Материалы индивидуального задания доступны только выбранному студенту");
            }
        }

        AssignmentFile af = assignmentFileRepo.findByIdAndAssignmentId(fileId, assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Прикреплённый файл задания не найден"));
        Resource resource = fileStorageService.loadFromDbOrDisk(af.getFileContent(), af.getStoredFileId());
        return new AuthorizedFileDownload(resource, af.getOriginalFileName(), af.getDetectedMimeType());
    }

    @Transactional(readOnly = true)
    public DashboardDto getStudentDashboard(Long studentId) {
        UserInfoDto userInfo = getUserInfo(studentId);
        Semester currentSem = semesterRepo.findFirstByCurrentTrue()
            .orElseGet(() -> semesterRepo.findAllByOrderByStartDateDesc().stream().findFirst().orElse(null));
        SemesterDto semDto = currentSem != null
            ? new SemesterDto(currentSem.getId(), currentSem.getCode(), currentSem.getName(), currentSem.getStartDate(), currentSem.getEndDate(), currentSem.isCurrent())
            : null;

        TranscriptDto transcript = getStudentTranscript(studentId);
        List<JournalRowDto> journal = getStudentJournal(studentId, currentSem != null ? currentSem.getId() : null);
        int overallAtt = journal.isEmpty() ? 100
            : (int) Math.round(journal.stream().mapToInt(r -> r.attendance().attendancePercent()).average().orElse(100));

        List<ScheduleEntryDto> allSchedule = getSchedule(studentId, Role.STUDENT, currentSem != null ? currentSem.getId() : null, null);

        List<StudentAssignmentDto> assignments = getStudentAssignments(studentId, null, currentSem != null ? currentSem.getId() : null, null, null);
        int pendingCount = (int) assignments.stream()
            .filter(a -> "NOT_SUBMITTED".equals(a.myStatus()) || "OVERDUE".equals(a.myStatus()) || "RETURNED".equals(a.myStatus()))
            .count();

        List<AnnouncementDto> announcements = getAnnouncements(studentId);
        GameHubProfileDto gh = getGameHubProfile(studentId);

        return new DashboardDto(
            userInfo,
            semDto,
            transcript.cumulativeGpa(),
            overallAtt,
            pendingCount,
            allSchedule,
            assignments.stream().limit(5).toList(),
            announcements.stream().limit(5).toList(),
            gh
        );
    }

    @Transactional(readOnly = true)
    public List<AnnouncementDto> getAnnouncements(Long userId) {
        return announcementRepo.findVisibleForUser(userId).stream()
            .map(a -> new AnnouncementDto(
                a.getId(),
                a.getCourseOffering() != null ? a.getCourseOffering().getId() : null,
                a.getCourseOffering() != null ? a.getCourseOffering().getSubject().getName() : "Общее",
                a.getAuthor().getFullName(),
                a.getTitle(),
                a.getBody(),
                a.getCreatedAt()
            )).toList();
    }

    @Transactional(readOnly = true)
    public List<ConsultationDto> getConsultations(Long userId, Role role) {
        List<Consultation> list = role == Role.TEACHER
            ? consultationRepo.findByTeacherId(userId)
            : consultationRepo.findByStudentId(userId);
        return list.stream().map(this::toConsultationDto).toList();
    }

    @Transactional
    public ConsultationDto createConsultation(Long studentId, CreateConsultationRequest req) {
        User student = userRepo.findById(studentId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Студент не найден"));
        User teacher = userRepo.findById(req.teacherId()).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Преподаватель не найден"));
        if (teacher.getRole() != Role.TEACHER) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Указанный пользователь не является преподавателем");
        }
        Consultation c = consultationRepo.save(new Consultation(student, teacher, req.slotLabel().trim(), req.question().trim()));
        return toConsultationDto(c);
    }

    @Transactional
    public ConsultationDto updateConsultationStatus(Long teacherId, Long consultationId, String status) {
        Consultation c = consultationRepo.findDetailedById(consultationId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Запись на консультацию не найдена"));
        if (!c.getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к этой консультации");
        }
        String norm = status.trim().toUpperCase(Locale.ROOT);
        if (!Set.of("CONFIRMED", "COMPLETED", "CANCELLED").contains(norm)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Некорректный статус консультации");
        }
        c.setStatus(norm);
        return toConsultationDto(consultationRepo.save(c));
    }

    @Transactional(readOnly = true)
    public GameHubProfileDto getGameHubProfile(Long userId) {
        return gameHubRepo.findById(userId)
            .map(this::toGameHubProfileDto)
            .orElse(new GameHubProfileDto(0, 1, 0, 0, null, false, false, 0, 0));
    }

    // ==================== TEACHER DATA-LEVEL AUTHORIZED OPERATIONS ====================

    @Transactional(readOnly = true)
    public List<TeacherOfferingDto> getTeacherOfferings(Long teacherId) {
        return offeringRepo.findDetailedByTeacherId(teacherId).stream()
            .map(co -> new TeacherOfferingDto(
                co.getId(),
                co.getSubject().getId(),
                co.getSubject().getCode(),
                co.getSubject().getName(),
                co.getGroup().getId(),
                co.getGroup().getCode(),
                co.getSemester().getId(),
                co.getSemester().getName()
            )).toList();
    }

    @Transactional(readOnly = true)
    public List<TeacherJournalStudentDto> getTeacherOfferingJournal(Long teacherId, Long offeringId) {
        CourseOffering offering = requireTeacherOffering(teacherId, offeringId);
        List<Enrollment> enrollments = enrollmentRepo.findDetailedByCourseOfferingId(offering.getId());
        if (enrollments.isEmpty()) return List.of();

        List<Long> ids = enrollments.stream().map(Enrollment::getId).toList();
        Map<Long, GradeRecord> gradeMap = gradeRepo.findByEnrollmentIdIn(ids).stream()
            .collect(Collectors.toMap(g -> g.getEnrollment().getId(), g -> g));
        Map<Long, List<AttendanceRecord>> attMap = attendanceRepo.findByEnrollmentIdInOrderByLessonDateDesc(ids).stream()
            .collect(Collectors.groupingBy(a -> a.getEnrollment().getId()));

        return enrollments.stream().map(e -> {
            GradeRecord g = gradeMap.get(e.getId());
            return new TeacherJournalStudentDto(
                e.getId(),
                e.getStudent().getId(),
                e.getStudent().getFullName(),
                g != null ? g.getRk1Score() : BigDecimal.ZERO,
                g != null ? g.getRk2Score() : BigDecimal.ZERO,
                g != null ? g.getExamScore() : null,
                g != null ? g.getFinalScore() : BigDecimal.ZERO,
                g != null ? g.getLetterGrade() : "—",
                summarizeAttendance(attMap.getOrDefault(e.getId(), List.of()))
            );
        }).toList();
    }

    @Transactional
    public TeacherJournalStudentDto updateGrade(Long teacherId, Long enrollmentId, UpdateGradeRequest req) {
        Enrollment enrollment = enrollmentRepo.findDetailedById(enrollmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Запись студента не найдена"));
        if (!enrollment.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете изменять оценки только по своим курсам");
        }
        GradeRecord g = gradeRepo.findByEnrollmentId(enrollmentId)
            .orElseGet(() -> new GradeRecord(enrollment, req.rk1Score(), req.rk2Score(), req.examScore()));
        g.setRk1Score(req.rk1Score());
        g.setRk2Score(req.rk2Score());
        g.setExamScore(req.examScore());
        g.recalculate();
        gradeRepo.save(g);

        List<AttendanceRecord> atts = attendanceRepo.findByEnrollmentIdInOrderByLessonDateDesc(List.of(enrollmentId));
        return new TeacherJournalStudentDto(
            enrollment.getId(),
            enrollment.getStudent().getId(),
            enrollment.getStudent().getFullName(),
            g.getRk1Score(), g.getRk2Score(), g.getExamScore(), g.getFinalScore(), g.getLetterGrade(),
            summarizeAttendance(atts)
        );
    }

    @Transactional
    public AttendanceItemDto markAttendance(Long teacherId, Long enrollmentId, MarkAttendanceRequest req) {
        Enrollment enrollment = enrollmentRepo.findDetailedById(enrollmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Запись студента не найдена"));
        if (!enrollment.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете отмечать посещаемость только по своим курсам");
        }
        User teacher = userRepo.getReferenceById(teacherId);
        AttendanceRecord rec = attendanceRepo.findByEnrollmentIdAndLessonDate(enrollmentId, req.lessonDate())
            .orElseGet(() -> new AttendanceRecord(enrollment, req.lessonDate(), req.status(), teacher));
        rec.setStatus(req.status());
        rec.setMarkedBy(teacher);
        rec = attendanceRepo.save(rec);
        return new AttendanceItemDto(rec.getId(), rec.getLessonDate(), rec.getStatus());
    }

    @Transactional
    public TeacherAssignmentDto createAssignment(Long teacherId, CreateAssignmentRequest req) {
        return createAssignment(teacherId, req, List.of());
    }

    @Transactional
    public TeacherAssignmentDto createAssignment(Long teacherId, CreateAssignmentRequest req, List<MultipartFile> files) {
        CourseOffering co = requireTeacherOffering(teacherId, req.courseOfferingId());
        User targetStudent = null;
        if (req.targetStudentId() != null) {
            boolean enrolled = enrollmentRepo.existsByStudentIdAndCourseOfferingId(req.targetStudentId(), co.getId());
            if (!enrolled) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Выбранный студент не записан на данный курс и группу");
            }
            targetStudent = userRepo.findById(req.targetStudentId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Студент не найден"));
        }

        List<MultipartFile> nonEmptyFiles = files == null ? List.of()
            : files.stream().filter(f -> f != null && !f.isEmpty()).toList();
        if (nonEmptyFiles.size() > 10) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "К заданию можно прикрепить не более 10 файлов");
        }

        Assignment a = assignmentRepo.save(new Assignment(
            co,
            targetStudent,
            req.title().trim(),
            req.description().trim(),
            req.dueAt(),
            req.maxScore(),
            req.allowedFormats().trim()
        ));

        List<AssignmentFile> savedFiles = new ArrayList<>();
        for (MultipartFile mf : nonEmptyFiles) {
            FileStorageService.ValidatedFile vf = fileStorageService.validateAndPrepareFile(mf);
            savedFiles.add(assignmentFileRepo.save(new AssignmentFile(
                a, vf.storedFileId(), vf.safeDisplayName(), vf.detectedMimeType(), vf.sizeBytes(), vf.bytes()
            )));
        }

        return toTeacherAssignmentDto(a, 0L, savedFiles);
    }

    @Transactional
    public TeacherAssignmentDto addFilesToAssignment(Long teacherId, Long assignmentId, List<MultipartFile> files) {
        Assignment a = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));
        if (!a.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете редактировать только свои задания");
        }
        List<MultipartFile> nonEmpty = files == null ? List.of()
            : files.stream().filter(f -> f != null && !f.isEmpty()).toList();
        if (nonEmpty.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Выберите хотя бы один файл");
        }
        List<AssignmentFile> existing = assignmentFileRepo.findByAssignmentIds(List.of(assignmentId));
        if (existing.size() + nonEmpty.size() > 10) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "К одному заданию можно прикрепить максимум 10 файлов");
        }
        for (MultipartFile mf : nonEmpty) {
            FileStorageService.ValidatedFile vf = fileStorageService.validateAndPrepareFile(mf);
            assignmentFileRepo.save(new AssignmentFile(
                a, vf.storedFileId(), vf.safeDisplayName(), vf.detectedMimeType(), vf.sizeBytes(), vf.bytes()
            ));
        }
        List<AssignmentFile> allFiles = assignmentFileRepo.findByAssignmentIds(List.of(assignmentId));
        long subCnt = 0L;
        for (Object[] row : submissionRepo.countDistinctStudentsByAssignmentIds(List.of(assignmentId))) {
            subCnt = (Long) row[1];
        }
        return toTeacherAssignmentDto(a, subCnt, allFiles);
    }

    @Transactional(readOnly = true)
    public List<TeacherAssignmentDto> getTeacherAssignments(Long teacherId, Long offeringId, String scope) {
        if (offeringId != null) {
            requireTeacherOffering(teacherId, offeringId);
        }
        List<Assignment> list = assignmentRepo.findForTeacher(teacherId, offeringId);
        if (list.isEmpty()) return List.of();

        List<Long> ids = list.stream().map(Assignment::getId).toList();
        Map<Long, Long> counts = new HashMap<>();
        for (Object[] row : submissionRepo.countDistinctStudentsByAssignmentIds(ids)) {
            counts.put((Long) row[0], (Long) row[1]);
        }
        Map<Long, List<AssignmentFile>> filesMap = assignmentFileRepo.findByAssignmentIds(ids).stream()
            .collect(Collectors.groupingBy(af -> af.getAssignment().getId()));

        return list.stream()
            .filter(a -> {
                if ("PERSONAL".equalsIgnoreCase(scope)) return a.getTargetStudent() != null;
                if ("GROUP".equalsIgnoreCase(scope)) return a.getTargetStudent() == null;
                return true;
            })
            .map(a -> toTeacherAssignmentDto(a, counts.getOrDefault(a.getId(), 0L), filesMap.getOrDefault(a.getId(), List.of())))
            .toList();
    }

    @Transactional
    public void deleteAssignment(Long teacherId, Long assignmentId) {
        Assignment a = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));
        if (!a.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете удалять только свои задания");
        }
        assignmentFileRepo.deleteByAssignmentId(assignmentId);
        submissionFileRepo.deleteByAssignmentId(assignmentId);
        extensionRepo.deleteByAssignmentId(assignmentId);
        submissionRepo.deleteByAssignmentId(assignmentId);
        assignmentRepo.delete(a);
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> getTeacherSubmissions(Long teacherId, Long offeringId, SubmissionStatus status) {
        if (offeringId != null) {
            requireTeacherOffering(teacherId, offeringId);
        }
        List<Submission> subs = new ArrayList<>(submissionRepo.findForTeacher(teacherId, offeringId, status));
        if (subs.isEmpty()) return List.of();
        subs.sort((a, b) -> {
            boolean aPrio = a.isPriorityReview() && a.getStatus() == SubmissionStatus.SUBMITTED;
            boolean bPrio = b.isPriorityReview() && b.getStatus() == SubmissionStatus.SUBMITTED;
            if (aPrio != bPrio) return Boolean.compare(bPrio, aPrio);
            return b.getSubmittedAt().compareTo(a.getSubmittedAt());
        });
        List<Long> subIds = subs.stream().map(Submission::getId).toList();
        Map<Long, List<SubmissionFile>> filesMap = submissionFileRepo.findBySubmissionIds(subIds).stream()
            .collect(Collectors.groupingBy(sf -> sf.getSubmission().getId()));

        return subs.stream()
            .map(s -> toSubmissionDto(s, filesMap.getOrDefault(s.getId(), List.of())))
            .toList();
    }

    @Transactional
    public SubmissionDto gradeSubmission(Long teacherId, Long submissionId, GradeSubmissionRequest req) {
        Submission sub = submissionRepo.findDetailedById(submissionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Сдача не найдена"));
        if (!sub.getAssignment().getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете проверять работы только по своим курсам");
        }
        if (req.score() > sub.getAssignment().getMaxScore()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Оценка превышает максимальный балл задания");
        }
        boolean wasAlreadyGraded = sub.getStatus() == SubmissionStatus.GRADED;
        sub.setScore(req.score());
        sub.setTeacherComment(req.teacherComment());
        sub.setStatus(req.status());
        sub.setGradedAt(Instant.now());
        sub.setGradedBy(userRepo.getReferenceById(teacherId));
        sub = submissionRepo.save(sub);

        if (!wasAlreadyGraded && req.status() == SubmissionStatus.GRADED) {
            gameHubRepo.findById(sub.getStudent().getId()).ifPresent(gh -> {
                gh.addReward(30, 10);
                gameHubRepo.save(gh);
            });
        }
        List<SubmissionFile> subFiles = submissionFileRepo.findBySubmissionIds(List.of(submissionId));
        return toSubmissionDto(sub, subFiles);
    }

    @Transactional(readOnly = true)
    public List<ExtensionRequestDto> getTeacherExtensions(Long teacherId) {
        return extensionRepo.findForTeacher(teacherId).stream().map(this::toExtensionDto).toList();
    }

    @Transactional
    public ExtensionRequestDto resolveExtension(Long teacherId, Long requestId, String status) {
        ExtensionRequest er = extensionRepo.findDetailedById(requestId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Заявка не найдена"));
        if (!er.getAssignment().getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к этой заявке");
        }
        String norm = status.trim().toUpperCase(Locale.ROOT);
        if (!Set.of("APPROVED", "REJECTED").contains(norm)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Недопустимый статус решения");
        }
        er.setStatus(norm);
        if ("APPROVED".equals(norm) && er.getAssignment().getTargetStudent() != null) {
            Assignment a = er.getAssignment();
            a.setDueAt(a.getDueAt().plus(24, ChronoUnit.HOURS));
            assignmentRepo.save(a);
        }
        return toExtensionDto(extensionRepo.save(er));
    }

    @Transactional
    public AnnouncementDto createAnnouncement(Long teacherId, CreateAnnouncementRequest req) {
        CourseOffering co = req.courseOfferingId() != null ? requireTeacherOffering(teacherId, req.courseOfferingId()) : null;
        User author = userRepo.findById(teacherId).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Автор не найден"));
        Announcement a = announcementRepo.save(new Announcement(co, author, req.title().trim(), req.body().trim()));
        return new AnnouncementDto(
            a.getId(),
            co != null ? co.getId() : null,
            co != null ? co.getSubject().getName() : "Общее",
            author.getFullName(),
            a.getTitle(),
            a.getBody(),
            a.getCreatedAt()
        );
    }

    @Transactional
    public GameHubProfileDto rewardStudentByTeacher(Long teacherId, Long enrollmentId, int xpAdd, int crownsAdd) {
        Enrollment enrollment = enrollmentRepo.findDetailedById(enrollmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Запись студента не найдена"));
        if (!enrollment.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете награждать только студентов своих курсов");
        }
        User student = enrollment.getStudent();
        GameHubProfile profile = gameHubRepo.findById(student.getId())
            .orElseGet(() -> new GameHubProfile(student, 0, 1, 100, 1));
        profile.addReward(Math.max(0, Math.min(500, xpAdd)), Math.max(0, Math.min(200, crownsAdd)));
        gameHubRepo.save(profile);
        return toGameHubProfileDto(profile);
    }

    // ==================== V7 DAILY TOOL ENDPOINTS ====================

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest req) {
        User u = userRepo.findById(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
        if (!passwordEncoder.matches(req.currentPassword(), u.getPasswordHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Неверный текущий пароль");
        }
        u.setPasswordHash(passwordEncoder.encode(req.newPassword()));
        userRepo.save(u);
    }

    @Transactional(readOnly = true)
    public List<TeacherDirectoryDto> getTeachersDirectory() {
        List<User> teachers = userRepo.findByRoleAndActiveTrueOrderByFullNameAsc(Role.TEACHER);
        List<CourseOffering> offerings = offeringRepo.findAllCurrentDetailed();
        Map<Long, List<CourseOffering>> byTeacher = offerings.stream()
            .collect(Collectors.groupingBy(co -> co.getTeacher().getId()));
        return teachers.stream().map(t -> {
            List<CourseOffering> list = byTeacher.getOrDefault(t.getId(), List.of());
            List<String> subjects = list.stream().map(co -> co.getSubject().getName()).distinct().toList();
            List<String> groups = list.stream().map(co -> co.getGroup().getCode()).distinct().toList();
            return new TeacherDirectoryDto(t.getId(), t.getFullName(), t.getEmail(), subjects, groups);
        }).toList();
    }

    @Transactional
    public TeacherAssignmentDto updateAssignment(Long teacherId, Long assignmentId, UpdateAssignmentRequest req) {
        Assignment a = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));
        if (!a.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете редактировать только свои задания");
        }
        a.setTitle(req.title().trim());
        a.setDescription(req.description().trim());
        a.setDueAt(req.dueAt());
        a.setMaxScore(req.maxScore());
        a.setAllowedFormats(req.allowedFormats().trim());
        a.setUpdatedAt(Instant.now());
        assignmentRepo.save(a);

        List<AssignmentFile> files = assignmentFileRepo.findByAssignmentIds(List.of(assignmentId));
        long subCnt = 0L;
        for (Object[] row : submissionRepo.countDistinctStudentsByAssignmentIds(List.of(assignmentId))) {
            subCnt = (Long) row[1];
        }
        return toTeacherAssignmentDto(a, subCnt, files);
    }

    @Transactional(readOnly = true)
    public List<AssignmentStudentStatusDto> getAssignmentStudentStatuses(Long teacherId, Long assignmentId) {
        Assignment a = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));
        if (!a.getCourseOffering().getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к ведомости этого задания");
        }
        CourseOffering co = a.getCourseOffering();
        List<Enrollment> enrollments = enrollmentRepo.findDetailedByCourseOfferingId(co.getId());
        if (a.getTargetStudent() != null) {
            Long tid = a.getTargetStudent().getId();
            enrollments = enrollments.stream().filter(e -> e.getStudent().getId().equals(tid)).toList();
        }
        List<Submission> subs = submissionRepo.findDetailedByAssignmentId(assignmentId);
        Map<Long, Submission> latestByStudent = new HashMap<>();
        for (Submission s : subs) {
            latestByStudent.putIfAbsent(s.getStudent().getId(), s);
        }
        List<Long> latestIds = latestByStudent.values().stream().map(Submission::getId).toList();
        Map<Long, Long> fileCounts = latestIds.isEmpty() ? Map.of() :
            submissionFileRepo.findBySubmissionIds(latestIds).stream()
                .collect(Collectors.groupingBy(sf -> sf.getSubmission().getId(), Collectors.counting()));

        Instant now = Instant.now();
        String groupCode = co.getGroup().getCode();
        return enrollments.stream().map(e -> {
            User stu = e.getStudent();
            Submission sub = latestByStudent.get(stu.getId());
            if (sub == null) {
                String st = a.getDueAt().isBefore(now) ? "OVERDUE" : "NOT_SUBMITTED";
                return new AssignmentStudentStatusDto(stu.getId(), stu.getFullName(), groupCode, st, null, null, null, 0, null);
            }
            int filesCnt = fileCounts.getOrDefault(sub.getId(), sub.getStoredFileId() != null ? 1L : 0L).intValue();
            return new AssignmentStudentStatusDto(
                stu.getId(), stu.getFullName(), groupCode, sub.getStatus().name(),
                sub.getId(), sub.getAttemptNumber(), sub.getScore(), filesCnt, sub.getSubmittedAt()
            );
        }).toList();
    }

    @Transactional
    public AttendanceSessionDto startAttendanceSession(Long teacherId, Long offeringId, int durationMinutes) {
        CourseOffering co = requireTeacherOffering(teacherId, offeringId);
        int safeMins = Math.max(5, Math.min(60, durationMinutes));
        User teacher = userRepo.getReferenceById(teacherId);
        String pin = String.valueOf(1000 + PIN_RANDOM.nextInt(9000));
        Instant expiresAt = Instant.now().plus(safeMins, ChronoUnit.MINUTES);
        AttendanceSession session = attendanceSessionRepo.save(new AttendanceSession(co, teacher, pin, expiresAt));
        return toAttendanceSessionDto(session);
    }

    @Transactional(readOnly = true)
    public Optional<AttendanceSessionDto> getActiveAttendanceSession(Long teacherId, Long offeringId) {
        requireTeacherOffering(teacherId, offeringId);
        List<AttendanceSession> active = attendanceSessionRepo.findActiveByOfferingId(offeringId, Instant.now());
        if (active.isEmpty()) return Optional.empty();
        return Optional.of(toAttendanceSessionDto(active.get(0)));
    }

    @Transactional
    public AttendancePinCheckInResponse checkInAttendanceByPin(Long studentId, String rawPin) {
        String cleanPin = rawPin == null ? "" : rawPin.trim();
        List<AttendanceSession> matches = attendanceSessionRepo.findActiveByPin(cleanPin, Instant.now());
        if (matches.isEmpty()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Код посещаемости не найден или срок его действия истёк");
        }

        List<Enrollment> studentEnrollments = enrollmentRepo.findDetailedByStudentIdAndSemester(studentId, null);
        AttendanceSession matchedSession = null;
        Enrollment matchedEnrollment = null;
        for (AttendanceSession candidate : matches) {
            Long coId = candidate.getCourseOffering().getId();
            for (Enrollment enr : studentEnrollments) {
                if (enr.getCourseOffering().getId().equals(coId)) {
                    matchedSession = candidate;
                    matchedEnrollment = enr;
                    break;
                }
            }
            if (matchedSession != null) break;
        }
        if (matchedSession == null || matchedEnrollment == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Этот PIN-код открыт для другой группы или дисциплины");
        }

        CourseOffering co = matchedSession.getCourseOffering();
        LocalDate today = LocalDate.now();
        Optional<AttendanceRecord> existingOpt = attendanceRepo.findByEnrollmentIdAndLessonDate(matchedEnrollment.getId(), today);
        if (existingOpt.isPresent() && existingOpt.get().getStatus() == AttendanceStatus.PRESENT) {
            return new AttendancePinCheckInResponse(
                co.getSubject().getName(), co.getGroup().getCode(), true, 0,
                "Вы уже отметились на сегодняшней паре (" + co.getSubject().getName() + ")"
            );
        }

        AttendanceRecord rec = existingOpt.isPresent()
            ? existingOpt.get()
            : new AttendanceRecord(matchedEnrollment, today, AttendanceStatus.PRESENT, matchedSession.getTeacher());
        rec.setStatus(AttendanceStatus.PRESENT);
        rec.setMarkedBy(matchedSession.getTeacher());
        attendanceRepo.save(rec);

        User student = userRepo.getReferenceById(studentId);
        GameHubProfile profile = gameHubRepo.findById(studentId)
            .orElseGet(() -> new GameHubProfile(student, 0, 1, 100, 1));
        profile.addReward(20, 5);
        gameHubRepo.save(profile);

        return new AttendancePinCheckInResponse(
            co.getSubject().getName(), co.getGroup().getCode(), false, 20,
            "Посещаемость отмечена: " + co.getSubject().getName() + " (+20 XP, +5 крон)"
        );
    }

    @Transactional
    public StudentAlertDto sendStudentAlert(Long teacherId, CreateAlertRequest req) {
        User teacher = userRepo.findById(teacherId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Преподаватель не найден"));
        User student = userRepo.findById(req.studentId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Студент не найден"));
        if (student.getRole() != Role.STUDENT) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Уведомление можно отправить только студенту");
        }
        boolean teachesStudent = offeringRepo.findDetailedByTeacherId(teacherId).stream()
            .anyMatch(co -> enrollmentRepo.existsByStudentIdAndCourseOfferingId(student.getId(), co.getId()));
        if (!teachesStudent) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Студент не обучается на ваших курсах");
        }
        StudentAlert saved = studentAlertRepo.save(new StudentAlert(student, teacher, req.title().trim(), req.body().trim()));
        return new StudentAlertDto(saved.getId(), teacher.getFullName(), saved.getTitle(), saved.getBody(), saved.isRead(), saved.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public List<StudentAlertDto> getStudentAlerts(Long studentId) {
        return studentAlertRepo.findDetailedByRecipientId(studentId).stream()
            .map(a -> new StudentAlertDto(a.getId(), a.getSender().getFullName(), a.getTitle(), a.getBody(), a.isRead(), a.getCreatedAt()))
            .toList();
    }

    @Transactional
    public int markAllAlertsRead(Long studentId) {
        return studentAlertRepo.markAllReadByRecipientId(studentId);
    }

    @Transactional(readOnly = true)
    public List<CourseMaterialDto> getVisibleMaterials(Long userId, Role role, Long offeringId) {
        List<Long> visibleOfferingIds = new ArrayList<>();
        if (role == Role.TEACHER) {
            offeringRepo.findDetailedByTeacherId(userId).forEach(co -> visibleOfferingIds.add(co.getId()));
        } else {
            enrollmentRepo.findDetailedByStudentIdAndSemester(userId, null).forEach(e -> visibleOfferingIds.add(e.getCourseOffering().getId()));
        }
        if (visibleOfferingIds.isEmpty()) visibleOfferingIds.add(-1L);

        return courseMaterialRepo.findVisibleForUser(visibleOfferingIds, userId).stream()
            .filter(m -> offeringId == null || (m.getCourseOffering() != null && offeringId.equals(m.getCourseOffering().getId())))
            .map(m -> toCourseMaterialDto(m, userId, role))
            .toList();
    }

    @Transactional
    public CourseMaterialDto createCourseMaterial(Long teacherId, Long offeringId, Long subjectId,
                                                  String title, String description, MultipartFile file) {
        if (title == null || title.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Укажите название учебного материала");
        }
        FileStorageService.ValidatedFile vf = fileStorageService.validateAndPrepareFile(file);
        CourseOffering co = offeringId != null ? requireTeacherOffering(teacherId, offeringId) : null;
        Subject subj = co != null ? co.getSubject()
            : (subjectId != null ? subjectRepo.findById(subjectId).orElse(null) : null);
        User author = userRepo.findById(teacherId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Преподаватель не найден"));
        String cleanDesc = (description == null || description.isBlank())
            ? "Учебный материал по курсу"
            : description.trim();

        CourseMaterial saved = courseMaterialRepo.save(new CourseMaterial(
            co, subj, author, title.trim(), cleanDesc,
            vf.safeDisplayName(), vf.detectedMimeType(), vf.sizeBytes(), vf.bytes()
        ));
        return toCourseMaterialDto(saved, teacherId, Role.TEACHER);
    }

    @Transactional
    public void deleteCourseMaterial(Long teacherId, Long materialId) {
        CourseMaterial m = courseMaterialRepo.findDetailedById(materialId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Материал не найден"));
        if (!m.getAuthor().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы можете удалять только загруженные вами материалы");
        }
        courseMaterialRepo.delete(m);
    }

    @Transactional(readOnly = true)
    public AuthorizedFileDownload downloadMaterialFile(Long requesterId, Role role, Long materialId) {
        CourseMaterial m = courseMaterialRepo.findDetailedById(materialId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Материал не найден"));
        if (m.getCourseOffering() != null && role != Role.ADMIN) {
            boolean isAuthor = m.getAuthor().getId().equals(requesterId);
            boolean isTeacher = m.getCourseOffering().getTeacher().getId().equals(requesterId);
            boolean enrolled = enrollmentRepo.existsByStudentIdAndCourseOfferingId(requesterId, m.getCourseOffering().getId());
            if (!isAuthor && !isTeacher && !enrolled) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к материалу другого курса");
            }
        }
        return new AuthorizedFileDownload(new ByteArrayResource(m.getFileContent()), m.getOriginalFileName(), m.getDetectedMimeType());
    }

    private AttendanceSessionDto toAttendanceSessionDto(AttendanceSession s) {
        CourseOffering co = s.getCourseOffering();
        List<AttendanceCheckinStudentDto> students = attendanceRepo.findDetailedByOfferingAndDate(co.getId(), LocalDate.now()).stream()
            .filter(ar -> ar.getStatus() == AttendanceStatus.PRESENT || ar.getStatus() == AttendanceStatus.LATE)
            .map(ar -> new AttendanceCheckinStudentDto(
                ar.getEnrollment().getStudent().getId(),
                ar.getEnrollment().getStudent().getFullName(),
                ar.getStatus().name()
            ))
            .toList();
        return new AttendanceSessionDto(
            s.getId(), co.getId(), co.getSubject().getCode(), co.getSubject().getName(),
            co.getGroup().getCode(), s.getPinCode(), s.getExpiresAt(), students
        );
    }

    private CourseMaterialDto toCourseMaterialDto(CourseMaterial m, Long userId, Role role) {
        CourseOffering co = m.getCourseOffering();
        Subject subj = m.getSubject() != null ? m.getSubject() : (co != null ? co.getSubject() : null);
        return new CourseMaterialDto(
            m.getId(),
            co != null ? co.getId() : null,
            subj != null ? subj.getId() : null,
            subj != null ? subj.getCode() : "GEN",
            subj != null ? subj.getName() : "Общий фонд материалов",
            co != null ? co.getGroup().getCode() : "Все группы",
            m.getAuthor().getFullName(),
            m.getTitle(),
            m.getDescription(),
            m.getOriginalFileName(),
            m.getDetectedMimeType(),
            m.getFileSizeBytes(),
            "/api/materials/" + m.getId() + "/file",
            m.getCreatedAt(),
            m.getAuthor().getId().equals(userId) || role == Role.ADMIN
        );
    }

    private GameHubProfileDto toGameHubProfileDto(GameHubProfile g) {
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

    // ==================== HELPERS ====================

    private CourseOffering requireTeacherOffering(Long teacherId, Long offeringId) {
        CourseOffering co = offeringRepo.findDetailedById(offeringId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Учебный курс не найден"));
        if (!co.getTeacher().getId().equals(teacherId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Курс не назначен данному преподавателю");
        }
        return co;
    }

    private Long resolveSemesterId(Long semesterId) {
        if (semesterId != null) return semesterId;
        return semesterRepo.findFirstByCurrentTrue().map(Semester::getId).orElse(null);
    }

    private List<WeekType> resolveWeekTypes(Integer week) {
        if (week == null) return List.of(WeekType.ALL, WeekType.ODD, WeekType.EVEN);
        return (week % 2 == 0) ? List.of(WeekType.ALL, WeekType.EVEN) : List.of(WeekType.ALL, WeekType.ODD);
    }

    private AttendanceSummaryDto summarizeAttendance(List<AttendanceRecord> list) {
        int present = 0, late = 0, absent = 0, excused = 0;
        for (AttendanceRecord r : list) {
            switch (r.getStatus()) {
                case PRESENT -> present++;
                case LATE -> late++;
                case ABSENT -> absent++;
                case EXCUSED -> excused++;
            }
        }
        int total = list.size();
        int pct = total == 0 ? 100 : (int) Math.round(((present + late + excused) * 100.0) / total);
        return new AttendanceSummaryDto(total, present, late, absent, excused, pct);
    }

    private ScheduleEntryDto toScheduleDto(ScheduleEntry se) {
        CourseOffering co = se.getCourseOffering();
        return new ScheduleEntryDto(
            se.getId(),
            co.getId(),
            co.getSubject().getId(),
            co.getSubject().getCode(),
            co.getSubject().getName(),
            co.getGroup().getCode(),
            co.getTeacher().getFullName(),
            se.getDayOfWeek(),
            se.getWeekType(),
            se.getStartTime(),
            se.getEndTime(),
            se.getRoom(),
            se.getLessonType()
        );
    }

    private List<AttachmentFileDto> toAssignmentFilesDto(Long assignmentId, List<AssignmentFile> list) {
        if (list == null || list.isEmpty()) return List.of();
        return list.stream()
            .map(af -> new AttachmentFileDto(
                af.getId(),
                af.getOriginalFileName(),
                af.getDetectedMimeType(),
                af.getFileSizeBytes(),
                "/api/assignments/" + assignmentId + "/files/" + af.getId()
            ))
            .toList();
    }

    private SubmissionDto toSubmissionDto(Submission s, List<SubmissionFile> subFiles) {
        Assignment a = s.getAssignment();
        CourseOffering co = a.getCourseOffering();

        List<AttachmentFileDto> fileDtos;
        if (subFiles != null && !subFiles.isEmpty()) {
            fileDtos = subFiles.stream()
                .map(sf -> new AttachmentFileDto(
                    sf.getId(),
                    sf.getOriginalFileName(),
                    sf.getDetectedMimeType(),
                    sf.getFileSizeBytes(),
                    "/api/submissions/" + s.getId() + "/files/" + sf.getId()
                ))
                .toList();
        } else if (s.getStoredFileId() != null) {
            fileDtos = List.of(new AttachmentFileDto(
                0L,
                s.getOriginalFileName() != null ? s.getOriginalFileName() : "submission.bin",
                s.getDetectedMimeType() != null ? s.getDetectedMimeType() : "application/octet-stream",
                s.getFileSizeBytes() != null ? s.getFileSizeBytes() : 0L,
                "/api/submissions/" + s.getId() + "/file"
            ));
        } else {
            fileDtos = List.of();
        }

        boolean hasAnyFile = !fileDtos.isEmpty();
        String firstFileName = hasAnyFile ? fileDtos.get(0).fileName() : s.getOriginalFileName();
        String firstMime = hasAnyFile ? fileDtos.get(0).mimeType() : s.getDetectedMimeType();
        Long firstSize = hasAnyFile ? Long.valueOf(fileDtos.get(0).sizeBytes()) : s.getFileSizeBytes();

        return new SubmissionDto(
            s.getId(),
            a.getId(),
            a.getTitle(),
            co.getSubject().getName(),
            co.getGroup().getCode(),
            s.getStudent().getId(),
            s.getStudent().getFullName(),
            s.getAttemptNumber(),
            s.getStatus(),
            s.getSubmittedAt(),
            s.getStudentNote(),
            firstFileName,
            firstMime,
            firstSize,
            hasAnyFile,
            fileDtos,
            s.getScore(),
            s.getTeacherComment(),
            s.getGradedAt(),
            s.isPriorityReview()
        );
    }

    private TeacherAssignmentDto toTeacherAssignmentDto(Assignment a, long submittedCount, List<AssignmentFile> files) {
        CourseOffering co = a.getCourseOffering();
        User ts = a.getTargetStudent();
        return new TeacherAssignmentDto(
            a.getId(),
            co.getId(),
            co.getSubject().getCode(),
            co.getSubject().getName(),
            co.getGroup().getCode(),
            ts != null,
            ts != null ? ts.getId() : null,
            ts != null ? ts.getFullName() : null,
            a.getTitle(),
            a.getDescription(),
            a.getDueAt(),
            a.getMaxScore(),
            a.getAllowedFormats(),
            toAssignmentFilesDto(a.getId(), files),
            submittedCount,
            a.getCreatedAt()
        );
    }

    private ExtensionRequestDto toExtensionDto(ExtensionRequest er) {
        Assignment a = er.getAssignment();
        CourseOffering co = a.getCourseOffering();
        return new ExtensionRequestDto(
            er.getId(),
            a.getId(),
            a.getTitle(),
            co.getSubject().getName(),
            co.getGroup().getCode(),
            er.getStudent().getId(),
            er.getStudent().getFullName(),
            er.getReason(),
            er.getStatus(),
            er.getCreatedAt()
        );
    }

    private ConsultationDto toConsultationDto(Consultation c) {
        return new ConsultationDto(
            c.getId(),
            c.getStudent().getId(),
            c.getStudent().getFullName(),
            c.getTeacher().getId(),
            c.getTeacher().getFullName(),
            c.getSlotLabel(),
            c.getQuestion(),
            c.getStatus(),
            c.getCreatedAt()
        );
    }
}
