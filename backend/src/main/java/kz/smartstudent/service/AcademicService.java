package kz.smartstudent.service;

import kz.smartstudent.domain.*;
import kz.smartstudent.repository.*;
import kz.smartstudent.web.dto.AcademicDtos.*;
import kz.smartstudent.web.dto.AuthDtos.UserInfoDto;
import kz.smartstudent.web.error.ApiException;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AcademicService {
    private final UserRepository userRepo;
    private final StudentProfileRepository studentProfileRepo;
    private final SemesterRepository semesterRepo;
    private final CourseOfferingRepository offeringRepo;
    private final EnrollmentRepository enrollmentRepo;
    private final IndividualStudyPlanRepository iupRepo;
    private final ScheduleEntryRepository scheduleRepo;
    private final AssignmentRepository assignmentRepo;
    private final SubmissionRepository submissionRepo;
    private final GradeRecordRepository gradeRepo;
    private final AttendanceRecordRepository attendanceRepo;
    private final AnnouncementRepository announcementRepo;
    private final ConsultationRepository consultationRepo;
    private final GameHubProfileRepository gameHubRepo;
    private final FileStorageService fileStorageService;

    public AcademicService(UserRepository userRepo,
                           StudentProfileRepository studentProfileRepo,
                           SemesterRepository semesterRepo,
                           CourseOfferingRepository offeringRepo,
                           EnrollmentRepository enrollmentRepo,
                           IndividualStudyPlanRepository iupRepo,
                           ScheduleEntryRepository scheduleRepo,
                           AssignmentRepository assignmentRepo,
                           SubmissionRepository submissionRepo,
                           GradeRecordRepository gradeRepo,
                           AttendanceRecordRepository attendanceRepo,
                           AnnouncementRepository announcementRepo,
                           ConsultationRepository consultationRepo,
                           GameHubProfileRepository gameHubRepo,
                           FileStorageService fileStorageService) {
        this.userRepo = userRepo;
        this.studentProfileRepo = studentProfileRepo;
        this.semesterRepo = semesterRepo;
        this.offeringRepo = offeringRepo;
        this.enrollmentRepo = enrollmentRepo;
        this.iupRepo = iupRepo;
        this.scheduleRepo = scheduleRepo;
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.gradeRepo = gradeRepo;
        this.attendanceRepo = attendanceRepo;
        this.announcementRepo = announcementRepo;
        this.consultationRepo = consultationRepo;
        this.gameHubRepo = gameHubRepo;
        this.fileStorageService = fileStorageService;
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
        List<Assignment> assignments = assignmentRepo.findForStudent(studentId, subjectId, semesterId);
        if (assignments.isEmpty()) return List.of();

        List<Long> assignmentIds = assignments.stream().map(Assignment::getId).toList();
        Map<Long, Submission> latestSubByAssignment = new HashMap<>();
        for (Submission s : submissionRepo.findByStudentIdAndAssignmentIds(studentId, assignmentIds)) {
            latestSubByAssignment.putIfAbsent(s.getAssignment().getId(), s);
        }

        Instant now = Instant.now();
        List<StudentAssignmentDto> result = new ArrayList<>();
        for (Assignment a : assignments) {
            Submission latest = latestSubByAssignment.get(a.getId());
            String myStatus;
            if (latest == null) {
                myStatus = a.getDueAt().isBefore(now) ? "OVERDUE" : "NOT_SUBMITTED";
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
                a.getTitle(),
                a.getDescription(),
                a.getDueAt(),
                a.getMaxScore(),
                a.getAllowedFormats(),
                myStatus,
                latest != null ? toSubmissionDto(latest) : null
            ));
        }
        return result;
    }

    /**
     * Creates a new per-student Submission attempt with optional real multipart file.
     * NEVER mutates Assignment so other students in the same group remain unaffected.
     */
    @Transactional
    public SubmissionDto submitAssignment(Long studentId, Long assignmentId, MultipartFile file, String note) {
        Assignment assignment = assignmentRepo.findDetailedById(assignmentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Задание не найдено"));

        boolean enrolled = enrollmentRepo.existsByStudentIdAndCourseOfferingId(studentId, assignment.getCourseOffering().getId());
        if (!enrolled) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Вы не записаны на курс этого задания");
        }

        boolean hasFile = file != null && !file.isEmpty();
        boolean hasNote = note != null && !note.isBlank();
        if (!hasFile && !hasNote) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Прикрепите файл или добавьте комментарий к решению");
        }

        User student = userRepo.findById(studentId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));

        FileStorageService.StoredFileInfo stored = null;
        if (hasFile) {
            stored = fileStorageService.storeSubmissionFile(file);
        }

        int nextAttempt = submissionRepo.findMaxAttemptNumber(assignmentId, studentId) + 1;
        String cleanNote = hasNote ? (note.trim().length() > 1000 ? note.trim().substring(0, 1000) : note.trim()) : null;

        Submission submission = new Submission(
            assignment,
            student,
            nextAttempt,
            cleanNote,
            stored != null ? stored.storedFileId() : null,
            stored != null ? stored.safeDisplayName() : null,
            stored != null ? stored.detectedMimeType() : null,
            stored != null ? stored.sizeBytes() : null
        );
        submission = submissionRepo.save(submission);

        if (nextAttempt == 1) {
            gameHubRepo.findById(studentId).ifPresent(gh -> {
                gh.addReward(40, 5);
                gameHubRepo.save(gh);
            });
        }

        return toSubmissionDto(submission);
    }

    public record AuthorizedFileDownload(Resource resource, String safeFileName, String mimeType) {}

    @Transactional(readOnly = true)
    public AuthorizedFileDownload downloadSubmissionFile(Long requesterId, Role requesterRole, Long submissionId) {
        Submission sub = submissionRepo.findDetailedById(submissionId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Сдача не найдена"));

        boolean isOwner = sub.getStudent().getId().equals(requesterId);
        boolean isAssignedTeacher = sub.getAssignment().getCourseOffering().getTeacher().getId().equals(requesterId);
        if (!isOwner && !isAssignedTeacher && requesterRole != Role.ADMIN) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Нет доступа к файлу этой сдачи");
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

        List<StudentAssignmentDto> assignments = getStudentAssignments(studentId, null, currentSem != null ? currentSem.getId() : null, null);
        int pendingCount = (int) assignments.stream()
            .filter(a -> "NOT_SUBMITTED".equals(a.myStatus()) || "OVERDUE".equals(a.myStatus()))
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

    @Transactional(readOnly = true)
    public GameHubProfileDto getGameHubProfile(Long userId) {
        return gameHubRepo.findById(userId)
            .map(g -> new GameHubProfileDto(g.getXp(), g.getLevel(), g.getCrowns(), g.getStreakDays()))
            .orElse(new GameHubProfileDto(0, 1, 0, 0));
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
    public StudentAssignmentDto createAssignment(Long teacherId, CreateAssignmentRequest req) {
        CourseOffering co = requireTeacherOffering(teacherId, req.courseOfferingId());
        Assignment a = assignmentRepo.save(new Assignment(
            co, req.title().trim(), req.description().trim(), req.dueAt(), req.maxScore(), req.allowedFormats().trim()
        ));
        return new StudentAssignmentDto(
            a.getId(), co.getId(), co.getSubject().getId(), co.getSubject().getCode(), co.getSubject().getName(),
            co.getGroup().getCode(), co.getSemester().getId(), co.getSemester().getName(), co.getTeacher().getFullName(),
            a.getTitle(), a.getDescription(), a.getDueAt(), a.getMaxScore(), a.getAllowedFormats(), "NOT_SUBMITTED", null
        );
    }

    @Transactional(readOnly = true)
    public List<SubmissionDto> getTeacherSubmissions(Long teacherId, Long offeringId, SubmissionStatus status) {
        if (offeringId != null) {
            requireTeacherOffering(teacherId, offeringId);
        }
        return submissionRepo.findForTeacher(teacherId, offeringId, status).stream()
            .map(this::toSubmissionDto)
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
        return toSubmissionDto(sub);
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
        return new GameHubProfileDto(profile.getXp(), profile.getLevel(), profile.getCrowns(), profile.getStreakDays());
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

    private SubmissionDto toSubmissionDto(Submission s) {
        return new SubmissionDto(
            s.getId(),
            s.getAssignment().getId(),
            s.getStudent().getId(),
            s.getStudent().getFullName(),
            s.getAttemptNumber(),
            s.getStatus(),
            s.getSubmittedAt(),
            s.getStudentNote(),
            s.getOriginalFileName(),
            s.getDetectedMimeType(),
            s.getFileSizeBytes(),
            s.getStoredFileId() != null,
            s.getScore(),
            s.getTeacherComment(),
            s.getGradedAt()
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
