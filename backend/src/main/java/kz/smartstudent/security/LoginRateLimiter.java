package kz.smartstudent.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class LoginRateLimiter {
    private final int maxAttempts;
    private final long windowSeconds;
    private final ConcurrentHashMap<String, Deque<Instant>> attempts = new ConcurrentHashMap<>();

    public LoginRateLimiter(
        @Value("${app.security.login-rate-limit-max-attempts:5}") int maxAttempts,
        @Value("${app.security.login-rate-limit-window-seconds:60}") long windowSeconds
    ) {
        this.maxAttempts = maxAttempts;
        this.windowSeconds = windowSeconds;
    }

    public boolean isBlocked(String key) {
        Deque<Instant> queue = attempts.get(key);
        if (queue == null) return false;
        Instant cutoff = Instant.now().minusSeconds(windowSeconds);
        synchronized (queue) {
            while (!queue.isEmpty() && queue.peekFirst().isBefore(cutoff)) {
                queue.pollFirst();
            }
            return queue.size() >= maxAttempts;
        }
    }

    public void recordFailure(String key) {
        Deque<Instant> queue = attempts.computeIfAbsent(key, k -> new ArrayDeque<>());
        Instant now = Instant.now();
        Instant cutoff = now.minusSeconds(windowSeconds);
        synchronized (queue) {
            while (!queue.isEmpty() && queue.peekFirst().isBefore(cutoff)) {
                queue.pollFirst();
            }
            queue.addLast(now);
        }
    }

    public void recordSuccess(String key) {
        attempts.remove(key);
    }
}
