package ru.urfu.slivky.web;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import ru.urfu.slivky.model.ApplicationStatus;
import ru.urfu.slivky.service.ProfileService;
import ru.urfu.slivky.service.TaskApplicationService;
import ru.urfu.slivky.web.dto.MyApplicationResponse;
import ru.urfu.slivky.web.dto.ProfileResponse;
import ru.urfu.slivky.web.dto.ProfileUpdateRequest;
import ru.urfu.slivky.web.dto.TaskApplicationResponse;

import java.util.List;

@RestController
@RequestMapping("/api/me")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;
    private final TaskApplicationService taskApplicationService;

    @GetMapping
    public ProfileResponse me() {
        return profileService.getMe();
    }

    @PatchMapping
    public ProfileResponse update(@Valid @RequestBody ProfileUpdateRequest request) {
        return profileService.updateProfile(request);
    }

    /**
     * Отклики волонтёра на задачи (роль VOLUNTEER).
     */
    @GetMapping("/applications")
    public List<MyApplicationResponse> myApplications() {
        return taskApplicationService.listMine();
    }

    @DeleteMapping("/applications/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void withdrawApplication(@PathVariable Long id) {
        taskApplicationService.withdraw(id);
    }

    /**
     * Отклики на задачи, созданные текущим пользователем (роли PET_OWNER, SHELTER_STAFF, ADMIN).
     */
    @GetMapping("/created-task-applications")
    public List<TaskApplicationResponse> createdTaskApplications() {
        return taskApplicationService.listForCreator();
    }

    @PatchMapping("/created-task-applications/{id}/status")
    public TaskApplicationResponse updateApplicationStatus(
            @PathVariable Long id,
            @RequestParam ApplicationStatus status
    ) {
        return taskApplicationService.updateStatus(id, status);
    }
}