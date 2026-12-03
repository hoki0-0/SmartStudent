package kz.smartstudent.service;

import kz.smartstudent.web.error.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.net.MalformedURLException;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

/**
 * Stores uploaded student submissions outside any public web directory under random UUID names.
 * Never trusts client-provided Content-Type or raw file paths; verifies magic bytes and UTF-8 integrity.
 */
@Service
public class FileStorageService {
    private static final Set<String> TEXT_EXTENSIONS = Set.of(
        "txt", "py", "sql", "java", "md", "csv", "json", "html", "css", "js", "ts", "cpp", "c", "cs", "xml"
    );
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
        "pdf", "docx", "xlsx", "pptx", "zip",
        "png", "jpg", "jpeg", "webp",
        "txt", "py", "sql", "java", "md", "csv", "json", "html", "css", "js", "ts", "cpp", "c", "cs", "xml"
    );

    private final Path rootDir;
    private final long maxFileSizeBytes;

    public FileStorageService(
        @Value("${app.storage.upload-dir:./storage/uploads}") String uploadDir,
        @Value("${app.storage.max-file-size-bytes:10485760}") long maxFileSizeBytes
    ) {
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
        this.maxFileSizeBytes = maxFileSizeBytes;
        try {
            Files.createDirectories(this.rootDir);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot initialize private upload directory", e);
        }
    }

    public record StoredFileInfo(
        String storedFileId,
        String safeDisplayName,
        String detectedMimeType,
        long sizeBytes
    ) {}

    public record ValidatedFile(
        String storedFileId,
        String safeDisplayName,
        String detectedMimeType,
        long sizeBytes,
        byte[] bytes
    ) {}

    public ValidatedFile validateAndPrepareFile(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Файл пустой или не передан");
        }
        if (file.getSize() > maxFileSizeBytes) {
            throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "Размер файла превышает допустимый лимит 15 МБ");
        }

        byte[] header;
        byte[] allBytes;
        try {
            allBytes = file.getBytes();
            header = allBytes.length > 16 ? java.util.Arrays.copyOf(allBytes, 16) : allBytes;
        } catch (IOException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Не удалось прочитать загруженный файл");
        }

        String rawName = file.getOriginalFilename() == null || file.getOriginalFilename().isBlank()
            ? "attachment"
            : file.getOriginalFilename();
        String baseName = Paths.get(rawName).getFileName().toString()
            .replaceAll("[^a-zA-Z0-9._\\-а-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ ]", "_");
        if (baseName.length() > 180) {
            baseName = baseName.substring(0, 180);
        }

        String ext = extractExtension(baseName);
        if (ext.isEmpty()) {
            ext = inferExtensionFromMagic(header);
            if (!ext.isEmpty()) {
                baseName = baseName + "." + ext;
            }
        }
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Недопустимый формат файла (" + baseName + "). Разрешены: PDF, DOCX, XLSX, PPTX, ZIP, PNG, JPG, WEBP, PY, SQL, TXT, CSV, JAVA, JS, CPP, MD");
        }

        DetectedType detected = detectAndVerifyType(ext, header, allBytes);
        String storedId = UUID.randomUUID() + "." + detected.canonicalExt();
        return new ValidatedFile(storedId, baseName, detected.mimeType(), allBytes.length, allBytes);
    }

    public StoredFileInfo storeSubmissionFile(MultipartFile file) {
        ValidatedFile prepared = validateAndPrepareFile(file);
        Path target = rootDir.resolve(prepared.storedFileId()).normalize();
        if (!target.startsWith(rootDir)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Некорректный путь сохранения файла");
        }

        try {
            Files.write(target, prepared.bytes(), StandardOpenOption.CREATE_NEW);
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Ошибка сохранения файла на сервере");
        }

        return new StoredFileInfo(prepared.storedFileId(), prepared.safeDisplayName(), prepared.detectedMimeType(), prepared.sizeBytes());
    }

    public Resource loadFromDbOrDisk(byte[] dbContent, String storedFileId) {
        if (dbContent != null && dbContent.length > 0) {
            return new ByteArrayResource(dbContent);
        }
        return loadAsResource(storedFileId);
    }

    public Resource loadAsResource(String storedFileId) {
        if (storedFileId == null || storedFileId.isBlank() || storedFileId.contains("..") || storedFileId.contains("/") || storedFileId.contains("\\")) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Файл не найден");
        }
        Path target = rootDir.resolve(storedFileId).normalize();
        if (!target.startsWith(rootDir) || !Files.exists(target)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Файл не найден");
        }
        try {
            return new UrlResource(target.toUri());
        } catch (MalformedURLException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Ошибка чтения файла");
        }
    }

    private record DetectedType(String canonicalExt, String mimeType) {}

    private String inferExtensionFromMagic(byte[] h) {
        if (startsWith(h, 0x25, 0x50, 0x44, 0x46, 0x2D)) return "pdf";
        if (startsWith(h, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) return "png";
        if (startsWith(h, 0xFF, 0xD8, 0xFF)) return "jpg";
        if (isWebp(h)) return "webp";
        if (startsWith(h, 0x50, 0x4B, 0x03, 0x04)) return "zip";
        return "";
    }

    private boolean isWebp(byte[] h) {
        return h.length >= 12
            && (h[0] & 0xFF) == 0x52 && (h[1] & 0xFF) == 0x49 && (h[2] & 0xFF) == 0x46 && (h[3] & 0xFF) == 0x46
            && (h[8] & 0xFF) == 0x57 && (h[9] & 0xFF) == 0x45 && (h[10] & 0xFF) == 0x42 && (h[11] & 0xFF) == 0x50;
    }

    private DetectedType detectAndVerifyType(String ext, byte[] h, byte[] allBytes) {
        if (startsWith(h, 0x25, 0x50, 0x44, 0x46, 0x2D)) { // %PDF-
            if (!"pdf".equals(ext)) throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое файла (PDF) не соответствует расширению");
            return new DetectedType("pdf", "application/pdf");
        }
        if (startsWith(h, 0x50, 0x4B, 0x03, 0x04)) { // PK.. (ZIP / DOCX / XLSX / PPTX)
            if ("docx".equals(ext)) {
                return new DetectedType("docx", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
            }
            if ("xlsx".equals(ext)) {
                return new DetectedType("xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
            }
            if ("pptx".equals(ext)) {
                return new DetectedType("pptx", "application/vnd.openxmlformats-officedocument.presentationml.presentation");
            }
            if ("zip".equals(ext)) {
                return new DetectedType("zip", "application/zip");
            }
            throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое архива не соответствует расширению");
        }
        if (startsWith(h, 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A)) { // PNG
            if (!"png".equals(ext)) throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое PNG не соответствует расширению");
            return new DetectedType("png", "image/png");
        }
        if (startsWith(h, 0xFF, 0xD8, 0xFF)) { // JPEG
            if (!"jpg".equals(ext) && !"jpeg".equals(ext)) throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое JPEG не соответствует расширению");
            return new DetectedType("jpg", "image/jpeg");
        }
        if (isWebp(h)) {
            if (!"webp".equals(ext)) throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое WEBP не соответствует расширению");
            return new DetectedType("webp", "image/webp");
        }
        if (TEXT_EXTENSIONS.contains(ext)) {
            validateSafeUtf8Text(allBytes);
            return new DetectedType(ext, "text/plain; charset=utf-8");
        }
        throw new ApiException(HttpStatus.BAD_REQUEST, "Содержимое файла не прошло проверку безопасности (подпись файла не совпадает с типом)");
    }

    private void validateSafeUtf8Text(byte[] bytes) {
        for (byte b : bytes) {
            if (b == 0x00) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "Бинарные файлы запрещены под текстовым расширением");
            }
        }
        try {
            StandardCharsets.UTF_8.newDecoder()
                .onMalformedInput(CodingErrorAction.REPORT)
                .onUnmappableCharacter(CodingErrorAction.REPORT)
                .decode(ByteBuffer.wrap(bytes));
        } catch (CharacterCodingException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Текстовый файл должен быть в кодировке UTF-8");
        }
    }

    private boolean startsWith(byte[] data, int... magic) {
        if (data.length < magic.length) return false;
        for (int i = 0; i < magic.length; i++) {
            if ((data[i] & 0xFF) != magic[i]) return false;
        }
        return true;
    }

    private String extractExtension(String name) {
        int idx = name.lastIndexOf('.');
        if (idx < 0 || idx == name.length() - 1) return "";
        return name.substring(idx + 1).toLowerCase(Locale.ROOT);
    }
}
