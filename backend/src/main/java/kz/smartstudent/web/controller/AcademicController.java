package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.service.AcademicService;
import kz.smartstudent.web.dto.AcademicDtos.*;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api")
public class AcademicController {
    private final AcademicService academicService;

    public AcademicController(AcademicService academicService) {
        this.academicService = academicService;
    }

    @GetMapping("/semesters")
    public List<SemesterDto> semesters() {
        return academicService.getSemesters();
    }

    @GetMapping("/dashboard")
    @PreAuthorize("hasRole('STUDENT')")
    public DashboardDto dashboard(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getStudentDashboard(user.getId());
    }

    @GetMapping("/schedule")
    public List<ScheduleEntryDto> schedule(@AuthenticationPrincipal AppUserDetails user,
                                           @RequestParam(required = false) Long semesterId,
                                           @RequestParam(required = false) Integer week) {
        return academicService.getSchedule(user.getId(), user.getRole(), semesterId, week);
    }

    @GetMapping("/journal")
    @PreAuthorize("hasRole('STUDENT')")
    public List<JournalRowDto> journal(@AuthenticationPrincipal AppUserDetails user,
                                       @RequestParam(required = false) Long semesterId) {
        return academicService.getStudentJournal(user.getId(), semesterId);
    }

    @GetMapping("/transcript")
    @PreAuthorize("hasRole('STUDENT')")
    public TranscriptDto transcript(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getStudentTranscript(user.getId());
    }

    @GetMapping("/study-plan")
    @PreAuthorize("hasRole('STUDENT')")
    public List<StudyPlanItemDto> studyPlan(@AuthenticationPrincipal AppUserDetails user,
                                            @RequestParam(required = false) Long semesterId) {
        return academicService.getStudentStudyPlan(user.getId(), semesterId);
    }

    @GetMapping("/assignments")
    @PreAuthorize("hasRole('STUDENT')")
    public List<StudentAssignmentDto> assignments(@AuthenticationPrincipal AppUserDetails user,
                                                  @RequestParam(required = false) Long subjectId,
                                                  @RequestParam(required = false) Long semesterId,
                                                  @RequestParam(required = false) String status,
                                                  @RequestParam(required = false) String scope) {
        return academicService.getStudentAssignments(user.getId(), subjectId, semesterId, status, scope);
    }

    @PostMapping(value = "/assignments/{assignmentId}/submissions", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    public SubmissionDto submitAssignment(@AuthenticationPrincipal AppUserDetails user,
                                          @PathVariable Long assignmentId,
                                          @RequestPart(value = "file", required = false) MultipartFile file,
                                          @RequestPart(value = "note", required = false) String note) {
        return academicService.submitAssignment(user.getId(), assignmentId, file, note);
    }

    @GetMapping("/extensions")
    @PreAuthorize("hasRole('STUDENT')")
    public List<ExtensionRequestDto> extensions(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getStudentExtensions(user.getId());
    }

    @PostMapping("/assignments/{assignmentId}/extension")
    @PreAuthorize("hasRole('STUDENT')")
    public ExtensionRequestDto requestExtension(@AuthenticationPrincipal AppUserDetails user,
                                                @PathVariable Long assignmentId,
                                                @Valid @RequestBody(required = false) CreateExtensionRequest request) {
        return academicService.requestExtension(user.getId(), assignmentId, request != null ? request.reason() : null);
    }

    @GetMapping("/submissions/{submissionId}/file")
    public ResponseEntity<Resource> downloadSubmissionFile(@AuthenticationPrincipal AppUserDetails user,
                                                           @PathVariable Long submissionId) {
        AcademicService.AuthorizedFileDownload dl = academicService.downloadSubmissionFile(user.getId(), user.getRole(), submissionId);
        ContentDisposition disposition = ContentDisposition.attachment()
            .filename(dl.safeFileName(), StandardCharsets.UTF_8)
            .build();
        return ResponseEntity.ok()
            .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
            .header("X-Content-Type-Options", "nosniff")
            .contentType(MediaType.parseMediaType(dl.mimeType()))
            .body(dl.resource());
    }

    @GetMapping("/announcements")
    public List<AnnouncementDto> announcements(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getAnnouncements(user.getId());
    }

    @GetMapping("/consultations")
    public List<ConsultationDto> consultations(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getConsultations(user.getId(), user.getRole());
    }

    @PostMapping("/consultations")
    @PreAuthorize("hasRole('STUDENT')")
    public ConsultationDto createConsultation(@AuthenticationPrincipal AppUserDetails user,
                                              @Valid @RequestBody CreateConsultationRequest request) {
        return academicService.createConsultation(user.getId(), request);
    }

    @GetMapping("/gamehub/profile")
    @PreAuthorize("hasRole('STUDENT')")
    public GameHubProfileDto gameHubProfile(@AuthenticationPrincipal AppUserDetails user) {
        return academicService.getGameHubProfile(user.getId());
    }
}
