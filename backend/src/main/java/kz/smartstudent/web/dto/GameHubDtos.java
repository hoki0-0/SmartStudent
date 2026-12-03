package kz.smartstudent.web.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;

import java.time.Instant;
import java.util.List;

public final class GameHubDtos {
    private GameHubDtos() {}

    public record ShopItemDto(
        String code,
        String nameRu,
        String nameKk,
        String descRu,
        String descKk,
        int priceCrowns
    ) {}

    public record PurchaseDto(
        Long id,
        String itemCode,
        String itemName,
        int priceCrowns,
        Instant purchasedAt
    ) {}

    public record LeaderboardEntryDto(
        int rank,
        Long userId,
        String fullName,
        String groupCode,
        int level,
        int xp,
        int crowns,
        String activeTitle,
        boolean hasGoldFrame,
        boolean currentUser
    ) {}

    public record GroupBattleEntryDto(
        int rank,
        String groupCode,
        String groupName,
        int studentsCount,
        int totalXp,
        double avgGrade
    ) {}

    public record QuizSubjectOptionDto(
        Long subjectId,
        String subjectCode,
        String subjectName,
        long questionCount
    ) {}

    public record GameHubSummaryDto(
        GameHubProfileDto profile,
        List<ShopItemDto> shopItems,
        List<PurchaseDto> purchases,
        List<LeaderboardEntryDto> leaderboard,
        List<GroupBattleEntryDto> groupLeaderboard,
        List<QuizSubjectOptionDto> subjects,
        List<String> unlockedItemCodes
    ) {}

    public record BuyShopItemRequest(
        @NotBlank @Size(max = 64) String itemCode
    ) {}

    public record SyncRewardRequest(
        @Min(0) @Max(500) int xpAdd,
        @Min(-500) @Max(500) int crownsDelta
    ) {}

    public record QuizQuestionStudentDto(
        Long id,
        Long subjectId,
        String subjectCode,
        String subjectName,
        String questionText,
        List<String> options
    ) {}

    public record QuizAnswerItem(
        @NotNull Long questionId,
        @Min(0) @Max(3) int selectedIndex
    ) {}

    public record SubmitQuizRequest(
        Long subjectId,
        @NotEmpty @Size(max = 20) List<@Valid QuizAnswerItem> answers
    ) {}

    public record QuizQuestionResultDto(
        Long questionId,
        int selectedIndex,
        int correctIndex,
        boolean correct,
        String explanation
    ) {}

    public record SubmitQuizResponse(
        int correctCount,
        int totalQuestions,
        int xpAwarded,
        int crownsAwarded,
        List<QuizQuestionResultDto> results,
        GameHubProfileDto profile
    ) {}

    public record StreakClaimResultDto(
        boolean claimed,
        int streakDays,
        int xpAwarded,
        int crownsAwarded,
        String message,
        GameHubProfileDto profile
    ) {}

    public record StudySessionRequest(
        @NotBlank @Size(max = 40) String mode,
        @Min(1) @Max(200) int score
    ) {}

    public record StudySessionResponse(
        int xpAwarded,
        int crownsAwarded,
        String message,
        GameHubProfileDto profile
    ) {}

    public record CustomizeProfileRequest(
        Boolean enableGoldFrame,
        @Size(max = 100) String activeTitle
    ) {}

    public record QuizQuestionTeacherDto(
        Long id,
        Long subjectId,
        String subjectCode,
        String subjectName,
        String questionText,
        List<String> options,
        int correctIndex,
        String explanation,
        String authorName,
        Instant createdAt
    ) {}

    public record CreateQuizQuestionRequest(
        @NotNull Long subjectId,
        @NotBlank @Size(max = 500) String questionText,
        @NotBlank @Size(max = 200) String optionA,
        @NotBlank @Size(max = 200) String optionB,
        @NotBlank @Size(max = 200) String optionC,
        @NotBlank @Size(max = 200) String optionD,
        @Min(0) @Max(3) int correctIndex,
        @Size(max = 400) String explanation
    ) {}

    public record TeacherActivityDto(
        List<LeaderboardEntryDto> students,
        List<GroupBattleEntryDto> groups,
        List<QuizQuestionTeacherDto> questions
    ) {}
}
