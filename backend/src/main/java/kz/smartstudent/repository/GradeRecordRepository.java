package kz.smartstudent.repository;

import kz.smartstudent.domain.GradeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface GradeRecordRepository extends JpaRepository<GradeRecord, Long> {
    Optional<GradeRecord> findByEnrollmentId(Long enrollmentId);
    List<GradeRecord> findByEnrollmentIdIn(List<Long> enrollmentIds);
}
