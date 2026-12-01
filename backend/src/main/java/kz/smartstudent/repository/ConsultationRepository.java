package kz.smartstudent.repository;

import kz.smartstudent.domain.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface ConsultationRepository extends JpaRepository<Consultation, Long> {
    @Query("select c from Consultation c join fetch c.student join fetch c.teacher where c.student.id = :studentId order by c.createdAt desc")
    List<Consultation> findByStudentId(@Param("studentId") Long studentId);

    @Query("select c from Consultation c join fetch c.student join fetch c.teacher where c.teacher.id = :teacherId order by c.createdAt desc")
    List<Consultation> findByTeacherId(@Param("teacherId") Long teacherId);

    @Query("select c from Consultation c join fetch c.student join fetch c.teacher where c.id = :id")
    Optional<Consultation> findDetailedById(@Param("id") Long id);
}
