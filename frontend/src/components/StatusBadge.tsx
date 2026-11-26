import React from 'react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, string> = {
    draft: 'Draft',
    planning: 'Planning',
    in_progress: 'In Progress',
    under_review: 'Under Review',
    completed: 'Completed',
    archived: 'Archived',
    approved: 'Approved',
    changes_requested: 'Revisions Advised',
    reviewed: 'Reviewed',
    todo: 'To Do',
    blocked: 'Blocked',
    done: 'Done'
  };

  const label = map[status] || status.replace(/_/g, ' ');

  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F5F7] border border-black/[0.08] text-[11px] font-medium text-[#1D1D1F]">
      {label}
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const label = priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Medium';

  return (
    <span className="text-[11px] font-medium capitalize text-[#86868B]">
      {label}
    </span>
  );
};
