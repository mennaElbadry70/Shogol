// one row of the "skills" table
export type SkillRow = {
  id: number;
  parent_id: number | null;
  name_ar: string;
  sort_order: number;
};

// the same data as a tree: category -> sub category -> skill
export type SkillNode = {
  id: number;
  name: string;
  children: SkillNode[];
};

// the database gives a flat list (each row knows its parent), the UI needs a tree
export function buildSkillTree(rows: SkillRow[]): SkillNode[] {
  const byId = new Map<number, SkillNode>();
  rows.forEach((r) => byId.set(r.id, { id: r.id, name: r.name_ar, children: [] }));

  const roots: SkillNode[] = [];
  rows.forEach((r) => {
    const node = byId.get(r.id)!;
    const parent = r.parent_id === null ? undefined : byId.get(r.parent_id);
    if (parent) parent.children.push(node);
    else roots.push(node);
  });
  return roots;
}

// only the skills at the end of each branch can be picked ("leaves")
export function collectLeaves(node: SkillNode): SkillNode[] {
  return node.children.length === 0 ? [node] : node.children.flatMap(collectLeaves);
}
