package kz.smartstudent.repository;

import kz.smartstudent.domain.AttendanceSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface AttendanceSessionRepository extends JpaRepository<AttendanceSession, Long> {
    @Query("""
        select s from AttendanceSession s
        join fetch s.courseOffering co
        join fetch co.subject
        join fetch co.group
        where s.pinCode = :pinCode and s.expiresAt > :now
        order by s.createdAt desc
        """)
    List<AttendanceSession> findActiveByPin(@Param("pinCode") String pinCode, @Param("now") Instant now);

    @Query("""
        select s from AttendanceSession s
        join fetch s.courseOffering co
        join fetch co.subject
        join fetch co.group
        where co.id = :offeringId and s.expiresAt > :now
        order by s.createdAt desc
        """)
    List<AttendanceSession> findActiveByOfferingId(@Param("offeringId") Long offeringId, @Param("now") Instant now);

    Optional<AttendanceSession> findTopByCourseOfferingIdOrderByCreatedAtDesc(Long courseOfferingId);
}
