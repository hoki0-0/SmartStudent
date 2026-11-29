package kz.smartstudent.repository;

import kz.smartstudent.domain.Semester;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SemesterRepository extends JpaRepository<Semester, Long> {
    Optional<Semester> findByCode(String code);
    Optional<Semester> findFirstByCurrentTrue();
    List<Semester> findAllByOrderByStartDateDesc();
}
