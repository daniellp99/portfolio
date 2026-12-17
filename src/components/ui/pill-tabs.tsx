"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import {
  createContext,
  use,
  useLayoutEffect,
  useRef,
} from "react";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

type PillTabsSize = "default" | "compact";

type PillTabsContextValue = {
  activeValue: string | undefined;
};

const PillTabsContext = createContext<PillTabsContextValue | null>(null);
const PillTabsSizeContext = createContext<PillTabsSize>("default");

function usePillTabsContext() {
  const context = use(PillTabsContext);
  if (!context) {
    throw new Error("PillTabs components must be used within PillTabs.Root");
  }
  return context;
}

const pillTabsListVariants = cva(
  "relative items-stretch rounded-4xl bg-card px-px py-0 text-secondary-foreground ring-2 ring-border",
  {
    variants: {
      size: {
        default: "h-11 w-fit gap-1",
        compact: "h-10 w-fit gap-px",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

const pillTabsItemVariants = cva(
  "relative z-0 h-full rounded-4xl py-0 data-active:bg-transparent data-active:text-background data-active:shadow-none dark:data-active:border-transparent dark:data-active:bg-transparent",
  {
    variants: {
      size: {
        default: "px-4 text-xl",
        compact:
          "aspect-square flex-none px-0 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

type PillTabsRootProps = TabsPrimitive.Root.Props;

function PillTabsRoot({
  value,
  children,
  className,
  ...props
}: PillTabsRootProps) {
  return (
    <PillTabsContext value={{ activeValue: value }}>
      <Tabs
        value={value}
        className={cn("flex flex-col items-center", className)}
        {...props}
      >
        {children}
      </Tabs>
    </PillTabsContext>
  );
}

type PillTabsListProps = TabsPrimitive.List.Props &
  VariantProps<typeof pillTabsListVariants>;

function syncIndicator(
  list: HTMLElement,
  indicator: HTMLElement,
  activeValue: string | undefined,
) {
  if (activeValue === undefined) {
    indicator.hidden = true;
    return;
  }
  const active = list.querySelector<HTMLElement>(
    `[data-value="${CSS.escape(String(activeValue))}"]`,
  );
  if (!active) {
    indicator.hidden = true;
    return;
  }

  indicator.hidden = false;
  indicator.style.transform = `translate(${active.offsetLeft + active.clientLeft}px, ${active.offsetTop + active.clientTop}px)`;
  indicator.style.width = `${active.clientWidth}px`;
  indicator.style.height = `${active.clientHeight}px`;
}

function setIndicatorTransitionEnabled(
  indicator: HTMLElement,
  enabled: boolean,
) {
  indicator.style.transition = enabled ? "" : "none";
}

function PillTabsList({
  size = "default",
  className,
  children,
  ...props
}: PillTabsListProps) {
  const { activeValue } = usePillTabsContext();
  const listRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const activeValueRef = useRef(activeValue);

  useLayoutEffect(() => {
    activeValueRef.current = activeValue;
  }, [activeValue]);

  useLayoutEffect(() => {
    const list = listRef.current;
    const indicator = indicatorRef.current;
    if (!list || !indicator) return;

    let cancelled = false;

    const update = () => {
      if (cancelled) return;
      const value = activeValueRef.current;
      const activeVt = document.activeViewTransition;
      if (!activeVt) {
        setIndicatorTransitionEnabled(indicator, true);
        syncIndicator(list, indicator, value);
        return;
      }

      setIndicatorTransitionEnabled(indicator, false);
      syncIndicator(list, indicator, value);
      void activeVt.finished.finally(() => {
        if (cancelled || !indicator.isConnected) return;
        setIndicatorTransitionEnabled(indicator, true);
        syncIndicator(list, indicator, activeValueRef.current);
      });
    };

    update();

    const observer = new ResizeObserver(update);
    observer.observe(list);
    const valueNodes = list.querySelectorAll("[data-value]");
    for (let i = 0; i < valueNodes.length; i++) {
      observer.observe(valueNodes[i]!);
    }
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [activeValue, children, size]);

  return (
    <PillTabsSizeContext value={size ?? "default"}>
      <TabsList
        ref={listRef}
        className={cn(pillTabsListVariants({ size }), className)}
        {...props}
      >
        <span
          ref={indicatorRef}
          aria-hidden="true"
          hidden
          className="pill-tabs-indicator pointer-events-none absolute top-0 left-0 z-0 rounded-4xl bg-foreground transition-[transform,width,height] [transition-duration:var(--duration-spring)] [transition-timing-function:var(--ease-spring)] motion-reduce:transition-none! [view-transition-name:none]"
        />
        {children}
      </TabsList>
    </PillTabsSizeContext>
  );
}

type PillTabsItemProps = TabsPrimitive.Tab.Props;

function PillTabsItem({
  className,
  value,
  children,
  ...props
}: PillTabsItemProps) {
  const size = use(PillTabsSizeContext);

  return (
    <TabsTrigger
      value={value}
      data-value={value}
      className={cn(pillTabsItemVariants({ size }), className)}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </TabsTrigger>
  );
}

export { PillTabsItem, PillTabsList, PillTabsRoot };
