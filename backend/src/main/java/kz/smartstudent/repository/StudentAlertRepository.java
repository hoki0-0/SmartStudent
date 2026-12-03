package kz.smartstudent.repository;

import kz.smartstudent.domain.StudentAlert;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface StudentAlertRepository extends JpaRepository<StudentAlert, Long> {
    @Query("""
        select sa from StudentAlert sa
        join fetch sa.sender
        where sa.recipient.id = :recipientId
        order by sa.createdAt desc
        """)
    List<StudentAlert> findDetailedByRecipientId(@Param("recipientId") Long recipientId);

    @Modifying
    @Query("update StudentAlert sa set sa.isRead = true where sa.recipient.id = :recipientId and sa.isRead = false")
    int markAllReadByRecipientId(@Param("recipientId") Long recipientId);
}
