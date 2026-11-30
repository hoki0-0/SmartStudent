package kz.smartstudent.web.controller;

import jakarta.validation.Valid;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.service.GameHubService;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;
import kz.smartstudent.web.dto.GameHubDtos.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping("/duel/complete")
    public DuelResultDto completeDuel(@AuthenticationPrincipal AppUserDetails user,
                                      @Valid @RequestBody CompleteDuelRequest request) {
        return gameHubService.completeDuel(user.getId(), request);
    }

    @PostMapping("/shop/buy")
    public GameHubSummaryDto buyShopItem(@AuthenticationPrincipal AppUserDetails user,
                                         @Valid @RequestBody BuyShopItemRequest request) {
        return gameHubService.buyItem(user.getId(), request);
    }

    @PostMapping("/reward")
    public GameHubProfileDto syncReward(@AuthenticationPrincipal AppUserDetails user,
                                        @Valid @RequestBody SyncRewardRequest request) {
        return gameHubService.applyRewardDelta(user.getId(), request);
    }
}
