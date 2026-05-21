package ru.urfu.slivky.web.dto;

import ru.urfu.slivky.model.ApplicationStatus;
import ru.urfu.slivky.model.TaskType;

import java.time.LocalDateTime;

public record TaskApplicationResponse(
        Long id,
        Long taskId,
        String taskTitle,
        TaskType taskType,
        Long volunteerId,
        String volunteerName,
        String volunteerEmail,
        String message,
        ApplicationStatus status,
        LocalDateTime createdAt
) {
}