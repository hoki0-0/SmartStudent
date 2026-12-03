package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.security.AppUserDetails;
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

    public GameHubController(GameHubService gameHubService) {
        this.gameHubService = gameHubService;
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
}
