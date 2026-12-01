package kz.smartstudent.repository;

import kz.smartstudent.domain.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    @Query("""
        select a from Assignment a
        join fetch a.courseOffering co
        join fetch co.subject subj
        join fetch co.group grp
        join fetch co.semester sem
        join fetch co.teacher
        left join fetch a.targetStudent ts
        where co.id in (
            select e.courseOffering.id from Enrollment e where e.student.id = :studentId
        )
        and (ts is null or ts.id = :studentId)
        and (:subjectId is null or subj.id = :subjectId)
        and (:semesterId is null or sem.id = :semesterId)
        order by a.dueAt asc
        """)
    List<Assignment> findForStudent(@Param("studentId") Long studentId,
                                    @Param("subjectId") Long subjectId,
                                    @Param("semesterId") Long semesterId);

    @Query("""
        select a from Assignment a
        join fetch a.courseOffering co
        join fetch co.subject subj
        join fetch co.group grp
        join fetch co.semester sem
        join fetch co.teacher
        left join fetch a.targetStudent ts
        where co.teacher.id = :teacherId
        and (:offeringId is null or co.id = :offeringId)
        order by a.createdAt desc
        """)
    List<Assignment> findForTeacher(@Param("teacherId") Long teacherId,
                                    @Param("offeringId") Long offeringId);

    @Query("""
        select a from Assignment a
        join fetch a.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.semester
        join fetch co.teacher
        left join fetch a.targetStudent
        where a.id = :id
        """)
    Optional<Assignment> findDetailedById(@Param("id") Long id);
}
