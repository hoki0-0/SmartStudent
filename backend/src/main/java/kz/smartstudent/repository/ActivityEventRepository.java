package kz.smartstudent.repository;

import kz.smartstudent.domain.ActivityEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;

public interface ActivityEventRepository extends JpaRepository<ActivityEvent, Long> {
    List<ActivityEvent> findTop20ByOrderByCreatedAtDesc();

    @Query("select e from ActivityEvent e where e.createdAt >= :since")
    List<ActivityEvent> findSince(@Param("since") Instant since);
}
