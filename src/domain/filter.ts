/** Name of the group of radio buttons of the filter of the blog. */
export const FILTER_NAME = "tag";

/**
 * The styles of the filter: for each tag, a rule that hides the articles without it while its
 * radio button is chosen. An article names its tags in `data-tags`, separated by spaces.
 */
export function filterStyles(tags: readonly string[]): string {
  return tags
    .map((tag) => {
      // Any other character could need escaping in a selector, or end the element of the styles.
      if (!/^[a-z0-9-]+$/.test(tag)) throw new Error(`"${tag}" cannot be the identifier of a tag`);
      const chosen = `input[name="${FILTER_NAME}"][value="${tag}"]:checked`;
      return `main:has(${chosen}) [data-tags]:not([data-tags~="${tag}"]){display:none}`;
    })
    .join("\n");
}
