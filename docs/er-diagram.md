# ER Diagram

```mermaid
erDiagram
  AUTH_USERS ||--|| PROFILES : owns
  PROFILES ||--o{ GROUPS : creates
  PROFILES ||--o{ TASKS : owns
  GROUPS ||--o{ TASKS : contains
  TASKS ||--o{ TASKS : subtasks
  TASKS ||--o{ TASK_ATTACHMENTS : stores
  PROFILES ||--o{ HABITS : owns
  GROUPS ||--o{ HABITS : contains
  HABITS ||--o{ HABIT_COMPLETIONS : records
  PROFILES ||--o{ STREAKS : tracks
  PROFILES ||--o{ DAILY_SNAPSHOTS : summarizes
  PROFILES ||--o{ NOTIFICATIONS : receives
  ACHIEVEMENTS ||--o{ USER_ACHIEVEMENTS : unlocks
  PROFILES ||--o{ USER_ACHIEVEMENTS : earns
```
