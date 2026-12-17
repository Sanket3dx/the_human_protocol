# Phase 1 development guidance

Read IDEA.md (long-term vision), TECHNICAL_SPEC.md (current Phase 1 architecture), and the agent/ handoff files before making changes. The earlier implementation lives on main; don't reintroduce its backend/database in phase1.

Work in small, verified increments and record actual checks in agent/. Never fabricate incidents, statistics, activity, headlines or threat levels. Keep drafts out of static output; use test fixtures only in temporary local builds. No deployment, DNS change, real editorial publication, paid services or production secrets without explicit owner approval.
