import { useId, useRef, type KeyboardEvent } from "react";
import { IconChevronDown } from "@/icons/common";
import { ADVANCED_SEARCH_OPTIONS, type AdvancedSearchField } from "./searchCriteria";

interface SearchConditionSelectProps {
  field: AdvancedSearchField;
  onChange: (field: AdvancedSearchField) => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SearchConditionSelect({ field, onChange, open, onOpenChange }: SearchConditionSelectProps) {
  const listId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const selected = ADVANCED_SEARCH_OPTIONS.find((option) => option.value === field);
  const choices = ADVANCED_SEARCH_OPTIONS.filter((option) => option.value !== field);

  function close() {
    onOpenChange(false);
    trigger.current?.focus();
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index?: number) {
    if (event.key === "Escape" && open) {
      event.preventDefault();
      event.stopPropagation();
      close();
      return;
    }

    const last = choices.length - 1;
    let next: number;
    switch (event.key) {
      case "Home":
        next = 0;
        break;
      case "End":
        next = last;
        break;
      case "ArrowDown":
        next = index === undefined || index === last ? 0 : index + 1;
        break;
      case "ArrowUp":
        next = index === undefined || index === 0 ? last : index - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    onOpenChange(true);
    requestAnimationFrame(() => options.current[next]?.focus());
  }

  return (
    <div
      className="relative"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) onOpenChange(false);
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`검색 조건: ${selected?.label}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => onOpenChange(!open)}
        onKeyDown={(event) => handleKeyDown(event)}
        className="flex h-9 w-full cursor-pointer items-center justify-between border-b border-default pr-1 pl-2 text-body2-bold leading-5 outline-offset-[-2px] focus-visible:outline-2 focus-visible:outline-primary"
      >
        {selected?.label}<IconChevronDown />
      </button>
      {open && (
        <ul
          id={listId}
          role="listbox"
          aria-label="검색 조건"
          className="absolute top-full left-0 z-10 mt-1.5 w-full bg-default shadow-[0_0_4px_rgba(0,0,0,0.25)]"
        >
          {choices.map((option, index) => (
            <li key={option.value} role="none">
              <button
                ref={(button) => { options.current[index] = button; }}
                type="button"
                role="option"
                aria-selected={false}
                tabIndex={-1}
                onKeyDown={(event) => handleKeyDown(event, index)}
                onClick={() => {
                  onChange(option.value);
                  close();
                }}
                className="h-[30px] w-full cursor-pointer px-2 text-left text-body2 leading-[22px] text-subtitle outline-offset-[-2px] hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-2 focus-visible:outline-primary"
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
