package kz.smartstudent.repository;

import kz.smartstudent.domain.DailyWordleResult;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyWordleResultRepository extends JpaRepository<DailyWordleResult, Long> {
    Optional<DailyWordleResult> findByUserIdAndPuzzleDate(Long userId, LocalDate puzzleDate);
    List<DailyWordleResult> findByPuzzleDateOrderByAttemptsUsedAsc(LocalDate puzzleDate);
}
