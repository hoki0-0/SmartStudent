package kz.smartstudent.repository;

import kz.smartstudent.domain.SubmissionFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface SubmissionFileRepository extends JpaRepository<SubmissionFile, Long> {
    @Query("select sf from SubmissionFile sf where sf.submission.id in :submissionIds order by sf.id asc")
    List<SubmissionFile> findBySubmissionIds(@Param("submissionIds") Collection<Long> submissionIds);

    Optional<SubmissionFile> findByIdAndSubmissionId(Long id, Long submissionId);

    @Modifying
    @Query("delete from SubmissionFile sf where sf.submission.assignment.id = :assignmentId")
    void deleteByAssignmentId(@Param("assignmentId") Long assignmentId);
}
