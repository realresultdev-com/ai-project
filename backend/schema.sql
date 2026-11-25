-- ============================================================================
-- Cloudflare D1 Database Schema
-- AI-Powered Final Year Project Mentor Platform (SRS v1.0 Baseline)
-- ============================================================================

-- Drop existing tables if re-initializing
DROP TABLE IF EXISTS audit_events;
DROP TABLE IF EXISTS ai_feedback;
DROP TABLE IF EXISTS notifications;
DROP TABLE IF EXISTS knowledge_sources;
DROP TABLE IF EXISTS review_comments;
DROP TABLE IF EXISTS artefact_versions;
DROP TABLE IF EXISTS artefacts;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversations;
DROP TABLE IF EXISTS tasks;
DROP TABLE IF EXISTS milestones;
DROP TABLE IF EXISTS mentorship_assignments;
DROP TABLE IF EXISTS project_members;
DROP TABLE IF EXISTS projects;
DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('student', 'mentor', 'admin')),
    avatar_url TEXT,
    department TEXT,
    bio TEXT,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'suspended')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Projects Table
CREATE TABLE projects (
    id TEXT PRIMARY KEY,
    owner_id TEXT NOT NULL,
    title TEXT NOT NULL,
    domain TEXT NOT NULL,
    description TEXT,
    problem_statement TEXT,
    objectives TEXT,
    scope TEXT,
    constraints TEXT,
    target_users TEXT,
    expected_outcome TEXT,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'planning', 'in_progress', 'under_review', 'completed', 'archived')),
    recommended_stack TEXT,
    feasibility_data TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. Project Members (Collaboration)
CREATE TABLE project_members (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    user_id TEXT NOT NULL,
    project_role TEXT DEFAULT 'member' CHECK(project_role IN ('lead', 'member', 'viewer')),
    joined_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. Mentorship Assignments
CREATE TABLE mentorship_assignments (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    mentor_id TEXT NOT NULL,
    assigned_by TEXT NOT NULL,
    status TEXT DEFAULT 'assigned' CHECK(status IN ('pending', 'assigned', 'declined', 'completed')),
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. Milestones
CREATE TABLE milestones (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    due_date TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed')),
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 6. Tasks
CREATE TABLE tasks (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    milestone_id TEXT,
    assignee_id TEXT,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'todo' CHECK(status IN ('todo', 'in_progress', 'blocked', 'done')),
    priority TEXT DEFAULT 'medium' CHECK(priority IN ('low', 'medium', 'high', 'urgent')),
    due_date TEXT,
    completed_at DATETIME,
    order_index INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (milestone_id) REFERENCES milestones(id) ON DELETE SET NULL,
    FOREIGN KEY (assignee_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 7. Conversations
CREATE TABLE conversations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    project_id TEXT,
    title TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- 8. Messages
CREATE TABLE messages (
    id TEXT PRIMARY KEY,
    conversation_id TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    model_name TEXT DEFAULT 'llama-3.1-8b',
    token_usage INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE
);

-- 9. Artefacts (Documentation: Proposal, SRS, Architecture, Test Plan, Report Outline)
CREATE TABLE artefacts (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL,
    created_by TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('proposal', 'srs', 'architecture', 'test_plan', 'report_outline', 'custom')),
    title TEXT NOT NULL,
    current_version INTEGER DEFAULT 1,
    status TEXT DEFAULT 'draft' CHECK(status IN ('draft', 'under_review', 'changes_requested', 'approved')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- 10. Artefact Versions (Audit history and editable revisions)
CREATE TABLE artefact_versions (
    id TEXT PRIMARY KEY,
    artefact_id TEXT NOT NULL,
    version_no INTEGER NOT NULL,
    content TEXT NOT NULL,
    change_note TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (artefact_id) REFERENCES artefacts(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE CASCADE
);

-- 11. Mentor Review Comments
CREATE TABLE review_comments (
    id TEXT PRIMARY KEY,
    artefact_id TEXT NOT NULL,
    mentor_id TEXT NOT NULL,
    comment TEXT NOT NULL,
    decision TEXT NOT NULL CHECK(decision IN ('approved', 'changes_requested', 'reviewed')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (artefact_id) REFERENCES artefacts(id) ON DELETE CASCADE,
    FOREIGN KEY (mentor_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 12. Curated Knowledge Sources (RAG snippets)
CREATE TABLE knowledge_sources (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    source_url TEXT,
    category TEXT NOT NULL,
    content TEXT NOT NULL,
    status TEXT DEFAULT 'active' CHECK(status IN ('active', 'archived')),
    uploaded_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 13. Notifications
CREATE TABLE notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('review_assigned', 'review_decision', 'task_due', 'comment', 'system')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link TEXT,
    read_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 14. AI Feedback
CREATE TABLE ai_feedback (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    message_id TEXT NOT NULL,
    rating INTEGER CHECK(rating IN (1, -1)),
    feedback_text TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 15. Audit Events
CREATE TABLE audit_events (
    id TEXT PRIMARY KEY,
    actor_id TEXT,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id TEXT,
    metadata TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for lightning-fast queries
CREATE INDEX idx_projects_owner ON projects(owner_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_tasks_project ON tasks(project_id);
CREATE INDEX idx_tasks_status ON tasks(status);
CREATE INDEX idx_tasks_due ON tasks(due_date);
CREATE INDEX idx_messages_conv ON messages(conversation_id);
CREATE INDEX idx_artefacts_project ON artefacts(project_id);
CREATE INDEX idx_review_artefact ON review_comments(artefact_id);
CREATE INDEX idx_notifications_user ON notifications(user_id);

-- ============================================================================
-- Seed Data for Testing & Immediate Verification
-- Password hash for 'password123' (SHA-256 for lightweight portable verification)
-- SHA-256('password123') = ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f
-- ============================================================================

INSERT INTO users (id, name, email, password_hash, role, department, bio) VALUES
('usr_student_01', 'Alex Chen', 'student@university.edu', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'student', 'Computer Science & Engineering', 'Final year undergraduate passionate about computer vision and sustainable tech.'),
('usr_mentor_01', 'Dr. Sarah Mitchell', 'mentor@university.edu', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'mentor', 'Department of Software Systems', 'Associate Professor specializing in AI architectures, edge computing, and project mentorship.'),
('usr_admin_01', 'Prof. Robert Vance', 'admin@university.edu', 'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f', 'admin', 'Academic Dean Office', 'Academic project coordinator and platform administrator.');

-- Seed Project
INSERT INTO projects (
    id, owner_id, title, domain, description, problem_statement, objectives, scope, constraints, target_users, expected_outcome, status, recommended_stack, feasibility_data
) VALUES (
    'proj_demo_01',
    'usr_student_01',
    'Autonomous Crop Disease Detection & Advisory Mobile System',
    'Computer Vision & Agriculture',
    'An edge-optimized mobile AI system that allows rural farmers to scan leaf symptoms offline and receive localized, chemical-free treatment recommendations.',
    'Smallholder farmers face 20-40% yield losses due to delayed identification of plant fungal and bacterial infections. Most existing diagnostic tools require uninterrupted high-speed internet and fail in remote farmlands.',
    '1. Train a lightweight MobileNetV3/YOLOv8-nano model (>90% F1-score on PlantVillage dataset).\n2. Quantize model into TFLite format under 15MB for zero-latency on-device smartphone inference.\n3. Implement offline sync with Cloudflare D1 when network recovers.\n4. Provide multi-lingual localized remediation advice.',
    'Initial focus on tomato and potato crops across 14 identified diseases; mobile client built with React Native/Expo.',
    'Offline inference execution on entry-level Android devices (<2GB RAM), 15-week final-year project delivery deadline.',
    'Rural farmers, agricultural extension workers, agronomy research students.',
    'Fully functional open-source mobile app, published benchmarked dataset weights, and complete SRS & final thesis report.',
    'in_progress',
    '{"frontend": "React Native / Expo", "ai_model": "PyTorch -> ONNX -> TFLite (MobileNetV3-Small)", "backend": "Cloudflare Workers (Edge API)", "database": "Cloudflare D1 (Serverless SQLite)", "offline_storage": "WatermelonDB / SQLite"}',
    '{"technical_feasibility": "High", "dataset_availability": "54,306 images available via PlantVillage benchmark", "hardware_cost": "Zero cost using Google Colab T4 GPU and Cloudflare free tier", "timeframe_score": "9/10 (Feasible within 14 weeks)"}'
);

-- Seed Mentorship Assignment
INSERT INTO mentorship_assignments (id, project_id, mentor_id, assigned_by, status, notes) VALUES
('ma_01', 'proj_demo_01', 'usr_mentor_01', 'usr_admin_01', 'assigned', 'Dr. Mitchell assigned as technical guide for Computer Vision & Edge AI scope.');

-- Seed Milestones
INSERT INTO milestones (id, project_id, title, description, due_date, status, order_index) VALUES
('ms_01', 'proj_demo_01', 'Phase 1: Literature Review & Dataset Curation', 'Gather research papers, benchmark datasets, and finalize problem statement.', '2026-11-15', 'completed', 1),
('ms_02', 'proj_demo_01', 'Phase 2: Model Architecture & Quantization', 'Train model baseline, evaluate transfer learning, and quantize to TFLite.', '2026-12-10', 'in_progress', 2),
('ms_03', 'proj_demo_01', 'Phase 3: Edge Mobile App & Sync API', 'Build offline-first UI, on-device camera pipeline, and Cloudflare D1 sync.', '2027-01-15', 'pending', 3),
('ms_04', 'proj_demo_01', 'Phase 4: Field Testing, Evaluation & Final Thesis', 'Conduct farm field trials, measure latency/battery drain, and prepare report.', '2027-02-28', 'pending', 4);

-- Seed Tasks
INSERT INTO tasks (id, project_id, milestone_id, assignee_id, title, description, status, priority, due_date, order_index) VALUES
('tsk_01', 'proj_demo_01', 'ms_01', 'usr_student_01', 'Curate PlantVillage Tomato/Potato subsets', 'Filter 15,000 clean images across 10 disease classes with stratified splits.', 'done', 'high', '2026-11-05', 1),
('tsk_02', 'proj_demo_01', 'ms_01', 'usr_student_01', 'Draft System Requirements Specification (SRS)', 'Formalize functional requirements, use cases, and offline latency constraints.', 'done', 'high', '2026-11-12', 2),
('tsk_03', 'proj_demo_01', 'ms_02', 'usr_student_01', 'Train MobileNetV3-Large vs EfficientNet-B0', 'Compare accuracy vs compute efficiency on Colab T4 GPU.', 'in_progress', 'urgent', '2026-11-28', 3),
('tsk_04', 'proj_demo_01', 'ms_02', 'usr_student_01', 'Quantize weights with Post-Training INT8 Quantization', 'Target <15MB file size and <120ms inference latency.', 'todo', 'high', '2026-12-05', 4),
('tsk_05', 'proj_demo_01', 'ms_03', 'usr_student_01', 'Implement Camera frame processor in React Native', 'Real-time bounding box and disease probability overlay.', 'todo', 'medium', '2026-12-20', 5),
('tsk_06', 'proj_demo_01', 'ms_03', 'usr_student_01', 'Deploy Cloudflare Worker sync endpoints', 'Lightweight edge endpoint using Cloudflare D1 to store farmer disease logs.', 'todo', 'medium', '2027-01-08', 6);

-- Seed Conversation & Messages
INSERT INTO conversations (id, user_id, project_id, title) VALUES
('conv_demo_01', 'usr_student_01', 'proj_demo_01', 'Edge Model Optimization & Offline Sync Strategy');

INSERT INTO messages (id, conversation_id, role, content, model_name) VALUES
('msg_01', 'conv_demo_01', 'user', 'How can I ensure my crop disease model runs fast on cheap smartphones without draining the battery?', 'llama-3.1-8b'),
('msg_02', 'conv_demo_01', 'assistant', 'To optimize for low-end smartphones (Android with <2GB RAM):\n\n1. **Model Architecture**: Use **MobileNetV3-Small** or **EdgeNeXt**. They use depthwise separable convolutions and inverted residuals designed specifically for mobile DSPs/CPUs.\n2. **Quantization**: Apply **Post-Training INT8 Quantization (PTQ)**. This reduces 32-bit floating point weights to 8-bit integers, shrinking file size by ~75% (e.g. from 45MB down to 11MB) and speeding up execution by 2-3x on mobile ARM NEON cores.\n3. **Inference Strategy**: Do not run inference on every single 60fps camera frame. Instead, throttle detection to 1 frame every 400ms (2.5 fps) or trigger inference only when user taps "Analyze". This prevents thermal throttling and saves 80% battery.\n4. **Offline Resilience**: Store the quantized `.tflite` model locally inside the app assets. No server connection is required for diagnosis.', 'llama-3.1-8b');

-- Seed Artefact & Version
INSERT INTO artefacts (id, project_id, created_by, type, title, current_version, status) VALUES
('art_01', 'proj_demo_01', 'usr_student_01', 'srs', 'Software Requirements Specification: CropScan AI', 1, 'under_review');

INSERT INTO artefact_versions (id, artefact_id, version_no, content, created_by, change_note) VALUES
('art_ver_01', 'art_01', 1, '# Software Requirements Specification (SRS)\n## Autonomous Crop Disease Detection & Advisory Mobile System\n\n### 1. Introduction\nThis system enables smallholder farmers to detect crop pathologies in real-time without relying on continuous internet access.\n\n### 2. Functional Requirements\n- **FR-01**: Capture crop leaf via camera or file upload.\n- **FR-02**: Perform on-device disease classification within 200ms.\n- **FR-03**: Display confidence score and top-3 differential diagnoses.\n- **FR-04**: Present organic and chemical advisory treatments in local language.\n- **FR-05**: Cache diagnostics offline and synchronize with Cloudflare D1 backend when Wi-Fi/cellular connection is restored.\n\n### 3. Non-Functional Requirements\n- **Inference Latency**: <= 200ms on Snapdragon 680.\n- **App Binary Footprint**: <= 35MB total bundle.\n- **Energy Consumption**: < 2% battery consumption per 20 scans.', 'usr_student_01', 'Initial baseline drafted for mentor review.');

-- Seed Review Comment
INSERT INTO review_comments (id, artefact_id, mentor_id, comment, decision) VALUES
('rc_01', 'art_01', 'usr_mentor_01', 'Solid SRS baseline! Make sure to specify the fallback behavior when model confidence is below 60% (e.g., recommend taking another angle under better lighting). Also clarify your cross-validation split strategy in Section 3.', 'changes_requested');

-- Seed Knowledge Sources (for RAG context)
INSERT INTO knowledge_sources (id, title, source_url, category, content) VALUES
('ks_01', 'IEEE Final Year Project Best Practices Guide', 'https://ieee.org/academic-standards', 'Academic Standards', 'A strong final year project must exhibit clear problem formulation, quantifiable metrics (precision, recall, latency, throughput), baseline comparisons against existing state-of-the-art, and reproducible evaluation methodologies.'),
('ks_02', 'Cloudflare D1 & Workers Serverless Guide', 'https://developers.cloudflare.com/d1', 'Architecture', 'Cloudflare D1 provides globally replicated SQLite databases at the edge with zero cold starts, automatic transactions, and native TypeScript bindings. Best suited for serverless relational data with high read velocity.'),
('ks_03', 'Mobile Machine Learning Deployment Patterns', 'https://arxiv.org/abs/tflite-edge', 'Machine Learning', 'Edge inference requires balancing parameter count against parameter sensitivity. INT8 quantization with a representative dataset calibration preserves 98.5% of FP32 accuracy while decreasing memory bandwidth by 4x.');

-- Seed Notifications
INSERT INTO notifications (id, user_id, type, title, message, link) VALUES
('notif_01', 'usr_student_01', 'review_decision', 'Mentor Feedback on SRS', 'Dr. Sarah Mitchell reviewed "Software Requirements Specification: CropScan AI" and requested updates.', '/projects/proj_demo_01/artefacts');
