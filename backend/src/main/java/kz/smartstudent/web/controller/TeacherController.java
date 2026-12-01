package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.domain.SubmissionStatus;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.service.AcademicService;
import kz.smartstudent.web.dto.AcademicDtos.*;
import kz.smartstudent.web.dto.GameHubDtos.SyncRewardRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/teacher")
@PreAuthorize("hasAnyRole('TEACHER', 'ADMIN')")
public class TeacherController {
    private final AcademicService academicService;

    public TeacherController(AcademicService academicService) {
        this.academicService = academicService;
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

    @PostMapping("/assignments")
    public TeacherAssignmentDto createAssignment(@AuthenticationPrincipal AppUserDetails teacher,
                                                 @Valid @RequestBody CreateAssignmentRequest request) {
        return academicService.createAssignment(teacher.getId(), request);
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
}
