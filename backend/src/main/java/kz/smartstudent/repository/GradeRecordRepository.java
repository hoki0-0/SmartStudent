package kz.smartstudent.repository;

import kz.smartstudent.domain.GradeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface GradeRecordRepository extends JpaRepository<GradeRecord, Long> {
    Optional<GradeRecord> findByEnrollmentId(Long enrollmentId);
    List<GradeRecord> findByEnrollmentIdIn(List<Long> enrollmentIds);

    @Query("select gr from GradeRecord gr join fetch gr.enrollment e join fetch e.student")
    List<GradeRecord> findAllWithStudent();
}
