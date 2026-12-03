package kz.smartstudent.repository;

import kz.smartstudent.domain.CourseOffering;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface CourseOfferingRepository extends JpaRepository<CourseOffering, Long> {
    @Query("select co from CourseOffering co join fetch co.subject join fetch co.group join fetch co.semester join fetch co.teacher where co.teacher.id = :teacherId order by co.semester.startDate desc, co.subject.name asc")
    List<CourseOffering> findDetailedByTeacherId(@Param("teacherId") Long teacherId);

    @Query("select co from CourseOffering co join fetch co.subject join fetch co.group join fetch co.semester join fetch co.teacher where co.id = :id")
    Optional<CourseOffering> findDetailedById(@Param("id") Long id);

    @Query("select co from CourseOffering co join fetch co.subject join fetch co.semester where co.group.id = :groupId and co.semester.current = true")
    List<CourseOffering> findCurrentByGroupId(@Param("groupId") Long groupId);

    @Query("select co from CourseOffering co join fetch co.subject join fetch co.group join fetch co.semester join fetch co.teacher where co.semester.current = true order by co.teacher.fullName asc, co.subject.name asc")
    List<CourseOffering> findAllCurrentDetailed();
}
