package kz.smartstudent.repository;

import kz.smartstudent.domain.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByEnrollmentIdInOrderByLessonDateDesc(List<Long> enrollmentIds);
    Optional<AttendanceRecord> findByEnrollmentIdAndLessonDate(Long enrollmentId, LocalDate lessonDate);

    @Query("""
        select ar from AttendanceRecord ar
        join fetch ar.enrollment e
        join fetch e.student
        where e.courseOffering.id = :offeringId and ar.lessonDate = :lessonDate
        order by e.student.fullName asc
        """)
    List<AttendanceRecord> findDetailedByOfferingAndDate(@Param("offeringId") Long offeringId,
                                                         @Param("lessonDate") LocalDate lessonDate);
}
