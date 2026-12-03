package kz.smartstudent.repository;

import kz.smartstudent.domain.Submission;
import kz.smartstudent.domain.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    List<Submission> findByStudentIdAndAssignmentIdOrderByAttemptNumberDesc(Long studentId, Long assignmentId);

    @Query("select coalesce(max(s.attemptNumber), 0) from Submission s where s.assignment.id = :assignmentId and s.student.id = :studentId")
    int findMaxAttemptNumber(@Param("assignmentId") Long assignmentId, @Param("studentId") Long studentId);

    @Query("""
        select s from Submission s
        join fetch s.assignment a
        join fetch a.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.teacher
        join fetch s.student
        where s.id = :id
        """)
    Optional<Submission> findDetailedById(@Param("id") Long id);

    @Query("""
        select s from Submission s
        join fetch s.assignment a
        join fetch a.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch s.student
        where co.teacher.id = :teacherId
        and (:offeringId is null or co.id = :offeringId)
        and (:status is null or s.status = :status)
        order by s.submittedAt desc
        """)
    List<Submission> findForTeacher(@Param("teacherId") Long teacherId,
                                    @Param("offeringId") Long offeringId,
                                    @Param("status") SubmissionStatus status);

    @Query("""
        select s from Submission s
        join fetch s.assignment a
        join fetch a.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch s.student
        where s.student.id = :studentId and a.id in :assignmentIds
        order by s.attemptNumber desc
        """)
    List<Submission> findByStudentIdAndAssignmentIds(@Param("studentId") Long studentId,
                                                     @Param("assignmentIds") List<Long> assignmentIds);

    @Query("select s.assignment.id, count(distinct s.student.id) from Submission s where s.assignment.id in :assignmentIds group by s.assignment.id")
    List<Object[]> countDistinctStudentsByAssignmentIds(@Param("assignmentIds") List<Long> assignmentIds);

    @Query("select s from Submission s join fetch s.student where s.assignment.id = :assignmentId order by s.attemptNumber desc")
    List<Submission> findDetailedByAssignmentId(@Param("assignmentId") Long assignmentId);

    void deleteByAssignmentId(Long assignmentId);
}
