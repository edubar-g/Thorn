package com.edubarg.personalbank.planning.application.port.input;

import com.edubarg.personalbank.planning.domain.model.Goal;
import com.edubarg.personalbank.planning.domain.model.GoalSummary;
import java.util.List;
import java.util.UUID;

public interface ManageGoalsUseCase {
    List<GoalSummary> list();
    Goal create(Goal goal);
    Goal update(UUID id, Goal goal);
    void delete(UUID id);
}
