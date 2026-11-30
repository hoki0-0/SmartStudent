package kz.smartstudent.web.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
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
        int level,
        int xp,
        int crowns,
        boolean currentUser
    ) {}

    public record GameHubSummaryDto(
        GameHubProfileDto profile,
        List<ShopItemDto> shopItems,
        List<PurchaseDto> purchases,
        List<LeaderboardEntryDto> leaderboard
    ) {}

    public record CompleteDuelRequest(
        @Min(0) @Max(5) int correctAnswers,
        @Min(1) @Max(5) int totalQuestions
    ) {}

    public record DuelResultDto(
        boolean victory,
        int xpAwarded,
        int crownsAwarded,
        GameHubProfileDto profile
    ) {}

    public record BuyShopItemRequest(
        @NotBlank @Size(max = 64) String itemCode
    ) {}

    public record SyncRewardRequest(
        @Min(0) @Max(500) int xpAdd,
        @Min(-500) @Max(500) int crownsDelta
    ) {}
}
