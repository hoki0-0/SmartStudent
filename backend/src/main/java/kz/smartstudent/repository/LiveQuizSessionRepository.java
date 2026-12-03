package kz.smartstudent.repository;

import kz.smartstudent.domain.LiveQuizSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LiveQuizSessionRepository extends JpaRepository<LiveQuizSession, Long> {
    @Query("""
        select s from LiveQuizSession s
        join fetch s.teacher
        join fetch s.courseOffering co
        join fetch co.subject
        join fetch co.group
        where s.pinCode = :pinCode and s.expiresAt > :now
        order by s.createdAt desc
        """)
    List<LiveQuizSession> findRecentByPin(@Param("pinCode") String pinCode, @Param("now") Instant now);

    @Query("""
        select s from LiveQuizSession s
        join fetch s.teacher
        join fetch s.courseOffering co
        join fetch co.subject
        join fetch co.group
        where s.id = :id
        """)
    Optional<LiveQuizSession> findDetailedById(@Param("id") Long id);

    @Query("""
        select s from LiveQuizSession s
        join fetch s.teacher
        join fetch s.courseOffering co
        join fetch co.subject
        join fetch co.group
        where s.teacher.id = :teacherId and s.status = 'ACTIVE' and s.expiresAt > :now
        order by s.createdAt desc
        """)
    List<LiveQuizSession> findActiveByTeacher(@Param("teacherId") Long teacherId, @Param("now") Instant now);
}
