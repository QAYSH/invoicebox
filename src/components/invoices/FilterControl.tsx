import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { ChevronDown } from "lucide-react";
import { FilterStatus, capitalize } from "@/lib/invoiceUtils";

export function FilterControl({ filter, onFilterChange }: { filter: FilterStatus; onFilterChange: (filter: FilterStatus) => void }) {
  const statuses: FilterStatus[] = ["draft", "pending", "paid"];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex items-center gap-3 list-none font-bold text-[13px] border-none bg-transparent outline-none cursor-pointer data-[state=open]:[&>svg]:rotate-180">
        Filter <span className="desktop-only ml-1">by status</span> <ChevronDown className="w-4 h-4 text-[var(--invoice-purple)] transition-transform duration-200" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="center" className="w-48 p-4 border-none rounded-lg shadow-2xl bg-popover">
        {statuses.map((status) => (
          <DropdownMenuItem
            key={status}
            className="flex items-center gap-4 py-2 font-bold text-[13px] cursor-pointer"
            onSelect={(e) => {
              e.preventDefault();
              onFilterChange(filter === status ? "all" : status);
            }}
          >
            <Checkbox checked={filter === status} className="border-transparent bg-[var(--invoice-soft)] data-[state=checked]:bg-[var(--invoice-purple)]" />
            <span className="mt-0.5">{capitalize(status)}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
