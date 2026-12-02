package kz.smartstudent.repository;

import kz.smartstudent.domain.AssignmentFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface AssignmentFileRepository extends JpaRepository<AssignmentFile, Long> {
    @Query("select af from AssignmentFile af where af.assignment.id in :assignmentIds order by af.id asc")
    List<AssignmentFile> findByAssignmentIds(@Param("assignmentIds") Collection<Long> assignmentIds);

    Optional<AssignmentFile> findByIdAndAssignmentId(Long id, Long assignmentId);

    @Modifying
    @Query("delete from AssignmentFile af where af.assignment.id = :assignmentId")
    void deleteByAssignmentId(@Param("assignmentId") Long assignmentId);
}
