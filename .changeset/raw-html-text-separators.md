---
"@quartz-community/description": patch
---

Words in raw HTML tables and around `<br>` no longer run together in the search index and descriptions: `<td>one</td><td>two</td>` and `one<br>two` used to become "onetwo", which search couldn't find. A line break now separates block elements and `<br>` from their neighbours where nothing did. Markdown tables were already indexed cell by cell.
