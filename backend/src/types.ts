export interface Env {
  DB: D1Database;
  AI?: any;
  JWT_SECRET?: string;
  ENVIRONMENT?: string;
  CORS_ORIGIN?: string;
}

export type UserRole = 'student' | 'mentor' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar_url?: string;
  department?: string;
  bio?: string;
  status: 'active' | 'suspended';
  created_at?: string;
  updated_at?: string;
}

export type AppContext = {
  Bindings: Env;
  Variables: {
    user: User;
  };
};

export type ProjectStatus = 'draft' | 'planning' | 'in_progress' | 'under_review' | 'completed' | 'archived';

export interface Project {
  id: string;
  owner_id: string;
  title: string;
  domain: string;
  description?: string;
  problem_statement?: string;
  objectives?: string;
  scope?: string;
  constraints?: string;
  target_users?: string;
  expected_outcome?: string;
  status: ProjectStatus;
  recommended_stack?: string;
  feasibility_data?: string;
  created_at: string;
  updated_at: string;
  owner_name?: string;
  owner_email?: string;
  mentor_name?: string;
  mentor_id?: string;
  mentor_status?: string;
}

export interface Milestone {
  id: string;
  project_id: string;
  title: string;
  description?: string;
  due_date?: string;
  status: 'pending' | 'in_progress' | 'completed';
  order_index: number;
  created_at: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'blocked' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id: string;
  project_id: string;
  milestone_id?: string;
  assignee_id?: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  due_date?: string;
  completed_at?: string;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  project_id?: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  model_name?: string;
  token_usage?: number;
  created_at: string;
}

export type ArtefactType = 'proposal' | 'srs' | 'architecture' | 'test_plan' | 'report_outline' | 'custom';
export type ArtefactStatus = 'draft' | 'under_review' | 'changes_requested' | 'approved';

export interface Artefact {
  id: string;
  project_id: string;
  created_by: string;
  type: ArtefactType;
  title: string;
  current_version: number;
  status: ArtefactStatus;
  created_at: string;
  updated_at: string;
  content?: string;
}

export interface ArtefactVersion {
  id: string;
  artefact_id: string;
  version_no: number;
  content: string;
  change_note?: string;
  created_by: string;
  created_at: string;
}

export interface ReviewComment {
  id: string;
  artefact_id: string;
  mentor_id: string;
  mentor_name?: string;
  comment: string;
  decision: 'approved' | 'changes_requested' | 'reviewed';
  created_at: string;
}

export interface KnowledgeSource {
  id: string;
  title: string;
  source_url?: string;
  category: string;
  content: string;
  status: 'active' | 'archived';
  uploaded_by?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'review_assigned' | 'review_decision' | 'task_due' | 'comment' | 'system';
  title: string;
  message: string;
  link?: string;
  read_at?: string;
  created_at: string;
}

export interface AuditEvent {
  id: string;
  actor_id?: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  metadata?: string;
  created_at: string;
}
