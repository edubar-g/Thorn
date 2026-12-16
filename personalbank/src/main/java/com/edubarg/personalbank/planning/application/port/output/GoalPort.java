package com.edubarg.personalbank.planning.application.port.output;

import com.edubarg.personalbank.planning.domain.model.Goal;
import java.util.List;
import java.util.UUID;

public interface GoalPort {
    List<Goal> findAll();
    Goal save(Goal goal);
    boolean exists(UUID id);
    void delete(UUID id);
}
