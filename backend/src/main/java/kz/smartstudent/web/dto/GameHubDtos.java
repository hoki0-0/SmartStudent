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

    // ==================== V8: ASYNC 1v1 DUELS ====================
    public record PeerStudentDto(
        Long userId,
        String fullName,
        String groupCode
    ) {}

    public record DuelSummaryDto(
        Long id,
        Long challengerId,
        String challengerName,
        Long opponentId,
        String opponentName,
        String subjectName,
        int stakeCrowns,
        String status,
        Integer challengerCorrect,
        Long challengerTimeMs,
        Integer opponentCorrect,
        Long opponentTimeMs,
        Long winnerId,
        String winnerName,
        boolean myTurn,
        boolean canCancel,
        Instant createdAt,
        Instant completedAt
    ) {}

    public record DuelPlayDto(
        DuelSummaryDto duel,
        List<QuizQuestionStudentDto> questions
    ) {}

    public record CreateDuelRequest(
        @NotNull Long opponentId,
        Long subjectId,
        @Min(0) @Max(50) int stakeCrowns
    ) {}

    public record SubmitDuelRequest(
        @NotEmpty @Size(max = 5) List<@Valid QuizAnswerItem> answers,
        @Min(500) @Max(600000) long durationMs
    ) {}

    public record DuelSubmitResponse(
        DuelSummaryDto duel,
        int myCorrect,
        int totalQuestions,
        int xpAwarded,
        int crownsDelta,
        List<QuizQuestionResultDto> results,
        GameHubProfileDto profile
    ) {}

    // ==================== V8: LIVE QUIZ (KAHOOT PIN) ====================
    public record LiveQuizStartRequest(
        @NotNull Long courseOfferingId
    ) {}

    public record LiveQuizParticipantDto(
        int rank,
        Long studentId,
        String fullName,
        int totalPoints,
        int correctCount,
        boolean answeredCurrent
    ) {}

    public record TeacherLiveQuizStateDto(
        Long sessionId,
        Long courseOfferingId,
        String subjectName,
        String groupCode,
        String pinCode,
        String status,
        int currentIndex,
        int totalQuestions,
        QuizQuestionStudentDto currentQuestion,
        int answeredCurrentCount,
        List<LiveQuizParticipantDto> leaderboard
    ) {}

    public record StudentLiveQuizStateDto(
        Long sessionId,
        String subjectName,
        String groupCode,
        String pinCode,
        String status,
        int currentIndex,
        int totalQuestions,
        QuizQuestionStudentDto currentQuestion,
        boolean alreadyAnsweredCurrent,
        int myPoints,
        List<LiveQuizParticipantDto> leaderboard
    ) {}

    public record LiveQuizAnswerRequest(
        @NotNull Long questionId,
        @Min(0) @Max(3) int selectedIndex,
        @Min(100) @Max(120000) long responseTimeMs
    ) {}

    public record LiveQuizAnswerResponse(
        boolean correct,
        int correctIndex,
        int pointsAwarded,
        String explanation
    ) {}

    // ==================== V8: MINI-GAMES, WORDLE, 50/50, KUDOS & RAID ====================
    public record BugHunterQuestionDto(
        String code,
        String language,
        String titleRu,
        String titleKk,
        List<String> lines
    ) {}

    public record BugAnswerItem(@NotBlank String code, @Min(1) @Max(20) int selectedLine) {}
    public record BugHunterSubmitRequest(@NotEmpty @Size(max = 10) List<@Valid BugAnswerItem> answers) {}

    public record TrueFalseQuestionDto(
        String code,
        String subject,
        String statementRu,
        String statementKk
    ) {}

    public record TfAnswerItem(@NotBlank String code, boolean answer) {}
    public record TrueFalseSubmitRequest(@NotEmpty @Size(max = 15) List<@Valid TfAnswerItem> answers) {}

    public record CodeBlocksQuestionDto(
        String code,
        String language,
        String promptRu,
        String promptKk,
        List<String> shuffledBlocks
    ) {}

    public record BlockAnswerItem(@NotBlank String code, @NotEmpty List<String> orderedBlocks) {}
    public record CodeBlocksSubmitRequest(@NotEmpty @Size(max = 10) List<@Valid BlockAnswerItem> answers) {}

    public record MiniGameResultDto(
        int correctCount,
        int totalCount,
        int xpAwarded,
        int crownsAwarded,
        int raidDamage,
        List<String> feedbackRu,
        List<String> feedbackKk,
        GameHubProfileDto profile
    ) {}

    public record WordleDayEntryDto(
        String studentName,
        String groupCode,
        int attemptsUsed,
        boolean solved
    ) {}

    public record WordleStatusDto(
        int wordLength,
        String hintRu,
        String hintKk,
        boolean playedToday,
        boolean solvedToday,
        Integer attemptsToday,
        List<WordleDayEntryDto> leadersToday
    ) {}

    public record WordleGuessRequest(
        @NotBlank @Size(min = 3, max = 12) String guess,
        @Min(1) @Max(6) int attemptNumber
    ) {}

    public record WordleGuessResponse(
        boolean valid,
        boolean solved,
        boolean gameOver,
        List<String> states,
        String revealedWord,
        int xpAwarded,
        int crownsAwarded,
        GameHubProfileDto profile
    ) {}

    public record Hint5050Request(@NotNull Long questionId) {}
    public record Hint5050Response(List<Integer> eliminatedIndices, int remainingCharges) {}

    public record SendKudosRequest(
        @NotNull Long recipientId,
        @Min(5) @Max(20) int amount,
        @Size(max = 200) String note
    ) {}

    public record SendKudosResponse(
        int transferredAmount,
        int remainingDailyTransfers,
        String message,
        GameHubProfileDto profile
    ) {}

    public record ActivityEventDto(
        Long id,
        String groupCode,
        String eventType,
        String messageRu,
        String messageKk,
        int damagePoints,
        Instant createdAt
    ) {}

    public record RaidGroupProgressDto(
        int rank,
        String groupCode,
        String league,
        int weeklyDamage
    ) {}

    public record WeeklyRaidSummaryDto(
        int totalDamage,
        int bossTargetHp,
        String bossNameRu,
        String bossNameKk,
        List<RaidGroupProgressDto> groups,
        List<ActivityEventDto> recentEvents
    ) {}
}
