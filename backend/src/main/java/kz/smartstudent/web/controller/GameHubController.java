package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.service.GameHubArenaService;
import kz.smartstudent.service.GameHubService;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;
import kz.smartstudent.web.dto.GameHubDtos.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/gamehub")
@PreAuthorize("hasRole('STUDENT')")
public class GameHubController {
    private final GameHubService gameHubService;
    private final GameHubArenaService arenaService;

    public GameHubController(GameHubService gameHubService, GameHubArenaService arenaService) {
        this.gameHubService = gameHubService;
        this.arenaService = arenaService;
    }

    @GetMapping("/summary")
    public GameHubSummaryDto summary(@AuthenticationPrincipal AppUserDetails user) {
        return gameHubService.getSummary(user.getId());
    }

    @GetMapping("/quiz")
    public List<QuizQuestionStudentDto> quizQuestions(@RequestParam(required = false) Long subjectId,
                                                      @RequestParam(defaultValue = "5") int limit) {
        return gameHubService.getQuizQuestions(subjectId, limit);
    }

    @PostMapping("/quiz/submit")
    public SubmitQuizResponse submitQuiz(@AuthenticationPrincipal AppUserDetails user,
                                         @Valid @RequestBody SubmitQuizRequest request) {
        return gameHubService.submitQuiz(user.getId(), request);
    }

    @PostMapping("/streak/claim")
    public StreakClaimResultDto claimStreak(@AuthenticationPrincipal AppUserDetails user) {
        return gameHubService.claimDailyStreak(user.getId());
    }

    @PostMapping("/study-session")
    public StudySessionResponse studySession(@AuthenticationPrincipal AppUserDetails user,
                                             @Valid @RequestBody StudySessionRequest request) {
        return gameHubService.recordStudySession(user.getId(), request);
    }

    @PostMapping("/shop/buy")
    public GameHubSummaryDto buyShopItem(@AuthenticationPrincipal AppUserDetails user,
                                         @Valid @RequestBody BuyShopItemRequest request) {
        return gameHubService.buyItem(user.getId(), request);
    }

    @PostMapping("/profile/customize")
    public GameHubProfileDto customizeProfile(@AuthenticationPrincipal AppUserDetails user,
                                              @Valid @RequestBody CustomizeProfileRequest request) {
        return gameHubService.customizeProfile(user.getId(), request);
    }

    // ==================== V8: ASYNC 1v1 DUELS ====================

    @GetMapping("/peers")
    public List<PeerStudentDto> peers(@AuthenticationPrincipal AppUserDetails user) {
        return arenaService.listPeers(user.getId());
    }

    @GetMapping("/duels")
    public List<DuelSummaryDto> myDuels(@AuthenticationPrincipal AppUserDetails user) {
        return arenaService.getMyDuels(user.getId());
    }

    @PostMapping("/duels")
    public DuelPlayDto createDuel(@AuthenticationPrincipal AppUserDetails user,
                                  @Valid @RequestBody CreateDuelRequest request) {
        return arenaService.createDuel(user.getId(), request);
    }

    @GetMapping("/duels/{duelId}/play")
    public DuelPlayDto playDuel(@AuthenticationPrincipal AppUserDetails user,
                                @PathVariable Long duelId) {
        return arenaService.getDuelToPlay(user.getId(), duelId);
    }

    @PostMapping("/duels/{duelId}/submit")
    public DuelSubmitResponse submitDuel(@AuthenticationPrincipal AppUserDetails user,
                                         @PathVariable Long duelId,
                                         @Valid @RequestBody SubmitDuelRequest request) {
        return arenaService.submitDuel(user.getId(), duelId, request);
    }

    @PostMapping("/duels/{duelId}/cancel")
    public List<DuelSummaryDto> cancelDuel(@AuthenticationPrincipal AppUserDetails user,
                                           @PathVariable Long duelId) {
        return arenaService.cancelDuel(user.getId(), duelId);
    }

    // ==================== V8: LIVE QUIZ (KAHOOT PIN) ====================

    @GetMapping("/live-quiz/join")
    public StudentLiveQuizStateDto joinLiveQuiz(@AuthenticationPrincipal AppUserDetails user,
                                                @RequestParam String pin) {
        return arenaService.joinLiveQuiz(user.getId(), pin);
    }

    @PostMapping("/live-quiz/{sessionId}/answer")
    public LiveQuizAnswerResponse answerLiveQuiz(@AuthenticationPrincipal AppUserDetails user,
                                                 @PathVariable Long sessionId,
                                                 @Valid @RequestBody LiveQuizAnswerRequest request) {
        return arenaService.answerLiveQuiz(user.getId(), sessionId, request);
    }

    // ==================== V8: MINI-GAMES, WORDLE, 50/50, KUDOS & RAID ====================

    @GetMapping("/minigames/bug-hunter")
    public List<BugHunterQuestionDto> bugHunterTasks() {
        return arenaService.getBugHunterTasks();
    }

    @PostMapping("/minigames/bug-hunter")
    public MiniGameResultDto submitBugHunter(@AuthenticationPrincipal AppUserDetails user,
                                             @Valid @RequestBody BugHunterSubmitRequest request) {
        return arenaService.submitBugHunter(user.getId(), request);
    }

    @GetMapping("/minigames/true-false")
    public List<TrueFalseQuestionDto> trueFalseTasks() {
        return arenaService.getTrueFalseTasks();
    }

    @PostMapping("/minigames/true-false")
    public MiniGameResultDto submitTrueFalse(@AuthenticationPrincipal AppUserDetails user,
                                             @Valid @RequestBody TrueFalseSubmitRequest request) {
        return arenaService.submitTrueFalse(user.getId(), request);
    }

    @GetMapping("/minigames/code-blocks")
    public List<CodeBlocksQuestionDto> codeBlocksTasks() {
        return arenaService.getCodeBlocksTasks();
    }

    @PostMapping("/minigames/code-blocks")
    public MiniGameResultDto submitCodeBlocks(@AuthenticationPrincipal AppUserDetails user,
                                              @Valid @RequestBody CodeBlocksSubmitRequest request) {
        return arenaService.submitCodeBlocks(user.getId(), request);
    }

    @GetMapping("/wordle")
    public WordleStatusDto wordleStatus(@AuthenticationPrincipal AppUserDetails user) {
        return arenaService.getWordleStatus(user.getId());
    }

    @PostMapping("/wordle/guess")
    public WordleGuessResponse wordleGuess(@AuthenticationPrincipal AppUserDetails user,
                                           @Valid @RequestBody WordleGuessRequest request) {
        return arenaService.checkWordleGuess(user.getId(), request);
    }

    @PostMapping("/quiz/hint-5050")
    public Hint5050Response hint5050(@AuthenticationPrincipal AppUserDetails user,
                                     @Valid @RequestBody Hint5050Request request) {
        return arenaService.useHint5050(user.getId(), request.questionId());
    }

    @PostMapping("/kudos/send")
    public SendKudosResponse sendKudos(@AuthenticationPrincipal AppUserDetails user,
                                       @Valid @RequestBody SendKudosRequest request) {
        return arenaService.sendKudos(user.getId(), request);
    }

    @GetMapping("/raid-summary")
    public WeeklyRaidSummaryDto raidSummary() {
        return arenaService.getWeeklyRaidSummary();
    }
}
