import type { Author, CurrentUser } from "./types";

// Authors can change their own posts and comments; admins can change anyone's.
// The API enforces the same rule: this only decides which controls to show.
export function canChange(currentUser: CurrentUser | null, author: Author): boolean {
  return !!currentUser && (currentUser.isAdmin || currentUser.id === author.id);
}
