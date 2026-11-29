package kz.smartstudent.repository;

import kz.smartstudent.domain.GameHubProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface GameHubProfileRepository extends JpaRepository<GameHubProfile, Long> {
    @Query("select g from GameHubProfile g join fetch g.user order by g.level desc, g.xp desc")
    List<GameHubProfile> findLeaderboard();
}

