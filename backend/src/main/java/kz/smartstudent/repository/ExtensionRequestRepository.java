package kz.smartstudent.repository;

import kz.smartstudent.domain.ExtensionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ExtensionRequestRepository extends JpaRepository<ExtensionRequest, Long> {
    @Query("""
        select er from ExtensionRequest er
        join fetch er.assignment a
        join fetch a.courseOffering co
        join fetch co.group
        join fetch co.subject
        join fetch er.student
        where er.student.id = :studentId
        order by er.createdAt desc
        """)
    List<ExtensionRequest> findDetailedByStudentId(@Param("studentId") Long studentId);

    @Query("""
        select er from ExtensionRequest er
        join fetch er.assignment a
        join fetch a.courseOffering co
        join fetch co.group
        join fetch co.subject
        join fetch er.student
        where co.teacher.id = :teacherId
        order by er.createdAt desc
        """)
    List<ExtensionRequest> findForTeacher(@Param("teacherId") Long teacherId);

    @Query("""
        select er from ExtensionRequest er
        join fetch er.assignment a
        join fetch a.courseOffering co
        join fetch co.group
        join fetch co.subject
        join fetch co.teacher
        join fetch er.student
        where er.id = :id
        """)
    Optional<ExtensionRequest> findDetailedById(@Param("id") Long id);

    boolean existsByAssignmentIdAndStudentIdAndStatus(Long assignmentId, Long studentId, String status);

    void deleteByAssignmentId(Long assignmentId);
}
