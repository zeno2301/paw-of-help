package ru.urfu.slivky.service;

import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import ru.urfu.slivky.exception.BadRequestException;
import ru.urfu.slivky.exception.NotFoundException;
import ru.urfu.slivky.model.*;
import ru.urfu.slivky.repository.TaskApplicationRepository;
import ru.urfu.slivky.repository.TaskRepository;
import ru.urfu.slivky.security.CurrentUser;
import ru.urfu.slivky.web.dto.MyApplicationResponse;
import ru.urfu.slivky.web.dto.TaskApplicationRequest;
import ru.urfu.slivky.web.dto.TaskApplicationResponse;

import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
public class TaskApplicationService {

    private final TaskRepository taskRepository;
    private final TaskApplicationRepository applicationRepository;

    @Transactional
    public TaskApplicationResponse apply(Long taskId, TaskApplicationRequest req) {
        User volunteer = CurrentUser.get();
        if (volunteer.getRole() != UserRole.VOLUNTEER) {
            throw new AccessDeniedException("Only volunteers can apply");
        }
        Task task = taskRepository.findDetailById(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        if (task.getStatus() != TaskStatus.OPEN) {
            throw new BadRequestException("Task is not open for applications");
        }
        if (applicationRepository.existsByTaskIdAndVolunteerId(taskId, volunteer.getId())) {
            throw new BadRequestException("You already applied to this task");
        }

        // Определяем владельца задачи (создателя задачи или представителя приюта)
        Long taskCreatorId = determineTaskOwnerId(task);
        if (taskCreatorId == null) {
            throw new BadRequestException("Cannot determine task owner");
        }

        TaskApplication app = new TaskApplication();
        app.setTask(task);
        app.setVolunteer(volunteer);
        app.setMessage(req.message());
        app.setStatus(ApplicationStatus.PENDING);
        // Сохраняем ID владельца задачи для быстрого поиска
        app.setTaskCreatorId(taskCreatorId);
        applicationRepository.save(app);

        return toResponse(app);
    }

    @Transactional(readOnly = true)
    public List<TaskApplicationResponse> listForTask(Long taskId) {
        Task task = taskRepository.findDetailById(taskId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        User actor = CurrentUser.get();
        assertTaskOwner(task, actor);

        return applicationRepository.findByTaskIdOrderByCreatedAtDesc(taskId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TaskApplicationResponse> listForCreator() {
        User creator = CurrentUser.get();
        
        if (!(creator.getRole() == UserRole.PET_OWNER ||
              creator.getRole() == UserRole.SHELTER_STAFF ||
              creator.getRole() == UserRole.ADMIN)) {
            throw new AccessDeniedException("Only task creators can view applications to their tasks");
        }

        if (creator.getRole() == UserRole.ADMIN) {
            return applicationRepository.findAllByOrderByCreatedAtDesc().stream()
                    .map(this::toResponse)
                    .toList();
        }

        List<TaskApplication> apps = applicationRepository.findForUser(creator.getId());

        // ========== ОТЛАДКА ==========
        System.out.println("=== DEBUG listForCreator ===");
        System.out.println("User ID: " + creator.getId() + " | Name: " + creator.getFullName() + " | Role: " + creator.getRole());
        System.out.println("Found applications: " + apps.size());

        if (apps.isEmpty()) {
            System.out.println("WARNING: No applications found for this user!");
        } else {
            apps.forEach(app -> {
                System.out.println(String.format("App ID: %d | Task: %s | Volunteer: %s | Status: %s | CreatedAt: %s",
                    app.getId(),
                    app.getTask() != null ? app.getTask().getTitle() : "NULL",
                    app.getVolunteer() != null ? app.getVolunteer().getFullName() : "NULL",
                    app.getStatus(),
                    app.getCreatedAt()));
            });
        }
        // =============================

        return apps.stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<MyApplicationResponse> listMine() {
        User volunteer = CurrentUser.get();
        if (volunteer.getRole() != UserRole.VOLUNTEER) {
            throw new AccessDeniedException("Only volunteers have applications");
        }
        return applicationRepository.findByVolunteer_IdOrderByCreatedAtDesc(volunteer.getId()).stream()
                .map(a -> new MyApplicationResponse(
                        a.getId(),
                        a.getTask().getId(),
                        a.getTask().getTitle(),
                        a.getMessage(),
                        a.getStatus(),
                        a.getCreatedAt()
                ))
                .toList();
    }

    @Transactional
    public void withdraw(Long applicationId) {
        User volunteer = CurrentUser.get();
        TaskApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new NotFoundException("Application not found"));
        if (!Objects.equals(app.getVolunteer().getId(), volunteer.getId())) {
            throw new AccessDeniedException("Not your application");
        }
        if (app.getStatus() != ApplicationStatus.PENDING) {
            throw new BadRequestException("Can only withdraw pending applications");
        }
        applicationRepository.delete(app);
    }

    @Transactional
    public TaskApplicationResponse updateStatus(Long applicationId, ApplicationStatus newStatus) {
        User actor = CurrentUser.get();
        TaskApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new NotFoundException("Application not found"));
        
        // Проверяем, что текущий пользователь является создателем задачи или представителем приюта
        if (!isTaskOwnerOrShelterRepresentative(app, actor)) {
            throw new AccessDeniedException("Only the task creator or shelter representative can update application status");
        }
        
        if (app.getStatus() == ApplicationStatus.PENDING) {
            app.setStatus(newStatus);
            applicationRepository.save(app);
        } else {
            throw new BadRequestException("Cannot change status of a non-pending application");
        }
        
        return toResponse(app);
    }

    @Transactional
    public void deleteByCreator(Long applicationId) {
        User actor = CurrentUser.get();
        TaskApplication app = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new NotFoundException("Application not found"));
        
        // Проверяем, что текущий пользователь является создателем задачи или представителем приюта
        if (!isTaskOwnerOrShelterRepresentative(app, actor)) {
            throw new AccessDeniedException("Only the task creator or shelter representative can delete application");
        }
        
        applicationRepository.delete(app);
    }

    private void assertTaskOwner(Task task, User actor) {
        if (actor.getRole() == UserRole.ADMIN) {
            return;
        }
        if (task.getCreatedBy() != null && Objects.equals(task.getCreatedBy().getId(), actor.getId())) {
            return;
        }
        if (isShelterRepresentative(task, actor)) {
            return;
        }
        throw new AccessDeniedException("Only the task author or shelter representative can view applications");
    }

    private boolean isShelterRepresentative(Task task, User actor) {
        if (task.getShelter() == null || task.getShelter().getCreatedBy() == null) {
            return false;
        }
        return Objects.equals(task.getShelter().getCreatedBy().getId(), actor.getId());
    }

    private boolean isTaskOwnerOrShelterRepresentative(TaskApplication app, User actor) {
        // Администратор может обновлять статус любого отклика
        if (actor.getRole() == UserRole.ADMIN) {
            return true;
        }
        // Проверяем, является ли пользователь создателем задачи
        if (Objects.equals(app.getTaskCreatorId(), actor.getId())) {
            return true;
        }
        // Проверяем, является ли пользователь представителем приюта
        Task task = app.getTask();
        return isShelterRepresentative(task, actor);
    }

    private Long determineTaskOwnerId(Task task) {
        // Первый приоритет: создатель задачи
        if (task.getCreatedBy() != null) {
            return task.getCreatedBy().getId();
        }
        // Второй приоритет: создатель приюта, если задача принадлежит приюту
        if (task.getShelter() != null && task.getShelter().getCreatedBy() != null) {
            return task.getShelter().getCreatedBy().getId();
        }
        // Если ни один вариант не подходит, возвращаем null (не должно происходить в нормальных условиях)
        return null;
    }

    private TaskApplicationResponse toResponse(TaskApplication app) {
        User v = app.getVolunteer();
        Task t = app.getTask();
        return new TaskApplicationResponse(
                app.getId(),
                t.getId(),
                t.getTitle(),
                t.getTaskType(),
                v.getId(),
                v.getFullName(),
                v.getEmail(),
                app.getMessage(),
                app.getStatus(),
                app.getCreatedAt()
        );
    }
}