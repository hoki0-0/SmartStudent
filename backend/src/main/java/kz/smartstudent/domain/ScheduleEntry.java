package kz.smartstudent.domain;

import jakarta.persistence.*;
import java.time.LocalTime;

@Entity
@Table(name = "schedule_entries")
public class ScheduleEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "course_offering_id", nullable = false)
    private CourseOffering courseOffering;

    @Column(name = "day_of_week", nullable = false)
    private int dayOfWeek;

    @Enumerated(EnumType.STRING)
    @Column(name = "week_type", nullable = false, length = 16)
    private WeekType weekType = WeekType.ALL;

    @Column(name = "start_time", nullable = false)
    private LocalTime startTime;

    @Column(name = "end_time", nullable = false)
    private LocalTime endTime;

    @Column(nullable = false, length = 40)
    private String room;

    @Column(name = "lesson_type", nullable = false, length = 32)
    private String lessonType;

    public ScheduleEntry() {}

    public ScheduleEntry(CourseOffering courseOffering, int dayOfWeek, WeekType weekType, LocalTime startTime, LocalTime endTime, String room, String lessonType) {
        this.courseOffering = courseOffering;
        this.dayOfWeek = dayOfWeek;
        this.weekType = weekType;
        this.startTime = startTime;
        this.endTime = endTime;
        this.room = room;
        this.lessonType = lessonType;
    }

    public Long getId() { return id; }
    public CourseOffering getCourseOffering() { return courseOffering; }
    public int getDayOfWeek() { return dayOfWeek; }
    public WeekType getWeekType() { return weekType; }
    public LocalTime getStartTime() { return startTime; }
    public LocalTime getEndTime() { return endTime; }
    public String getRoom() { return room; }
    public String getLessonType() { return lessonType; }
}
