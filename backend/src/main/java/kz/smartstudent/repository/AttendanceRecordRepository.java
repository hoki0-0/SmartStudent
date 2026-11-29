package kz.smartstudent.repository;

import kz.smartstudent.domain.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByEnrollmentIdInOrderByLessonDateDesc(List<Long> enrollmentIds);
    Optional<AttendanceRecord> findByEnrollmentIdAndLessonDate(Long enrollmentId, LocalDate lessonDate);
}
