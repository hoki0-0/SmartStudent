package kz.smartstudent.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity
@Table(name = "course_materials")
public class CourseMaterial {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "course_offering_id")
    private CourseOffering courseOffering;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id")
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private User author;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "original_file_name", nullable = false, length = 255)
    private String originalFileName;

    @Column(name = "detected_mime_type", nullable = false, length = 120)
    private String detectedMimeType;

    @Column(name = "file_size_bytes", nullable = false)
    private long fileSizeBytes;

    @JdbcTypeCode(SqlTypes.VARBINARY)
    @Column(name = "file_content", nullable = false)
    private byte[] fileContent;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public CourseMaterial() {}

    public CourseMaterial(CourseOffering courseOffering, Subject subject, User author,
                          String title, String description,
                          String originalFileName, String detectedMimeType,
                          long fileSizeBytes, byte[] fileContent) {
        this.courseOffering = courseOffering;
        this.subject = subject;
        this.author = author;
        this.title = title;
        this.description = description;
        this.originalFileName = originalFileName;
        this.detectedMimeType = detectedMimeType;
        this.fileSizeBytes = fileSizeBytes;
        this.fileContent = fileContent;
    }

    public Long getId() { return id; }
    public CourseOffering getCourseOffering() { return courseOffering; }
    public Subject getSubject() { return subject; }
    public User getAuthor() { return author; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getOriginalFileName() { return originalFileName; }
    public String getDetectedMimeType() { return detectedMimeType; }
    public long getFileSizeBytes() { return fileSizeBytes; }
    public byte[] getFileContent() { return fileContent; }
    public Instant getCreatedAt() { return createdAt; }
}
