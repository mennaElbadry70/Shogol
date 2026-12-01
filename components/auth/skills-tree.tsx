"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { collectLeaves, type SkillNode } from "@/lib/skills";

type SkillsTreeProps = {
  nodes: SkillNode[];
  selected: Set<number>;
  // called with the leaf ids under the clicked row, and whether to select or unselect them
  onToggle: (leafIds: number[], select: boolean) => void;
  query: string;
};

function nameMatches(node: SkillNode, q: string) {
  return node.name.toLowerCase().includes(q);
}
function branchMatches(node: SkillNode, q: string): boolean {
  return nameMatches(node, q) || node.children.some((c) => branchMatches(c, q));
}

export default function SkillsTree({ nodes, selected, onToggle, query }: SkillsTreeProps) {
  const q = query.trim().toLowerCase();
  const visible = q ? nodes.filter((n) => branchMatches(n, q)) : nodes;

  if (visible.length === 0) {
    return <p className="py-4 text-sm text-text-gray">لا توجد نتائج مطابقة</p>;
  }

  return (
    <ul className="flex flex-col">
      {visible.map((node) => (
        <TreeItem key={node.id} node={node} depth={0} q={q} selected={selected} onToggle={onToggle} />
      ))}
    </ul>
  );
}

type TreeItemProps = {
  node: SkillNode;
  depth: number;
  q: string;
  selected: Set<number>;
  onToggle: SkillsTreeProps["onToggle"];
};

function TreeItem({ node, depth, q, selected, onToggle }: TreeItemProps) {
  const [expanded, setExpanded] = useState(false);
  const checkboxRef = useRef<HTMLInputElement>(null);

  const leafIds = collectLeaves(node).map((l) => l.id);
  const selectedCount = leafIds.filter((id) => selected.has(id)).length;
  const checked = selectedCount === leafIds.length;
  const partly = selectedCount > 0 && !checked;

  // "indeterminate" (the dash) can only be set from JavaScript, not with an HTML attribute
  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = partly;
  }, [partly]);

  const hasChildren = node.children.length > 0;
  // while searching, open every branch that has a match
  const isOpen = q ? true : expanded;
  const children =
    q && !nameMatches(node, q) ? node.children.filter((c) => branchMatches(c, q)) : node.children;

  return (
    <li>
      <div className="flex items-center justify-between gap-2 py-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            onChange={() => onToggle(leafIds, !checked)}
            className="size-4 accent-secondary-teal"
          />
          <span className={depth === 0 ? "font-bold text-supporting-blue" : "text-sm text-text-black"}>
            {node.name}
          </span>
        </label>

        {hasChildren && (
          <button
            type="button"
            aria-expanded={isOpen}
            aria-label={`${isOpen ? "طي" : "عرض"} ${node.name}`}
            onClick={() => setExpanded((v) => !v)}
            className="cursor-pointer text-text-gray"
          >
            {isOpen ? (
              <ChevronDown className="size-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {hasChildren && isOpen && (
        <ul className="ps-6">
          {children.map((child) => (
            <TreeItem key={child.id} node={child} depth={depth + 1} q={q} selected={selected} onToggle={onToggle} />
          ))}
        </ul>
      )}
    </li>
  );
}
