# Design brief

The design pass (Antigravity) and the functionality pass (Claude Code) share this file, so each one knows what the other depends on.

## Screens

1. **Find leads**: the area search, business-type chips and radius, then filters | results list | map.
2. **Saved leads**: the pipeline tabs, a toolbar, and the list of lead rows with status and notes.
3. **Business detail modal**: opens from a result card, a map pin, or a saved lead.

## Hooks for design (class names the code relies on)

| Area | Classes |
| --- | --- |
| App shell | `.app`, `.app-header`, `.tabs`, `.pill`, `.panel`, `.app-footer` |
| Search controls | `.controls`, `.location-picker`, `.autocomplete`, `.suggestions`, `.category-picker`, `.chips`, `.chip.selected`, `.radius` |
| Workspace | `.results.view-list`, `.results.view-map`, `.list-pane`, `.map-pane`, `.map`, `.view-toggle` |
| Filters | `.filters`, `.filters-body`, `.tri`, `.seg`, `.range`, `.checkbox` |
| Results | `.results-bar`, `.results-actions`, `.vendor-list`, `.vendor-item`, `.vendor-card.selected`, `.card-head`, `.score.hot/.warm/.cold`, `.badge.yes/.no`, `.save-btn.saved` |
| Saved leads | `.saved-leads`, `.pipeline`, `.toolbar`, `.lead-list`, `.lead-row`, `.lead-main`, `.lead-edit` |
| Detail | `.modal-backdrop`, `.modal`, `.detail-row`, `.actions` |
| Map | `.pin`, `.pin-active`, `.you-are-here` |
| States | `.loading`, `.spinner`, `.error-box`, `.empty-state` |
| Buttons | `.btn`, `.btn.secondary`, `.link`, `.danger` |

## Design tokens

_Antigravity: record the chosen colours, type scale, radius and spacing here._
