package ru.urfu.slivky.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import ru.urfu.slivky.model.ApplicationStatus;
import ru.urfu.slivky.model.TaskApplication;

import java.util.List;

public interface TaskApplicationRepository extends JpaRepository<TaskApplication, Long> {

    List<TaskApplication> findByTaskIdOrderByCreatedAtDesc(Long taskId);

    List<TaskApplication> findByVolunteer_IdOrderByCreatedAtDesc(Long volunteerId);

    List<TaskApplication> findByTaskCreatorIdOrderByCreatedAtDesc(Long taskCreatorId);

    boolean existsByTaskIdAndVolunteerId(Long taskId, Long volunteerId);

    @Modifying
    @Query("UPDATE TaskApplication a SET a.status = :status WHERE a.id = :id")
    int updateStatus(@Param("id") Long id, @Param("status") ApplicationStatus status);

    @Query("""
        SELECT a 
        FROM TaskApplication a 
        LEFT JOIN FETCH a.volunteer v
        LEFT JOIN FETCH a.task t
        LEFT JOIN FETCH t.shelter s
        LEFT JOIN FETCH t.createdBy cb
        WHERE a.taskCreatorId = :userId 
           OR (t.shelter IS NOT NULL AND s.createdBy.id = :userId)
        ORDER BY a.createdAt DESC
    """)
    List<TaskApplication> findForUser(@Param("userId") Long userId);

    List<TaskApplication> findAllByOrderByCreatedAtDesc();
}