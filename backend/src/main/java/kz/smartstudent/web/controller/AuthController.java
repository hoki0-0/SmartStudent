package kz.smartstudent.web.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import kz.smartstudent.security.AppUserDetails;
import kz.smartstudent.security.LoginRateLimiter;
import kz.smartstudent.service.AcademicService;
import kz.smartstudent.web.dto.AuthDtos.ChangePasswordRequest;
import kz.smartstudent.web.dto.AuthDtos.GroupOptionDto;
import kz.smartstudent.web.dto.AuthDtos.LoginRequest;
import kz.smartstudent.web.dto.AuthDtos.RegisterRequest;
import kz.smartstudent.web.dto.AuthDtos.UserInfoDto;
import kz.smartstudent.web.error.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AuthController {
    private final AuthenticationManager authenticationManager;
    private final LoginRateLimiter rateLimiter;
    private final AcademicService academicService;
    private final HttpSessionSecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public AuthController(AuthenticationManager authenticationManager,
                          LoginRateLimiter rateLimiter,
                          AcademicService academicService) {
        this.authenticationManager = authenticationManager;
        this.rateLimiter = rateLimiter;
        this.academicService = academicService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "UP");
    }

    @GetMapping("/auth/csrf")
    public Map<String, String> csrf(CsrfToken token) {
        return Map.of("headerName", token.getHeaderName(), "token", token.getToken());
    }

    @GetMapping("/auth/groups")
    public List<GroupOptionDto> groups() {
        return academicService.getAvailableGroups();
    }

    @PostMapping("/auth/login")
    public UserInfoDto login(@Valid @RequestBody LoginRequest request,
                             HttpServletRequest httpRequest,
                             HttpServletResponse httpResponse) {
        String rateKey = httpRequest.getRemoteAddr() + "|" + request.email().trim().toLowerCase();
        if (rateLimiter.isBlocked(rateKey)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Слишком много попыток входа. Повторите через минуту.");
        }

        try {
            Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email().trim().toLowerCase(), request.password())
            );
            rateLimiter.recordSuccess(rateKey);

            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);
            securityContextRepository.saveContext(context, httpRequest, httpResponse);

            AppUserDetails principal = (AppUserDetails) auth.getPrincipal();
            return academicService.getUserInfo(principal.getId());
        } catch (DisabledException ex) {
            rateLimiter.recordFailure(rateKey);
            throw new ApiException(HttpStatus.FORBIDDEN, "Учётная запись заблокирована");
        } catch (AuthenticationException ex) {
            rateLimiter.recordFailure(rateKey);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Неверный email или пароль");
        }
    }

    @PostMapping("/auth/register")
    public UserInfoDto register(@Valid @RequestBody RegisterRequest request,
                                HttpServletRequest httpRequest,
                                HttpServletResponse httpResponse) {
        String rateKey = "reg|" + httpRequest.getRemoteAddr();
        if (rateLimiter.isBlocked(rateKey)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Слишком много запросов регистрации. Подождите минуту.");
        }
        rateLimiter.recordFailure(rateKey);

        UserInfoDto created = academicService.registerStudent(request);
        Authentication auth = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(created.email(), request.password())
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);
        return created;
    }

    @PostMapping("/auth/logout")
    public ResponseEntity<Void> logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/auth/me")
    public UserInfoDto me(@AuthenticationPrincipal AppUserDetails principal) {
        return academicService.getUserInfo(principal.getId());
    }

    @PostMapping("/auth/change-password")
    public Map<String, String> changePassword(@AuthenticationPrincipal AppUserDetails principal,
                                              @Valid @RequestBody ChangePasswordRequest request) {
        academicService.changePassword(principal.getId(), request);
        return Map.of("message", "Пароль успешно изменён");
    }
}
