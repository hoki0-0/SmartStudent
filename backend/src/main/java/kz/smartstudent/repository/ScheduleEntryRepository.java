package kz.smartstudent.repository;

import kz.smartstudent.domain.ScheduleEntry;
import kz.smartstudent.domain.WeekType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;

public interface ScheduleEntryRepository extends JpaRepository<ScheduleEntry, Long> {
    @Query("""
        select se from ScheduleEntry se
        join fetch se.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.semester
        join fetch co.teacher
        where co.id in (
            select e.courseOffering.id from Enrollment e where e.student.id = :studentId
        )
        and (:semesterId is null or co.semester.id = :semesterId)
        and se.weekType in :weekTypes
        order by se.dayOfWeek asc, se.startTime asc
        """)
    List<ScheduleEntry> findStudentSchedule(@Param("studentId") Long studentId,
                                            @Param("semesterId") Long semesterId,
                                            @Param("weekTypes") List<WeekType> weekTypes);

    @Query("""
        select se from ScheduleEntry se
        join fetch se.courseOffering co
        join fetch co.subject
        join fetch co.group
        join fetch co.semester
        join fetch co.teacher
        where co.teacher.id = :teacherId
        and (:semesterId is null or co.semester.id = :semesterId)
        and se.weekType in :weekTypes
        order by se.dayOfWeek asc, se.startTime asc
        """)
    List<ScheduleEntry> findTeacherSchedule(@Param("teacherId") Long teacherId,
                                            @Param("semesterId") Long semesterId,
                                            @Param("weekTypes") List<WeekType> weekTypes);
}
