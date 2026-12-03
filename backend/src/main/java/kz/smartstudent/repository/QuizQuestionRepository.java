package kz.smartstudent.repository;

import kz.smartstudent.domain.QuizQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface QuizQuestionRepository extends JpaRepository<QuizQuestion, Long> {
    @Query("""
        select q from QuizQuestion q
        join fetch q.subject
        join fetch q.author
        where (:subjectId is null or q.subject.id = :subjectId)
        order by q.id asc
        """)
    List<QuizQuestion> findDetailedBySubjectId(@Param("subjectId") Long subjectId);

    @Query("""
        select q from QuizQuestion q
        join fetch q.subject
        join fetch q.author
        where q.author.id = :authorId
        order by q.createdAt desc
        """)
    List<QuizQuestion> findByAuthorId(@Param("authorId") Long authorId);

    @Query("""
        select q from QuizQuestion q
        join fetch q.subject
        join fetch q.author
        where q.id = :id
        """)
    Optional<QuizQuestion> findDetailedById(@Param("id") Long id);
}
