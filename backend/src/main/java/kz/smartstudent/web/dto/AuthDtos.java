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

    public record RegisterRequest(
        @NotBlank(message = "Укажите ФИО")
        @Size(min = 2, max = 140)
        String fullName,

        @NotBlank(message = "Укажите email")
        @Email(message = "Некорректный формат email")
        @Size(max = 160)
        String email,

        @NotBlank(message = "Выберите группу")
        @Size(max = 40)
        String groupCode,

        @NotBlank(message = "Придумайте пароль (минимум 6 символов)")
        @Size(min = 6, max = 128)
        String password
    ) {}

    public record GroupOptionDto(
        Long id,
        String code,
        String name,
        int courseYear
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

    public record ChangePasswordRequest(
        @NotBlank(message = "Введите текущий пароль")
        @Size(min = 4, max = 128)
        String currentPassword,

        @NotBlank(message = "Введите новый пароль (минимум 6 символов)")
        @Size(min = 6, max = 128)
        String newPassword
    ) {}
}
