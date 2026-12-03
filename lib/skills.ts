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

// makes Arabic search forgiving: "ادارة الاملاك" finds "إدارة الأملاك"
export function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // diacritics and the long dash
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/\s+/g, " ")
    .trim();
}

function filterNode(node: SkillNode, q: string): SkillNode | null {
  // the name matches: keep the whole branch, so the user can pick any skill inside it
  if (normalizeText(node.name).includes(q)) return node;

  // otherwise keep only the children that match (or have matches below them)
  const children = node.children.flatMap((child) => {
    const kept = filterNode(child, q);
    return kept ? [kept] : [];
  });
  return children.length > 0 ? { ...node, children } : null;
}

// returns a smaller tree that only contains the matches (and the parents leading to them)
export function filterSkillTree(nodes: SkillNode[], query: string): SkillNode[] {
  const q = normalizeText(query);
  if (!q) return nodes;
  return nodes.flatMap((node) => {
    const kept = filterNode(node, q);
    return kept ? [kept] : [];
  });
}
