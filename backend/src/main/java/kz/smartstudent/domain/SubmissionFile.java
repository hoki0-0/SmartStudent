package kz.smartstudent.domain;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.time.Instant;

@Entity
@Table(name = "submission_files")
public class SubmissionFile {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "submission_id", nullable = false)
    private Submission submission;

    @Column(name = "stored_file_id", nullable = false, length = 120)
    private String storedFileId;

    @Column(name = "original_file_name", nullable = false, length = 255)
    private String originalFileName;

    @Column(name = "detected_mime_type", nullable = false, length = 120)
    private String detectedMimeType;

    @Column(name = "file_size_bytes", nullable = false)
    private long fileSizeBytes;

    @JdbcTypeCode(SqlTypes.VARBINARY)
    @Column(name = "file_content")
    private byte[] fileContent;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public SubmissionFile() {}

    public SubmissionFile(Submission submission, String storedFileId, String originalFileName, String detectedMimeType, long fileSizeBytes) {
        this(submission, storedFileId, originalFileName, detectedMimeType, fileSizeBytes, null);
    }

    public SubmissionFile(Submission submission, String storedFileId, String originalFileName, String detectedMimeType, long fileSizeBytes, byte[] fileContent) {
        this.submission = submission;
        this.storedFileId = storedFileId;
        this.originalFileName = originalFileName;
        this.detectedMimeType = detectedMimeType;
        this.fileSizeBytes = fileSizeBytes;
        this.fileContent = fileContent;
        this.createdAt = Instant.now();
    }

    public Long getId() { return id; }
    public Submission getSubmission() { return submission; }
    public String getStoredFileId() { return storedFileId; }
    public String getOriginalFileName() { return originalFileName; }
    public String getDetectedMimeType() { return detectedMimeType; }
    public long getFileSizeBytes() { return fileSizeBytes; }
    public byte[] getFileContent() { return fileContent; }
    public Instant getCreatedAt() { return createdAt; }
}
