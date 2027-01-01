import { styled } from "styled-system/jsx";

/**
 * Common styles for sidebar
 */
export const SidebarBase = styled(
  "div",
  {
    base: {
      display: "flex",
      flexShrink: 0,
      flexDirection: "column",
      overflow: "hidden",
      borderTopLeftRadius: "var(--channel-list-radius, var(--borderRadius-lg))",
      borderBottomLeftRadius:
        "var(--channel-list-radius, var(--borderRadius-lg))",
      // borderRadius: "var(--borderRadius-lg)",
      // margin: "var(--gap-md) var(--gap-md) var(--gap-md) 0",
      width: "var(--layout-width-channel-sidebar)",

      fill: "var(--channel-list-foreground, var(--md-sys-color-on-surface))",
      color: "var(--channel-list-foreground, var(--md-sys-color-on-surface))",
      background:
        "var(--channel-list-background, var(--md-sys-color-surface-container-low))",

      "& a": {
        textDecoration: "none",
      },

      // On mobile, fill the drawer container (positioned by the parent Sidebar div)
      "@media (max-width: 768px)": {
        flex: "1 1 auto",
        minWidth: 0,
        borderTopLeftRadius: 0,
        borderBottomLeftRadius: 0,
      },
    },
  },
  { defaultProps: { "data-component": "channel-list", "data-part": "root" } },
);
