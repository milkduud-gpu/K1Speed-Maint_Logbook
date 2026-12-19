// Mirrors the backend's rules for who can edit a maintenance log.
// Convenience only (it hides buttons): the backend enforces the same rules.

// Mechanics can edit their own logs, head mechanics any log, managers none.
// Only logs that are open or in progress can be edited.
export function canEditLog(user, log) {
    const roleAllowed =
        user.role === "head_mechanic" || (user.role === "mechanic" && log.created_by === user.id);
    return roleAllowed && (log.status === "open" || log.status === "in_progress");
}
