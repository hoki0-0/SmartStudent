package kz.smartstudent.repository;

import kz.smartstudent.domain.KudosTransfer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;

public interface KudosTransferRepository extends JpaRepository<KudosTransfer, Long> {
    long countBySenderIdAndTransferDate(Long senderId, LocalDate transferDate);
}
