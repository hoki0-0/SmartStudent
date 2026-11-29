package kz.smartstudent.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "academic_groups")
public class AcademicGroup {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String code;

    @Column(nullable = false, length = 140)
    private String name;

    @Column(name = "course_year", nullable = false)
    private int courseYear;

    @Column(nullable = false, length = 140)
    private String faculty;

    public AcademicGroup() {}

    public AcademicGroup(String code, String name, int courseYear, String faculty) {
        this.code = code;
        this.name = name;
        this.courseYear = courseYear;
        this.faculty = faculty;
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public int getCourseYear() { return courseYear; }
    public String getFaculty() { return faculty; }
}
