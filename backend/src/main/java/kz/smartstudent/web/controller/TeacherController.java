package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.domain.SubmissionStatus;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.service.AcademicService;
import kz.smartstudent.service.GameHubArenaService;
import kz.smartstudent.service.GameHubService;
import kz.smartstudent.web.dto.AcademicDtos.*;
import kz.smartstudent.web.dto.GameHubDtos.*;
import kz.smartstudent.web.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
public class TeacherController {
    private final AcademicService academicService;
    private final GameHubService gameHubService;
    private final GameHubArenaService arenaService;

    public TeacherController(AcademicService academicService,
                             GameHubService gameHubService,
                             GameHubArenaService arenaService) {
        this.academicService = academicService;
        this.gameHubService = gameHubService;
        this.arenaService = arenaService;
    }

    @GetMapping("/offerings")
    public List<TeacherOfferingDto> offerings(@AuthenticationPrincipal AppUserDetails teacher) {
        return academicService.getTeacherOfferings(teacher.getId());
    }

    @GetMapping("/offerings/{offeringId}/journal")
    public List<TeacherJournalStudentDto> offeringJournal(@AuthenticationPrincipal AppUserDetails teacher,
                                                          @PathVariable Long offeringId) {
        return academicService.getTeacherOfferingJournal(teacher.getId(), offeringId);
    }

    @PutMapping("/enrollments/{enrollmentId}/grade")
    public TeacherJournalStudentDto updateGrade(@AuthenticationPrincipal AppUserDetails teacher,
                                                @PathVariable Long enrollmentId,
                                                @Valid @RequestBody UpdateGradeRequest request) {
        return academicService.updateGrade(teacher.getId(), enrollmentId, request);
    }

    @PutMapping("/enrollments/{enrollmentId}/attendance")
    public AttendanceItemDto markAttendance(@AuthenticationPrincipal AppUserDetails teacher,
                                            @PathVariable Long enrollmentId,
                                            @Valid @RequestBody MarkAttendanceRequest request) {
        return academicService.markAttendance(teacher.getId(), enrollmentId, request);
    }

    @PostMapping("/enrollments/{enrollmentId}/reward")
    public GameHubProfileDto rewardStudent(@AuthenticationPrincipal AppUserDetails teacher,
                                           @PathVariable Long enrollmentId,
                                           @Valid @RequestBody SyncRewardRequest request) {
        return academicService.rewardStudentByTeacher(teacher.getId(), enrollmentId, request.xpAdd(), Math.max(0, request.crownsDelta()));
    }

    @GetMapping("/assignments")
    public List<TeacherAssignmentDto> assignments(@AuthenticationPrincipal AppUserDetails teacher,
                                                  @RequestParam(required = false) Long offeringId,
                                                  @RequestParam(required = false) String scope) {
        return academicService.getTeacherAssignments(teacher.getId(), offeringId, scope);
    }

    @PostMapping(value = "/assignments", consumes = MediaType.APPLICATION_JSON_VALUE)
    public TeacherAssignmentDto createAssignment(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @Valid @RequestBody CreateAssignmentRequest request) {
        return academicService.createAssignment(teacher.getId(), request);
    }

    @PostMapping(value = "/assignments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public TeacherAssignmentDto createAssignmentMultipart(@AuthenticationPrincipal AppUserDetails teacher,
                                                          @RequestParam("courseOfferingId") Long courseOfferingId,
                                                          @RequestParam(value = "targetStudentId", required = false) Long targetStudentId,
                                                          @RequestParam("title") String title,
                                                          @RequestParam("description") String description,
                                                          @RequestParam("dueAt") Instant dueAt,
                                                          @RequestParam(value = "maxScore", defaultValue = "100") int maxScore,
                                                          @RequestParam(value = "allowedFormats", defaultValue = "PDF,DOCX,PY,ZIP,PNG,JPG") String allowedFormats,
                                                          @RequestParam(value = "files", required = false) List<MultipartFile> files) {
        if (title == null || title.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Укажите название задания");
        }
        String safeDesc = (description == null || description.isBlank())
            ? "Ознакомьтесь с требованиями задания и прикрепите решение."
            : description;
        CreateAssignmentRequest req = new CreateAssignmentRequest(
            courseOfferingId,
            targetStudentId,
            title.trim(),
            safeDesc.trim(),
            dueAt,
            Math.max(1, Math.min(1000, maxScore)),
            allowedFormats.isBlank() ? "PDF,DOCX,PY,ZIP,PNG,JPG" : allowedFormats.trim()
        );
        return academicService.createAssignment(teacher.getId(), req, files);
    }

    @PostMapping(value = "/assignments/{assignmentId}/files", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public TeacherAssignmentDto attachAssignmentFiles(@AuthenticationPrincipal AppUserDetails teacher,
                                                      @PathVariable Long assignmentId,
                                                      @RequestParam("files") List<MultipartFile> files) {
        return academicService.addFilesToAssignment(teacher.getId(), assignmentId, files);
    }

    @DeleteMapping("/assignments/{assignmentId}")
    public ResponseEntity<Void> deleteAssignment(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @PathVariable Long assignmentId) {
        academicService.deleteAssignment(teacher.getId(), assignmentId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/submissions")
    public List<SubmissionDto> submissions(@AuthenticationPrincipal AppUserDetails teacher,
                                           @RequestParam(required = false) Long offeringId,
                                           @RequestParam(required = false) SubmissionStatus status) {
        return academicService.getTeacherSubmissions(teacher.getId(), offeringId, status);
    }

    @PostMapping("/submissions/{submissionId}/grade")
    public SubmissionDto gradeSubmission(@AuthenticationPrincipal AppUserDetails teacher,
                                         @PathVariable Long submissionId,
                                         @Valid @RequestBody GradeSubmissionRequest request) {
        return academicService.gradeSubmission(teacher.getId(), submissionId, request);
    }

    @GetMapping("/extensions")
    public List<ExtensionRequestDto> extensions(@AuthenticationPrincipal AppUserDetails teacher) {
        return academicService.getTeacherExtensions(teacher.getId());
    }

    @PostMapping("/extensions/{requestId}/resolve")
    public ExtensionRequestDto resolveExtension(@AuthenticationPrincipal AppUserDetails teacher,
                                                @PathVariable Long requestId,
                                                @Valid @RequestBody ResolveExtensionRequest request) {
        return academicService.resolveExtension(teacher.getId(), requestId, request.status());
    }

    @PostMapping("/consultations/{consultationId}/status")
    public ConsultationDto updateConsultationStatus(@AuthenticationPrincipal AppUserDetails teacher,
                                                    @PathVariable Long consultationId,
                                                    @Valid @RequestBody UpdateConsultationStatusRequest request) {
        return academicService.updateConsultationStatus(teacher.getId(), consultationId, request.status());
    }

    @PostMapping("/announcements")
    public AnnouncementDto createAnnouncement(@AuthenticationPrincipal AppUserDetails teacher,
                                              @Valid @RequestBody CreateAnnouncementRequest request) {
        return academicService.createAnnouncement(teacher.getId(), request);
    }

    @PutMapping("/assignments/{assignmentId}")
    public TeacherAssignmentDto updateAssignment(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @PathVariable Long assignmentId,
                                                 @Valid @RequestBody UpdateAssignmentRequest request) {
        return academicService.updateAssignment(teacher.getId(), assignmentId, request);
    }

    @GetMapping("/assignments/{assignmentId}/status")
    public List<AssignmentStudentStatusDto> assignmentStatus(@AuthenticationPrincipal AppUserDetails teacher,
                                                             @PathVariable Long assignmentId) {
        return academicService.getAssignmentStudentStatuses(teacher.getId(), assignmentId);
    }

    @PostMapping("/offerings/{offeringId}/attendance-session")
    public AttendanceSessionDto startAttendanceSession(@AuthenticationPrincipal AppUserDetails teacher,
                                                       @PathVariable Long offeringId,
                                                       @RequestParam(defaultValue = "15") int durationMinutes) {
        return academicService.startAttendanceSession(teacher.getId(), offeringId, durationMinutes);
    }

    @GetMapping("/offerings/{offeringId}/attendance-session")
    public ResponseEntity<AttendanceSessionDto> activeAttendanceSession(@AuthenticationPrincipal AppUserDetails teacher,
                                                                        @PathVariable Long offeringId) {
        return academicService.getActiveAttendanceSession(teacher.getId(), offeringId)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @PostMapping("/alerts")
    public StudentAlertDto sendAlert(@AuthenticationPrincipal AppUserDetails teacher,
                                     @Valid @RequestBody CreateAlertRequest request) {
        return academicService.sendStudentAlert(teacher.getId(), request);
    }

    @PostMapping(value = "/materials", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public CourseMaterialDto createMaterial(@AuthenticationPrincipal AppUserDetails teacher,
                                            @RequestParam(value = "courseOfferingId", required = false) Long courseOfferingId,
                                            @RequestParam(value = "subjectId", required = false) Long subjectId,
                                            @RequestParam("title") String title,
                                            @RequestParam(value = "description", required = false) String description,
                                            @RequestParam("file") MultipartFile file) {
        return academicService.createCourseMaterial(teacher.getId(), courseOfferingId, subjectId, title, description, file);
    }

    @DeleteMapping("/materials/{materialId}")
    public ResponseEntity<Void> deleteMaterial(@AuthenticationPrincipal AppUserDetails teacher,
                                               @PathVariable Long materialId) {
        academicService.deleteCourseMaterial(teacher.getId(), materialId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/gamehub/activity")
    public TeacherActivityDto teacherActivity(@AuthenticationPrincipal AppUserDetails teacher) {
        return gameHubService.getTeacherActivity(teacher.getId());
    }

    @PostMapping("/quiz-questions")
    public QuizQuestionTeacherDto createQuizQuestion(@AuthenticationPrincipal AppUserDetails teacher,
                                                     @Valid @RequestBody CreateQuizQuestionRequest request) {
        return gameHubService.createQuizQuestion(teacher.getId(), request);
    }

    @DeleteMapping("/quiz-questions/{questionId}")
    public ResponseEntity<Void> deleteQuizQuestion(@AuthenticationPrincipal AppUserDetails teacher,
                                                   @PathVariable Long questionId) {
        gameHubService.deleteQuizQuestion(teacher.getId(), questionId);
        return ResponseEntity.noContent().build();
    }

    // ==================== V8: TEACHER-LED LIVE QUIZ (KAHOOT PIN) ====================

    @PostMapping("/live-quiz/start")
    public TeacherLiveQuizStateDto startLiveQuiz(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @Valid @RequestBody LiveQuizStartRequest request) {
        return arenaService.startLiveQuiz(teacher.getId(), request.courseOfferingId());
    }

    @GetMapping("/live-quiz/active")
    public ResponseEntity<TeacherLiveQuizStateDto> activeLiveQuiz(@AuthenticationPrincipal AppUserDetails teacher) {
        return arenaService.getActiveTeacherLiveQuiz(teacher.getId())
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.noContent().build());
    }

    @GetMapping("/live-quiz/{sessionId}")
    public TeacherLiveQuizStateDto liveQuizState(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @PathVariable Long sessionId) {
        return arenaService.getTeacherLiveQuiz(teacher.getId(), sessionId);
    }

    @PostMapping("/live-quiz/{sessionId}/next")
    public TeacherLiveQuizStateDto nextLiveQuiz(@AuthenticationPrincipal AppUserDetails teacher,
                                                @PathVariable Long sessionId) {
        return arenaService.advanceTeacherLiveQuiz(teacher.getId(), sessionId);
    }

    @PostMapping("/live-quiz/{sessionId}/finish")
    public TeacherLiveQuizStateDto finishLiveQuiz(@AuthenticationPrincipal AppUserDetails teacher,
                                                  @PathVariable Long sessionId) {
        return arenaService.finishTeacherLiveQuiz(teacher.getId(), sessionId);
    }
}
