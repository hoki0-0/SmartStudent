package kz.smartstudent.domain;

import jakarta.persistence.*;

@Entity
@Table(name = "subjects")
public class Subject {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 32)
    private String code;

    @Column(nullable = false, length = 160)
    private String name;

    @Column(nullable = false)
    private int credits;

    @Column(nullable = false, length = 140)
    private String department;

    public Subject() {}

    public Subject(String code, String name, int credits, String department) {
        this.code = code;
        this.name = name;
        this.credits = credits;
        this.department = department;
    }

    public Long getId() { return id; }
    public String getCode() { return code; }
    public String getName() { return name; }
    public int getCredits() { return credits; }
    public String getDepartment() { return department; }
}
