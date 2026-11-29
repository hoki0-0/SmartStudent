package kz.smartstudent.repository;

import kz.smartstudent.domain.IndividualStudyPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface IndividualStudyPlanRepository extends JpaRepository<IndividualStudyPlan, Long> {
    @Query("""
        select p from IndividualStudyPlan p
        join fetch p.semester s
        join fetch p.subject subj
        where p.student.id = :studentId
        and (:semesterId is null or s.id = :semesterId)
        order by s.startDate asc, subj.code asc
        """)
    List<IndividualStudyPlan> findDetailedByStudentIdAndSemester(@Param("studentId") Long studentId, @Param("semesterId") Long semesterId);
}
