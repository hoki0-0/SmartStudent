package kz.smartstudent.repository;

import kz.smartstudent.domain.Enrollment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface EnrollmentRepository extends JpaRepository<Enrollment, Long> {
    @Query("""
        select e from Enrollment e
        join fetch e.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.semester
        join fetch co.teacher
        where e.student.id = :studentId
        and (:semesterId is null or co.semester.id = :semesterId)
        order by co.semester.startDate desc, co.subject.name asc
        """)
    List<Enrollment> findDetailedByStudentIdAndSemester(@Param("studentId") Long studentId, @Param("semesterId") Long semesterId);

    @Query("""
        select e from Enrollment e
        join fetch e.student
        join fetch e.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.semester
        join fetch co.teacher
        where co.id = :offeringId
        order by e.student.fullName asc
        """)
    List<Enrollment> findDetailedByCourseOfferingId(@Param("offeringId") Long offeringId);

    @Query("""
        select e from Enrollment e
        join fetch e.student
        join fetch e.courseOffering co
        join fetch co.teacher
        where e.id = :id
        """)
    Optional<Enrollment> findDetailedById(@Param("id") Long id);

    boolean existsByStudentIdAndCourseOfferingId(Long studentId, Long courseOfferingId);
}
