package kz.smartstudent.service;

import kz.smartstudent.domain.GameHubProfile;
import kz.smartstudent.domain.GameHubPurchase;
import kz.smartstudent.domain.User;
import kz.smartstudent.repository.GameHubProfileRepository;
import kz.smartstudent.repository.GameHubPurchaseRepository;
import kz.smartstudent.repository.UserRepository;
import kz.smartstudent.web.dto.AcademicDtos.GameHubProfileDto;
import kz.smartstudent.web.dto.GameHubDtos.*;
import kz.smartstudent.web.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class GameHubService {
    private static final List<ShopItemDto> CATALOG = List.of(
        new ShopItemDto("COFFEE_20", "Кофе кампуса −20%", "Кампус кофесі −20%", "Купон в кофейню главного корпуса", "Бас ғимарат кофейнясына купон", 90),
        new ShopItemDto("TIME_SCROLL_24H", "Свиток Времени (+24ч)", "Уақыт шиыршығы (+24с)", "Запрос на продление дедлайна ДЗ", "Тапсырма мерзімін ұзарту сұранысы", 150),
        new ShopItemDto("ARQA_CINEMA", "Билет в Арқа Cinema", "Арқа Cinema билеті", "Студенческий билет на любой 2D-сеанс", "Кез келген 2D сеансқа студенттік билет", 260),
        new ShopItemDto("GOLD_FRAME", "Золотая рамка профиля", "Профильдің алтын жақтауы", "Декоративный статус в рейтинге кампуса", "Кампус рейтингіндегі ерекше мәртебе", 180)
    );

    private final GameHubProfileRepository profileRepo;
    private final GameHubPurchaseRepository purchaseRepo;
    private final UserRepository userRepo;

    public GameHubService(GameHubProfileRepository profileRepo,
                          GameHubPurchaseRepository purchaseRepo,
                          UserRepository userRepo) {
        this.profileRepo = profileRepo;
        this.purchaseRepo = purchaseRepo;
        this.userRepo = userRepo;
    }

    @Transactional
    public GameHubSummaryDto getSummary(Long userId) {
        GameHubProfile me = getOrCreateProfile(userId);
        List<PurchaseDto> purchases = purchaseRepo.findByUserIdOrderByPurchasedAtDesc(userId).stream()
            .map(p -> new PurchaseDto(p.getId(), p.getItemCode(), p.getItemName(), p.getPriceCrowns(), p.getPurchasedAt()))
            .toList();

        List<GameHubProfile> top = profileRepo.findLeaderboard();
        List<LeaderboardEntryDto> lb = new ArrayList<>();
        for (int i = 0; i < Math.min(10, top.size()); i++) {
            GameHubProfile g = top.get(i);
            lb.add(new LeaderboardEntryDto(
                i + 1,
                g.getUserId(),
                g.getUser().getFullName(),
                g.getLevel(),
                g.getXp(),
                g.getCrowns(),
                g.getUserId().equals(userId)
            ));
        }

        return new GameHubSummaryDto(toDto(me), CATALOG, purchases, lb);
    }

    @Transactional
    public DuelResultDto completeDuel(Long userId, CompleteDuelRequest req) {
        if (req.correctAnswers() > req.totalQuestions()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Некорректный результат дуэли");
        }
        GameHubProfile profile = getOrCreateProfile(userId);
        boolean victory = req.correctAnswers() >= 3;
        int xpAwarded = 20 + req.correctAnswers() * 15;
        int crownsAwarded = victory ? 15 : 5;

        profile.addReward(xpAwarded, crownsAwarded);
        profileRepo.save(profile);

        return new DuelResultDto(victory, xpAwarded, crownsAwarded, toDto(profile));
    }

    @Transactional
    public GameHubSummaryDto buyItem(Long userId, BuyShopItemRequest req) {
        ShopItemDto item = CATALOG.stream()
            .filter(i -> i.code().equals(req.itemCode()))
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Товар не найден в каталоге"));

        GameHubProfile profile = getOrCreateProfile(userId);
        if (profile.getCrowns() < item.priceCrowns()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон для покупки");
        }

        profile.spendCrowns(item.priceCrowns());
        profileRepo.save(profile);

        User user = userRepo.getReferenceById(userId);
        purchaseRepo.save(new GameHubPurchase(user, item.code(), item.nameRu(), item.priceCrowns()));

        return getSummary(userId);
    }

    @Transactional
    public GameHubProfileDto applyRewardDelta(Long userId, SyncRewardRequest req) {
        GameHubProfile profile = getOrCreateProfile(userId);
        if (req.crownsDelta() < 0 && profile.getCrowns() + req.crownsDelta() < 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Недостаточно крон на балансе");
        }
        profile.addReward(req.xpAdd(), req.crownsDelta());
        profileRepo.save(profile);
        return toDto(profile);
    }

    private GameHubProfile getOrCreateProfile(Long userId) {
        return profileRepo.findById(userId).orElseGet(() -> {
            User u = userRepo.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Пользователь не найден"));
            return profileRepo.save(new GameHubProfile(u, 0, 1, 100, 1));
        });
    }

    private GameHubProfileDto toDto(GameHubProfile g) {
        return new GameHubProfileDto(g.getXp(), g.getLevel(), g.getCrowns(), g.getStreakDays());
    }
}
