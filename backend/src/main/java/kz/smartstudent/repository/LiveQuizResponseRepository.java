package kz.smartstudent.repository;

import kz.smartstudent.domain.LiveQuizResponse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface LiveQuizResponseRepository extends JpaRepository<LiveQuizResponse, Long> {
    @Query("select r from LiveQuizResponse r join fetch r.student where r.session.id = :sessionId")
    List<LiveQuizResponse> findDetailedBySessionId(@Param("sessionId") Long sessionId);

    boolean existsBySessionIdAndStudentIdAndQuestionId(Long sessionId, Long studentId, Long questionId);
}
