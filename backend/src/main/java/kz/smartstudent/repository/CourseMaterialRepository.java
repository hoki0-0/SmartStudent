package kz.smartstudent.repository;

import kz.smartstudent.domain.CourseMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface CourseMaterialRepository extends JpaRepository<CourseMaterial, Long> {
    @Query("""
        select m from CourseMaterial m
        left join fetch m.courseOffering co
        left join fetch co.subject
        left join fetch co.group
        left join fetch m.subject
        join fetch m.author
        where m.courseOffering is null
           or m.courseOffering.id in :offeringIds
           or m.author.id = :userId
        order by m.createdAt desc
        """)
    List<CourseMaterial> findVisibleForUser(@Param("offeringIds") List<Long> offeringIds,
                                            @Param("userId") Long userId);

    @Query("""
        select m from CourseMaterial m
        left join fetch m.courseOffering co
        left join fetch co.subject
        left join fetch co.group
        left join fetch m.subject
        join fetch m.author
        where m.id = :id
        """)
    Optional<CourseMaterial> findDetailedById(@Param("id") Long id);
}
