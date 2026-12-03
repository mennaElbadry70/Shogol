"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { collectLeaves, type SkillNode } from "@/lib/skills";

type SkillsTreeProps = {
  // already filtered by the search box
  nodes: SkillNode[];
  selected: Set<number>;
  // called with the leaf ids under the clicked row, and whether to select or unselect them
  onToggle: (leafIds: number[], select: boolean) => void;
  // true while the user is searching: every branch with a match is shown open
  searching: boolean;
};

export default function SkillsTree({ nodes, selected, onToggle, searching }: SkillsTreeProps) {
  if (nodes.length === 0) {
    return <p className="py-4 text-sm text-text-gray">لا توجد نتائج مطابقة</p>;
  }

  return (
    <ul className="flex flex-col">
      {nodes.map((node) => (
        <TreeItem key={node.id} node={node} depth={0} searching={searching} selected={selected} onToggle={onToggle} />
      ))}
    </ul>
  );
}

type TreeItemProps = {
  node: SkillNode;
  depth: number;
  searching: boolean;
  selected: Set<number>;
  onToggle: SkillsTreeProps["onToggle"];
};

function TreeItem({ node, depth, searching, selected, onToggle }: TreeItemProps) {
  const checkboxRef = useRef<HTMLInputElement>(null);

  const leafIds = collectLeaves(node).map((l) => l.id);
  const selectedCount = leafIds.filter((id) => selected.has(id)).length;
  const checked = selectedCount === leafIds.length;
  const partly = selectedCount > 0 && !checked;

  // a branch that is only partly selected starts open, so the user can see what is picked
  const [expanded, setExpanded] = useState(partly);

  // "indeterminate" (the dash) can only be set from JavaScript, not with an HTML attribute
  useEffect(() => {
    if (checkboxRef.current) checkboxRef.current.indeterminate = partly;
  }, [partly]);

  const hasChildren = node.children.length > 0;
  const isOpen = searching || expanded;

  function handleChange() {
    // selecting a whole branch opens it, so its skills are visible and can be unchecked one by one
    if (!checked) setExpanded(true);
    onToggle(leafIds, !checked);
  }

  return (
    <li>
      <div className="flex items-center justify-between gap-2 py-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            onChange={handleChange}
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
          {node.children.map((child) => (
            <TreeItem key={child.id} node={child} depth={depth + 1} searching={searching} selected={selected} onToggle={onToggle} />
          ))}
        </ul>
      )}
    </li>
  );
}
