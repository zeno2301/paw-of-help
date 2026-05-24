package ru.urfu.slivky.web;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import ru.urfu.slivky.model.ApplicationStatus;
import ru.urfu.slivky.service.TaskApplicationService;
import ru.urfu.slivky.web.dto.TaskApplicationResponse;

import java.util.List;

@RestController
@RequestMapping("/api/responses")
@RequiredArgsConstructor
public class ResponseController {

    private final TaskApplicationService taskApplicationService;

    @GetMapping("/to-me")
    @PreAuthorize("hasAnyRole('PET_OWNER', 'SHELTER_STAFF', 'ADMIN')")
    public List<TaskApplicationResponse> getResponsesToMe() {
        return taskApplicationService.listForCreator();
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('PET_OWNER', 'SHELTER_STAFF', 'ADMIN')")
    public TaskApplicationResponse updateResponseStatus(
            @PathVariable Long id,
            @RequestParam ApplicationStatus status
    ) {
        return taskApplicationService.updateStatus(id, status);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('PET_OWNER', 'SHELTER_STAFF', 'ADMIN')")
    public void deleteResponse(@PathVariable Long id) {
        taskApplicationService.deleteByCreator(id);
    }
}