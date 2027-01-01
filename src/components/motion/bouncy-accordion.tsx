"use client";
// beui.dev/components/motion/bouncy-accordion

import { ChevronDown } from "lucide-react";
import {
  motion,
  type Transition,
  useReducedMotion,
} from "motion/react";
import {
  type ReactNode,
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export type BouncyAccordionItem = {
  /** Unique key, used as the accordion's open value. */
  id: string;
  /** Text on the trigger row, cut off with an ellipsis when long. */
  title: ReactNode;
  /** Body revealed when the row opens. Without it the row has no panel. */
  description?: ReactNode;
  /** Icon shown before the title. Omitted when not set. */
  icon?: ReactNode;
  /** Dims the row and blocks its trigger. */
  disabled?: boolean;
};

export type BouncyAccordionClassNames = {
  /** Classes for the outer wrapper. */
  root?: string;
  /** Classes for each row's card. */
  item?: string;
  /** Classes for each row's trigger button. */
  trigger?: string;
  /** Classes for the icon wrapper in the trigger. */
  icon?: string;
  /** Classes for the title in the trigger. */
  title?: string;
  /** Classes for the chevron that turns when the row opens. */
  chevron?: string;
  /** Classes for the collapsible panel. */
  content?: string;
  /** Classes for the description text inside the panel. */
  description?: string;
};

export interface BouncyAccordionProps {
  /** Rows to render, each with an id, title and optional description. */
  items: BouncyAccordionItem[];
  /** Id of the open item, or null for none, for controlled use. */
  value?: string | null;
  /** Id of the item open at first when uncontrolled. Default: null */
  defaultValue?: string | null;
  /** Called with the open item's id, or null when all close. */
  onValueChange?: (value: string | null) => void;
  /** Lets the open item close when its trigger is pressed again. Default: true */
  collapsible?: boolean;
  /** Classes merged onto the root element. */
  className?: string;
  /** Classes for the root, items, triggers, icons, titles, chevrons and content. */
  classNames?: BouncyAccordionClassNames;
}

// Changed for this site: rows open by their real height on one damped curve, with no gap and no bounce,
// and the list keeps room for its longest answer, so nothing below it ever moves.
const OPEN: Transition = { type: "spring", duration: 0.6, bounce: 0 };

function useControllableAccordionValue({
  value,
  defaultValue,
  onValueChange,
}: {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}) {
  const [internalValue, setInternalValue] = useState(defaultValue ?? null);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const setValue = useCallback(
    (next: string | null) => {
      if (!isControlled) {
        setInternalValue(next);
      }

      onValueChange?.(next);
    },
    [isControlled, onValueChange],
  );

  return [currentValue, setValue] as const;
}

function BouncyAccordionRow({
  item,
  open,
  contentId,
  triggerId,
  reduce,
  classNames,
  onToggle,
  onMeasure,
}: {
  item: BouncyAccordionItem;
  open: boolean;
  contentId: string;
  triggerId: string;
  reduce: boolean | null;
  classNames?: BouncyAccordionClassNames;
  onToggle: () => void;
  onMeasure: (id: string, head: number, body: number) => void;
}) {
  const head = useRef<HTMLButtonElement>(null);
  const body = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const tell = () => onMeasure(item.id, head.current!.offsetHeight, body.current!.offsetHeight);
    tell();
    const watch = new ResizeObserver(tell);
    watch.observe(head.current!);
    watch.observe(body.current!);
    return () => watch.disconnect();
  }, [item.id, onMeasure]);
  const transition = reduce ? { duration: 0 } : OPEN;

  return (
    <div data-state={open ? "open" : "closed"} className={cn(item.disabled && "opacity-50", classNames?.item)}>
      <button
        ref={head}
        id={triggerId}
        type="button"
        disabled={item.disabled}
        aria-expanded={open}
        aria-controls={contentId}
        onClick={onToggle}
        className={cn("flex min-h-[54px] w-full items-center gap-4 rounded-[14px] text-left disabled:pointer-events-none", classNames?.trigger)}
      >
        {item.icon ? <span className={cn("grid h-7 w-7 shrink-0 place-items-center", classNames?.icon)}>{item.icon}</span> : null}
        <span className={cn("min-w-0 flex-1", classNames?.title)}>{item.title}</span>
        <motion.span aria-hidden initial={false} animate={{ rotate: open ? 180 : 0 }} transition={transition} className={cn("grid h-6 w-6 shrink-0 place-items-center", classNames?.chevron)}>
          <ChevronDown className="h-5 w-5" />
        </motion.span>
      </button>
      <motion.section
        id={contentId}
        aria-labelledby={triggerId}
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        transition={transition}
        className={cn("overflow-hidden", classNames?.content)}
      >
        <div ref={body} className={classNames?.description}>{item.description}</div>
      </motion.section>
    </div>
  );
}

export function BouncyAccordion({
  items,
  value,
  defaultValue = null,
  onValueChange,
  collapsible = true,
  className,
  classNames,
}: BouncyAccordionProps) {
  const reduce = useReducedMotion();
  const baseId = useId();
  const [activeValue, setActiveValue] = useControllableAccordionValue({ value, defaultValue, onValueChange });
  const sizes = useRef(new Map<string, [number, number]>());
  const [room, setRoom] = useState(0);
  const measure = useCallback((id: string, head: number, body: number) => {
    sizes.current.set(id, [head, body]);
    const all = [...sizes.current.values()];
    setRoom(all.reduce((sum, [h]) => sum + h, 0) + Math.max(...all.map(([, b]) => b)) + all.length + 3); // a line above each, and one below the last
  }, []);

  return (
    <div className={cn("w-full", className, classNames?.root)} style={{ minHeight: room || undefined }}>
      {items.map((item) => (
        <BouncyAccordionRow
          key={item.id}
          item={item}
          open={activeValue === item.id}
          contentId={`${baseId}-${item.id}-content`}
          triggerId={`${baseId}-${item.id}-trigger`}
          reduce={reduce}
          classNames={classNames}
          onMeasure={measure}
          onToggle={() => {
            if (activeValue !== item.id) setActiveValue(item.id);
            else if (collapsible) setActiveValue(null);
          }}
        />
      ))}
    </div>
  );
}
