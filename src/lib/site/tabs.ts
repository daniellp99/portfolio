import * as z from "zod";

const TABS = {
  ALL: "All",
  ABOUT: "About",
  PROJECTS: "Projects",
} as const;

export type TabsType = (typeof TABS)[keyof typeof TABS];

export const tabs: TabsType[] = [TABS.ALL, TABS.ABOUT, TABS.PROJECTS];

export const tabsTypeSchema = z.enum(tabs);
