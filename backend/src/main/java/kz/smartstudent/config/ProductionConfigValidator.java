package kz.smartstudent.config;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.util.Arrays;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Enforces mandatory production secrets and safe database/CORS settings outside the dev/test profiles.
 * Application fails fast at startup if required environment variables are missing.
 */
@Component
public class ProductionConfigValidator {
    private final Environment environment;

    @Value("${spring.datasource.url:}")
    private String datasourceUrl;

    @Value("${spring.datasource.username:}")
    private String datasourceUsername;

    @Value("${spring.datasource.password:}")
    private String datasourcePassword;

    @Value("${app.security.secret-pepper:}")
    private String secretPepper;

    @Value("${app.cors.allowed-origins:}")
    private String allowedOrigins;

    public ProductionConfigValidator(Environment environment) {
        this.environment = environment;
    }

    @PostConstruct
    public void validate() {
        Set<String> profiles = Arrays.stream(environment.getActiveProfiles()).collect(Collectors.toSet());
        if (profiles.contains("dev") || profiles.contains("test")) {
            return;
        }

        if (datasourceUrl.isBlank() || datasourceUrl.toLowerCase().contains("jdbc:h2:")) {
            throw new IllegalStateException("Production profile requires PostgreSQL SPRING_DATASOURCE_URL (H2 is forbidden outside dev).");
        }
        if (datasourceUsername.isBlank() || datasourcePassword.isBlank()) {
            throw new IllegalStateException("Production profile requires SPRING_DATASOURCE_USERNAME and SPRING_DATASOURCE_PASSWORD.");
        }
        if (secretPepper.isBlank() || secretPepper.length() < 32) {
            throw new IllegalStateException("Production profile requires APP_SECURITY_PEPPER environment variable (minimum 32 characters).");
        }
        if (allowedOrigins.isBlank() || allowedOrigins.contains("*")) {
            throw new IllegalStateException("Production profile requires explicit APP_CORS_ALLOWED_ORIGINS without wildcard '*'.");
        }
    }
}
