'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronRight, UserCheck, UserX } from 'lucide-react';
import { DemoUser } from '@/lib/demoStore';

interface TreeNodeProps {
  node: DemoUser;
  allUsers: DemoUser[];
  level: number;
  defaultOpenDepth: number;
}

function TreeNode({ node, allUsers, level, defaultOpenDepth }: TreeNodeProps) {
  const children = allUsers.filter((u) => u.placementId === node.id);
  const [expanded, setExpanded] = useState(level < defaultOpenDepth);
  const isActive = node.membershipStatus === 'ACTIVA';

  return (
    <div className="ml-3 border-l border-slate-200 pl-3 sm:ml-5 sm:pl-4">
      <div className="my-1.5 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
        <div className="flex items-center gap-2">
          {children.length > 0 ? (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="rounded p-0.5 text-slate-500 hover:bg-slate-100"
              aria-label="Expandir nivel"
            >
              {expanded ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span className="inline-block w-5" />
          )}

          <div
            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
              isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
            }`}
          >
            {isActive ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
          </div>

          <div>
            <p className="text-xs font-bold text-brand-dark sm:text-sm">{node.fullName}</p>
            <p className="font-mono text-[10px] text-slate-500">
              Nivel {level} · {node.referralCode} · {children.length} directos
            </p>
          </div>
        </div>

        <span
          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
            isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
          }`}
        >
          {node.membershipStatus}
        </span>
      </div>

      {expanded && children.length > 0 && (
        <div>
          {children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              allUsers={allUsers}
              level={level + 1}
              defaultOpenDepth={defaultOpenDepth}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function NetworkTree({
  rootUser,
  allUsers,
}: {
  rootUser: DemoUser;
  allUsers: DemoUser[];
}) {
  const directChildren = allUsers.filter((u) => u.placementId === rootUser.id);

  if (directChildren.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-brand-surface p-8 text-center text-sm text-slate-500">
        Aún no tienes asociados en tu red descendente. Comparte tu enlace de referido para comenzar.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[320px]">
        {directChildren.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            allUsers={allUsers}
            level={1}
            defaultOpenDepth={3}
          />
        ))}
      </div>
    </div>
  );
}
