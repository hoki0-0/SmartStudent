package kz.smartstudent.web.dto;

import jakarta.validation.constraints.*;
import kz.smartstudent.domain.AttendanceStatus;
import kz.smartstudent.domain.SubmissionStatus;
import kz.smartstudent.domain.WeekType;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public final class AcademicDtos {
    private AcademicDtos() {}

    public record SemesterDto(
        Long id,
        String code,
        String name,
        LocalDate startDate,
        LocalDate endDate,
        boolean current
    ) {}

    public record ScheduleEntryDto(
        Long id,
        Long courseOfferingId,
        Long subjectId,
        String subjectCode,
        String subjectName,
        String groupCode,
        String teacherName,
        int dayOfWeek,
        WeekType weekType,
        LocalTime startTime,
        LocalTime endTime,
        String room,
        String lessonType
    ) {}

    public record AttendanceSummaryDto(
        int totalLessons,
        int presentCount,
        int lateCount,
        int absentCount,
        int excusedCount,
        int attendancePercent
    ) {}

    public record AttendanceItemDto(
        Long id,
        LocalDate lessonDate,
        AttendanceStatus status
    ) {}

    public record JournalRowDto(
        Long enrollmentId,
        Long courseOfferingId,
        Long subjectId,
        String subjectCode,
        String subjectName,
        int credits,
        String semesterCode,
        String semesterName,
        String teacherName,
        BigDecimal rk1Score,
        BigDecimal rk2Score,
        BigDecimal examScore,
        BigDecimal finalScore,
        String letterGrade,
        BigDecimal gpaPoints,
        AttendanceSummaryDto attendance,
        List<AttendanceItemDto> recentAttendance
    ) {}

    public record TranscriptSemesterDto(
        Long semesterId,
        String semesterCode,
        String semesterName,
        int totalCredits,
        BigDecimal semesterGpa,
        List<TranscriptCourseDto> courses
    ) {}

    public record TranscriptCourseDto(
        String subjectCode,
        String subjectName,
        int credits,
        BigDecimal finalScore,
        String letterGrade,
        BigDecimal gpaPoints,
        String status
    ) {}

    public record TranscriptDto(
        String studentName,
        String groupCode,
        String studentCardNumber,
        int totalCredits,
        BigDecimal cumulativeGpa,
        List<TranscriptSemesterDto> semesters
    ) {}

    public record StudyPlanItemDto(
        Long id,
        Long semesterId,
        String semesterCode,
        String semesterName,
        Long subjectId,
        String subjectCode,
        String subjectName,
        int credits,
        String planType,
        String status
    ) {}

    public record AttachmentFileDto(
        Long id,
        String fileName,
        String mimeType,
        long sizeBytes,
        String downloadUrl
    ) {}

    public record SubmissionDto(
        Long id,
        Long assignmentId,
        String assignmentTitle,
        String subjectName,
        String groupCode,
        Long studentId,
        String studentName,
        int attemptNumber,
        SubmissionStatus status,
        Instant submittedAt,
        String studentNote,
        String originalFileName,
        String detectedMimeType,
        Long fileSizeBytes,
        boolean hasFile,
        List<AttachmentFileDto> files,
        Integer score,
        String teacherComment,
        Instant gradedAt,
        boolean priorityReview
    ) {}

    public record StudentAssignmentDto(
        Long id,
        Long courseOfferingId,
        Long subjectId,
        String subjectCode,
        String subjectName,
        String groupCode,
        Long semesterId,
        String semesterName,
        String teacherName,
        boolean personal,
        Long targetStudentId,
        String targetStudentName,
        String title,
        String description,
        Instant dueAt,
        int maxScore,
        String allowedFormats,
        List<AttachmentFileDto> attachments,
        String myStatus,
        String extensionStatus,
        SubmissionDto latestSubmission
    ) {}

    public record TeacherAssignmentDto(
        Long id,
        Long courseOfferingId,
        String subjectCode,
        String subjectName,
        String groupCode,
        boolean personal,
        Long targetStudentId,
        String targetStudentName,
        String title,
        String description,
        Instant dueAt,
        int maxScore,
        String allowedFormats,
        List<AttachmentFileDto> attachments,
        long submittedCount,
        Instant createdAt
    ) {}

    public record ExtensionRequestDto(
        Long id,
        Long assignmentId,
        String assignmentTitle,
        String subjectName,
        String groupCode,
        Long studentId,
        String studentName,
        String reason,
        String status,
        Instant createdAt
    ) {}

    public record AnnouncementDto(
        Long id,
        Long courseOfferingId,
        String subjectName,
        String authorName,
        String title,
        String body,
        Instant createdAt
    ) {}

    public record ConsultationDto(
        Long id,
        Long studentId,
        String studentName,
        Long teacherId,
        String teacherName,
        String slotLabel,
        String question,
        String status,
        Instant createdAt
    ) {}

    public record GameHubProfileDto(
        int xp,
        int level,
        int crowns,
        int streakDays,
        String activeTitle,
        boolean hasGoldFrame,
        boolean streakClaimedToday,
        int streakFreezeCount,
        int hintCharges
    ) {
        public GameHubProfileDto(int xp, int level, int crowns, int streakDays) {
            this(xp, level, crowns, streakDays, null, false, false, 0, 0);
        }

        public GameHubProfileDto(int xp, int level, int crowns, int streakDays,
                                 String activeTitle, boolean hasGoldFrame, boolean streakClaimedToday) {
            this(xp, level, crowns, streakDays, activeTitle, hasGoldFrame, streakClaimedToday, 0, 0);
        }
    }

    public record DashboardDto(
        AuthDtos.UserInfoDto user,
        SemesterDto currentSemester,
        BigDecimal cumulativeGpa,
        int overallAttendancePercent,
        int pendingAssignmentsCount,
        List<ScheduleEntryDto> todaySchedule,
        List<StudentAssignmentDto> upcomingAssignments,
        List<AnnouncementDto> announcements,
        GameHubProfileDto gameHub
    ) {}

    public record TeacherOfferingDto(
        Long id,
        Long subjectId,
        String subjectCode,
        String subjectName,
        Long groupId,
        String groupCode,
        Long semesterId,
        String semesterName
    ) {}

    public record TeacherJournalStudentDto(
        Long enrollmentId,
        Long studentId,
        String studentName,
        BigDecimal rk1Score,
        BigDecimal rk2Score,
        BigDecimal examScore,
        BigDecimal finalScore,
        String letterGrade,
        AttendanceSummaryDto attendance
    ) {}

    // Validated write requests
    public record CreateAssignmentRequest(
        @NotNull Long courseOfferingId,
        Long targetStudentId,
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 4000) String description,
        @NotNull Instant dueAt,
        @Min(1) @Max(1000) int maxScore,
        @NotBlank @Size(max = 120) String allowedFormats
    ) {}

    public record GradeSubmissionRequest(
        @NotNull @Min(0) @Max(1000) Integer score,
        @Size(max = 1000) String teacherComment,
        @NotNull SubmissionStatus status
    ) {}

    public record UpdateGradeRequest(
        @NotNull @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal rk1Score,
        @NotNull @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal rk2Score,
        @DecimalMin("0.0") @DecimalMax("100.0") BigDecimal examScore
    ) {}

    public record MarkAttendanceRequest(
        @NotNull LocalDate lessonDate,
        @NotNull AttendanceStatus status
    ) {}

    public record CreateAnnouncementRequest(
        Long courseOfferingId,
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 4000) String body
    ) {}

    public record CreateConsultationRequest(
        @NotNull Long teacherId,
        @NotBlank @Size(max = 80) String slotLabel,
        @NotBlank @Size(max = 1000) String question
    ) {}

    public record CreateExtensionRequest(
        @Size(max = 500) String reason
    ) {}

    public record ResolveExtensionRequest(
        @NotBlank @Size(max = 24) String status
    ) {}

    public record UpdateConsultationStatusRequest(
        @NotBlank @Size(max = 24) String status
    ) {}

    public record TeacherDirectoryDto(
        Long id,
        String fullName,
        String email,
        List<String> subjects,
        List<String> groups
    ) {}

    public record UpdateAssignmentRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 4000) String description,
        @NotNull Instant dueAt,
        @Min(1) @Max(1000) int maxScore,
        @NotBlank @Size(max = 120) String allowedFormats
    ) {}

    public record AssignmentStudentStatusDto(
        Long studentId,
        String studentName,
        String groupCode,
        String status,
        Long submissionId,
        Integer attemptNumber,
        Integer score,
        int filesCount,
        Instant submittedAt
    ) {}

    public record AttendanceCheckinStudentDto(
        Long studentId,
        String studentName,
        String status
    ) {}

    public record AttendanceSessionDto(
        Long id,
        Long courseOfferingId,
        String subjectCode,
        String subjectName,
        String groupCode,
        String pinCode,
        Instant expiresAt,
        List<AttendanceCheckinStudentDto> checkedInStudents
    ) {}

    public record AttendancePinCheckInRequest(
        @NotBlank @Size(min = 4, max = 8) String pinCode
    ) {}

    public record AttendancePinCheckInResponse(
        String subjectName,
        String groupCode,
        boolean alreadyMarked,
        int xpAwarded,
        String message
    ) {}

    public record CreateAlertRequest(
        @NotNull Long studentId,
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 2000) String body
    ) {}

    public record StudentAlertDto(
        Long id,
        String senderName,
        String title,
        String body,
        boolean read,
        Instant createdAt
    ) {}

    public record CourseMaterialDto(
        Long id,
        Long courseOfferingId,
        Long subjectId,
        String subjectCode,
        String subjectName,
        String groupCode,
        String authorName,
        String title,
        String description,
        String fileName,
        String mimeType,
        long sizeBytes,
        String downloadUrl,
        Instant createdAt,
        boolean canDelete
    ) {}
}
