package kz.smartstudent.repository;

import kz.smartstudent.domain.DuelChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface DuelChallengeRepository extends JpaRepository<DuelChallenge, Long> {
    @Query("""
        select d from DuelChallenge d
        join fetch d.challenger
        join fetch d.opponent
        left join fetch d.subject
        left join fetch d.winner
        where d.challenger.id = :userId or d.opponent.id = :userId
        order by d.createdAt desc
        """)
    List<DuelChallenge> findForUser(@Param("userId") Long userId);

    @Query("""
        select d from DuelChallenge d
        join fetch d.challenger
        join fetch d.opponent
        left join fetch d.subject
        left join fetch d.winner
        where d.id = :id
        """)
    Optional<DuelChallenge> findDetailedById(@Param("id") Long id);
}
