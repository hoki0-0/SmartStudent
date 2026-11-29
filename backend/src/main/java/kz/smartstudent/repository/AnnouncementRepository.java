package kz.smartstudent.repository;

import kz.smartstudent.domain.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    @Query("""
        select a from Announcement a
        join fetch a.author
        left join fetch a.courseOffering co
        left join fetch co.subject
        where a.courseOffering is null
           or co.id in (select e.courseOffering.id from Enrollment e where e.student.id = :userId)
           or co.teacher.id = :userId
        order by a.createdAt desc
        """)
    List<Announcement> findVisibleForUser(@Param("userId") Long userId);
}
