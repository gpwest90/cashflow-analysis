# Concerns Log

## 2026-01-17 - Phase 1, Task 1: Project Setup

**Issue: shadcn/ui Registry Inaccessible**
- The shadcn CLI could not access the registry at ui.shadcn.com to download components
- Error: "You are not authorized to access the item at https://ui.shadcn.com/r/styles/new-york-v4/button.json"
- **Workaround:** Manually created the required shadcn components (Button, Input, Select, Card, Table, Dialog) based on the standard shadcn implementations
- **Impact:** Future component additions will need to be done manually unless registry becomes accessible
- **Recommendation:** When network access is available, consider running `pnpm dlx shadcn@latest add <component>` to get the latest versions directly from the registry

**Issue: Google Fonts Blocked During Build**
- Network restrictions prevented fetching Geist and Geist Mono fonts from Google Fonts during build
- **Workaround:** Removed Google Fonts from layout.tsx, updated globals.css to use system font stacks
- **Impact:** None - system fonts provide good fallback and improve initial load performance
