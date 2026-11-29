package kz.smartstudent.repository;

import kz.smartstudent.domain.AcademicGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AcademicGroupRepository extends JpaRepository<AcademicGroup, Long> {
    Optional<AcademicGroup> findByCode(String code);
}
