package kz.smartstudent.repository;

import kz.smartstudent.domain.StudentProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface StudentProfileRepository extends JpaRepository<StudentProfile, Long> {
    @Query("select sp from StudentProfile sp join fetch sp.group where sp.userId = :userId")
    Optional<StudentProfile> findWithGroupByUserId(@Param("userId") Long userId);

    @Query("select sp from StudentProfile sp join fetch sp.group join fetch sp.user")
    List<StudentProfile> findAllWithGroupAndUser();
}
