DROP TABLE `ActivityLog`;
DROP TABLE `Comment`;
DROP TABLE `Notification`;
DROP TABLE `SubmissionFile`;
DROP TABLE `TaskAttachment`;
DROP TABLE `TaskAssignee`;
DROP TABLE `TaskSubmission`;
DROP TABLE `ProjectMember`;
DROP TABLE `Task`;
DROP TABLE `Project`;

ALTER TABLE `User`
    DROP COLUMN `role`,
    DROP COLUMN `department`;
