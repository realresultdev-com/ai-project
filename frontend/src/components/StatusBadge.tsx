import React from 'react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, { label: string; dot: string }> = {
    draft: { 
      label: 'Draft', 
      dot: 'bg-[#86868B]' 
    },
    planning: { 
      label: 'Planning', 
      dot: 'bg-[#0071E3]' 
    },
    in_progress: { 
      label: 'In Progress', 
      dot: 'bg-[#34C759]' 
    },
    under_review: { 
      label: 'Under Review', 
      dot: 'bg-[#5856D6]' 
    },
    completed: { 
      label: 'Completed', 
      dot: 'bg-[#34C759]' 
    },
    archived: { 
      label: 'Archived', 
      dot: 'bg-[#AEAEB2]' 
    },
    // Faculty Decisions
    approved: { 
      label: 'Approved', 
      dot: 'bg-[#34C759]' 
    },
    changes_requested: { 
      label: 'Revisions Advised', 
      dot: 'bg-[#FF3B30]' 
    },
    reviewed: { 
      label: 'Reviewed', 
      dot: 'bg-[#0071E3]' 
    },
    // Tasks
    todo: { 
      label: 'To Do', 
      dot: 'bg-[#AEAEB2]' 
    },
    blocked: { 
      label: 'Blocked', 
      dot: 'bg-[#FF3B30]' 
    },
    done: { 
      label: 'Done', 
      dot: 'bg-[#34C759]' 
    }
  };

  const current = map[status] || { 
    label: status.replace(/_/g, ' '), 
    dot: 'bg-[#86868B]' 
  };

  return (
    <span className="inline-flex items-center space-x-1.5 text-xs text-[#57524C] font-normal">
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot}`} />
      <span>{current.label}</span>
    </span>
  );
};

export const PriorityBadge: React.FC<{ priority: string }> = ({ priority }) => {
  const map: Record<string, string> = {
    low: 'text-[#86868B]',
    medium: 'text-[#57524C]',
    high: 'text-[#D97706]',
    urgent: 'text-[#FF3B30]'
  };

  const color = map[priority] || 'text-[#86868B]';
  const label = priority ? priority.charAt(0).toUpperCase() + priority.slice(1) : 'Medium';

  return (
    <span className={`text-[11px] font-medium capitalize ${color}`}>
      {label}
    </span>
  );
};
