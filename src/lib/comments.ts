import type { PostComment } from "./types.ts";

export interface CommentTreeNode extends PostComment {
  children: CommentTreeNode[];
}

function compareComments(a: CommentTreeNode, b: CommentTreeNode): number {
  if (b.points !== a.points) return b.points - a.points;
  const aMs = Date.parse(a.created_at) || 0;
  const bMs = Date.parse(b.created_at) || 0;
  return aMs - bMs;
}

function sortBranch(nodes: CommentTreeNode[]): void {
  nodes.sort(compareComments);
  for (const node of nodes) {
    if (node.children.length > 0) {
      sortBranch(node.children);
    }
  }
}

/** Builds a nested comment tree sorted at each sibling level by upvotes desc, then oldest first. */
export function buildCommentTree(comments: PostComment[]): CommentTreeNode[] {
  const map = new Map<string, CommentTreeNode>();
  const roots: CommentTreeNode[] = [];

  for (const c of comments) {
    map.set(c.id, { ...c, children: [] });
  }
  for (const c of comments) {
    const node = map.get(c.id)!;
    if (c.parent_id && map.has(c.parent_id)) {
      map.get(c.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  sortBranch(roots);
  return roots;
}

/** Total number of comments in a branch including the root comment itself (for HN "[+N more]"). */
export function countCommentSubtree(node: CommentTreeNode): number {
  let total = 1;
  for (const child of node.children) {
    total += countCommentSubtree(child);
  }
  return total;
}
