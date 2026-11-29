package kz.smartstudent.web.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import kz.smartstudent.domain.Role;

public final class AuthDtos {
    private AuthDtos() {}

    public record LoginRequest(
        @NotBlank(message = "Укажите email")
        @Email(message = "Некорректный формат email")
        @Size(max = 160)
        String email,

        @NotBlank(message = "Введите пароль")
        @Size(min = 4, max = 128)
        String password
    ) {}

    public record UserInfoDto(
        Long id,
        String email,
        String fullName,
        Role role,
        String groupCode,
        String groupName,
        Integer courseYear,
        String studentCardNumber
    ) {}
}
